/**
 * useSolverState.js
 *
 * Custom hook that encapsulates all solver-specific state and handlers
 * previously living inline in App.jsx. App.jsx imports this hook and
 * uses the returned values in its render tree.
 *
 * Dependencies injected via the options argument (to avoid circular imports
 * and to keep this hook testable):
 *   - toast      : ToastContext object { success, error, info, warning }
 *   - isOnline   : boolean
 *   - isRecording: boolean
 *   - startRecording: () => Promise<boolean>
 *   - stopRecording : () => Promise<Blob>
 */

import { useState, useEffect, useRef, useMemo } from 'react';
import { executeOperation, StepError } from '../services/equationSolver';
import { checkLine, isFinished, isAnswerForm } from '../math/check';
import { parseLine, variablesOf } from '../math/parse';
import { buildProblem, buildProblems, isWordProblem, readProblem } from '../math/problem';
import { transcribeSpeech } from '../services/speech';
import { generateProblem } from '../services/problemGenerator';
import { generateSessionPDF } from '../services/SessionManager';

import { useSessionPersistence } from './useSessionPersistence';
import { loadSession, clearSession, hasActiveSession } from './sessionStorage';
import { parseCommandToOperation, spokenToMath } from './commandParser';
import { readWrittenLine } from './mathInput';
import { readProblems } from '../services/ocrService';
import { messageFor } from './userError';
import { logger } from './logger';

