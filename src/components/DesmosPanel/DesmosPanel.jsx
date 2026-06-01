import { useEffect, useRef, useState } from 'react';
import { X, LineChart, Hash, AlertCircle, Loader2 } from 'lucide-react';
import './DesmosPanel.css';
import { logger } from '../../utils/logger';

const DesmosPanel = ({ isOpen, desmosType, onTypeChange, onClose }) => {
  const sciRef = useRef(null);
  const graphRef = useRef(null);
  const sciInst = useRef(null);
  const graphInst = useRef(null);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      // Cleanup calculators on close
      if (sciInst.current && typeof sciInst.current.destroy === 'function') {
        sciInst.current.destroy();
      }
      if (graphInst.current && typeof graphInst.current.destroy === 'function') {
        graphInst.current.destroy();
      }
      sciInst.current = null;
      graphInst.current = null;
      setIsLoading(true);
      setLoadError(false);
      return;
    }

    let retries = 0;
    const maxRetries = 15; // 3 seconds total wait

    const initCalculator = () => {
      if (!isOpen) return;

      if (window.Desmos) {
        try {
          setIsLoading(false);
          setLoadError(false);

          // Lazy-load ONLY the active calculator type when its DOM element is visible
          if (desmosType === 'scientific' && sciRef.current && !sciInst.current) {
            sciInst.current = window.Desmos.ScientificCalculator(sciRef.current);
          } else if (desmosType === 'graphing' && graphRef.current && !graphInst.current) {
            graphInst.current = window.Desmos.GraphingCalculator(graphRef.current, {
              keypad: true,
              expressions: true,
              settingsMenu: false
            });
          }
        } catch (err) {
          logger.error('Failed to initialize Desmos calculator instance:', err);
          setLoadError(true);
        }
      } else {
        retries++;
        if (retries >= maxRetries) {
          logger.warn('Desmos API failed to load after maximum retries.');
          setIsLoading(false);
          setLoadError(true);
        } else {
          setTimeout(initCalculator, 200);
        }
      }
    };

    // Give DOM a tick to render containers before calculating sizes
    const t = setTimeout(initCalculator, 50);
    return () => clearTimeout(t);
  }, [isOpen, desmosType]);

  // Handle panel resizing checks
  useEffect(() => {
    if (isOpen && !isLoading && !loadError) {
      const resizeTimer = setTimeout(() => {
        if (desmosType === 'scientific' && sciInst.current && typeof sciInst.current.resize === 'function') {
          sciInst.current.resize();
        }
        if (desmosType === 'graphing' && graphInst.current && typeof graphInst.current.resize === 'function') {
          graphInst.current.resize();
        }
      }, 100);
      return () => clearTimeout(resizeTimer);
    }
  }, [desmosType, isOpen, isLoading, loadError]);

  return (
    <div className={`desmos-panel ${isOpen ? 'open' : ''}`}>
      <div className="desmos-header">
        <div className="desmos-type-toggle">
          <button
            className={`desmos-type-btn ${desmosType === 'scientific' ? 'active' : ''}`}
            onClick={() => onTypeChange('scientific')}
            disabled={loadError}
            title="Scientific Calculator"
          >
            <Hash size={14} /> Scientific
          </button>
          <button
            className={`desmos-type-btn ${desmosType === 'graphing' ? 'active' : ''}`}
            onClick={() => onTypeChange('graphing')}
            disabled={loadError}
            title="Graphing Calculator"
          >
            <LineChart size={14} /> Graphing
          </button>
        </div>
        <button className="desmos-close-btn" onClick={onClose} title="Close Calculator">
          <X size={16} />
        </button>
      </div>

      {isOpen && (
        <div className="desmos-content-area">
          {isLoading && (
            <div className="desmos-status-overlay">
              <Loader2 size={32} className="spinner" style={{ color: 'var(--accent-primary)' }} />
              <p>Connecting to Desmos...</p>
            </div>
          )}

          {loadError && (
            <div className="desmos-status-overlay error">
              <AlertCircle size={32} style={{ color: 'var(--error)' }} />
              <h3>Calculator Unavailable</h3>
              <p>Could not connect to Desmos. Please verify your internet connection and reload the page.</p>
            </div>
          )}

          <div 
            className="desmos-iframe-container"
            style={{ display: (!isLoading && !loadError) ? 'flex' : 'none' }}
          >
            <div
              className="desmos-iframe"
              ref={sciRef}
              style={{ display: desmosType === 'scientific' ? 'block' : 'none' }}
            />
            <div
              className="desmos-iframe"
              ref={graphRef}
              style={{ display: desmosType === 'graphing' ? 'block' : 'none' }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default DesmosPanel;
