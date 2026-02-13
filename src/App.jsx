import { useState, useEffect } from 'react'
import ProblemDisplay from './components/ProblemDisplay/ProblemDisplay'
import StepsDisplay from './components/StepsDisplay/StepsDisplay'
import ControlPanel from './components/ControlPanel/ControlPanel'
import OperationPanel from './components/OperationPanel/OperationPanel'
import TutorPanel from './components/Tutor/TutorPanel'
import { executeOperation, checkSolved } from './services/equationSolver'
import { parseVoiceCommand } from './services/operationParser'
import { useAudioRecorder } from './utils/useAudioRecorder'
import problemBank from './data/problemBank.json'
import './App.css'

function App() {
  // State
  const [currentProblem, setCurrentProblem] = useState(null);
  const [steps, setSteps] = useState([]);
  const [currentEquation, setCurrentEquation] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [showOperationPanel, setShowOperationPanel] = useState(false);
  const [isSolved, setIsSolved] = useState(false);

  // Custom hooks
  const { isRecording, startRecording, stopRecording } = useAudioRecorder();

  function loadProblem(problem) {
    setCurrentProblem(problem);
    setCurrentEquation(problem.initialEquation);
    setSteps([]);
    setIsSolved(false);
  }

  // Load initial problem (temporary for Phase 1 testing)
  useEffect(() => {
    // Load the first linear equation problem
    const initialProblem = problemBank["Linear Equations"][0];
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadProblem(initialProblem);
  }, []);

  async function handleVoiceStep() {
    if (isRecording) {
      // Stop recording and process
      setIsProcessing(true);
      const audioBlob = await stopRecording();

      if (audioBlob) {
        try {
          const result = await parseVoiceCommand(audioBlob, currentEquation);

          if (result.isValid) {
            handleManualOperation(result.operation, result.value);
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
      // Start recording
      const started = await startRecording();
      if (!started) {
        alert("Could not access microphone. Please allow microphone access.");
      }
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

  function exportPDF() {
    alert("PDF Export coming soon!");
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>DysgraphiMath</h1>
        <div className="header-controls">
          <button className="library-btn" disabled>📚 Library (Coming Soon)</button>
        </div>
      </header>

      <main className="main-content-redesign">
        {currentProblem ? (
          <>
            <div className="left-panel">
              <ProblemDisplay problem={currentProblem} />
              <StepsDisplay
                steps={steps}
                currentEquation={currentEquation}
                isSolved={isSolved}
              />
              {isProcessing && <div className="processing-indicator">Processing voice command...</div>}
              <ControlPanel
                onVoiceStep={handleVoiceStep}
                onUndo={undoLastStep}
                onReset={resetProblem}
                onShowOperations={() => setShowOperationPanel(true)}
                onExportPDF={exportPDF}
                isRecording={isRecording}
                isSolved={isSolved}
                canUndo={steps.length > 0}
              />
            </div>

            <aside className="right-panel">
              <TutorPanel
                gridContext={{}}
                problem={currentProblem}
                steps={steps}
                currentEquation={currentEquation}
              />
            </aside>
          </>
        ) : (
          <div className="loading">Loading problem...</div>
        )}
      </main>

      {showOperationPanel && (
        <OperationPanel
          currentEquation={currentEquation}
          onExecute={handleManualOperation}
          onClose={() => setShowOperationPanel(false)}
        />
      )}
    </div>
  )
}

export default App
