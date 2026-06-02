import { useState, useEffect } from 'react'
import { Moon, Sun, PlusCircle, Type, BookOpen, ArrowLeft, GraduationCap, Calculator } from 'lucide-react'
import ProblemDisplay from './components/ProblemDisplay/ProblemDisplay'
import StepsDisplay from './components/StepsDisplay/StepsDisplay'
import OperationPanel from "./components/OperationPanel/OperationPanel";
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
import { useAudioRecorder } from './utils/useAudioRecorder'
import { useDarkMode } from './utils/useDarkMode'
import { useToast } from './context/ToastContext'
import { useKeyboardShortcuts } from './utils/useKeyboardShortcuts'
import { useOnlineStatus } from './utils/useOnlineStatus'
import { useSolverState } from './utils/useSolverState'

import { speakText } from './services/ttsService'
import './App.css'

import ReferencePanel from './components/ReferencePanel/ReferencePanel'
import ModeSelector from './components/ModeSelector/ModeSelector'
import CleanupMode from './components/CleanupMode/CleanupMode'
import GridMode from './components/GridMode/GridMode'
import ExportOptionsModal from './components/ExportOptions/ExportOptionsModal'
import ReloadPrompt from './components/ReloadPrompt/ReloadPrompt'
import OfflineIndicator from './components/OfflineIndicator/OfflineIndicator'
import ResumeSessionModal from './components/ResumeSessionModal/ResumeSessionModal'
import TutorModal from './components/Tutor/TutorModal'
import ThinkOutLoud from './components/ThinkOutLoud/ThinkOutLoud'
import DesmosPanel from './components/DesmosPanel/DesmosPanel'
import { Analytics } from '@vercel/analytics/react'


