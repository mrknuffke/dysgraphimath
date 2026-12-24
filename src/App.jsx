import { useState, useEffect } from 'react'
import { flushSync } from 'react-dom'
import { PlusCircle, BookOpen, GraduationCap, Calculator, Printer } from 'lucide-react'
import ProblemDisplay from './components/ProblemDisplay/ProblemDisplay'
import StepsDisplay from './components/StepsDisplay/StepsDisplay'
import OperationPanel from "./components/OperationPanel/OperationPanel";
import CustomProblemModal from './components/CustomProblem/CustomProblemModal'
import GraphDisplay from './components/GraphDisplay/GraphDisplay'
import { canGraph } from './components/GraphDisplay/graphData'
import SessionSetupModal from './components/SessionSetup/SessionSetupModal'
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
import { useAppHeight } from './utils/useAppHeight'

import { speakText } from './services/ttsService'
import './App.css'
import { logger } from './utils/logger'

import ReferencePanel from './components/ReferencePanel/ReferencePanel'
import AppHeader, { NavButton } from './components/AppHeader/AppHeader'
import PrintSheet from './components/PrintSheet/PrintSheet'
import ModeSelector from './components/ModeSelector/ModeSelector'
import CleanupMode from './components/CleanupMode/CleanupMode'
import GridMode from './components/GridMode/GridMode'
import ExportOptionsModal from './components/ExportOptions/ExportOptionsModal'
import ReloadPrompt from './components/ReloadPrompt/ReloadPrompt'
import OfflineIndicator from './components/OfflineIndicator/OfflineIndicator'
import PasscodeModal from './components/PasscodeModal/PasscodeModal'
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
  const [printJob, setPrintJob] = useState(null); // { work, name, title }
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
          checkMode: 'always',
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
      checkMode: 'always',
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
  useAppHeight();

  // Solver State Hook (encapsulates all solver-specific state & handlers)
  const solver = useSolverState({ toast, isOnline, isRecording, startRecording, stopRecording });

  // Keyboard shortcuts
  useKeyboardShortcuts([
    { key: 's', ctrl: true, shift: false, alt: false, action: () => setShowSettings(true) },
    ...(activeMode !== 'solver' ? [] : [
      { key: 'z', ctrl: true, shift: false, alt: false, action: () => solver.undoLastStep() },
      { key: 'y', ctrl: true, shift: false, alt: false, action: () => solver.redoStep() },
      { key: 'z', ctrl: true, shift: true, alt: false, action: () => solver.redoStep() },
      { key: 'p', ctrl: true, shift: false, alt: false, action: () => openPrint() },
    ]),
  ]);

  const sessionWork = activeMode === 'solver' ? solver.sessionWork() : [];
  const openPrint = () => {
    if (sessionWork.length > 0) solver.setShowSessionSummary(true);
    else toast.info('Nothing to print yet. Write a line first.');
  };

  const saveName = (name) => {
    solver.setStudentName(name);
    localStorage.setItem('studentName', name);
  };

  const printWork = ({ studentName, topic, explanation }) => {
    // Rendered right away: iPads only allow printing as a direct result of a tap.
    flushSync(() => {
      saveName(studentName);
      setPrintJob({ work: solver.sessionWork(explanation), name: studentName, title: topic });
    });
    const pageTitle = document.title;
    document.title = topic || 'Math work'; // the file name when saving as a PDF
    window.print();
    document.title = pageTitle;
  };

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
    if (activeMode === 'solver' && !solver.currentProblem && !solver.showSessionSetup && !solver.showCustomProblem && !solver.isProcessing) {
      solver.setShowSessionSetup(true);
    }
  }, [activeMode, solver.currentProblem, solver.showSessionSetup, solver.showCustomProblem, solver.isProcessing, solver]);

  const showsNotebook = !['visual', 'geometry', 'graphing'].includes(solver.currentProblem?.type)
    && !(solver.viewMode === 'graph' && canGraph(solver.currentEquation));

  const headerProps = {
    onHome: () => setActiveMode(null),
    isDarkMode,
    onToggleDarkMode: toggleDarkMode,
    onShowSettings: () => setShowSettings(true),
  };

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
          onStudentNameChange={saveName}
        />
      ) : activeMode === 'cleanup' ? (
        /* ===== Mode 1: Clean Up My Work ===== */
        <>
          <AppHeader {...headerProps}>
            <NavButton icon={Calculator} label="Calc" className={`desmos-toggle-btn ${showDesmos ? 'active' : ''}`} onClick={() => setShowDesmos(prev => !prev)} />
          </AppHeader>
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
          <AppHeader {...headerProps} />
          <main className="main-content-centered">
            <GridMode studentName={solver.studentName} isOnline={isOnline} />
          </main>
        </>
      ) : activeMode === 'thinkout' ? (
        /* ===== Mode 4: Think Out Loud ===== */
        <>
          <AppHeader {...headerProps}>
            <NavButton icon={Calculator} label="Calc" className={`desmos-toggle-btn ${showDesmos ? 'active' : ''}`} onClick={() => setShowDesmos(prev => !prev)} />
          </AppHeader>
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
          <AppHeader {...headerProps}>
            <NavButton icon={PlusCircle} label="New" onClick={() => solver.setShowSessionSetup(true)} disabled={solver.isProcessing} />
            <NavButton icon={Printer} label="Print" onClick={openPrint} />
            <NavButton icon={BookOpen} label="Formulas" onClick={() => solver.setShowRefPanel(true)} />
            <NavButton icon={GraduationCap} label="Tutor" onClick={() => solver.setShowTutor(true)} />
            <NavButton icon={Calculator} label="Calc" className={`desmos-toggle-btn ${showDesmos ? 'active' : ''}`} onClick={() => setShowDesmos(prev => !prev)} />
          </AppHeader>

          {solver.showDrawSolveModal && (
            <DrawSolveModal
              onClose={() => solver.setShowDrawSolveModal(false)}
              onAdd={solver.addHandwrittenLines}
              onFix={(line) => {
                solver.setDraft(line);
                solver.setShowDrawSolveModal(false);
              }}
              currentEquation={solver.currentEquation}
            />
          )}

          <div className="content-with-desmos">
          <main className={solver.currentProblem ? 'solver-main' : 'main-content-centered'}>
            {solver.currentProblem ? (
              <div className="workspace">
                <ProblemDisplay
                  problem={solver.currentProblem}
                  showEquation={!showsNotebook && solver.viewMode !== 'graph'}
                  position={solver.problemHistory.length + 1}
                  total={solver.problemHistory.length + 1 + solver.problemQueue.length}
                  onPrev={solver.handlePrevProblem}
                  onNext={solver.handleNextProblem}
                  onSpeak={() => speakText(solver.currentProblem.problemText)}
                  graphView={canGraph(solver.currentEquation) ? solver.viewMode === 'graph' : null}
                  onToggleGraph={() => solver.setViewMode(solver.viewMode === 'graph' ? 'steps' : 'graph')}
                  visualSettings={visualSettings}
                />

                {(solver.currentProblem.type === 'visual' || solver.currentProblem.type === 'geometry') ? (
                  <VisualDisplay
                    problem={solver.currentProblem}
                    onUpdate={() => { }}
                  />
                ) : !showsNotebook ? (
                  <GraphDisplay currentEquation={solver.currentEquation} />
                ) : (
                  <StepsDisplay
                    startEquation={solver.currentProblem.initialEquation}
                    steps={solver.steps}
                    isSolved={solver.isSolved}
                    canMarkDone={solver.canMarkDone}
                    editingIndex={solver.editing?.index ?? null}
                    visualSettings={visualSettings}
                    onOperation={solver.handleManualOperation}
                    onEditLine={solver.startEditing}
                    onCopyLine={solver.setDraft}
                    onEditStep={solver.editStep}
                    onMarkDone={solver.handleManualComplete}
                    onNext={solver.handleNextProblem}
                    hasNext={solver.problemQueue.length > 0}
                  />
                )}

                <CommandBar
                  draft={solver.draft}
                  onDraftChange={solver.setDraft}
                  onSubmit={solver.submitDraft}
                  editingIndex={solver.editing?.index ?? null}
                  onCancelEdit={solver.stopEditing}
                  currentEquation={solver.currentEquation}
                  variable={solver.currentProblem.variable}
                  onCopyLast={() => solver.setDraft(solver.currentEquation)}
                  onVoiceToggle={solver.handleVoiceStep}
                  isRecording={isRecording}
                  isProcessing={solver.isProcessing}
                  isOnline={isOnline}
                  onDraw={() => solver.setShowDrawSolveModal(true)}
                  onShowOperations={() => solver.setShowOperationPanel(true)}
                  onUndo={solver.undoLastStep}
                  canUndo={solver.steps.length > 0}
                  onRedo={solver.redoStep}
                  canRedo={solver.redoStack.length > 0}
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
              onStartStep={solver.setDraft}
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
                solver.openProblems([p]);
              }}
            />
          )}

          {solver.showSessionSetup && (
            <SessionSetupModal
              onSetupComplete={handleSetupComplete}
              onClose={() => solver.setShowSessionSetup(false)}
              isOnline={isOnline}
            />
          )}

          {solver.showSessionSummary && (
            <ExportOptionsModal
              studentName={solver.studentName}
              problemCount={sessionWork.length}
              onPrint={printWork}
              onDownload={(options) => {
                saveName(options.studentName);
                solver.downloadReport(options);
              }}
              onStartOver={() => {
                solver.setShowSessionSummary(false);
                solver.startNewSession();
              }}
              onClose={() => solver.setShowSessionSummary(false)}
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

      {printJob && <PrintSheet {...printJob} />}
      <PasscodeModal />
      <ReloadPrompt />
      <Analytics />
    </div>
  )
}

export default App