export function useSolverState({ toast, isOnline, isRecording, startRecording, stopRecording }) {

    // ── Problem / Session State ───────────────────────────────────────────────
    const [currentProblem, setCurrentProblem] = useState(null);
    const [problemQueue, setProblemQueue] = useState([]);
    const [steps, setSteps] = useState([]);
    const [redoStack, setRedoStack] = useState([]);
    const [currentEquation, setCurrentEquation] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [isSolved, setIsSolved] = useState(false);
    const [viewMode, setViewMode] = useState('steps'); // 'steps' | 'graph'
    const [sessionProblems, setSessionProblems] = useState([]);
    const [problemHistory, setProblemHistory] = useState([]);
    const [studentName, setStudentName] = useState(
        () => localStorage.getItem('studentName') || ''
    );

    // ── The line being written ──────────────────────────────────────────────
    const [draft, setDraft] = useState('');
    // While fixing an earlier line: { index, previousDraft }
    const [editing, setEditing] = useState(null);

    // ── UI Visibility State ─────────────────────────────────────────────────
    const [showSessionSetup, setShowSessionSetup] = useState(true);
    const [showCustomProblem, setShowCustomProblem] = useState(false);
    const [showDrawSolveModal, setShowDrawSolveModal] = useState(false);
    const [showOperationPanel, setShowOperationPanel] = useState(false);
    const [showRefPanel, setShowRefPanel] = useState(false);
    const [showTutor, setShowTutor] = useState(false);
    const [showSessionSummary, setShowSessionSummary] = useState(false);

    // Custom problem pre-fill
    const [initialCustomValue, setInitialCustomValue] = useState('');
    const [initialCustomMode, setInitialCustomMode] = useState('type');

    // Session resume
    const [showResumeModal, setShowResumeModal] = useState(false);
    const [savedSession, setSavedSession] = useState(null);

    // Ref for stale-closure-safe queue access
    const queueRef = useRef(problemQueue);
    useEffect(() => { queueRef.current = problemQueue; }, [problemQueue]);

    // ── Session Persistence ────────────────────────────────────────────────
    const sessionState = currentProblem ? {
        currentProblem, problemQueue, steps, redoStack,
        currentEquation, sessionProblems, problemHistory, isSolved,
    } : null;
    useSessionPersistence(sessionState, !!currentProblem);

    // Check for saved session when a problem isn't yet loaded
    useEffect(() => {
        if (hasActiveSession() && !currentProblem) {
            const session = loadSession();
            if (session) {
                setSavedSession(session);
                setShowResumeModal(true);
            }
        }
    }, []); // Once on mount

    // ── Helpers ───────────────────────────────────────────────────────────────

    /** Shows a problem, along with any work already done on it this session. */
    function loadProblem(problem) {
        const saved = problem && sessionProblems.find(p => p.problem.id === problem.id);
        setCurrentProblem(problem ?? null);
        setSteps(saved?.steps ?? []);
        setCurrentEquation(saved?.finalEquation ?? problem?.initialEquation ?? '');
        setIsSolved(saved?.isSolved ?? false);
        setRedoStack([]);
        setDraft('');
        setEditing(null);
        setViewMode('steps');
        setShowCustomProblem(false);
        setShowOperationPanel(false);
    }

    /** Saves the current work, then starts on new problems. Ones still waiting stay in line behind them. */
    function openProblems(problems) {
        leaveCurrentProblem();
        setProblemQueue([...problems.slice(1), ...queueRef.current]);
        loadProblem(problems[0]);
        setShowSessionSetup(false);
        if (problems.length > 1) toast.info(`Loaded ${problems.length} problems`);
    }

    function leaveCurrentProblem() {
        if (!currentProblem) return;
        saveCurrentToSession();
        setProblemHistory(h => [...h, currentProblem]);
    }

    function saveToSession(workSteps, equation, solved) {
        if (!currentProblem) return;
        const entry = {
            problem: currentProblem,
            steps: workSteps,
            finalEquation: equation || currentProblem.initialEquation,
            isSolved: solved,
            timestamp: Date.now(),
        };
        setSessionProblems(prev => {
            // Nothing written means nothing to report.
            if (workSteps.length === 0) return prev.filter(p => p.problem.id !== currentProblem.id);
            const exists = prev.some(p => p.problem.id === currentProblem.id);
            return exists ? prev.map(p => (p.problem.id === currentProblem.id ? entry : p)) : [...prev, entry];
        });
    }

    const saveCurrentToSession = () => saveToSession(steps, currentEquation, isSolved);

    /** The line answers are checked against: the problem, or the equation the student set up for a word problem. */
    function startingLine(workSteps) {
        return currentProblem?.initialEquation === '?' ? workSteps[0]?.equation : currentProblem?.initialEquation;
    }

    function isWorkFinished(workSteps) {
        const start = startingLine(workSteps);
        const last = workSteps[workSteps.length - 1]?.equation;
        if (typeof start !== 'string' || typeof last !== 'string') return false;
        if (start === last) return isAnswerForm(last);
        return isFinished(start, last, currentProblem?.operationType);
    }

    /** Puts a new list of steps on the page and works out everything that depends on it. */
    function commitSteps(workSteps, forceSolved = false) {
        const last = workSteps.length ? workSteps[workSteps.length - 1].equation : currentProblem.initialEquation;
        const solved = workSteps.length > 0 && (forceSolved || isWorkFinished(workSteps));
        setSteps(workSteps);
        setCurrentEquation(last);
        setIsSolved(solved);
        if (solved) saveToSession(workSteps, last, true);
    }

    function addStep(step, forceSolved) {
        setRedoStack([]);
        commitSteps([...steps, { timestamp: Date.now(), ...step }], forceSolved);
    }

    /**
     * Adds a line the student wrote themselves. It always goes on the page;
     * a line that doesn't follow is marked, never refused.
     */
    function addWrittenLine(equation) {
        addStep({ equation, description: 'My next line', operation: 'line', check: checkLine(currentEquation, equation) });
    }

    /** Brings a line on the page back into the line box to be fixed. */
    function startEditing(index) {
        setEditing(e => ({ index, previousDraft: e ? e.previousDraft : draft }));
        setDraft(steps[index].equation);
    }

    function stopEditing() {
        if (!editing) return;
        setDraft(editing.previousDraft);
        setEditing(null);
    }

    /** Edits a step in place and re-checks the lines that depend on it. */
    function editStep(index, field, value) {
        const text = field === 'note' ? value : value.trim();
        if ((!text && field !== 'note') || steps[index]?.[field] === text) return;
        const next = steps.map((s, i) => (i === index ? { ...s, [field]: text } : s));
        if (field !== 'equation') { setSteps(next); return; }
        for (const i of [index, index + 1]) {
            if (!next[i]) continue;
            const before = i ? next[i - 1].equation : currentProblem.initialEquation;
            // Setting up a word problem has no line before it to follow from.
            if (before === '?') continue;
            next[i] = { ...next[i], check: checkLine(before, next[i].equation) };
        }
        setRedoStack([]);
        commitSteps(next);
    }

    // ── Session resume handlers ───────────────────────────────────────────────

    const handleResumeSession = () => {
        if (!savedSession) return;
        setCurrentProblem(savedSession.currentProblem);
        setProblemQueue(savedSession.problemQueue || []);
        setSteps(savedSession.steps || []);
        setRedoStack(savedSession.redoStack || []);
        setCurrentEquation(savedSession.currentEquation || '');
        setSessionProblems(savedSession.sessionProblems || []);
        // Sessions saved before 3.19 kept the work in the history as well.
        setProblemHistory((savedSession.problemHistory || []).map(h => h.problem ?? h));
        setIsSolved(savedSession.isSolved || false);
        setShowResumeModal(false);
        setShowSessionSetup(false);
        toast.success('Session resumed');
    };

    const handleDiscardSession = () => {
        clearSession();
        setShowResumeModal(false);
        setSavedSession(null);
        toast.info('Starting fresh session');
    };

    // ── Problem navigation ────────────────────────────────────────────────────

    function handleNextProblem() {
        const queue = queueRef.current;
        if (queue.length === 0) {
            setShowSessionSetup(true);
            return;
        }
        leaveCurrentProblem();
        setProblemQueue(queue.slice(1));
        loadProblem(queue[0]);
    }

    function handlePrevProblem() {
        if (problemHistory.length === 0) return;
        if (currentProblem) {
            saveCurrentToSession();
            setProblemQueue(q => [currentProblem, ...q]);
        }
        setProblemHistory(problemHistory.slice(0, -1));
        loadProblem(problemHistory[problemHistory.length - 1]);
    }

    /** For answers the app can't check, such as systems. The student decides when it's done. */
    const canMarkDone = useMemo(() => {
        if (isSolved || steps.length === 0) return false;
        const start = startingLine(steps);
        const line = typeof start === 'string' ? parseLine(start) : null;
        if (!line?.parts) return true;
        // With two or more variables there's no single answer to recognize.
        const several = variablesOf(...line.parts.flatMap(p => p.exprs)).size > 1;
        const { status } = checkLine(start, currentEquation);
        return status === 'unknown' || (several && status === 'ok');
        // eslint-disable-next-line react-hooks/exhaustive-deps -- startingLine only reads currentProblem and steps
    }, [isSolved, steps, currentEquation, currentProblem]);

    function handleManualComplete() {
        if (!canMarkDone) return;
        saveToSession(steps, currentEquation, true);
        setIsSolved(true);
    }

    /** The session so far, including the problem on screen, which may not be saved yet. */
    function sessionWork(explanation = '') {
        const work = sessionProblems
            .map(p => (p.problem.id === currentProblem?.id ? { ...p, steps, finalEquation: currentEquation, isSolved } : p))
            .filter(p => p.steps.length > 0);
        if (steps.length > 0 && !work.some(p => p.problem.id === currentProblem.id)) {
            work.push({ problem: currentProblem, steps, finalEquation: currentEquation, isSolved });
        }
        return explanation ? work.map((p, i) => (i === work.length - 1 ? { ...p, explanation } : p)) : work;
    }

    function downloadReport({ studentName: name, topic, explanation }) {
        generateSessionPDF(sessionWork(explanation), name, topic);
    }

    function startNewSession() {
        setSessionProblems([]);
        setProblemQueue([]);
        setProblemHistory([]);
        loadProblem(null);
        clearSession();
        setShowSessionSetup(true);
    }

    // ── Undo / Redo ───────────────────────────────────────────────────────────

    function undoLastStep() {
        if (steps.length === 0) return;
        if (editing?.index === steps.length - 1) stopEditing();
        setRedoStack(prev => [...prev, steps[steps.length - 1]]);
        commitSteps(steps.slice(0, -1));
    }

    function redoStep() {
        if (redoStack.length === 0) return;
        setRedoStack(prev => prev.slice(0, -1));
        commitSteps([...steps, redoStack[redoStack.length - 1]]);
    }

    // ── Core operation handler ────────────────────────────────────────────────

    /**
     * Carries out a named step ("subtract 5") with the local engine.
     * @returns {boolean} true when the request was dealt with, including by
     *   explaining why the step can't be done. False means the engine couldn't
     *   read the line, so the caller may try the AI.
     */
    function handleManualOperation(opId, value, transcript = null, showErrorToast = true) {
        try {
            const result = executeOperation(currentEquation, { operation: opId, value });
            addStep({ equation: result.newEquation, description: result.description, operation: opId, transcript });
            return true;
        } catch (error) {
            if (error instanceof StepError) {
                toast.info(error.message, 6000);
                return true;
            }
            logger.warn('Local engine could not do this step:', error);
            if (showErrorToast) toast.error("I can't do that step on this line. Try typing the next line yourself.");
            return false;
        }
    }

    /** Handwritten lines the student has confirmed. Like typed ones, they always go on the page. */
    function addHandwrittenLines(lines) {
        let before = currentEquation;
        const added = lines.map(text => {
            const isSetup = before === '?';
            const equation = (!isSetup && readWrittenLine(text, before, currentProblem.variable)) || text;
            const step = isSetup
                ? { equation, description: 'Set up equation', operation: 'setup' }
                : { equation, description: 'My next line', operation: 'line', check: checkLine(before, equation) };
            before = equation;
            return { timestamp: Date.now(), ...step };
        });
        setRedoStack([]);
        commitSteps([...steps, ...added]);
    }

    // ── Text / Voice command handler ──────────────────────────────────────────

    /** The line box was submitted: a fixed line, or the next one. */
    async function submitDraft() {
        const text = draft.trim();
        if (!text) return;
        if (editing) {
            const before = editing.index ? steps[editing.index - 1].equation : currentProblem.initialEquation;
            editStep(editing.index, 'equation', readWrittenLine(text, before, currentProblem.variable) ?? text);
            stopEditing();
            return;
        }
        if (await handleCommand(text)) setDraft('');
    }

    /** @returns {Promise<boolean>} false when it wasn't understood, so the student's words can stay in the box */
    async function handleCommand(commandText) {
        const text = commandText?.trim();
        if (!text) return false;

        // Word problem: the first line sets up the equation.
        if (currentEquation === '?') {
            addStep({ equation: parseLine(text) ? text : spokenToMath(text), description: 'Set up equation', operation: 'setup' });
            return true;
        }

        // 1. A named step the local engine can do
        const parsed = parseCommandToOperation(text);
        if (parsed && handleManualOperation(parsed.opId, parsed.opValue, null, false)) return true;

        // 2. The student's own next line
        const written = readWrittenLine(text, currentEquation, currentProblem.variable);
        if (written) {
            addWrittenLine(written);
            return true;
        }

        // 3. Anything else goes to the AI
        if (!isOnline) {
            toast.info('I need the internet to understand that one. You can type the whole next line instead.', 6000);
            return false;
        }
        setIsProcessing(true);
        try {
            const { executeMathStep } = await import('../services/geminiService');
            const result = await executeMathStep({ equation: currentEquation }, text, currentProblem?.type || 'linear_equation');
            const equation = result.newState?.equation ?? result.newState;

            if (!result.isValid || !equation) {
                toast.info("I didn't understand that step. Try rewording it, or type the whole next line.", 6000);
            } else if (checkLine(currentEquation, equation).status === 'mismatch') {
                toast.warning("The AI's version of that step didn't check out, so I left your work alone. Try typing the next line.", 7000);
            } else {
                // Trust the AI's "solved" only where the local check can't tell.
                const canCheck = checkLine(startingLine(steps), equation).status !== 'unknown';
                addStep({ equation, description: result.explanation, operation: 'command' }, !canCheck && result.isSolved);
                return true;
            }
        } catch (error) {
            logger.error('Command Error:', error);
            toast.info(`I need the AI for that step. ${messageFor(error, "It isn't working right now.")} You can type the whole next line instead.`, 8000);
        } finally {
            setIsProcessing(false);
        }
        return false;
    }

    async function handleVoiceStep() {
        if (isRecording) {
            setIsProcessing(true);
            const audioBlob = await stopRecording();
            if (audioBlob) {
                try {
                    // It waits in the box with a preview, so a misheard line never gets marked as the student's mistake.
                    setDraft(await transcribeSpeech(audioBlob));
                } catch (error) {
                    logger.error('Voice command error:', error);
                    toast.error(messageFor(error, "I couldn't use that recording. Try again."), 6000);
                }
            }
            setIsProcessing(false);
        } else {
            await startRecording(); // explains itself if the microphone is blocked
        }
    }

    // ── Session setup handler ─────────────────────────────────────────────────

    async function handleSetupComplete(intent) {
        setShowSessionSetup(false);
        if (intent?.action === 'cancel') {
            if (!currentProblem) return; // caller (App) will set activeMode null
            return;
        }
        if (intent?.studentName) setStudentName(intent.studentName);

        if (!intent) return;

        if (intent.action === 'analyze-file') {
            setIsProcessing(true);
            try {
                const problems = buildProblems(await readProblems(intent.fileData));
                if (problems.length > 1) openProblems(problems);
                else {
                    // One result is easy to misread, so let the student check it first.
                    setInitialCustomValue(problems[0] ? (problems[0].type === 'word' ? problems[0].problemText : problems[0].initialEquation) : '');
                    setInitialCustomMode('type');
                    setShowCustomProblem(true);
                }
            } catch (error) {
                logger.error('File analysis error:', error);
                toast.error(`${messageFor(error, "I couldn't read that file.")} You can also type the problem.`, 7000);
                setInitialCustomValue('');
                setInitialCustomMode('type');
                setShowCustomProblem(true);
            } finally {
                setIsProcessing(false);
            }
        } else if (intent.action === 'draw') {
            setInitialCustomValue('');
            setInitialCustomMode('draw');
            setShowCustomProblem(true);
        } else if (intent.action === 'magic') {
            const query = intent.query.trim();
            const lines = query.split('\n').filter(l => l.trim());
            const asMath = [query, spokenToMath(query)].find(t => readProblem(t));
            if (lines.length > 1) { openProblems(buildProblems(query)); return; }
            if (asMath || isWordProblem(query)) { openProblems([buildProblem(asMath || query)]); return; }

            setIsProcessing(true);
            try {
                const { generateMathProblem } = await import('../services/geminiService');
                openProblems([await generateMathProblem(query)]);
            } catch (err) {
                logger.error('AI Gen Error:', err);
                toast.error(`${messageFor(err, "I couldn't make a problem.")} You can also type one in, like 2x + 5 = 15.`, 7000);
                setShowSessionSetup(true);
            } finally {
                setIsProcessing(false);
            }
        } else if (intent.course) {
            openProblems([generateProblem(intent.course, intent.unit, intent.subtopic)]);
        }
    }

    // ── Return public API ─────────────────────────────────────────────────────
    return {
        // State
        currentProblem, problemQueue, steps, redoStack,
        currentEquation, isProcessing, isSolved, viewMode, setViewMode,
        sessionProblems, problemHistory, studentName, setStudentName,
        // UI visibility
        showSessionSetup, setShowSessionSetup,
        showCustomProblem, setShowCustomProblem,
        showDrawSolveModal, setShowDrawSolveModal,
        showOperationPanel, setShowOperationPanel,
        showRefPanel, setShowRefPanel,
        showTutor, setShowTutor,
        showSessionSummary, setShowSessionSummary,
        initialCustomValue, setInitialCustomValue,
        initialCustomMode, setInitialCustomMode,
        showResumeModal, setShowResumeModal,
        savedSession,
        // Handlers
        openProblems, sessionWork, downloadReport, startNewSession,
        draft, setDraft, submitDraft, editing, startEditing, stopEditing,
        handleSetupComplete, handleCommand, handleVoiceStep,
        handleManualOperation, addHandwrittenLines, editStep,
        undoLastStep, redoStep,
        handleNextProblem, handlePrevProblem,
        handleManualComplete, canMarkDone,
        handleResumeSession, handleDiscardSession,
    };
}
