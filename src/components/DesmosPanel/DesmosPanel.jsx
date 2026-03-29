import { useEffect, useRef } from 'react';
import { X, LineChart, Hash } from 'lucide-react';
import './DesmosPanel.css';

const DesmosPanel = ({ isOpen, desmosType, onTypeChange, onClose }) => {
  const sciRef = useRef(null);
  const graphRef = useRef(null);
  const sciInst = useRef(null);
  const graphInst = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      if (sciInst.current && typeof sciInst.current.destroy === 'function') {
        sciInst.current.destroy();
      }
      if (graphInst.current && typeof graphInst.current.destroy === 'function') {
        graphInst.current.destroy();
      }
      sciInst.current = null;
      graphInst.current = null;
      return;
    }

    const initCalculators = () => {
      if (window.Desmos) {
        if (sciRef.current && !sciInst.current) {
          sciInst.current = window.Desmos.ScientificCalculator(sciRef.current);
        }
        if (graphRef.current && !graphInst.current) {
          graphInst.current = window.Desmos.GraphingCalculator(graphRef.current, {
            keypad: true,
            expressions: true,
            settingsMenu: false
          });
        }
      } else {
        setTimeout(initCalculators, 200);
      }
    };

    initCalculators();
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        if (desmosType === 'scientific' && sciInst.current && typeof sciInst.current.resize === 'function') {
          sciInst.current.resize();
        }
        if (desmosType === 'graphing' && graphInst.current && typeof graphInst.current.resize === 'function') {
          graphInst.current.resize();
        }
      }, 50);
    }
  }, [desmosType, isOpen]);

  return (
    <div className={`desmos-panel ${isOpen ? 'open' : ''}`}>
      <div className="desmos-header">
        <div className="desmos-type-toggle">
          <button
            className={`desmos-type-btn ${desmosType === 'scientific' ? 'active' : ''}`}
            onClick={() => onTypeChange('scientific')}
            title="Scientific Calculator"
          >
            <Hash size={14} /> Scientific
          </button>
          <button
            className={`desmos-type-btn ${desmosType === 'graphing' ? 'active' : ''}`}
            onClick={() => onTypeChange('graphing')}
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
        <div className="desmos-iframe-container">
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
      )}
    </div>
  );
};

export default DesmosPanel;
