import { useState, useEffect, useRef } from 'react'
import { Moon, Sun, PlusCircle, Type, BookOpen, ArrowLeft, GraduationCap } from 'lucide-react'
import ProblemDisplay from './components/ProblemDisplay/ProblemDisplay'
import StepsDisplay from './components/StepsDisplay/StepsDisplay'
import OperationPanel, { OPERATIONS } from "./components/OperationPanel/OperationPanel";
import CustomProblemModal from './components/CustomProblem/CustomProblemModal'
import GraphDisplay from './components/GraphDisplay/GraphDisplay'
import SessionSetupModal from './components/SessionSetup/SessionSetupModal'
import CompletionModal from './components/CompletionModal/CompletionModal'
import SolveModal from './components/SolveModal/SolveModal'
import DrawSolveModal from './components/DrawSolveModal/DrawSolveModal'
import SettingsModal from './components/SettingsModal/SettingsModal'
import AboutModal from './components/AboutModal/AboutModal'
import CommandBar from './components/CommandBar/CommandBar'
import FocusGuard from './components/FocusMode/FocusGuard'
import VisualDisplay from './components/VisualDisplay/VisualDisplay';
import { executeOperation, checkSolved } from './services/equationSolver'
import { transcribeAudio } from './services/operationParser'
import { generateProblem } from './services/problemGenerator'
import { generateSessionPDF } from './services/SessionManager'
import { useAudioRecorder } from './utils/useAudioRecorder'
import { updateProgress } from './utils/progressTracker'
import { useDarkMode } from './utils/useDarkMode'
import { useToast } from './context/ToastContext'
import { useKeyboardShortcuts } from './utils/useKeyboardShortcuts'
import { useOnlineStatus } from './utils/useOnlineStatus'
import { useSessionPersistence } from './utils/useSessionPersistence'
import { loadSession, clearSession, hasActiveSession } from './utils/sessionStorage'

import { speakText } from './services/ttsService'
import { extractEquation } from './services/ocrService'
import * as math from 'mathjs' // Re-enabling mathjs
import './App.css'

import ReferencePanel from './components/ReferencePanel/ReferencePanel' // [NEW]
import ModeSelector from './components/ModeSelector/ModeSelector'
import CleanupMode from './components/CleanupMode/CleanupMode'
import GridMode from './components/GridMode/GridMode'
import ExportOptionsModal from './components/ExportOptions/ExportOptionsModal'
import ReloadPrompt from './components/ReloadPrompt/ReloadPrompt'
import OfflineIndicator from './components/OfflineIndicator/OfflineIndicator'
import ResumeSessionModal from './components/ResumeSessionModal/ResumeSessionModal'
import TutorModal from './components/Tutor/TutorModal'
import { Analytics } from '@vercel/analytics/react'


