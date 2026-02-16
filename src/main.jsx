import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/opendyslexic'
import './index.css'
import App from './App.jsx'
import ErrorBoundary from './components/ErrorBoundary/ErrorBoundary'
import { ProblemProvider } from './context/ProblemContext'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <ProblemProvider>
        <App />
      </ProblemProvider>
    </ErrorBoundary>
  </StrictMode>,
)
