import { useState, useEffect } from 'react'
import { Pencil, Moon, Sun, Sparkles, Library, Printer, Bot, NotebookPen, TrendingUp, PlusCircle, Info } from 'lucide-react'
import ProblemDisplay from './components/ProblemDisplay/ProblemDisplay'
import StepsDisplay from './components/StepsDisplay/StepsDisplay'
import ControlPanel from './components/ControlPanel/ControlPanel'
import OperationPanel from './components/OperationPanel/OperationPanel'
import ProblemLibrary from './components/ProblemLibrary/ProblemLibrary'
import TutorModal from './components/Tutor/TutorModal'
import CustomProblemModal from './components/CustomProblem/CustomProblemModal'
import GraphDisplay from './components/GraphDisplay/GraphDisplay'
import VoiceConfirmationModal from './components/VoiceConfirmation/VoiceConfirmationModal'
import SessionSetupModal from './components/SessionSetup/SessionSetupModal'
import CompletionModal from './components/CompletionModal/CompletionModal'
import SolveModal from './components/SolveModal/SolveModal'
import DrawSolveModal from './components/DrawSolveModal/DrawSolveModal'
import AboutModal from './components/AboutModal/AboutModal' // New
import { executeOperation, checkSolved } from './services/equationSolver'
import { parseVoiceCommand } from './services/operationParser'
import { generateProblem } from './services/problemGenerator'
import { useAudioRecorder } from './utils/useAudioRecorder'
import { updateProgress } from './utils/progressTracker'
import problemBank from './data/problemBank.json'
import { useDarkMode } from './utils/useDarkMode'
import { generateBlankGridPDF, generateSolutionPDF, generateSessionPDF } from './utils/pdfGenerator'
import { speakText } from './services/ttsService'
import { extractEquation } from './services/ocrService'
import * as math from 'mathjs' // Re-enabling mathjs
import './App.css'

