import { useState, useEffect } from 'react'
import ProblemDisplay from './components/ProblemDisplay/ProblemDisplay'
import StepsDisplay from './components/StepsDisplay/StepsDisplay'
import ControlPanel from './components/ControlPanel/ControlPanel'
import OperationPanel from './components/OperationPanel/OperationPanel'
import ProblemLibrary from './components/ProblemLibrary/ProblemLibrary'
import TutorModal from './components/Tutor/TutorModal'
import CustomProblemModal from './components/CustomProblem/CustomProblemModal'
import GraphDisplay from './components/GraphDisplay/GraphDisplay' // New
import VoiceConfirmationModal from './components/VoiceConfirmation/VoiceConfirmationModal'
import SessionSetupModal from './components/SessionSetup/SessionSetupModal'
import { executeOperation, checkSolved } from './services/equationSolver'
import { parseVoiceCommand } from './services/operationParser'
import { generateProblem } from './services/problemGenerator'
import { useAudioRecorder } from './utils/useAudioRecorder'
import { updateProgress } from './utils/progressTracker'
import problemBank from './data/problemBank.json'
import { useDarkMode } from './utils/useDarkMode'
import { generateBlankGridPDF, generateSolutionPDF } from './utils/pdfGenerator'
import { speakText } from './services/ttsService' // New
import { extractEquation } from './services/ocrService'
import './App.css'

