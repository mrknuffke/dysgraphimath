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
import { executeOperation, checkSolved } from '../services/equationSolver';
import { transcribeAudio } from '../services/operationParser';
import { generateProblem } from '../services/problemGenerator';
import { generateSessionPDF } from '../services/SessionManager';
import { updateProgress } from './progressTracker';
import { useSessionPersistence } from './useSessionPersistence';
import { loadSession, clearSession, hasActiveSession } from './sessionStorage';
import { parseCommandToOperation } from './commandParser';
import { extractEquation } from '../services/ocrService';
import * as math from 'mathjs';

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
    const [showSolveModal, setShowSolveModal] = useState(false);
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

    function detectVariable(equation) {
        if (!equation) return 'x';
        const knownNonVars = new Set(['e', 'i', 'f', 'g']);
        const varMatches = [];
        const regex = /\b([a-z])\b(?!\s*\()/gi;
        let m;
        while ((m = regex.exec(equation)) !== null) {
            const letter = m[1].toLowerCase();
            if (!knownNonVars.has(letter)) varMatches.push(letter);
        }
        for (const pref of ['x', 'y', 'z', 'n', 'a', 'b', 'c']) {
            if (varMatches.includes(pref)) return pref;
        }
        return varMatches[0] || 'x';
    }

    function loadProblem(problem) {
        if (!problem) {
            setCurrentProblem(null);
            setCurrentEquation('');
            setSteps([]);
            setIsSolved(false);
            setShowCustomProblem(false);
            setShowCompletionModal(false);
            setShowOperationPanel(false);
            setShowSolveModal(false);
            return;
        }
        if (!problem.variable) problem.variable = detectVariable(problem.initialEquation);
        setCurrentProblem(problem);
        setCurrentEquation(problem.initialEquation);
        setSteps([]);
        setIsSolved(false);
        setShowCustomProblem(false);
        setShowCompletionModal(false);
        setShowOperationPanel(false);
        setShowSolveModal(false);
    }

    function saveCurrentToSession() {
        if (!currentProblem) return;
        const entry = {
            problem: currentProblem,
            steps,
            finalEquation: currentEquation || currentProblem.initialEquation,
            timestamp: Date.now(),
        };
        setSessionProblems(prev => {
            const exists = prev.find(p => p.problem.id === currentProblem.id);
            if (exists) return prev.map(p => p.problem.id === currentProblem.id ? entry : p);
            return [...prev, entry];
        });
    }

    function createCustomProblem(equation, options = {}) {
        const hasEquals = equation.includes('=');
        const operationType = options.operationType || (hasEquals ? 'solve' : 'simplify');
        const defaultText = {
            solve: 'Solve the equation:',
            simplify: 'Simplify the expression:',
            evaluate: 'Evaluate:',
            determine: 'Determine the value:',
            factor: 'Factor the expression:',
        }[operationType] || 'Solve:';
        return {
            id: `custom-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            topic: 'Custom',
            subtopic: 'User Entry',
            difficulty: 'custom',
            problemText: options.fullText || defaultText,
            initialEquation: equation,
            operationType,
            type: options.type || (options.fullText ? 'word' : 'equation'),
            solution: null,
        };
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
        const removed = steps[steps.length - 1];
        const newSteps = steps.slice(0, -1);
        setRedoStack(prev => [...prev, removed]);
        setSteps(newSteps);
        setCurrentEquation(
            newSteps.length === 0 ? currentProblem.initialEquation : newSteps[newSteps.length - 1].equation
        );
        setIsSolved(false);
        setShowCompletionModal(false);
    }

    function redoStep() {
        if (redoStack.length === 0) return;
        const next = redoStack[redoStack.length - 1];
        setRedoStack(prev => prev.slice(0, -1));
        const newSteps = [...steps, next];
        setSteps(newSteps);
        setCurrentEquation(next.equation);
        if (checkSolved(next.equation, currentProblem?.solution)) setIsSolved(true);
    }

    function resetProblem() {
        if (confirm('Are you sure you want to start over?')) {
            setSteps([]);
            setCurrentEquation(currentProblem.initialEquation);
            setIsSolved(false);
            setShowCompletionModal(false);
        }
    }

    // ── Core operation handler ────────────────────────────────────────────────

    /**
     * Executes a local mathjs operation.
     * @param {string}  opId           Operation ID
     * @param {string|null} value      Operand value
     * @param {string|null} transcript Original transcription (stored on step)
     * @param {boolean} showErrorToast Show toast on failure (default: true for buttons)
     * @returns {boolean} true = success, false = failure (caller may retry via Gemini)
     */
    function handleManualOperation(opId, value, transcript = null, showErrorToast = true) {
        try {
            const result = executeOperation(currentEquation, { operation: opId, value });
            const newStep = {
                equation: result.newEquation,
                description: result.description,
                operation: opId,
                timestamp: Date.now(),
                transcript,
            };
            const newSteps = [...steps, newStep];
            setSteps(newSteps);
            setRedoStack([]);
            setCurrentEquation(result.newEquation);

            if (checkSolved(result.newEquation, currentProblem?.solution)) {
                setIsSolved(true);
                updateProgress(currentProblem?.id, true, newSteps.length);
                const solvedProblem = { problem: currentProblem, steps: newSteps, finalEquation: result.newEquation, timestamp: Date.now() };
                setSessionProblems(prev => {
                    const exists = prev.find(p => p.problem.id === currentProblem.id);
                    if (exists) return prev.map(p => p.problem.id === currentProblem.id ? solvedProblem : p);
                    return [...prev, solvedProblem];
                });
            }
            return true;
        } catch (error) {
            console.error('Manual Op Error (will retry via Gemini if from voice/text):', error);
            if (showErrorToast) toast.error('Could not perform operation. Check your input.');
            return false;
        }
    }

    // ── Explicit solve (SolveModal / DrawSolve) ───────────────────────────────

    function handleExplicitSolve(value, explanation, transcript = null) {
        if (!currentProblem) return;

        // Non-solve problem types: trust value directly
        if (currentProblem.operationType && currentProblem.operationType !== 'solve') {
            const finalEquation = String(value);
            const newStep = { equation: finalEquation, description: explanation || `Final answer: ${value}`, operation: currentProblem.operationType, timestamp: Date.now() };
            const newSteps = [...steps, newStep];
            setSteps(newSteps);
            setCurrentEquation(finalEquation);
            setShowSolveModal(false);
            setIsSolved(true);
            updateProgress(currentProblem.id, true, newSteps.length);
            const solvedProblem = { problem: currentProblem, steps: newSteps, finalEquation, timestamp: Date.now() };
            setSessionProblems(prev => {
                const exists = prev.find(p => p.problem.id === currentProblem.id);
                if (exists) return prev.map(p => p.problem.id === currentProblem.id ? solvedProblem : p);
                return [...prev, solvedProblem];
            });
            return;
        }

        let userValue;
        try {
            userValue = math.evaluate(String(value));
        } catch {
            toast.error('Invalid number or expression.');
            return;
        }

        let isCorrect = false;
        const variable = currentProblem.variable || detectVariable(currentProblem.initialEquation);

        if (currentProblem.solution !== null && currentProblem.solution !== undefined) {
            isCorrect = Math.abs(userValue - currentProblem.solution) < 0.01;
        } else {
            try {
                const origEquation = currentProblem.initialEquation;
                const sides = origEquation.split('=');
                if (sides.length === 2) {
                    const scope = { [variable]: userValue };
                    const cleanSide = s => s.trim().replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/');
                    isCorrect = Math.abs(math.evaluate(cleanSide(sides[0]), scope) - math.evaluate(cleanSide(sides[1]), scope)) < 0.01;
                }
            } catch {
                try {
                    const curSides = currentEquation.split('=');
                    if (curSides.length === 2) {
                        const scope = { [variable]: userValue };
                        isCorrect = Math.abs(
                            math.evaluate(curSides[0].trim().replace(/−/g, '-'), scope) -
                            math.evaluate(curSides[1].trim().replace(/−/g, '-'), scope)
                        ) < 0.01;
                    }
                } catch {
                    if (checkSolved(`${variable} = ${value}`, null)) {
                        isCorrect = true;
                    } else {
                        toast.warning('Could not verify. Try using the step-by-step tools to reach the answer.');
                        return;
                    }
                }
            }
        }

        if (isCorrect) {
            const finalEquation = `${variable} = ${value}`;
            const newStep = { equation: finalEquation, description: explanation ? `Solved: ${explanation}` : 'Solved explicitly', operation: 'solve', timestamp: Date.now(), transcript };
            const newSteps = [...steps, newStep];
            setSteps(newSteps);
            setCurrentEquation(finalEquation);
            setShowSolveModal(false);
            setIsSolved(true);
            updateProgress(currentProblem.id, true, newSteps.length);
            const solvedProblem = { problem: currentProblem, steps: newSteps, finalEquation, timestamp: Date.now() };
            setSessionProblems(prev => {
                const exists = prev.find(p => p.problem.id === currentProblem.id);
                if (exists) return prev.map(p => p.problem.id === currentProblem.id ? solvedProblem : p);
                return [...prev, solvedProblem];
            });
        } else {
            toast.error("That doesn't seem right. Try checking your work.");
        }
    }

    const handleDrawSolve = (equation, explanation) => {
        handleExplicitSolve(equation, explanation);
        setShowDrawSolveModal(false);
    };

    // ── Text / Voice command handler ──────────────────────────────────────────

    async function handleCommand(commandText) {
        if (!commandText) return;

        // Word problem setup mode
        if (currentEquation === '?') {
            const newStep = { equation: commandText.trim(), description: 'Set up equation', operation: 'setup', timestamp: Date.now() };
            setSteps(prev => [...prev, newStep]);
            setCurrentEquation(commandText.trim());
            return;
        }

        const lower = commandText.trim().toLowerCase();

        // Tier 1: Try local regex → local mathjs engine
        const parsed = parseCommandToOperation(lower);
        if (parsed) {
            const succeeded = handleManualOperation(parsed.opId, parsed.opValue, null, false);
            if (succeeded) return;
            // else: local engine failed silently → fall through to Gemini
        }

        // Explicit equation entry (contains =)
        if (commandText.includes('=')) {
            const eqParts = commandText.split('=').map(s => s.trim());
            if (eqParts.length === 2 && eqParts[1]) {
                handleExplicitSolve(eqParts[1], `Entered: ${commandText}`);
            }
            return;
        }

        // Tier 2: Gemini natural language fallback
        setIsProcessing(true);
        try {
            const { executeMathStep } = await import('../services/geminiService');
            const result = await executeMathStep({ equation: currentEquation }, commandText, currentProblem?.type || 'linear_equation');

            if (result.isValid) {
                const newStep = {
                    equation: result.newState.equation || result.newState,
                    description: result.explanation,
                    operation: 'command',
                    timestamp: Date.now(),
                };
                const newSteps = [...steps, newStep];
                setSteps(newSteps);
                setCurrentEquation(newStep.equation);

                if (result.isSolved || checkSolved(newStep.equation, currentProblem?.solution)) {
                    setIsSolved(true);
                    updateProgress(currentProblem?.id, true, newSteps.length);
                    if (currentProblem) {
                        const solvedProblem = { problem: currentProblem, steps: newSteps, finalEquation: newStep.equation, timestamp: Date.now() };
                        setSessionProblems(prev => {
                            const exists = prev.find(p => p.problem.id === currentProblem.id);
                            if (exists) return prev.map(p => p.problem.id === currentProblem.id ? solvedProblem : p);
                            return [...prev, solvedProblem];
                        });
                    }
                }
            } else {
                toast.error("I couldn't understand that command. Try rephrasing.");
            }
        } catch (error) {
            console.error('Command Error:', error);
            toast.error('Something went wrong executing that command.');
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
                    console.error(error);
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

        if (intent.action === 'custom' || intent.action === 'analyze-file') {
            const inputData = intent.initialValue || intent.fileData || '';
            const lines = inputData.split(/\n/).map(l => l.trim()).filter(l => l.length > 0);

            if (lines.length > 1 && intent.skipModal) {
                const problems = lines.map(line => createCustomProblem(line));
                setProblemQueue(problems.slice(1));
                loadProblem(problems[0]);
                return;
            }

            if (intent.action === 'custom') {
                if (intent.skipModal && intent.initialValue) {
                    const potentialMulti = intent.initialValue.split('\n').filter(l => l.trim().length > 0);
                    if (potentialMulti.length > 1) {
                        const problems = potentialMulti.map(l => createCustomProblem(l, { operationType: intent.operationType, fullText: intent.fullText }));
                        setProblemQueue(problems.slice(1));
                        loadProblem(problems[0]);
                        return;
                    }
                    const problem = createCustomProblem(intent.initialValue, {
                        operationType: intent.operationType,
                        fullText: intent.fullText,
                        type: intent.problemType === 'word_problem' ? 'word' : undefined,
                    });
                    loadProblem(problem);
                } else {
                    setInitialCustomValue(intent.initialValue || '');
                    setInitialCustomMode('type');
                    setShowCustomProblem(true);
                }
            } else if (intent.action === 'analyze-file') {
                if (intent.mimeType === 'text/plain') {
                    setInitialCustomValue(intent.fileData || '');
                    setInitialCustomMode('type');
                    setShowCustomProblem(true);
                    return;
                }
                setIsProcessing(true);
                try {
                    const equationsText = await extractEquation(intent.fileData, intent.mimeType);
                    const equations = equationsText.split('\n').map(l => l.trim()).filter(l => l.length > 0);
                    if (equations.length > 1) {
                        const problems = equations.map(eq => createCustomProblem(eq));
                        setProblemQueue(problems.slice(1));
                        loadProblem(problems[0]);
                        toast.info(`Loaded ${equations.length} problems from file`);
                    } else {
                        setInitialCustomValue(equations[0] || '');
                        setShowCustomProblem(true);
                    }
                } catch (error) {
                    toast.error('Could not analyze file. Please try again or type manually.');
                    console.error(error);
                    setInitialCustomValue('');
                    setShowCustomProblem(true);
                } finally {
                    setIsProcessing(false);
                }
            }
        } else if (intent.action === 'draw') {
            setInitialCustomValue('');
            setInitialCustomMode('draw');
            setShowCustomProblem(true);
        } else if (intent.action === 'magic') {
            setIsProcessing(true);
            import('../services/geminiService').then(async ({ generateMathProblem }) => {
                try {
                    const trimmed = intent.query.trim();
                    const hasMathChars = /[\d=<>+\-*/^()]/.test(trimmed);
                    const isEquation = trimmed.includes('=') && hasMathChars;
                    const isMathExpression = hasMathChars && /^[\d\w\s+\-*/^().]+$/.test(trimmed) && trimmed.length < 30;

                    if (isEquation || isMathExpression) {
                        handleSetupComplete({ action: 'custom', initialValue: trimmed, skipModal: true, operationType: trimmed.includes('=') ? 'solve' : 'simplify' });
                        setIsProcessing(false);
                        return;
                    }
                    const problem = await generateMathProblem(intent.query);
                    if (problem.id?.startsWith('fallback-')) {
                        toast.info('AI unavailable — loaded a practice problem instead', 4000);
                    }
                    loadProblem(problem);
                } catch (err) {
                    console.error('AI Gen Error:', err);
                    toast.error('Could not generate problem. Please try again.');
                } finally {
                    setIsProcessing(false);
                }
            });
        } else if (intent.course) {
            const problem = generateProblem(intent.course, intent.unit, intent.subtopic);
            loadProblem(problem);
        }
    }

    // ── Misc ──────────────────────────────────────────────────────────────────

    function handleHint() {
        if (!currentProblem) return;
        const hints = currentProblem.hints || ['Try to isolate the variable.', 'Check your arithmetic.'];
        toast.info(`💡 Hint: ${hints[Math.floor(Math.random() * hints.length)]}`, 5000);
    }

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
        showSolveModal, setShowSolveModal,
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
        handleManualOperation, handleExplicitSolve, handleDrawSolve,
        undoLastStep, redoStep, resetProblem,
        handleNextProblem, handlePrevProblem,
        handleManualComplete, handleFinishSession,
        handleResumeSession, handleDiscardSession,
        handleHint, togglePinnedOp,
        setProblemQueue,
    };
}
