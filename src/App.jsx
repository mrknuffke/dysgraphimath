import { useState } from 'react'
import Grid from './components/Grid/Grid'
import Calculator from './components/Tools/Calculator'
import MagicPanel from './components/Magic/MagicPanel'
import TutorPanel from './components/Tutor/TutorPanel'
import './App.css'

function App() {
  const [incomingGridData, setIncomingGridData] = useState({});
  const [currentGridState, setCurrentGridState] = useState({});

  const handleAIUpdate = (data) => {
    setIncomingGridData(data);
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>DysgraphiMath</h1>
      </header>
      <main className="main-content">
        <aside className="sidebar-left">
          <Calculator />
        </aside>
        <section className="workspace">
          <Grid
            incomingData={incomingGridData}
            onGridChange={setCurrentGridState}
          />
        </section>
        <aside className="sidebar-right">
          <MagicPanel onGridUpdate={handleAIUpdate} />
          <TutorPanel gridContext={currentGridState} />
        </aside>
      </main>
    </div>
  )
}

export default App