function App() {
  // State
  const [currentProblem, setCurrentProblem] = useState(null);
  const [steps, setSteps] = useState([]);
  const [currentEquation, setCurrentEquation] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [showOperationPanel, setShowOperationPanel] = useState(false);
  const [showLibrary, setShowLibrary] = useState(false);
  const [showTutor, setShowTutor] = useState(false);
  const [showCustomProblem, setShowCustomProblem] = useState(false);
  const [showSessionSetup, setShowSessionSetup] = useState(true);
  const [isSolved, setIsSolved] = useState(false);
  const [viewMode, setViewMode] = useState('steps'); // 'steps' or 'graph'

  // State for Custom Problem Pre-fill
  const [initialCustomValue, setInitialCustomValue] = useState("");

  // Theme
  const { isDarkMode, toggleDarkMode } = useDarkMode();

  // Voice Confirmation State
  const [pendingVoiceCommand, setPendingVoiceCommand] = useState(null);

  // Custom hooks
  const { isRecording, startRecording, stopRecording } = useAudioRecorder();

  // Import extractEquation (need to import it at top too, but I'll add the import line in a separate block if needed or assuming it's there? No, I need to add it. 
  // Wait, I can't add imports with this tool easily in one go if they are far apart. 
  // I will assume I need to add the import separately or use a larger block.
  // Actually, I can use multi_replace if I need to edit imports too. 
  // For now, let's focus on the handler. I'll add the import in a separate call or check if I can do it here. 
  // I'll use multi_replace for App.jsx to be safe.)

  // WAIT, I should use `replace_file_content` for the handler and another for import.

  async function handleSetupComplete(intent) {
    setShowSessionSetup(false);
    if (intent && intent.action === "cancel") return;

    if (intent) {
      if (intent.action === "custom") {
        setInitialCustomValue("");
        setShowCustomProblem(true);
      } else if (intent.action === "library") {
        setShowLibrary(true);
      } else if (intent.action === "analyze-file") {
        // Handle file analysis from setup
        setIsProcessing(true);
        try {
          const equation = await extractEquation(intent.fileData, intent.mimeType);
          setInitialCustomValue(equation);
          setShowCustomProblem(true);
        } catch (error) {
          alert("Could not analyze file. Please try again or type manually.");
          console.error(error);
          setInitialCustomValue("");
          setShowCustomProblem(true); // Fallback to manual
        } finally {
          setIsProcessing(false);
        }
      } else if (intent.action === "magic") {
        // Placeholder for magic parsing logic if not yet implemented in backend
        // For now, treat as custom or implement simple keyword matching?
        // User just wanted UI. I will treat as custom with the query as initial value?
        // Or maybe I should try to parse it using `intentParser` if available.
        // Let's import `parseSessionIntent` if I can.
        // For now, let's just log it or open custom.
        console.log("Magic query:", intent.query);
        // Ideally call parseSessionIntent(intent.query) -> result -> handleSetupComplete(result)
        // But that's async. 
        // Let's do a quick async handle.
        setIsProcessing(true);
        import('./services/intentParser').then(async ({ parseSessionIntent }) => {
          const result = await parseSessionIntent(intent.query);
          setIsProcessing(false);
          if (result) {
            handleSetupComplete(result);
          } else {
            alert("I couldn't quite get that. Try 'Solve my own' or 'Library'.");
            setShowSessionSetup(true);
          }
        });
      } else if (intent.course) {
        // Generate based on intent
        const problem = generateProblem(intent.course, intent.unit, intent.subtopic);
        loadProblem(problem);
      }
    }
  }

  // Load initial problem
  // Load initial problem (only if setup is bypassed or falls back)
  useEffect(() => {
    // We let the SessionSetupModal handle the first problem. 
    // But if we want a default background, we can keep this.
    // For now, let's keep it but the modal will overlay it.
    const initialProblem = problemBank["Linear Equations"][0];
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadProblem(initialProblem);
  }, []);

  async function handleVoiceStep() {
    if (isRecording) {
      setIsProcessing(true);
      const audioBlob = await stopRecording();

      if (audioBlob) {
        try {
          const result = await parseVoiceCommand(audioBlob, currentEquation);

          if (result.isValid) {
            // Show confirmation instead of executing immediately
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
      handleManualOperation(confirmedCommand.operation, confirmedCommand.value);
    }
    setPendingVoiceCommand(null);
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
      }

    } catch (error) {
      alert(error.message);
    }
  }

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
  }

  function resetProblem() {
    if (confirm("Are you sure you want to start over?")) {
      setSteps([]);
      setCurrentEquation(currentProblem.initialEquation);
      setIsSolved(false);
    }
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="logo-section">
          <span className="logo-icon">✏️</span>
          <h1>DysgraphiMath</h1>
        </div>
        <div className="header-controls">
          <button className="theme-toggle" onClick={toggleDarkMode} title="Toggle Theme">
            {isDarkMode ? '☀️' : '🌙'}
          </button>
          <button className="nav-btn" onClick={() => setShowCustomProblem(true)}>➕ New Problem</button>
          <button className="nav-btn" onClick={() => setShowSessionSetup(true)}>✨ Magic Start</button>
          <button className="nav-btn" onClick={() => setShowLibrary(true)}>📚 Library</button>
          <button className="nav-btn" onClick={generateBlankGridPDF} title="Print Blank Grid">🖨️ Grid</button>
          <button className="nav-btn tutor-btn" onClick={() => setShowTutor(true)}>🤖 Ask Tutor</button>
        </div>
      </header>

      <main className="main-content-centered">
        {currentProblem ? (
          <div className="workspace">
            <ProblemDisplay problem={currentProblem} />
            <div className="view-toggle">
              <button
                className={`toggle-btn ${viewMode === 'steps' ? 'active' : ''}`}
                onClick={() => setViewMode('steps')}
              >
                📝 Steps
              </button>
              <button
                className={`toggle-btn ${viewMode === 'graph' ? 'active' : ''}`}
                onClick={() => setViewMode('graph')}
              >
                📈 Graph
              </button>
            </div>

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
              onExportPDF={() => generateSolutionPDF(currentProblem, steps, currentEquation)}
              onReadAloud={() => speakText(`The current equation is ${currentEquation.replace(/=/g, "equals")}`)}
              isRecording={isRecording}
              isSolved={isSolved}
              canUndo={steps.length > 0}
            />
          </div>
        ) : (
          <div className="loading">Loading...</div>
        )}
      </main>

      {showOperationPanel && (
        <OperationPanel
          currentEquation={currentEquation}
          onExecute={handleManualOperation}
          onClose={() => setShowOperationPanel(false)}
        />
      )}

      {showLibrary && (
        <ProblemLibrary
          onSelectProblem={loadProblem}
          onClose={() => setShowLibrary(false)}
        />
      )}

      {showCustomProblem && (
        <CustomProblemModal
          onSubmit={loadProblem}
          onClose={() => setShowCustomProblem(false)}
          initialValue={initialCustomValue}
        />
      )}

      {showTutor && (
        <TutorModal
          problem={currentProblem}
          steps={steps}
          currentEquation={currentEquation}
          onClose={() => setShowTutor(false)}
        />
      )}

      {showSessionSetup && (
        <SessionSetupModal
          onSetupComplete={handleSetupComplete}
          onClose={() => setShowSessionSetup(false)}
        />
      )}
    </div>
  )
}

export default App
