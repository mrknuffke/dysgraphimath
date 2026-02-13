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

  // Theme
  const { isDarkMode, toggleDarkMode } = useDarkMode();

  // Voice Confirmation State
  const [pendingVoiceCommand, setPendingVoiceCommand] = useState(null);

  // Custom hooks
  const { isRecording, startRecording, stopRecording } = useAudioRecorder();

  function loadProblem(problem) {
    setCurrentProblem(problem);
    setCurrentEquation(problem.initialEquation);
    setSteps([]);
    setIsSolved(false);
    setShowLibrary(false);
    setShowCustomProblem(false);
    setPendingVoiceCommand(null);
  }

  function handleSetupComplete(intent) {
    setShowSessionSetup(false);
    if (intent && intent.action === "cancel") return;

    if (intent) {
      if (intent.action === "custom") {
        setShowCustomProblem(true);
      } else if (intent.action === "library") {
        setShowLibrary(true);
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