function App() {
  // --- State ---
  const [currentProblem, setCurrentProblem] = useState(null);
  const [steps, setSteps] = useState([]);
  const [currentEquation, setCurrentEquation] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  // UI Visibility State
  const [showOperationPanel, setShowOperationPanel] = useState(false);
  const [showLibrary, setShowLibrary] = useState(false);
  const [showTutor, setShowTutor] = useState(false);
  const [showCustomProblem, setShowCustomProblem] = useState(false);
  const [showDrawSolveModal, setShowDrawSolveModal] = useState(false);
  const [showSolveModal, setShowSolveModal] = useState(false);
  const [showSessionSetup, setShowSessionSetup] = useState(true);
  const [showCompletionModal, setShowCompletionModal] = useState(false);
  const [showAbout, setShowAbout] = useState(false); // New State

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

  // --- Handlers ---

  function loadProblem(problem) {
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

  function createCustomProblem(equation) {
    return {
      id: `custom-${Date.now()}`,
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
      if (intent.action === "custom") {
        console.log("Action: custom", intent); // DEBUG
        // Redundancy Fix: If we have a confident equation (contains =), load directly
        if (intent.skipModal && intent.initialValue && intent.initialValue.includes('=')) {
          console.log("Skipping modal for custom problem"); // DEBUG
          const problem = createCustomProblem(intent.initialValue);
          loadProblem(problem);
        } else {
          setInitialCustomValue(intent.initialValue || "");
          setInitialCustomMode("type");
          setShowCustomProblem(true);
        }
      } else if (intent.action === "draw") {
        setInitialCustomValue("");
        setInitialCustomMode("draw");
        setShowCustomProblem(true);
      } else if (intent.action === "library") {
        setShowLibrary(true);
      } else if (intent.action === "analyze-file") {
        console.log("Action: analyze-file", intent); // DEBUG
        // Crash Fix: Handle text input directly without OCR
        if (intent.mimeType === 'text/plain') {
          console.log("Handling text/plain directly"); // DEBUG
          // Treating text upload as a custom problem input
          // We show the modal so they can verify/edit the text
          setInitialCustomValue(intent.fileData || "");
          setInitialCustomMode("type");
          setShowCustomProblem(true);
          return;
        }

        setIsProcessing(true);
        try {
          const equation = await extractEquation(intent.fileData, intent.mimeType);
          setInitialCustomValue(equation);
          setShowCustomProblem(true);
        } catch (error) {
          alert("Could not analyze file. Please try again or type manually.");
          console.error(error);
          setInitialCustomValue("");
          setShowCustomProblem(true);
        } finally {
          setIsProcessing(false);
        }
      } else if (intent.action === "magic") {
        console.log("Action: magic", intent.query); // DEBUG
        setIsProcessing(true);
        import('./services/intentParser').then(async ({ parseSessionIntent }) => {
          try {
            const result = await parseSessionIntent(intent.query);
            console.log("Intent Parser Result:", result); // DEBUG
            setIsProcessing(false);

            if (result) {
              // Priority override: If the user typed an equation, handle it as custom
              // This prevents "2x=4" from generating a random Algebra problem
              if (intent.query.includes('=') || result.action === "custom") {
                const equation = result.equation || intent.query;
                handleSetupComplete({
                  action: "custom",
                  initialValue: equation,
                  skipModal: equation.includes('=') // Auto-skip if it looks like an equation
                });
                return;
              }

              handleSetupComplete(result);
            } else {
              // Fallback for unrecognized intent, assume custom
              console.log("Fallback to custom"); // DEBUG
              const autoSkip = intent.query.includes('=');
              handleSetupComplete({
                action: "custom",
                initialValue: intent.query,
                skipModal: autoSkip
              });
            }
          } catch (err) {
            console.error(err);
            setIsProcessing(false);
            handleSetupComplete({ action: "custom", initialValue: intent.query });
          }
        }).catch(err => {
          console.error("Failed to load intent parser:", err);
          setIsProcessing(false);
          handleSetupComplete({ action: "custom", initialValue: intent.query });
        });
      } else if (intent.course) {
        const problem = generateProblem(intent.course, intent.unit, intent.subtopic);
        loadProblem(problem);
      }
    }
  }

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
            setPendingVoiceCommand({
              operation: result.operation,
              value: result.value,
              description: `Confirm: ${result.operation.replace(/_/g, " ")} ${result.value || ""}`
            });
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
      userValue = math.evaluate(value);
    } catch (e) {
      alert("Invalid number or expression.");
      return;
    }

    let isCorrect = false;

    if (currentProblem.solution !== null && currentProblem.solution !== undefined) {
      isCorrect = Math.abs(userValue - currentProblem.solution) < 0.01;
    } else {
      try {
        const equation = currentEquation;
        const sides = equation.split('=');
        if (sides.length === 2) {
          const variable = currentProblem.variable || 'x';
          const scope = { [variable]: userValue };

          const leftVal = math.evaluate(sides[0], scope);
          const rightVal = math.evaluate(sides[1], scope);

          isCorrect = Math.abs(leftVal - rightVal) < 0.01;
        }
      } catch (err) {
        console.error(err);
        alert("Could not verify equation. Please check syntax.");
        return;
      }
    }

    if (isCorrect) {
      const finalEquation = `${currentProblem.variable || 'x'} = ${value}`;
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
      alert(`That doesn't seem right. Expected left and right sides to match.`);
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

  return (
    <div className={`app-container ${isDarkMode ? 'dark-mode' : ''}`}>
      <header className="app-header">
        <div className="logo-section">
          <span className="logo-icon"><Pencil size={24} /></span>
          <h1>DysgraphiMath</h1>
        </div>
        <div className="header-controls">
          {sessionProblems.length > 0 && <span className="session-badge">{sessionProblems.length} Solved</span>}
          <button className="theme-toggle" onClick={toggleDarkMode} title="Toggle Theme">
            {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button className="nav-btn" onClick={() => setShowCustomProblem(true)}><PlusCircle size={16} /> New Problem</button>
          <button className="nav-btn" onClick={() => setShowSessionSetup(true)}><Sparkles size={16} /> Magic Start</button>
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

            {viewMode === 'steps' ? (
              <StepsDisplay
                steps={steps}
                currentEquation={currentEquation}
                isSolved={isSolved}
                problem={currentProblem}
              />
            ) : (
              <GraphDisplay
                currentEquation={currentEquation}
                history={steps}
                problem={currentProblem}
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
              onShowDraw={() => setShowDrawSolveModal(true)} // New prop connected
            />
          </div>
        ) : (
          <div className="empty-workspace">
            {/* Placeholder for when no problem is active but modals are closed */}
            <div className="empty-state-message">
              <Pencil size={48} className="empty-icon" />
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

      {showAbout && <AboutModal onClose={() => setShowAbout(false)} />}
    </div>
  )
}

export default App
