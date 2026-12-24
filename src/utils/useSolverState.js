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

import { useState, useEffect, useRef } from 'react';
import { executeOperation, StepError } from '../services/equationSolver';
import { checkLine, isFinished, isAnswerForm } from '../math/check';
import { parseLine, isExpression } from '../math/parse';
import { buildProblem, buildProblems, isWordProblem, readProblem } from '../math/problem';
import { transcribeAudio } from '../services/operationParser';
import { generateProblem } from '../services/problemGenerator';
import { generateSessionPDF } from '../services/SessionManager';

import { useSessionPersistence } from './useSessionPersistence';
import { loadSession, clearSession, hasActiveSession } from './sessionStorage';
import { parseCommandToOperation, spokenToMath } from './commandParser';
import { extractEquation } from '../services/ocrService';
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

    // ── UI Visibility State ─────────────────────────────────────────────────
    const [showSessionSetup, setShowSessionSetup] = useState(true);
    const [showCustomProblem, setShowCustomProblem] = useState(false);
    const [showDrawSolveModal, setShowDrawSolveModal] = useState(false);
    const [showCompletionModal, setShowCompletionModal] = useState(false);
    const [showOperationPanel, setShowOperationPanel] = useState(false);
    const [showRefPanel, setShowRefPanel] = useState(false);
    const [showTutor, setShowTutor] = useState(false);
    const [showSessionSummary, setShowSessionSummary] = useState(false);
    const [pinnedOps, setPinnedOps] = useState(() => {
        try { return JSON.parse(localStorage.getItem('pinnedOps')) || []; }
        catch { return []; }
    });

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

    function loadProblem(problem) {
        if (!problem) {
            setCurrentProblem(null);
            setCurrentEquation('');
            setSteps([]);
            setRedoStack([]);
            setIsSolved(false);
            setShowCustomProblem(false);
            setShowCompletionModal(false);
            setShowOperationPanel(false);
            return;
        }
        setCurrentProblem(problem);
        setCurrentEquation(problem.initialEquation);
        setSteps([]);
        setRedoStack([]);
        setIsSolved(false);
        setShowCustomProblem(false);
        setShowCompletionModal(false);
        setShowOperationPanel(false);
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
    function addWrittenLine(text, { description = 'My next line', transcript = null } = {}) {
        const start = parseLine(currentEquation);
        const line = parseLine(text);
        let equation = text.trim().replace(/\s+/g, ' ');
        // A bare number while solving means "x = 5".
        if (start && !isExpression(start) && isExpression(line) && isAnswerForm(`x = ${text}`)) {
            equation = `${currentProblem.variable || 'x'} = ${equation}`;
        }
        addStep({ equation, description, operation: 'line', transcript, check: checkLine(currentEquation, equation) });
    }

    /** Edits a step in place and re-checks the lines that depend on it. */
    function editStep(index, field, value) {
        const text = value.trim();
        if (!text || steps[index]?.[field] === text) return;
        const next = steps.map((s, i) => (i === index ? { ...s, [field]: text } : s));
        if (field !== 'equation') { setSteps(next); return; }
        for (const i of [index, index + 1]) {
            if (!next[i]) continue;
            const before = i ? next[i - 1].equation : currentProblem.initialEquation;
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
        setProblemHistory(savedSession.problemHistory || []);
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
        saveCurrentToSession();
        if (currentProblem) {
            setProblemHistory(h => [...h, { problem: currentProblem, steps, equation: currentEquation, isSolved }]);
        }
        if (queue.length > 0) {
            const nextProblem = queue[0];
            setProblemQueue(queue.slice(1));
            loadProblem(nextProblem);
        } else {
            setShowCompletionModal(false);
            setIsSolved(false);
            setSteps([]);
            setCurrentProblem(null);
            setCurrentEquation('');
            setShowSessionSetup(true);
        }
    }

    function handlePrevProblem() {
        if (problemHistory.length === 0) return;
        if (currentProblem) setProblemQueue(q => [currentProblem, ...q]);
        const history = [...problemHistory];
        const previous = history.pop();
        setProblemHistory(history);
        setCurrentProblem(previous.problem);
        setSteps(previous.steps || []);
        setCurrentEquation(previous.equation || previous.problem.initialEquation);
        setIsSolved(previous.isSolved || false);
        setShowCompletionModal(false);
    }

    function handleManualComplete() {
        saveCurrentToSession();
        setIsSolved(true);
        setShowCompletionModal(true);
    }

    function handleFinishSession(explanation, topic = '') {
        if (explanation && sessionProblems.length > 0) {
            const updatedProblems = [...sessionProblems];
            updatedProblems[updatedProblems.length - 1].explanation = explanation;
            generateSessionPDF(updatedProblems, studentName, topic);
        } else {
            generateSessionPDF(sessionProblems, studentName, topic);
        }
        setSessionProblems([]);
        setStudentName('');
        setShowCompletionModal(false);
        setCurrentProblem(null);
        setCurrentEquation('');
        setSteps([]);
        setIsSolved(false);
        setShowSessionSetup(true);
    }

    // ── Undo / Redo ───────────────────────────────────────────────────────────

    function undoLastStep() {
        if (steps.length === 0) return;
        setRedoStack(prev => [...prev, steps[steps.length - 1]]);
        commitSteps(steps.slice(0, -1));
        setShowCompletionModal(false);
    }

    function redoStep() {
        if (redoStack.length === 0) return;
        setRedoStack(prev => prev.slice(0, -1));
        commitSteps([...steps, redoStack[redoStack.length - 1]]);
    }

    function resetProblem() {
        if (confirm('Are you sure you want to start over?')) {
            setRedoStack([]);
            setSteps([]);
            setCurrentEquation(currentProblem.initialEquation);
            setIsSolved(false);
            setShowCompletionModal(false);
        }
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

    /** A drawn step, already turned into text by OCR. Returns false if it isn't math. */
    const handleDrawSolve = (text) => {
        if (currentEquation !== '?' && !parseLine(text)) {
            toast.warning(`I read "${text}", which I can't use as a line of math. Try drawing it again.`, 6000);
            return false;
        }
        handleCommand(text);
        setShowDrawSolveModal(false);
        return true;
    };

    // ── Text / Voice command handler ──────────────────────────────────────────

    async function handleCommand(commandText) {
        const text = commandText?.trim();
        if (!text) return;

        // Word problem: the first line sets up the equation.
        if (currentEquation === '?') {
            addStep({ equation: parseLine(text) ? text : spokenToMath(text), description: 'Set up equation', operation: 'setup' });
            return;
        }

        // 1. A named step the local engine can do
        const parsed = parseCommandToOperation(text);
        if (parsed && handleManualOperation(parsed.opId, parsed.opValue, null, false)) return;

        // 2. The student's own next line
        const written = [text, spokenToMath(text)].find(t => parseLine(t));
        if (written) {
            addWrittenLine(written);
            return;
        }

        // 3. Anything else goes to the AI
        if (!isOnline) {
            toast.info('I need the internet to understand that one. You can type the whole next line instead.', 6000);
            return;
        }
        setIsProcessing(true);
        try {
            const { executeMathStep } = await import('../services/geminiService');
            const result = await executeMathStep({ equation: currentEquation }, text, currentProblem?.type || 'linear_equation');
            const equation = result.newState?.equation ?? result.newState;

            if (result.unavailable) {
                toast.info("I didn't recognize that, and the AI helper isn't available. Try typing the whole next line instead.", 6000);
            } else if (!result.isValid || !equation) {
                toast.info("I didn't understand that step. Try rewording it, or type the whole next line.", 6000);
            } else if (checkLine(currentEquation, equation).status === 'mismatch') {
                toast.warning("The AI's version of that step didn't check out, so I left your work alone. Try typing the next line.", 7000);
            } else {
                // Trust the AI's "solved" only where the local check can't tell.
                const canCheck = checkLine(startingLine(steps), equation).status !== 'unknown';
                addStep({ equation, description: result.explanation, operation: 'command' }, !canCheck && result.isSolved);
            }
        } catch (error) {
            logger.error('Command Error:', error);
            toast.error('Something went wrong with that step. Your work is still here.');
        } finally {
            setIsProcessing(false);
        }
    }

    async function handleVoiceStep() {
        if (isRecording) {
            setIsProcessing(true);
            const audioBlob = await stopRecording();
            if (audioBlob) {
                try {
                    const transcription = await transcribeAudio(audioBlob);
                    if (transcription.error || !transcription.text) {
                        toast.error(transcription.error || 'Could not transcribe audio.');
                        setIsProcessing(false);
                        return;
                    }
                    toast.info(`I heard: "${transcription.text}"`, 2000);
                    await handleCommand(transcription.text);
                } catch (error) {
                    logger.error('Voice command error:', error);
                    toast.error('Error processing voice command.');
                }
            }
            setIsProcessing(false);
        } else {
            const started = await startRecording();
            if (!started) toast.error('Could not access microphone.');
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

        const startProblems = (problems) => {
            setProblemQueue(problems.slice(1));
            loadProblem(problems[0]);
            if (problems.length > 1) toast.info(`Loaded ${problems.length} problems`);
        };

        if (intent.action === 'analyze-file') {
            setIsProcessing(true);
            try {
                const problems = buildProblems(await extractEquation(intent.fileData, intent.mimeType));
                if (problems.length > 1) startProblems(problems);
                else {
                    // One result is easy to misread, so let the student check it first.
                    setInitialCustomValue(problems[0] ? (problems[0].type === 'word' ? problems[0].problemText : problems[0].initialEquation) : '');
                    setInitialCustomMode('type');
                    setShowCustomProblem(true);
                }
            } catch (error) {
                logger.error('File analysis error:', error);
                toast.error("I couldn't read that file. You can type the problem instead.");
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
            if (lines.length > 1) { startProblems(buildProblems(query)); return; }
            if (asMath || isWordProblem(query)) { startProblems([buildProblem(asMath || query)]); return; }

            setIsProcessing(true);
            try {
                const { generateMathProblem } = await import('../services/geminiService');
                const problem = await generateMathProblem(query);
                if (problem.id?.startsWith('fallback-')) {
                    toast.error("I couldn't reach the AI to make a problem. You can type one in instead, like 2x + 5 = 15.", 7000);
                    setShowSessionSetup(true);
                } else {
                    loadProblem(problem);
                }
            } catch (err) {
                logger.error('AI Gen Error:', err);
                toast.error('Could not make a problem. Please try again.');
                setShowSessionSetup(true);
            } finally {
                setIsProcessing(false);
            }
        } else if (intent.course) {
            const problem = generateProblem(intent.course, intent.unit, intent.subtopic);
            loadProblem(problem);
        }
    }

    // ── Misc ──────────────────────────────────────────────────────────────────

    function togglePinnedOp(opId) {
        setPinnedOps(prev => {
            const next = prev.includes(opId) ? prev.filter(id => id !== opId) : [...prev, opId];
            localStorage.setItem('pinnedOps', JSON.stringify(next));
            return next;
        });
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
        showCompletionModal, setShowCompletionModal,
        showOperationPanel, setShowOperationPanel,
        showRefPanel, setShowRefPanel,
        showTutor, setShowTutor,
        showSessionSummary, setShowSessionSummary,
        pinnedOps,
        initialCustomValue, setInitialCustomValue,
        initialCustomMode, setInitialCustomMode,
        showResumeModal, setShowResumeModal,
        savedSession,
        // Handlers
        loadProblem, saveCurrentToSession,
        handleSetupComplete, handleCommand, handleVoiceStep,
        handleManualOperation, handleDrawSolve, editStep,
        undoLastStep, redoStep, resetProblem,
        handleNextProblem, handlePrevProblem,
        handleManualComplete, handleFinishSession,
        handleResumeSession, handleDiscardSession,
        togglePinnedOp,
        setProblemQueue,
    };
}
