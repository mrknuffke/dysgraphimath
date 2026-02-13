import { useState, useEffect } from 'react'
import ProblemDisplay from './components/ProblemDisplay/ProblemDisplay'
import StepsDisplay from './components/StepsDisplay/StepsDisplay'
import ControlPanel from './components/ControlPanel/ControlPanel'
import OperationPanel from './components/OperationPanel/OperationPanel'
import ProblemLibrary from './components/ProblemLibrary/ProblemLibrary'
import TutorModal from './components/Tutor/TutorModal'
import CustomProblemModal from './components/CustomProblem/CustomProblemModal'
import { executeOperation, checkSolved } from './services/equationSolver'
import { parseVoiceCommand } from './services/operationParser'
import { useAudioRecorder } from './utils/useAudioRecorder'
import { updateProgress } from './utils/progressTracker'
import problemBank from './data/problemBank.json'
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
  const [isSolved, setIsSolved] = useState(false);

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

  // Load initial problem
  useEffect(() => {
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

  function confirmVoiceCommand() {
    if (pendingVoiceCommand) {
      handleManualOperation(pendingVoiceCommand.operation, pendingVoiceCommand.value);
      setPendingVoiceCommand(null);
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
        <h1>DysgraphiMath</h1>
        <div className="header-controls">
          <button className="nav-btn" onClick={() => setShowCustomProblem(true)}>➕ New Problem</button>
          <button className="nav-btn" onClick={() => setShowLibrary(true)}>📚 Library</button>
          <button className="nav-btn tutor-btn" onClick={() => setShowTutor(true)}>🤖 Ask Tutor</button>
        </div>
      </header>

      <main className="main-content-centered">
        {currentProblem ? (
          <div className="workspace">
            <ProblemDisplay problem={currentProblem} />
            <StepsDisplay
              steps={steps}
              currentEquation={currentEquation}
              isSolved={isSolved}
            />

            {isProcessing && <div className="processing-indicator">Processing...</div>}

            {pendingVoiceCommand && (
              <div className="voice-confirmation">
                <div className="voice-text">
                  Did you mean: <strong>{pendingVoiceCommand.description}</strong>?
                </div>
                <div className="voice-actions">
                  <button className="confirm-btn" onClick={confirmVoiceCommand}>✅ Yes, Perform Step</button>
                  <button className="cancel-btn" onClick={() => setPendingVoiceCommand(null)}>❌ No, Cancel</button>
                </div>
              </div>
            )}

            <ControlPanel
              onVoiceStep={handleVoiceStep}
              onUndo={undoLastStep}
              onReset={resetProblem}
              onShowOperations={() => setShowOperationPanel(true)}
              onExportPDF={() => alert("PDF Export coming soon!")}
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
    </div>
  )
}

export default App
