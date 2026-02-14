import { useState, useEffect } from 'react'
import { Pencil, Moon, Sun, Sparkles, Library, Printer, Bot, NotebookPen, TrendingUp, PlusCircle, Info, Type, BookOpen, Lightbulb } from 'lucide-react'
import ProblemDisplay from './components/ProblemDisplay/ProblemDisplay'
import StepsDisplay from './components/StepsDisplay/StepsDisplay'
import ControlPanel from './components/ControlPanel/ControlPanel'
import OperationPanel from './components/OperationPanel/OperationPanel'
import QuickOpsBar from './components/QuickOpsBar/QuickOpsBar'
import ProblemLibrary from './components/ProblemLibrary/ProblemLibrary'
import TutorModal from './components/Tutor/TutorModal'
import CustomProblemModal from './components/CustomProblem/CustomProblemModal'
import GraphDisplay from './components/GraphDisplay/GraphDisplay'
import VoiceConfirmationModal from './components/VoiceConfirmation/VoiceConfirmationModal'
import SessionSetupModal from './components/SessionSetup/SessionSetupModal'
import CompletionModal from './components/CompletionModal/CompletionModal'
import SolveModal from './components/SolveModal/SolveModal'
import DrawSolveModal from './components/DrawSolveModal/DrawSolveModal'
import SettingsModal from './components/SettingsModal/SettingsModal'
import AboutModal from './components/AboutModal/AboutModal'
import FocusGuard from './components/FocusMode/FocusGuard'
import CoachingPanel from './components/CoachingPanel/CoachingPanel'
import VisualDisplay from './components/VisualDisplay/VisualDisplay';
import { executeOperation, checkSolved } from './services/equationSolver'
import { parseVoiceCommand } from './services/operationParser'
import { generateProblem } from './services/problemGenerator'
import { generateSessionPDF } from './services/SessionManager'
import { useAudioRecorder } from './utils/useAudioRecorder'
import { updateProgress } from './utils/progressTracker'
import problemBank from './data/problemBank.json'
import { useDarkMode } from './utils/useDarkMode'
import { generateBlankGridPDF, generateSolutionPDF } from './utils/pdfGenerator'
import { speakText } from './services/ttsService'
import { extractEquation } from './services/ocrService'
import * as math from 'mathjs' // Re-enabling mathjs
import './App.css'

import ReferencePanel from './components/ReferencePanel/ReferencePanel' // [NEW]