function App() {
  // --- State ---
  const [activeMode, setActiveMode] = useState(null); // null | 'cleanup' | 'solver'
  const [currentProblem, setCurrentProblem] = useState(null);
  const [problemQueue, setProblemQueue] = useState([]);
  const [steps, setSteps] = useState([]);
  const [redoStack, setRedoStack] = useState([]);

  // Ref to track queue for event handlers to avoid stale closures
  const queueRef = useRef(problemQueue);
  useEffect(() => {
    queueRef.current = problemQueue;
  }, [problemQueue]);

  // Force refresh check
  const [currentEquation, setCurrentEquation] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  // State for new features
  const [showSettings, setShowSettings] = useState(false);
  const [showRefPanel, setShowRefPanel] = useState(false); // [NEW] Reference Panel
  const [visualSettings, setVisualSettings] = useState({
    useDyslexicFont: false,
    lineHeight: 1.5,
    syntaxHighlighting: false,
    backgroundStyle: 'plain',
    showScratchSpace: false
  });

  // UI Visibility State
  const [showOperationPanel, setShowOperationPanel] = useState(false);
  const [showCustomProblem, setShowCustomProblem] = useState(false);
  const [showDrawSolveModal, setShowDrawSolveModal] = useState(false);
  const [showSolveModal, setShowSolveModal] = useState(false);
  const [showSessionSetup, setShowSessionSetup] = useState(true);
  const [showCompletionModal, setShowCompletionModal] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [pinnedOps, setPinnedOps] = useState(() => {
    try { return JSON.parse(localStorage.getItem('pinnedOps')) || []; }
    catch { return []; }
  });
  const [showSessionSummary, setShowSessionSummary] = useState(false);
  const [showTutor, setShowTutor] = useState(false);

  // Session/Problem State
  const [isSolved, setIsSolved] = useState(false);
  const [viewMode, setViewMode] = useState('steps'); // 'steps' or 'graph'
  const [sessionProblems, setSessionProblems] = useState([]);
  const [problemHistory, setProblemHistory] = useState([]); // stack of {problem, steps, equation, isSolved} for back-navigation
  const [studentName, setStudentName] = useState(() => localStorage.getItem("studentName") || "");

  // Custom Problem Pre-fill State
  const [initialCustomValue, setInitialCustomValue] = useState("");
  const [initialCustomMode, setInitialCustomMode] = useState("type");

  // Voice/Audio State
  // (removed pendingVoiceCommand - voice now uses same pipeline as text)

  // Session Resume State
  const [showResumeModal, setShowResumeModal] = useState(false);
  const [savedSession, setSavedSession] = useState(null);

  // Custom Hooks
  const { isDarkMode, toggleDarkMode } = useDarkMode();
  const { isRecording, startRecording, stopRecording } = useAudioRecorder();
  const toast = useToast();
  const isOnline = useOnlineStatus();

  // Keyboard shortcuts
  useKeyboardShortcuts([
    { key: 'z', ctrl: true, shift: false, alt: false, action: () => undoLastStep() },
    { key: 'y', ctrl: true, shift: false, alt: false, action: () => redoStep() },
    { key: 'z', ctrl: true, shift: true, alt: false, action: () => redoStep() },
    { key: 's', ctrl: true, shift: false, alt: false, action: () => setShowSettings(true) },
    { key: 'n', ctrl: true, shift: false, alt: false, action: () => handleNextProblem() },
    { key: 'p', ctrl: true, shift: false, alt: false, action: () => handlePrevProblem() },
  ]);

  // Check for saved session on mount (only in solver mode)
  useEffect(() => {
    if (activeMode === 'solver' && hasActiveSession() && !currentProblem) {
      const session = loadSession();
      if (session) {
        setSavedSession(session);
        setShowResumeModal(true);
      }
    }
  }, [activeMode]); // Only run when mode changes

  // Auto-save session state (only in solver mode with active problem)
  const sessionState = activeMode === 'solver' && currentProblem ? {
    currentProblem,
    problemQueue,
    steps,
    redoStack,
    currentEquation,
    sessionProblems,
    problemHistory,
    isSolved,
    visualSettings
  } : null;

  useSessionPersistence(sessionState, activeMode === 'solver' && !!currentProblem);

  // Session resume handlers
  const handleResumeSession = () => {
    if (!savedSession) return;

    // Restore state from saved session
    setCurrentProblem(savedSession.currentProblem);
    setProblemQueue(savedSession.problemQueue || []);
    setSteps(savedSession.steps || []);
    setRedoStack(savedSession.redoStack || []);
    setCurrentEquation(savedSession.currentEquation || '');
    setSessionProblems(savedSession.sessionProblems || []);
    setProblemHistory(savedSession.problemHistory || []);
    setIsSolved(savedSession.isSolved || false);
    if (savedSession.visualSettings) {
      setVisualSettings(savedSession.visualSettings);
    }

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

  // --- Helpers ---

  function detectVariable(equation) {
    if (!equation) return 'x';
    const knownNonVars = new Set(['e', 'i', 'f', 'g']);
    const varMatches = [];
    // Match single letters that look like variables (not inside function names)
    const regex = /\b([a-z])\b(?!\s*\()/gi;
    let m;
    while ((m = regex.exec(equation)) !== null) {
      const letter = m[1].toLowerCase();
      if (!knownNonVars.has(letter)) {
        varMatches.push(letter);
      }
    }
    // Prefer x, y, z, then first found
    for (const pref of ['x', 'y', 'z', 'n', 'a', 'b', 'c']) {
      if (varMatches.includes(pref)) return pref;
    }
    return varMatches[0] || 'x';
  }

  // --- Handlers ---

  function loadProblem(problem) {
    // Auto-detect variable if not set
    if (!problem.variable) {
      problem.variable = detectVariable(problem.initialEquation);
    }
    setCurrentProblem(problem);
    setCurrentEquation(problem.initialEquation);
    setSteps([]);
    setIsSolved(false);
    setShowCustomProblem(false);
    setShowCompletionModal(false);
    setShowOperationPanel(false);
    setShowSolveModal(false);
  }

  // --- Multi-Problem Queue Logic ---
  function saveCurrentToSession() {
    if (!currentProblem) return;
    const entry = {
      problem: currentProblem,
      steps: steps,
      finalEquation: currentEquation || currentProblem.initialEquation,
      timestamp: Date.now()
    };
    setSessionProblems(prev => {
      const exists = prev.find(p => p.problem.id === currentProblem.id);
      if (exists) return prev.map(p => p.problem.id === currentProblem.id ? entry : p);
      return [...prev, entry];
    });
  }

  function handleNextProblem() {
    const queue = queueRef.current;

    // Save current problem to session report (whether solved or not)
    saveCurrentToSession();

    // Save current problem to history stack for back-navigation
    if (currentProblem) {
      setProblemHistory(h => [...h, {
        problem: currentProblem,
        steps: steps,
        equation: currentEquation,
        isSolved: isSolved
      }]);
    }

    if (queue.length > 0) {
      const nextProblem = queue[0];
      const remaining = queue.slice(1);
      setProblemQueue(remaining);
      loadProblem(nextProblem);
    } else {
      // Default behavior: New random/custom
      setShowCompletionModal(false);
      setIsSolved(false);
      setSteps([]);
      setCurrentProblem(null);
      setCurrentEquation("");
      setShowSessionSetup(true);
    }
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
    const problemText = options.fullText || defaultText;

    return {
      id: `custom-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      topic: "Custom",
      subtopic: "User Entry",
      difficulty: "custom",
      problemText: problemText,
      initialEquation: equation,
      operationType: operationType,
      type: options.type || (options.fullText ? 'word' : 'equation'),
      solution: null
    };
  }

  async function handleSetupComplete(intent) {
    setShowSessionSetup(false);
    if (intent && intent.action === "cancel") {
      // If no problem is loaded, go back to home (otherwise the useEffect re-opens the modal)
      if (!currentProblem) {
        setActiveMode(null);
      }
      return;
    }

    if (intent && intent.studentName) {
      setStudentName(intent.studentName);
    }

    if (intent) {
      if (intent.action === "custom" || intent.action === "analyze-file") {
        let inputData = intent.initialValue || intent.fileData || "";

        // Multi-Problem Detection (Simple Heuristic: split by newlines)
        // If input has multiple lines that look like equations, queue them.
        const lines = inputData.split(/\n/).map(l => l.trim()).filter(l => l.length > 0);

        if (lines.length > 1 && intent.skipModal) {
          // Queue Mode
          const problems = lines.map(line => createCustomProblem(line));
          const first = problems[0];
          const rest = problems.slice(1);

          setProblemQueue(rest);
          loadProblem(first);
          return;
        }

        // ... existing logic for single problem ...
        if (intent.action === "custom") {
          // Redundancy Fix: If we have confident input (equation, expression, or word problem), load directly
          if (intent.skipModal && intent.initialValue) {
            // Check for multiple equations separated by newline in the "initialValue" too
            const potentialMulti = intent.initialValue.split('\n').filter(l => l.trim().length > 0);
            if (potentialMulti.length > 1) {
              const problems = potentialMulti.map(l => createCustomProblem(l, {
                operationType: intent.operationType,
                fullText: intent.fullText
              }));
              setProblemQueue(problems.slice(1));
              loadProblem(problems[0]);
              return;
            }
            const problem = createCustomProblem(intent.initialValue, {
              operationType: intent.operationType,
              fullText: intent.fullText,
              type: intent.problemType === 'word_problem' ? 'word' : undefined
            });
            loadProblem(problem);
          } else {
            setInitialCustomValue(intent.initialValue || "");
            setInitialCustomMode("type");
            setShowCustomProblem(true);
          }
        } else if (intent.action === "analyze-file") {
          // ... file handling ...
          if (intent.mimeType === 'text/plain') {
            // If it's a huge block of text, try to split
            const lines = intent.fileData.split('\n').filter(l => l.trim());
            if (lines.length > 1) {
              // Ask user? For now, just load first and queue rest if they look like math
              // Simplified: Just pre-fill modal for single problem to be safe, 
              // OR we could implement a "Parse Queue" modal. 
              // Sticking to single for text upload to allow editing, UNLESS explicit multi-problem intent
            }

            setInitialCustomValue(intent.fileData || "");
            setInitialCustomMode("type");
            setShowCustomProblem(true);
            return;
          }

          setIsProcessing(true);
          try {
            const equationsText = await extractEquation(intent.fileData, intent.mimeType);

            // Split by newlines and filter empty lines
            const equations = equationsText.split('\n')
              .map(l => l.trim())
              .filter(l => l.length > 0);

            if (equations.length > 1) {
              const problems = equations.map(eq => createCustomProblem(eq));
              setProblemQueue(problems.slice(1));
              loadProblem(problems[0]);

              // Show toast
              const toast = document.createElement('div');
              toast.className = 'voice-toast';
              toast.textContent = `Loaded ${equations.length} problems from file`;
              document.body.appendChild(toast);
              setTimeout(() => toast.remove(), 3000);
            } else {
              setInitialCustomValue(equations[0] || "");
              setShowCustomProblem(true);
            }
          } catch (error) {
            toast.error("Could not analyze file. Please try again or type manually.");
            console.error(error);
            setInitialCustomValue("");
            setShowCustomProblem(true);
          } finally {
            setIsProcessing(false);
          }
        }
      } else if (intent.action === "draw") {
        setInitialCustomValue("");
        setInitialCustomMode("draw");
        setShowCustomProblem(true);
      } else if (intent.action === "magic") {
        setIsProcessing(true);

        // Dynamic import for Gemini Service
        import('./services/geminiService').then(async ({ generateMathProblem }) => {
          try {
            // Detect if query is a direct equation/expression (not a topic description)
            // Must contain digits or math operators to be considered math, not just words
            const trimmed = intent.query.trim();
            const hasMathChars = /[\d=<>+\-*/^()]/.test(trimmed);
            const isEquation = trimmed.includes('=') && hasMathChars;
            const isMathExpression = hasMathChars && /^[\d\w\s+\-*/^().]+$/.test(trimmed) && trimmed.length < 30;

            if (isEquation || isMathExpression) {
              handleSetupComplete({
                action: "custom",
                initialValue: trimmed,
                skipModal: true,
                operationType: trimmed.includes('=') ? 'solve' : 'simplify'
              });
              setIsProcessing(false);
              return;
            }

            // Call AI to generate a problem from the topic description
            const problem = await generateMathProblem(intent.query);
            if (problem.id && problem.id.startsWith('fallback-')) {
              // AI failed silently, show a toast so user knows
              const toast = document.createElement('div');
              toast.className = 'voice-toast';
              toast.textContent = 'AI unavailable -- loaded a practice problem instead';
              document.body.appendChild(toast);
              setTimeout(() => toast.remove(), 4000);
            }
            loadProblem(problem);
          } catch (err) {
            console.error("AI Gen Error:", err);
            toast.error("Could not generate problem. Please try again.");
          } finally {
            setIsProcessing(false);
          }
        });
      } else if (intent.course) {
        const problem = generateProblem(intent.course, intent.unit, intent.subtopic);
        loadProblem(problem);
      }
    }
  }

  // Apply Visual Settings
  useEffect(() => {
    document.body.classList.toggle('dyslexic-font', visualSettings.useDyslexicFont);
    document.body.style.lineHeight = visualSettings.lineHeight;
    document.documentElement.style.setProperty('--math-line-height', visualSettings.lineHeight);
    document.body.classList.toggle('no-syntax', !visualSettings.syntaxHighlighting);
  }, [visualSettings]);

  // Legacy hash routing removed.
  useEffect(() => {
    // Only auto-show setup when in solver mode
    if (activeMode === 'solver' && !currentProblem && !showSessionSetup && !problemQueue.length && !isProcessing) {
      setShowSessionSetup(true);
    }
  }, [activeMode, currentProblem, showSessionSetup, problemQueue, isProcessing]);

  async function handleVoiceStep() {
    if (isRecording) {
      setIsProcessing(true);
      const audioBlob = await stopRecording();

      if (audioBlob) {
        try {
          // Transcribe audio to text
          const transcription = await transcribeAudio(audioBlob);

          if (transcription.error || !transcription.text) {
            toast.error(transcription.error || "Could not transcribe audio.");
            setIsProcessing(false);
            return;
          }

          // Show what was heard — use info style so it doesn't visually clash with any error toast
          toast.info(`I heard: "${transcription.text}"`, 2000);

          // Use the same command pipeline as text input
          await handleCommand(transcription.text);

        } catch (error) {
          console.error(error);
          toast.error("Error processing voice command.");
        }
      }
      setIsProcessing(false);
    } else {
      const started = await startRecording();
      if (!started) {
        toast.error("Could not access microphone.");
      }
    }
  }

  function handleExplicitSolve(value, explanation, transcript = null) {
    if (!currentProblem) return;

    // For non-solve operations (simplify, evaluate, determine, factor), trust the value directly
    if (currentProblem.operationType && currentProblem.operationType !== 'solve') {
      const finalEquation = String(value);
      const newStep = {
        equation: finalEquation,
        description: explanation || `Final answer: ${value}`,
        operation: currentProblem.operationType,
        timestamp: Date.now()
      };
      const newSteps = [...steps, newStep];
      setSteps(newSteps);
      setCurrentEquation(finalEquation);
      setShowSolveModal(false);
      setIsSolved(true);
      updateProgress(currentProblem.id, true, newSteps.length);
      const solvedProblem = {
        problem: currentProblem,
        steps: newSteps,
        finalEquation: finalEquation,
        timestamp: Date.now()
      };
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
    } catch (e) {
      toast.error("Invalid number or expression.");
      return;
    }

    let isCorrect = false;
    const variable = currentProblem.variable || detectVariable(currentProblem.initialEquation);

    if (currentProblem.solution !== null && currentProblem.solution !== undefined) {
      isCorrect = Math.abs(userValue - currentProblem.solution) < 0.01;
    } else {
      // Custom problem — verify by substitution into the ORIGINAL equation
      try {
        const origEquation = currentProblem.initialEquation;
        const sides = origEquation.split('=');
        if (sides.length === 2) {
          const scope = { [variable]: userValue };
          // Clean up math notation for evaluation
          const cleanSide = (s) => s.trim()
            .replace(/−/g, '-')
            .replace(/×/g, '*')
            .replace(/÷/g, '/');

          const leftVal = math.evaluate(cleanSide(sides[0]), scope);
          const rightVal = math.evaluate(cleanSide(sides[1]), scope);

          isCorrect = Math.abs(leftVal - rightVal) < 0.01;
        }
      } catch (err) {
        console.error("Verification error:", err);
        // If we can't verify via substitution, try current equation state
        try {
          const curSides = currentEquation.split('=');
          if (curSides.length === 2) {
            const scope = { [variable]: userValue };
            const leftVal = math.evaluate(curSides[0].trim().replace(/−/g, '-'), scope);
            const rightVal = math.evaluate(curSides[1].trim().replace(/−/g, '-'), scope);
            isCorrect = Math.abs(leftVal - rightVal) < 0.01;
          }
        } catch {
          // Last resort: if already in var=number form, check directly
          const finalCheck = `${variable} = ${value}`;
          if (checkSolved(finalCheck, null)) {
            isCorrect = true;
          } else {
            toast.warning("Could not verify. Try using the step-by-step tools to reach the answer.");
            return;
          }
        }
      }
    }

    if (isCorrect) {
      const finalEquation = `${variable} = ${value}`;
      const newStep = {
        equation: finalEquation,
        description: explanation ? `Solved: ${explanation}` : "Solved explicitly",
        operation: "solve",
        operations: "solve",
        timestamp: Date.now(),
        transcript: transcript
      };

      const newSteps = [...steps, newStep];
      setSteps(newSteps);
      setCurrentEquation(finalEquation);
      setShowSolveModal(false);

      setIsSolved(true);
      updateProgress(currentProblem.id, true, newSteps.length);

      const solvedProblem = {
        problem: currentProblem,
        steps: newSteps,
        finalEquation: finalEquation,
        timestamp: Date.now()
      };
      setSessionProblems(prev => {
        const exists = prev.find(p => p.problem.id === currentProblem.id);
        if (exists) return prev.map(p => p.problem.id === currentProblem.id ? solvedProblem : p);
        return [...prev, solvedProblem];
      });
      // setShowCompletionModal(true); // User requested manual only
    } else {
      toast.error(`That doesn't seem right. Try checking your work.`);
    }
  }


  async function handleCommand(commandText) {
    if (!commandText) return;

    // Word problem equation setup: if current equation is "?", student is entering their equation
    if (currentEquation === '?') {
      const newStep = {
        equation: commandText.trim(),
        description: 'Set up equation',
        operation: 'setup',
        timestamp: Date.now()
      };
      setSteps(prev => [...prev, newStep]);
      setCurrentEquation(commandText.trim());
      return;
    }

    const lower = commandText.trim().toLowerCase();

    // ── Local pre-parser: try fast local execution first ──────────────────────
    // These attempt the local mathjs engine. If the local engine throws
    // (e.g. can't parse a decimal, unexpected term, complex expression),
    // we fall through to the Gemini path below instead of dead-ending.

    let localOpId = null;
    let localOpValue = null;

    if (/^distribute/i.test(lower)) { localOpId = 'distribute'; localOpValue = null; }
    else if (/^combine/i.test(lower)) { localOpId = 'combine_like_terms'; localOpValue = null; }
    else if (/^simplify/i.test(lower)) { localOpId = 'simplify'; localOpValue = null; }
    else if (/^factor/i.test(lower)) { localOpId = 'factor'; localOpValue = null; }
    else if (/^expand/i.test(lower)) { localOpId = 'expand'; localOpValue = null; }
    else {
      const divMatch = lower.match(/^(?:divide|div)\s+(?:both\s+sides\s+)?by\s+(.+)$/);
      if (divMatch) { localOpId = 'divide_both_sides'; localOpValue = divMatch[1].trim(); }
    }
    if (!localOpId) {
      const mulMatch = lower.match(/^(?:multiply|mul)\s+(?:both\s+sides\s+)?by\s+(.+)$/);
      if (mulMatch) { localOpId = 'multiply_both_sides'; localOpValue = mulMatch[1].trim(); }
    }
    if (!localOpId) {
      const addMatch = lower.match(/^add\s+(.+?)(?:\s+to\s+(?:both\s+sides)?)?$/);
      if (addMatch) { localOpId = 'add_both_sides'; localOpValue = addMatch[1].trim(); }
    }
    if (!localOpId) {
      const subMatch = lower.match(/^(?:subtract|sub)\s+(.+?)(?:\s+from\s+(?:both\s+sides)?)?$/);
      if (subMatch) { localOpId = 'subtract_both_sides'; localOpValue = subMatch[1].trim(); }
    }
    if (!localOpId) {
      if (/^square\s+root/i.test(lower)) { localOpId = 'sqrt_both_sides'; localOpValue = null; }
      else if (/^square/i.test(lower)) { localOpId = 'square_both_sides'; localOpValue = null; }
    }
    if (!localOpId) {
      const shortMatch = lower.match(/^(div|mul|add|sub)\s+(\S+)$/);
      if (shortMatch) {
        const opMap = { div: 'divide_both_sides', mul: 'multiply_both_sides', add: 'add_both_sides', sub: 'subtract_both_sides' };
        localOpId = opMap[shortMatch[1]];
        localOpValue = shortMatch[2];
      }
    }

    // If a local operation was matched, try it — but fall through to Gemini on failure
    if (localOpId) {
      const succeeded = handleManualOperation(localOpId, localOpValue, null, false);
      if (succeeded) return; // Local engine handled it, done
      // else: local engine failed silently → fall through to Gemini below
    }

    // Explicit equation entry (contains =) — extract value and solve
    if (commandText.includes('=')) {
      const eqParts = commandText.split('=').map(s => s.trim());
      if (eqParts.length === 2 && eqParts[1]) {
        handleExplicitSolve(eqParts[1], `Entered: ${commandText}`);
      }
      return;
    }

    // ── Fallback: send to Gemini for natural language interpretation ────────────
    setIsProcessing(true);
    try {
      const { executeMathStep } = await import('./services/geminiService');

      const result = await executeMathStep(
        { equation: currentEquation }, // Current state wrapper
        commandText,
        currentProblem?.type || 'linear_equation'
      );

      if (result.isValid) {
        const newStep = {
          equation: result.newState.equation || result.newState, // Handle both object and string return
          description: result.explanation,
          operation: 'command',
          timestamp: Date.now()
        };

        // Update State
        const newSteps = [...steps, newStep];
        setSteps(newSteps);
        setCurrentEquation(newStep.equation);

        // Check solved
        if (result.isSolved || checkSolved(newStep.equation, currentProblem?.solution)) {
          setIsSolved(true);
          updateProgress(currentProblem?.id, true, newSteps.length);

          if (currentProblem) {
            const solvedProblem = {
              problem: currentProblem,
              steps: newSteps,
              finalEquation: newStep.equation,
              timestamp: Date.now()
            };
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
      console.error("Command Error:", error);
      toast.error("Something went wrong executing that command.");
    } finally {
      setIsProcessing(false);
    }
  }

  function handleManualOperation(opId, value, transcript = null, showErrorToast = true) {
    // Direct local execution for buttons (Fast).
    // Returns true if the operation succeeded, false if it failed.
    // When called from handleCommand (voice/text), showErrorToast=false and a
    // false return causes handleCommand to fall through to the Gemini fallback.
    // When called from button clicks, showErrorToast=true (default) to inform the user.
    try {
      const operation = {
        operation: opId,
        value: value
      };

      const result = executeOperation(currentEquation, operation);

      const newStep = {
        equation: result.newEquation,
        description: result.description,
        operation: opId,
        timestamp: Date.now(),
        transcript: transcript
      };

      const newSteps = [...steps, newStep];
      setSteps(newSteps);
      setRedoStack([]); // clear redo whenever a new step is added
      setCurrentEquation(result.newEquation);

      if (checkSolved(result.newEquation, currentProblem?.solution)) {
        setIsSolved(true);
        updateProgress(currentProblem?.id, true, newSteps.length);

        const solvedProblem = {
          problem: currentProblem,
          steps: newSteps,
          finalEquation: result.newEquation,
          timestamp: Date.now()
        };
        setSessionProblems(prev => {
          const exists = prev.find(p => p.problem.id === currentProblem.id);
          if (exists) return prev.map(p => p.problem.id === currentProblem.id ? solvedProblem : p);
          return [...prev, solvedProblem];
        });
        // setShowCompletionModal(true); // User requested manual only
      }
      return true; // ← local engine succeeded
    } catch (error) {
      console.error("Manual Op Error (will retry via Gemini if from voice/text):", error);
      if (showErrorToast) {
        toast.error("Could not perform operation. Check your input.");
      }
      return false; // ← local engine failed, caller can try Gemini
    }
  }

  // New handler for draw-to-solve
  const handleDrawSolve = (equation, explanation) => {
    handleExplicitSolve(equation, explanation);
    setShowDrawSolveModal(false);
  };

  function undoLastStep() {
    if (steps.length === 0) return;
    const removed = steps[steps.length - 1];
    const newSteps = steps.slice(0, -1);
    setRedoStack(prev => [...prev, removed]);
    setSteps(newSteps);
    if (newSteps.length === 0) {
      setCurrentEquation(currentProblem.initialEquation);
    } else {
      setCurrentEquation(newSteps[newSteps.length - 1].equation);
    }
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
    // Re-check solved state after redo
    if (checkSolved(next.equation, currentProblem?.solution)) {
      setIsSolved(true);
    }
  }

  function resetProblem() {
    if (confirm("Are you sure you want to start over?")) {
      setSteps([]);
      setCurrentEquation(currentProblem.initialEquation);
      setIsSolved(false);
      setShowCompletionModal(false);
    }
  }

  // Duplicate handleNextProblem removed — the queue-aware version at line ~159 handles both cases

  function handleManualComplete() {
    // Save current problem to session (dedup by problem id)
    saveCurrentToSession();
    setIsSolved(true);
    setShowCompletionModal(true);
  }

  function handlePrevProblem() {
    if (problemHistory.length === 0) return;
    // Push current problem to front of queue
    if (currentProblem) {
      setProblemQueue(q => [currentProblem, ...q]);
    }
    // Pop last visited problem from history
    const history = [...problemHistory];
    const previous = history.pop();
    setProblemHistory(history);
    // Restore it
    setCurrentProblem(previous.problem);
    setSteps(previous.steps || []);
    setCurrentEquation(previous.equation || previous.problem.initialEquation);
    setIsSolved(previous.isSolved || false);
    setShowCompletionModal(false);
  }

  function handleFinishSession(explanation, topic = '') {
    // If there's an explanation, attach it to the last problem in the session
    if (explanation && sessionProblems.length > 0) {
      const updatedProblems = [...sessionProblems];
      updatedProblems[updatedProblems.length - 1].explanation = explanation;
      generateSessionPDF(updatedProblems, studentName, topic, visualSettings);
    } else {
      generateSessionPDF(sessionProblems, studentName, topic, visualSettings);
    }
    setSessionProblems([]);
    setStudentName("");
    setShowCompletionModal(false);
    // Clear current problem before showing setup so the modal can render
    setCurrentProblem(null);
    setCurrentEquation("");
    setSteps([]);
    setIsSolved(false);
    setShowSessionSetup(true);
  }

  function handleHint() {
    if (!currentProblem) return;

    // Simple alert for now, or use a customized Toast/Modal
    const hints = currentProblem.hints || ["Try to isolate the variable.", "Check your arithmetic."];
    const randomHint = hints[Math.floor(Math.random() * hints.length)];
    toast.info(`💡 Hint: ${randomHint}`, 5000);
  }

  function togglePinnedOp(opId) {
    setPinnedOps(prev => {
      const next = prev.includes(opId)
        ? prev.filter(id => id !== opId)
        : [...prev, opId];
      localStorage.setItem('pinnedOps', JSON.stringify(next));
      return next;
    });
  }

  return (
    <div className={`app-container ${isDarkMode ? 'dark-mode' : ''} ${!isOnline ? 'offline' : ''}`}>
      <OfflineIndicator isOnline={isOnline} />
      {activeMode === null ? (
        /* ===== Landing Page ===== */
        <ModeSelector
          onSelectMode={setActiveMode}
          onShowAbout={() => setShowAbout(true)}
          isDarkMode={isDarkMode}
          toggleDarkMode={toggleDarkMode}
          studentName={studentName}
          onStudentNameChange={(name) => {
            setStudentName(name);
            localStorage.setItem("studentName", name);
          }}
        />
      ) : activeMode === 'cleanup' ? (
        /* ===== Mode 1: Clean Up My Work ===== */
        <>
          <header className="app-header">
            <div className="logo-section" onClick={() => setActiveMode(null)} title="Back to Home">
              <span className="logo-icon"><img src="/favicon.png" alt="DysgraphiMath" style={{ width: 36, height: 36, borderRadius: 8 }} /></span>
              <h1>DysgraphiMath</h1>
            </div>
            <div className="header-controls">
              <button className="theme-toggle" onClick={toggleDarkMode} title="Toggle Theme">
                {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <button className="nav-btn" onClick={() => setShowSettings(true)} title="Readability Settings"><Type size={16} /></button>
              <button className="nav-btn" onClick={() => setActiveMode(null)} title="Back to Home">
                <ArrowLeft size={16} /> Home
              </button>
            </div>
          </header>
          <main className="main-content-centered">
            <CleanupMode studentName={studentName} isOnline={isOnline} />
          </main>
        </>
      ) : activeMode === 'grid' ? (
        /* ===== Mode 3: Grid Paper ===== */
        <>
          <header className="app-header">
            <div className="logo-section" onClick={() => setActiveMode(null)} title="Back to Home">
              <span className="logo-icon"><img src="/favicon.png" alt="DysgraphiMath" style={{ width: 36, height: 36, borderRadius: 8 }} /></span>
              <h1>DysgraphiMath</h1>
            </div>
            <div className="header-controls">
              <button className="theme-toggle" onClick={toggleDarkMode} title="Toggle Theme">
                {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <button className="nav-btn" onClick={() => setShowSettings(true)} title="Readability Settings"><Type size={16} /></button>
              <button className="nav-btn" onClick={() => setActiveMode(null)} title="Back to Home">
                <ArrowLeft size={16} /> Home
              </button>
            </div>
          </header>
          <main className="main-content-centered">
            <GridMode studentName={studentName} isOnline={isOnline} />
          </main>
        </>
      ) : (
        /* ===== Mode 2: Solve Step-by-Step (existing solver) ===== */
        <>
          <header className="app-header">
            <div className="logo-section" onClick={() => setActiveMode(null)} title="Back to Home">
              <span className="logo-icon"><img src="/favicon.png" alt="DysgraphiMath" style={{ width: 36, height: 36, borderRadius: 8 }} /></span>
              <h1>DysgraphiMath</h1>
            </div>
            <div className="header-controls">
              {sessionProblems.length > 0 && (
                <button className="nav-btn session-badge" onClick={() => setShowSessionSummary(true)} title="End Session & Report">
                  <span style={{ fontWeight: 'bold' }}>{sessionProblems.length} Solved (End)</span>
                </button>
              )}
              <button className="theme-toggle" onClick={toggleDarkMode} title="Toggle Theme">
                {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <button className="nav-btn" onClick={() => setShowSettings(true)} title="Visual Settings"><Type size={16} /></button>
              <button className="nav-btn" onClick={() => {
                if (currentProblem) {
                  saveCurrentToSession();
                  setCurrentProblem(null);
                  setCurrentEquation("");
                  setSteps([]);
                  setIsSolved(false);
                  setShowCompletionModal(false);
                }
                setShowSessionSetup(true);
              }}><PlusCircle size={16} /> New Problem</button>
              <button className="nav-btn" onClick={() => setShowRefPanel(true)} title="Formula Sheet"><BookOpen size={16} /> Ref</button>
              <button className="nav-btn" onClick={() => setShowTutor(true)} title="AI Math Tutor"><GraduationCap size={16} /> Tutor</button>
              <button className="nav-btn" onClick={() => setActiveMode(null)} title="Back to Home">
                <ArrowLeft size={16} /> Home
              </button>
            </div>
          </header>

          <SolveModal
            isOpen={showSolveModal}
            onClose={() => setShowSolveModal(false)}
            onSolve={handleExplicitSolve}
            problem={currentProblem}
          />

          <DrawSolveModal
            isOpen={showDrawSolveModal}
            onClose={() => setShowDrawSolveModal(false)}
            onSolve={handleDrawSolve}
            currentEquation={currentEquation}
          />

          {showCompletionModal && (
            <CompletionModal
              problems={sessionProblems}
              onNextProblem={handleNextProblem}
              onFinishSession={handleFinishSession}
              onNext={handleNextProblem}
              onFinish={handleFinishSession}
              onClose={() => setShowCompletionModal(false)}
              studentName={studentName}
              setStudentName={setStudentName}
            />
          )}

          <main className="main-content-centered">
            {currentProblem ? (
              <div className="workspace">
                <ProblemDisplay
                  problem={currentProblem}
                  isSolved={isSolved}
                  viewMode={viewMode}
                  onToggleView={() => setViewMode(viewMode === 'steps' ? 'graph' : 'steps')}
                  onSpeakProblem={() => speakText(currentProblem?.text)}
                />

                {problemQueue.length > 0 && (
                  <div className="queue-indicator" style={{
                    marginBottom: '1rem',
                    padding: '0.5rem',
                    background: '#e9ecef',
                    borderRadius: '8px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '0.9rem',
                    color: '#495057'
                  }}>
                    <span><strong>Next up:</strong> {problemQueue.length} problem{problemQueue.length !== 1 ? 's' : ''} remaining</span>
                    <button
                      onClick={() => {
                        if (confirm("Skip current problem?")) {
                          saveCurrentToSession();
                          const next = problemQueue[0];
                          setProblemQueue(prev => prev.slice(1));
                          loadProblem(next);
                        }
                      }}
                      style={{
                        background: 'none',
                        border: '1px solid #ced4da',
                        borderRadius: '4px',
                        padding: '2px 8px',
                        cursor: 'pointer',
                        fontSize: '0.8rem'
                      }}
                    >
                      Skip →
                    </button>
                  </div>
                )}

                {(currentProblem.type === 'visual' || currentProblem.type === 'geometry') ? (
                  <VisualDisplay
                    problem={currentProblem}
                    onUpdate={() => { }}
                  />
                ) : (currentProblem.type === 'graphing' || viewMode === 'graph') ? (
                  <GraphDisplay
                    currentEquation={currentEquation}
                    history={steps}
                    problem={currentProblem}
                  />
                ) : (
                  <StepsDisplay
                    steps={steps}
                    currentEquation={currentEquation}
                    isSolved={isSolved}
                    problem={currentProblem}
                    visualSettings={visualSettings}
                    onOperation={handleManualOperation}
                    onEditStep={(index, field, value) => {
                      setSteps(prev => prev.map((s, i) =>
                        i === index ? { ...s, [field]: value } : s
                      ));
                    }}
                  />
                )}

                {isProcessing && <div className="processing-indicator">Processing...</div>}

                <CommandBar
                  onCommand={handleCommand}
                  onVoiceToggle={handleVoiceStep}
                  isRecording={isRecording}
                  isProcessing={isProcessing}
                  onDraw={() => setShowDrawSolveModal(true)}
                  onPhoto={() => { setInitialCustomValue(""); setInitialCustomMode("type"); setShowCustomProblem(true); }}
                  onShowOperations={() => setShowOperationPanel(true)}
                  onUndo={undoLastStep}
                  canUndo={steps.length > 0}
                  onRedo={redoStep}
                  canRedo={redoStack.length > 0}
                  onNext={handleNextProblem}
                  onPrev={handlePrevProblem}
                  onMarkSolved={handleManualComplete}
                  hasPrev={problemHistory.length > 0}
                  hasNext={problemQueue.length > 0}
                  isLikelySolved={currentEquation && (
                    /^[a-zA-Z]\s*=\s*-?\d+(\.\d+)?$/.test(currentEquation.replace(/\s+/g, ' '))
                    || (currentProblem?.operationType && currentProblem.operationType !== 'solve' && isSolved)
                  )}
                  onFinish={() => {
                    // Save current work to session before finishing (dedup)
                    saveCurrentToSession();
                    setShowSessionSummary(true);
                  }}
                  isOnline={isOnline}
                />
              </div>
            ) : (
              <div className="empty-workspace">
                {isProcessing ? (
                  <div className="empty-state-message">
                    <div className="processing-indicator" style={{ position: 'static', transform: 'none' }}>
                      Loading problems...
                    </div>
                  </div>
                ) : (
                  <div className="empty-state-message">
                    <img src="/favicon.png" alt="DysgraphiMath" className="empty-icon" style={{ width: 80, height: 80, borderRadius: 16 }} />
                    <h3>Ready to Math?</h3>
                    <button className="primary-btn" onClick={() => setShowSessionSetup(true)}>Start New Session</button>
                  </div>
                )}
              </div>
            )}
          </main>

          {showOperationPanel && (
            <OperationPanel
              onClose={() => setShowOperationPanel(false)}
              onOperation={handleManualOperation}
              pinnedOps={pinnedOps}
              onTogglePin={togglePinnedOp}
            />
          )}


          {showCustomProblem && (
            <CustomProblemModal
              initialValue={initialCustomValue}
              initialMode={initialCustomMode}
              onClose={() => {
                setShowCustomProblem(false);
                setInitialCustomValue("");
              }}
              onSubmit={(p) => {
                loadProblem(p);
                setShowCustomProblem(false);
              }}
            />
          )}

          {showSessionSetup && !currentProblem && (
            <SessionSetupModal
              onSetupComplete={handleSetupComplete}
              onClose={() => setShowSessionSetup(false)}
              isOnline={isOnline}
            />
          )}

          {showSessionSummary && (
            <ExportOptionsModal
              studentName={studentName}
              onExport={({ studentName: name, topic }) => {
                setStudentName(name);
                generateSessionPDF(sessionProblems, name, topic, visualSettings);
                setShowSessionSummary(false);
                setSessionProblems([]);
              }}
              onCancel={() => setShowSessionSummary(false)}
            />
          )}


          <FocusGuard />

          <ReferencePanel
            isOpen={showRefPanel}
            onClose={() => setShowRefPanel(false)}
            problem={currentProblem}
          />

          {showTutor && (
            <TutorModal
              problem={currentProblem}
              steps={steps}
              currentEquation={currentEquation}
              onClose={() => setShowTutor(false)}
            />
          )}
        </>
      )}

      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        settings={activeMode === 'solver' ? visualSettings : { useDyslexicFont: visualSettings.useDyslexicFont, lineHeight: visualSettings.lineHeight }}
        onUpdateSettings={(key, val) => setVisualSettings(prev => ({ ...prev, [key]: val }))}
      />

      {/* About modal renders at top level — accessible from landing page */}
      {showAbout && <AboutModal onClose={() => setShowAbout(false)} />}

      {/* Resume session modal */}
      {showResumeModal && savedSession && (
        <ResumeSessionModal
          session={savedSession}
          onResume={handleResumeSession}
          onDiscard={handleDiscardSession}
          onCancel={() => setShowResumeModal(false)}
        />
      )}

      <ReloadPrompt />
      <Analytics />
    </div>
  )
}

export default App
