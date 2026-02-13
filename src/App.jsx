import { useState } from 'react'
import Grid from './components/Grid/Grid'
// import Calculator from './components/Tools/Calculator' // Kept for reference or simple mode?
import DesmosCalculator from './components/Tools/DesmosCalculator'
import MagicPanel from './components/Magic/MagicPanel'
import TutorPanel from './components/Tutor/TutorPanel'
import ProblemDisplay from './components/ProblemDisplay/ProblemDisplay'
import './App.css'

function App() {
  const [incomingGridData, setIncomingGridData] = useState({});
  const [currentGridState, setCurrentGridState] = useState({});
  const [calculatorInput, setCalculatorInput] = useState(null);
  const [problemSource, setProblemSource] = useState(null); // { type: 'image'|'text', data: string }

  const handleAIUpdate = (data) => {
    setIncomingGridData(data);
  };

  const handleProblemUpload = (source) => {
    setProblemSource(source);
  };

  const handleCalculatorPush = (value) => {
    setCalculatorInput(value);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>DysgraphiMath</h1>
        <button onClick={toggleFullscreen} className="fullscreen-btn" title="Toggle Fullscreen">
          ⛶
        </button>
      </header>
      <main className="main-content">
        <aside className="sidebar-left">
          <div style={{ height: '400px', marginBottom: '20px' }}>
            <DesmosCalculator onSendToGrid={handleCalculatorPush} />
          </div>
          <MagicPanel
            onGridUpdate={handleAIUpdate}
            onProblemUpload={handleProblemUpload}
          />
        </aside>
        <section className="workspace">
          <ProblemDisplay
            problemImage={problemSource?.type === 'image' ? problemSource.data : null}
            problemText={problemSource?.type === 'text' ? problemSource.data : null}
            onClose={() => setProblemSource(null)}
          />
          <Grid
            incomingData={incomingGridData}
            externalInput={calculatorInput}
            onGridChange={setCurrentGridState}
          />
        </section>
        <aside className="sidebar-right">
          <TutorPanel gridContext={currentGridState} />
        </aside>
      </main>
    </div>
  )
}

export default App