function App() {
  // --- State ---
  const [currentProblem, setCurrentProblem] = useState(null);
  const [problemQueue, setProblemQueue] = useState([]); // [NEW] Queue for multi-problem sets
  const [steps, setSteps] = useState([]);
  const [currentEquation, setCurrentEquation] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  // State for new features
  const [showSettings, setShowSettings] = useState(false);
  const [showRefPanel, setShowRefPanel] = useState(false); // [NEW] Reference Panel
  const [visualSettings, setVisualSettings] = useState({
    useDyslexicFont: false,
    lineHeight: 1.5,
    syntaxHighlighting: false,
    backgroundStyle: 'plain' // [NEW] plain, grid, dots
  });

  // UI Visibility State
  const [showOperationPanel, setShowOperationPanel] = useState(false);
  const [showLibrary, setShowLibrary] = useState(false);
  const [showTutor, setShowTutor] = useState(false);
  const [showCustomProblem, setShowCustomProblem] = useState(false);
  const [showDrawSolveModal, setShowDrawSolveModal] = useState(false);
  const [showSolveModal, setShowSolveModal] = useState(false);
  const [showSessionSetup, setShowSessionSetup] = useState(true);
  const [showCompletionModal, setShowCompletionModal] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [showCoaching, setShowCoaching] = useState(false);
  const [pinnedOps, setPinnedOps] = useState(() => {
    try { return JSON.parse(localStorage.getItem('pinnedOps')) || []; }
    catch { return []; }
  });
  const [showSessionSummary, setShowSessionSummary] = useState(false);

  // Session/Problem State
  const [isSolved, setIsSolved] = useState(false);
  const [viewMode, setViewMode] = useState('steps'); // 'steps' or 'graph'
  const [sessionProblems, setSessionProblems] = useState([]);
  const [studentName, setStudentName] = useState("");

  // Custom Problem Pre-fill State
  const [initialCustomValue, setInitialCustomValue] = useState("");
  const [initialCustomMode, setInitialCustomMode] = useState("type");

  // Voice/Audio State
  const [pendingVoiceCommand, setPendingVoiceCommand] = useState(null);

  // Custom Hooks
  const { isDarkMode, toggleDarkMode } = useDarkMode();
  const { isRecording, startRecording, stopRecording } = useAudioRecorder();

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
    setShowLibrary(false);
    setShowCustomProblem(false);
    setShowCompletionModal(false);
    setShowOperationPanel(false);
    setShowSolveModal(false);
  }

  // --- Multi-Problem Queue Logic ---
  const handleProblemComplete = () => {
    // 1. Add current to session history (handled by explicit solve usually, but ensure it's saved)
    const updatedSession = [...sessionProblems];
    // (Note: `handleExplicitSolve` already adds to sessionProblems. We just need to handle the UI flow here.)

    // 2. Check Queue
    if (problemQueue.length > 0) {
      if (confirm(`Problem Complete! Ready for the next problem? (${problemQueue.length} remaining)`)) {
        const nextProblem = problemQueue[0];
        const remaining = problemQueue.slice(1);
        setProblemQueue(remaining);
        loadProblem(nextProblem);
      } else {
        // User wants to pause/stop
        setShowCompletionModal(false);
        setShowSessionSetup(true);
      }
    } else {
      // Standard finish
      setShowCompletionModal(true);
    }
  };

  // Overwrite the specific "Next Problem" handler passed to CompletionModal
  function handleNextProblem() {
    if (problemQueue.length > 0) {
      const nextProblem = problemQueue[0];
      setProblemQueue(prev => prev.slice(1));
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

  function createCustomProblem(equation) {
    return {
      id: `custom-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      topic: "Custom",
      subtopic: "User Entry",
      difficulty: "custom",
      problemText: "Solve the equation:",
      initialEquation: equation,
      solution: null
    };
  }

  async function handleSetupComplete(intent) {
    console.log("handleSetupComplete called with intent:", intent); // DEBUG
    setShowSessionSetup(false);
    if (intent && intent.action === "cancel") return;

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
          // Redundancy Fix: If we have a confident equation (contains =), load directly
          if (intent.skipModal && intent.initialValue && intent.initialValue.includes('=')) {
            // Check for multiple equations separated by newline in the "initialValue" too
            const potentialMulti = intent.initialValue.split('\n').filter(l => l.trim().length > 0);
            if (potentialMulti.length > 1) {
              const problems = potentialMulti.map(l => createCustomProblem(l));
              setProblemQueue(problems.slice(1));
              loadProblem(problems[0]);
              return;
            }

            console.log("Skipping modal for custom problem"); // DEBUG
            const problem = createCustomProblem(intent.initialValue);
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
            alert("Could not analyze file. Please try again or type manually.");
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
      } else if (intent.action === "library") {
        setShowLibrary(true);
      } else if (intent.action === "magic") {
        // ... existing magic logic ...
        console.log("Action: magic", intent.query); // DEBUG
        setIsProcessing(true);

        // Dynamic import for Gemini Service
        import('./services/geminiService').then(async ({ generateMathProblem }) => {
          try {
            const isEquation = /[=<>]/.test(intent.query) || /^[\d\w\s\+\-\*\/]+$/.test(intent.query) && intent.query.length < 15;

            if (isEquation && intent.query.includes('=')) {
              handleSetupComplete({
                action: "custom",
                initialValue: intent.query,
                skipModal: true
              });
              setIsProcessing(false);
              return;
            }

            // Call AI
            const problem = await generateMathProblem(intent.query);
            loadProblem(problem);
          } catch (err) {
            console.error("AI Gen Error:", err);
            alert("Could not generate problem. Please try again.");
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
    document.body.style.fontFamily = visualSettings.useDyslexicFont ? 'OpenDyslexic, sans-serif' : '';
    document.body.style.lineHeight = visualSettings.lineHeight;
    // Syntax highlighting handled in components via context or prop (simplest is prop drill or just CSS class injection on body for global overrides?)
    // Actually, standard math display components need to respect this. 
    // For now, let's just apply the body classes.
    if (visualSettings.useDyslexicFont) {
      document.body.classList.add('dyslexic-font');
    } else {
      document.body.classList.remove('dyslexic-font');
    }

    document.documentElement.style.setProperty('--math-line-height', visualSettings.lineHeight);
  }, [visualSettings]);

  // Deep linking logic
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash;
      if (!hash || hash === '#/') {
        // Default loading logic if needed, or do nothing and show setup
        // But for this app, we might want to default to nothing if setup is shown
        // However, existing logic loaded a default problem. Keeping consistent.
        if (!showSessionSetup && !currentProblem) {
          const initialProblem = problemBank["Linear Equations"][0];
          setCurrentProblem(initialProblem);
          setCurrentEquation(initialProblem.initialEquation);
        }
        return;
      }

      const parts = decodeURIComponent(hash.slice(1)).split('/').filter(Boolean);

      if (parts[0] === 'library' && parts.length >= 2) {
        setShowSessionSetup(false);
        setShowLibrary(true);
      } else if (parts[0] === 'problem' && parts[1]) {
        const problemId = parts[1];
        const allProblems = Object.values(problemBank).flat();
        const found = allProblems.find(p => p.id === problemId);
        if (found) {
          setShowSessionSetup(false);
          loadProblem(found);
        } else {
          const initialProblem = problemBank["Linear Equations"][0];
          setCurrentProblem(initialProblem);
          setCurrentEquation(initialProblem.initialEquation);
        }
      } else if (parts[0] === 'custom' && parts[1]) {
        try {
          const decoded = atob(parts[1]);
          setShowSessionSetup(false);
          setInitialCustomValue(decoded);
          setShowCustomProblem(true);
        } catch {
          const initialProblem = problemBank["Linear Equations"][0];
          setCurrentProblem(initialProblem);
          setCurrentEquation(initialProblem.initialEquation);
        }
      }
    };

    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []); // Empty dependency array intentionally

  async function handleVoiceStep() {
    if (isRecording) {
      setIsProcessing(true);
      const audioBlob = await stopRecording();

      if (audioBlob) {
        try {
          const result = await parseVoiceCommand(audioBlob, currentEquation);

          if (result.isValid) {
            // Execute immediately without confirmation
            const description = `${result.operation.replace(/_/g, " ")} ${result.value || ""}`;

            if (result.operation === 'solve') {
              handleExplicitSolve(result.value, "Voice command");
            } else {
              handleManualOperation(result.operation, result.value);
            }

            // Show toast feedback (could be enhanced with a real toast component later)
            const toast = document.createElement('div');
            toast.className = 'voice-toast';
            toast.textContent = `Executed: ${description}`;
            document.body.appendChild(toast);
            setTimeout(() => toast.remove(), 3000);

          } else {
            alert(`Could not understand: ${result.reason || "Please try again."}`);
          }
        } catch (error) {
          console.error(error);
          alert("Error processing voice command.");
        }
      }
      setIsProcessing(false);
    } else {
      const started = await startRecording();
      if (!started) {
        alert("Could not access microphone.");
      }
    }
  }

  function confirmVoiceCommand(confirmedCommand) {
    if (confirmedCommand) {
      if (confirmedCommand.operation === 'solve') {
        handleExplicitSolve(confirmedCommand.value);
      } else {
        handleManualOperation(confirmedCommand.operation, confirmedCommand.value);
      }
    }
    setPendingVoiceCommand(null);
  }

  function handleVoiceCommand(command) {
    // Wrapper for voice commands from control panel if needed
    // Currently ControlPanel calls handlers directly or via props
  }

  function handleExplicitSolve(value, explanation) {
    if (!currentProblem) return;

    let userValue;
    try {
      userValue = math.evaluate(String(value));
    } catch (e) {
      alert("Invalid number or expression.");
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
            alert("Could not verify. Try using the step-by-step tools to reach the answer.");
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
      setSessionProblems(prev => [...prev, solvedProblem]);
      setShowCompletionModal(true);
    } else {
      alert(`That doesn't seem right. Try checking your work.`);
    }
  }

  function handleManualOperation(operationType, value) {
    try {
      const operation = {
        operation: operationType,
        value: value
      };

      const result = executeOperation(currentEquation, operation);

      const newStep = {
        equation: result.newEquation,
        description: result.description,
        operation: operationType,
        timestamp: Date.now()
      };

      const newSteps = [...steps, newStep];
      setSteps(newSteps);
      setCurrentEquation(result.newEquation);

      if (checkSolved(result.newEquation, currentProblem.solution)) {
        setIsSolved(true);
        updateProgress(currentProblem.id, true, newSteps.length);

        const solvedProblem = {
          problem: currentProblem,
          steps: newSteps,
          finalEquation: result.newEquation,
          timestamp: Date.now()
        };
        setSessionProblems(prev => [...prev, solvedProblem]);
        setShowCompletionModal(true);
      }

    } catch (error) {
      alert(error.message);
    }
  }

  // New handler for draw-to-solve
  const handleDrawSolve = (equation, explanation) => {
    handleExplicitSolve(equation, explanation);
    setShowDrawSolveModal(false);
  };

  function undoLastStep() {
    if (steps.length === 0) return;

    const newSteps = steps.slice(0, -1);
    setSteps(newSteps);

    if (newSteps.length === 0) {
      setCurrentEquation(currentProblem.initialEquation);
    } else {
      setCurrentEquation(newSteps[newSteps.length - 1].equation);
    }

    setIsSolved(false);
    setShowCompletionModal(false);
  }

  function resetProblem() {
    if (confirm("Are you sure you want to start over?")) {
      setSteps([]);
      setCurrentEquation(currentProblem.initialEquation);
      setIsSolved(false);
      setShowCompletionModal(false);
    }
  }

  function handleNextProblem() {
    setShowCompletionModal(false);
    setIsSolved(false);
    setSteps([]);
    setCurrentProblem(null);
    setCurrentEquation("");
    setShowSessionSetup(true);
  }

  function handleFinishSession(explanation) {
    // If there's an explanation, attach it to the last problem in the session
    if (explanation && sessionProblems.length > 0) {
      const updatedProblems = [...sessionProblems];
      updatedProblems[updatedProblems.length - 1].explanation = explanation;
      generateSessionPDF(updatedProblems, studentName);
    } else {
      generateSessionPDF(sessionProblems, studentName);
    }
    setSessionProblems([]);
    setStudentName("");
    setShowCompletionModal(false);
    setShowSessionSetup(true);
  }

  function handleHint() {
    if (!currentProblem) return;

    // Simple alert for now, or use a customized Toast/Modal
    const hints = currentProblem.hints || ["Try to isolate the variable.", "Check your arithmetic."];
    const randomHint = hints[Math.floor(Math.random() * hints.length)];
    alert(`💡 Hint: ${randomHint}`);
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
    <div className={`app-container ${isDarkMode ? 'dark-mode' : ''}`}>
      <header className="app-header">
        <div className="logo-section">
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
          <button className="nav-btn" onClick={() => setShowSessionSetup(true)}><PlusCircle size={16} /> New Problem</button>
          <button className="nav-btn" onClick={() => setShowRefPanel(true)} title="Formula Sheet"><BookOpen size={16} /> Ref</button>
          <button className="nav-btn" onClick={() => setShowLibrary(true)}><Library size={16} /> Library</button>
          <button className="nav-btn" onClick={generateBlankGridPDF} title="Print Blank Grid"><Printer size={16} /> Grid</button>
          <button className="nav-btn tutor-btn" onClick={() => setShowTutor(true)}><Bot size={16} /> Ask Tutor</button>
          <button className="nav-btn" onClick={() => setShowAbout(true)} title="About DysgraphiMath"><Info size={16} /></button>
        </div>
      </header>

      <SolveModal
        isOpen={showSolveModal}
        onClose={() => setShowSolveModal(false)}
        onSolve={handleExplicitSolve}
        problem={currentProblem}
      />

      {/* New Draw Solve Modal */}
      <DrawSolveModal
        isOpen={showDrawSolveModal}
        onClose={() => setShowDrawSolveModal(false)}
        onSolve={handleDrawSolve}
        currentEquation={currentEquation}
      />

      {showCompletionModal && (
        <CompletionModal
          problems={sessionProblems}
          onNextProblem={handleNextProblem} // Modified to check queue
          onFinishSession={handleFinishSession}
          onNext={handleNextProblem} // Redundant prop often used
          onFinish={handleFinishSession}
          onClose={() => setShowCompletionModal(false)}
          studentName={studentName}
          setStudentName={setStudentName}
        />
      )}

      <main className="main-content-centered">
        {currentProblem ? (
          <div className={`workspace bg-${visualSettings.backgroundStyle}`}>
            <ProblemDisplay
              problem={currentProblem}
              isSolved={isSolved}
              viewMode={viewMode}
              onToggleView={() => setViewMode(viewMode === 'steps' ? 'graph' : 'steps')}
              onSpeakProblem={() => speakText(currentProblem?.text)}
            />

            {/* Dynamic Problem View based on Type */}
            {/* Queue Indicator */}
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

            {/* Dynamic Problem View based on Type */}
            {(currentProblem.type === 'visual' || currentProblem.type === 'geometry') ? (
              <VisualDisplay
                problem={currentProblem}
                onUpdate={(data) => {
                  console.log("Visual update:", data);
                }}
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
                onOperation={handleManualOperation}
              />
            )}

            {isProcessing && <div className="processing-indicator">Processing...</div>}

            {pendingVoiceCommand && (
              <VoiceConfirmationModal
                command={pendingVoiceCommand}
                onConfirm={confirmVoiceCommand}
                onCancel={() => setPendingVoiceCommand(null)}
              />
            )}

            <QuickOpsBar
              pinnedOps={pinnedOps}
              onExecute={handleManualOperation}
            />

            <ControlPanel
              onVoiceStep={handleVoiceStep}
              onUndo={undoLastStep}
              onReset={resetProblem}
              onShowOperations={() => setShowOperationPanel(true)}
              onExportPDF={() => generateSolutionPDF(currentProblem, steps)}
              isRecording={isRecording}
              isProcessing={isProcessing}
              isSolved={isSolved}
              canUndo={steps.length > 0}
              onReadAloud={() => speakText(currentEquation)}
              onShowSolve={() => setShowSolveModal(true)}
              onShowDraw={() => setShowDrawSolveModal(true)}
              onHint={handleHint}
              onCoach={() => setShowCoaching(true)}
            />
          </div>
        ) : (
          <div className="empty-workspace">
            {/* Placeholder for when no problem is active but modals are closed */}
            <div className="empty-state-message">
              <img src="/favicon.png" alt="DysgraphiMath" className="empty-icon" style={{ width: 80, height: 80, borderRadius: 16 }} />
              <h3>Ready to Math?</h3>
              <button className="primary-btn" onClick={() => setShowSessionSetup(true)}>Start New Session</button>
            </div>
          </div>
        )}
      </main>

      {showOperationPanel && (
        <OperationPanel
          onClose={() => setShowOperationPanel(false)}
          onExecute={handleManualOperation}
          pinnedOps={pinnedOps}
          onTogglePin={togglePinnedOp}
        />
      )}

      {showLibrary && (
        <div className="library-overlay">
          <ProblemLibrary
            onSelectProblem={(p) => {
              loadProblem(p);
              setShowLibrary(false);
            }}
            onClose={() => setShowLibrary(false)}
          />
        </div>
      )}

      {showTutor && (
        <TutorModal
          problem={currentProblem}
          currentEquation={currentEquation}
          steps={steps}
          onClose={() => setShowTutor(false)}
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
        // SessionSetupModal is handling the initial state overlay
        <SessionSetupModal
          onSetupComplete={handleSetupComplete}
          onClose={() => setShowSessionSetup(false)}
        />
      )}

      {showSessionSummary && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>Session Complete</h2>
            <div className="form-group">
              <label>Student Name (for Report):</label>
              <input
                type="text"
                value={studentName}
                onChange={e => setStudentName(e.target.value)}
                placeholder="Enter name..."
                className="param-input"
              />
            </div>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
              <button onClick={() => setShowSessionSummary(false)} className="action-btn secondary">
                Cancel
              </button>
              <button
                onClick={() => {
                  generateSessionPDF(sessionProblems, studentName);
                  setShowSessionSummary(false);
                  setSessionProblems([]); // Clear session after download
                }}
                className="action-btn primary"
              >
                Download PDF Report
              </button>
            </div>
          </div>
        </div>
      )}

      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        settings={visualSettings}
        onUpdateSettings={(key, val) => setVisualSettings(prev => ({ ...prev, [key]: val }))}
      />

      {showAbout && <AboutModal onClose={() => setShowAbout(false)} />}

      {showCoaching && currentProblem && (
        <CoachingPanel
          problem={currentProblem}
          steps={steps}
          currentEquation={currentEquation}
          onClose={() => setShowCoaching(false)}
        />
      )}

      {/* Focus Mode Guard */}
      <FocusGuard />

      <ReferencePanel
        isOpen={showRefPanel}
        onClose={() => setShowRefPanel(false)}
        problem={currentProblem}
      />
    </div>
  )
}

export default App