function App() {
  // --- App-level State (modes, visual settings, modals) ---
  const [activeMode, setActiveMode] = useState(null); // null | 'cleanup' | 'solver' | 'grid'
  const [showSettings, setShowSettings] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [showAboutDysgraphia, setShowAboutDysgraphia] = useState(false);
  const [showDesmos, setShowDesmos] = useState(false);
  const [desmosType, setDesmosType] = useState(() => localStorage.getItem('desmosType') || 'scientific');
  const [visualSettings, setVisualSettings] = useState(() => {
    try {
      const stored = localStorage.getItem('visualSettings');
      if (stored) {
        const parsed = JSON.parse(stored);
        return {
          useDyslexicFont: false,
          lineHeight: 1.5,
          syntaxHighlighting: false,
          backgroundStyle: 'plain',
          showScratchSpace: false,
          pdfFontFamily: 'helvetica',
          pdfThemeColor: 'blue',
          ...parsed
        };
      }
    } catch (e) {
      logger.error('Failed to load visualSettings from localStorage:', e);
    }
    return {
      useDyslexicFont: false,
      lineHeight: 1.5,
      syntaxHighlighting: false,
      backgroundStyle: 'plain',
      showScratchSpace: false,
      pdfFontFamily: 'helvetica',
      pdfThemeColor: 'blue'
    };
  });

  // Persist visual settings changes to localStorage
  useEffect(() => {
    localStorage.setItem('visualSettings', JSON.stringify(visualSettings));
  }, [visualSettings]);

  // Custom Hooks
  const { isDarkMode, toggleDarkMode } = useDarkMode();
  const { isRecording, startRecording, stopRecording } = useAudioRecorder();
  const toast = useToast();
  const isOnline = useOnlineStatus();

  // Solver State Hook (encapsulates all solver-specific state & handlers)
  const solver = useSolverState({ toast, isOnline, isRecording, startRecording, stopRecording });

  // Keyboard shortcuts
  useKeyboardShortcuts([
    { key: 'z', ctrl: true, shift: false, alt: false, action: () => solver.undoLastStep() },
    { key: 'y', ctrl: true, shift: false, alt: false, action: () => solver.redoStep() },
    { key: 'z', ctrl: true, shift: true, alt: false, action: () => solver.redoStep() },
    { key: 's', ctrl: true, shift: false, alt: false, action: () => setShowSettings(true) },
    { key: 'n', ctrl: true, shift: false, alt: false, action: () => solver.handleNextProblem() },
    { key: 'p', ctrl: true, shift: false, alt: false, action: () => solver.handlePrevProblem() },
  ]);

  // Handle cancel action in session setup - return to mode selector
  const handleSetupComplete = (intent) => {
    if (intent?.action === 'cancel' && !solver.currentProblem) {
      setActiveMode(null);
    }
    solver.handleSetupComplete(intent);
  };

  // Apply Visual Settings
  useEffect(() => {
    document.body.classList.toggle('dyslexic-font', visualSettings.useDyslexicFont);
    document.body.style.lineHeight = visualSettings.lineHeight;
    document.documentElement.style.setProperty('--math-line-height', visualSettings.lineHeight);
    document.body.classList.toggle('no-syntax', !visualSettings.syntaxHighlighting);
  }, [visualSettings]);

  // Persist Desmos calculator type preference
  useEffect(() => {
    localStorage.setItem('desmosType', desmosType);
  }, [desmosType]);

  // Auto-close Desmos when switching to grid mode or landing page
  useEffect(() => {
    if (activeMode === null || activeMode === 'grid') {
      setShowDesmos(false);
    }
  }, [activeMode]);

  // Auto-show session setup when entering solver mode (not during active AI loading)
  useEffect(() => {
    if (activeMode === 'solver' && !solver.currentProblem && !solver.showSessionSetup && !solver.isProcessing) {
      solver.setShowSessionSetup(true);
    }
  }, [activeMode, solver.currentProblem, solver.showSessionSetup, solver.isProcessing, solver]);

  return (
    <div className={`app-container ${isDarkMode ? 'dark-mode' : ''} ${!isOnline ? 'offline' : ''}`}>
      <OfflineIndicator isOnline={isOnline} />
      {activeMode === null ? (
        /* ===== Landing Page ===== */
        <ModeSelector
          onSelectMode={setActiveMode}
          onShowAbout={() => setShowAbout(true)}
          onShowDysgraphia={() => {
            setShowAbout(true);
            setShowAboutDysgraphia(true);
          }}
          isDarkMode={isDarkMode}
          toggleDarkMode={toggleDarkMode}
          studentName={solver.studentName}
          onStudentNameChange={(name) => {
            solver.setStudentName(name);
            localStorage.setItem("studentName", name);
          }}
        />
      ) : activeMode === 'cleanup' ? (
        /* ===== Mode 1: Clean Up My Work ===== */
        <>
          <header className="app-header">
            <div className="logo-section" onClick={() => setActiveMode(null)} title="Back to Home">
              <span className="logo-icon"><img src="/favicon.png" alt="DysgraphiMath" style={{ width: 36, height: 36, borderRadius: 0 }} /></span>
              <h1>DysgraphiMath</h1>
            </div>
            <div className="header-controls">
              <button className="theme-toggle" onClick={toggleDarkMode} title="Toggle Theme">
                {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <button className="nav-btn" onClick={() => setShowSettings(true)} title="Readability Settings"><Type size={16} /></button>
              <button className={`nav-btn desmos-toggle-btn ${showDesmos ? 'active' : ''}`} onClick={() => setShowDesmos(prev => !prev)} title="Calculator"><Calculator size={16} /> Calc</button>
              <button className="nav-btn" onClick={() => setActiveMode(null)} title="Back to Home">
                <ArrowLeft size={16} /> Home
              </button>
            </div>
          </header>
          <div className="content-with-desmos">
            <main className="main-content-centered">
              <CleanupMode studentName={solver.studentName} isOnline={isOnline} />
            </main>
            <DesmosPanel isOpen={showDesmos} desmosType={desmosType} onTypeChange={setDesmosType} onClose={() => setShowDesmos(false)} />
          </div>
        </>
      ) : activeMode === 'grid' ? (
        /* ===== Mode 3: Grid Paper ===== */
        <>
          <header className="app-header">
            <div className="logo-section" onClick={() => setActiveMode(null)} title="Back to Home">
              <span className="logo-icon"><img src="/favicon.png" alt="DysgraphiMath" style={{ width: 36, height: 36, borderRadius: 0 }} /></span>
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
            <GridMode studentName={solver.studentName} isOnline={isOnline} />
          </main>
        </>
      ) : activeMode === 'thinkout' ? (
        /* ===== Mode 4: Think Out Loud ===== */
        <>
          <header className="app-header">
            <div className="logo-section" onClick={() => setActiveMode(null)} title="Back to Home">
              <span className="logo-icon"><img src="/favicon.png" alt="DysgraphiMath" style={{ width: 36, height: 36, borderRadius: 0 }} /></span>
              <h1>DysgraphiMath</h1>
            </div>
            <div className="header-controls">
              <button className="theme-toggle" onClick={toggleDarkMode} title="Toggle Theme">
                {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <button className={`nav-btn desmos-toggle-btn ${showDesmos ? 'active' : ''}`} onClick={() => setShowDesmos(prev => !prev)} title="Calculator"><Calculator size={16} /> Calc</button>
              <button className="nav-btn" onClick={() => setActiveMode(null)} title="Back to Home">
                <ArrowLeft size={16} /> Home
              </button>
            </div>
          </header>
          <div className="content-with-desmos">
            <main className="main-content-centered">
              <ThinkOutLoud studentName={solver.studentName} isOnline={isOnline} />
            </main>
            <DesmosPanel isOpen={showDesmos} desmosType={desmosType} onTypeChange={setDesmosType} onClose={() => setShowDesmos(false)} />
          </div>
        </>
      ) : (
        /* ===== Mode 2: Solve Step-by-Step (existing solver) ===== */
        <>
          <header className="app-header">
            <div className="logo-section" onClick={() => setActiveMode(null)} title="Back to Home">
              <span className="logo-icon"><img src="/favicon.png" alt="DysgraphiMath" style={{ width: 36, height: 36, borderRadius: 0 }} /></span>
              <h1>DysgraphiMath</h1>
            </div>
            <div className="header-controls">
              {solver.sessionProblems.length > 0 && (
                <button className="nav-btn session-badge" onClick={() => solver.setShowSessionSummary(true)} title="End Session & Report">
                  <span style={{ fontWeight: 'bold' }}>{solver.sessionProblems.length} {solver.sessionProblems.length === 1 ? 'Problem' : 'Problems'} (End)</span>
                </button>
              )}
              <button className="theme-toggle" onClick={toggleDarkMode} title="Toggle Theme">
                {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <button className="nav-btn" onClick={() => setShowSettings(true)} title="Visual Settings"><Type size={16} /></button>
              <button className="nav-btn" onClick={() => {
                if (solver.currentProblem) {
                  solver.saveCurrentToSession();
                }
                solver.loadProblem(null);
                solver.setShowSessionSetup(true);
              }}><PlusCircle size={16} /> New Problem</button>
              <button className="nav-btn" onClick={() => solver.setShowRefPanel(true)} title="Formula Sheet"><BookOpen size={16} /> Ref</button>
              <button className="nav-btn" onClick={() => solver.setShowTutor(true)} title="AI Math Tutor"><GraduationCap size={16} /> Tutor</button>
              <button className={`nav-btn desmos-toggle-btn ${showDesmos ? 'active' : ''}`} onClick={() => setShowDesmos(prev => !prev)} title="Calculator"><Calculator size={16} /> Calc</button>
              <button className="nav-btn" onClick={() => setActiveMode(null)} title="Back to Home">
                <ArrowLeft size={16} /> Home
              </button>
            </div>
          </header>

          <SolveModal
            isOpen={solver.showSolveModal}
            onClose={() => solver.setShowSolveModal(false)}
            onSolve={solver.handleExplicitSolve}
            problem={solver.currentProblem}
          />

          <DrawSolveModal
            isOpen={solver.showDrawSolveModal}
            onClose={() => solver.setShowDrawSolveModal(false)}
            onSolve={solver.handleDrawSolve}
            currentEquation={solver.currentEquation}
          />

          {solver.showCompletionModal && (
            <CompletionModal
              problems={solver.sessionProblems}
              onNextProblem={solver.handleNextProblem}
              onFinishSession={solver.handleFinishSession}
              onNext={solver.handleNextProblem}
              onFinish={solver.handleFinishSession}
              onClose={() => solver.setShowCompletionModal(false)}
              studentName={solver.studentName}
              setStudentName={solver.setStudentName}
            />
          )}

          <div className="content-with-desmos">
          <main className="main-content-centered">
            {solver.currentProblem ? (
              <div className="workspace">
                <ProblemDisplay
                  problem={solver.currentProblem}
                  isSolved={solver.isSolved}
                  viewMode={solver.viewMode}
                  onToggleView={() => solver.setViewMode(solver.viewMode === 'steps' ? 'graph' : 'steps')}
                  onSpeakProblem={() => speakText(solver.currentProblem?.text)}
                  visualSettings={visualSettings}
                />

                {solver.problemQueue.length > 0 && (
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
                    <span><strong>Next up:</strong> {solver.problemQueue.length} problem{solver.problemQueue.length !== 1 ? 's' : ''} remaining</span>
                    <button
                      onClick={() => {
                        if (confirm("Skip current problem?")) {
                          solver.saveCurrentToSession();
                          const next = solver.problemQueue[0];
                          solver.setProblemQueue(prev => prev.slice(1));
                          solver.loadProblem(next);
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

                {(solver.currentProblem.type === 'visual' || solver.currentProblem.type === 'geometry') ? (
                  <VisualDisplay
                    problem={solver.currentProblem}
                    onUpdate={() => { }}
                  />
                ) : (solver.currentProblem.type === 'graphing' || solver.viewMode === 'graph') ? (
                  <GraphDisplay
                    currentEquation={solver.currentEquation}
                    history={solver.steps}
                    problem={solver.currentProblem}
                  />
                ) : (
                  <StepsDisplay
                    steps={solver.steps}
                    currentEquation={solver.currentEquation}
                    isSolved={solver.isSolved}
                    problem={solver.currentProblem}
                    visualSettings={visualSettings}
                    onOperation={solver.handleManualOperation}
                    onEditStep={(index, field, value) => {
                      const updatedSteps = solver.steps.map((s, i) =>
                        i === index ? { ...s, [field]: value } : s
                      );
                      // Note: Step editing not in hook, would need to add setSteps to hook
                    }}
                  />
                )}

                {solver.isProcessing && <div className="processing-indicator">Processing...</div>}

                <CommandBar
                  onCommand={solver.handleCommand}
                  onVoiceToggle={solver.handleVoiceStep}
                  isRecording={isRecording}
                  isProcessing={solver.isProcessing}
                  onDraw={() => solver.setShowDrawSolveModal(true)}
                  onPhoto={() => { solver.setInitialCustomValue(""); solver.setInitialCustomMode("type"); solver.setShowCustomProblem(true); }}
                  onShowOperations={() => solver.setShowOperationPanel(true)}
                  onUndo={solver.undoLastStep}
                  canUndo={solver.steps.length > 0}
                  onRedo={solver.redoStep}
                  canRedo={solver.redoStack.length > 0}
                  onNext={solver.handleNextProblem}
                  onPrev={solver.handlePrevProblem}
                  onMarkSolved={solver.handleManualComplete}
                  hasPrev={solver.problemHistory.length > 0}
                  hasNext={solver.problemQueue.length > 0}
                  isLikelySolved={solver.currentEquation && (
                    /^[a-zA-Z]\s*=\s*-?\d+(\.\d+)?$/.test(solver.currentEquation.replace(/\s+/g, ' '))
                    || (solver.currentProblem?.operationType && solver.currentProblem.operationType !== 'solve' && solver.isSolved)
                  )}
                  onFinish={() => {
                    solver.saveCurrentToSession();
                    solver.setShowSessionSummary(true);
                  }}
                  isOnline={isOnline}
                />
              </div>
            ) : (
              <div className="empty-workspace">
                {solver.isProcessing ? (
                  <div className="empty-state-message">
                    <div className="processing-indicator" style={{ position: 'static', transform: 'none' }}>
                      Loading problems...
                    </div>
                  </div>
                ) : (
                  <div className="empty-state-message">
                    <img src="/favicon.png" alt="DysgraphiMath" className="empty-icon" style={{ width: 80, height: 80, borderRadius: 0 }} />
                    <h3>Ready to Math?</h3>
                    <button className="primary-btn" onClick={() => solver.setShowSessionSetup(true)}>Start New Session</button>
                  </div>
                )}
              </div>
            )}
          </main>
          <DesmosPanel isOpen={showDesmos} desmosType={desmosType} onTypeChange={setDesmosType} onClose={() => setShowDesmos(false)} />
          </div>

          {solver.showOperationPanel && (
            <OperationPanel
              onClose={() => solver.setShowOperationPanel(false)}
              onOperation={solver.handleManualOperation}
              pinnedOps={solver.pinnedOps}
              onTogglePin={solver.togglePinnedOp}
            />
          )}


          {solver.showCustomProblem && (
            <CustomProblemModal
              initialValue={solver.initialCustomValue}
              initialMode={solver.initialCustomMode}
              onClose={() => {
                solver.setShowCustomProblem(false);
                solver.setInitialCustomValue("");
              }}
              onSubmit={(p) => {
                solver.loadProblem(p);
                solver.setShowCustomProblem(false);
              }}
            />
          )}

          {solver.showSessionSetup && !solver.currentProblem && (
            <SessionSetupModal
              onSetupComplete={handleSetupComplete}
              onClose={() => solver.setShowSessionSetup(false)}
              isOnline={isOnline}
            />
          )}

          {solver.showSessionSummary && (
            <ExportOptionsModal
              studentName={solver.studentName}
              onExport={({ studentName: name, topic }) => {
                solver.setStudentName(name);
                solver.handleFinishSession(null, topic);
                solver.setShowSessionSummary(false);
              }}
              onCancel={() => solver.setShowSessionSummary(false)}
            />
          )}


          <FocusGuard />

          <ReferencePanel
            isOpen={solver.showRefPanel}
            onClose={() => solver.setShowRefPanel(false)}
            problem={solver.currentProblem}
          />

          {solver.showTutor && (
            <TutorModal
              problem={solver.currentProblem}
              steps={solver.steps}
              currentEquation={solver.currentEquation}
              onClose={() => solver.setShowTutor(false)}
            />
          )}
        </>
      )}

      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        settings={visualSettings}
        onUpdateSettings={(key, val) => setVisualSettings(prev => ({ ...prev, [key]: val }))}
      />

      {/* About modal renders at top level — accessible from landing page */}
      {showAbout && (
        <AboutModal
          onClose={() => {
            setShowAbout(false);
            setShowAboutDysgraphia(false);
          }}
          initialShowDysgraphia={showAboutDysgraphia}
        />
      )}

      {/* Resume session modal */}
      {solver.showResumeModal && solver.savedSession && (
        <ResumeSessionModal
          session={solver.savedSession}
          onResume={solver.handleResumeSession}
          onDiscard={solver.handleDiscardSession}
          onCancel={() => solver.setShowResumeModal(false)}
        />
      )}

      <ReloadPrompt />
      <Analytics />
    </div>
  )
}

export default App
