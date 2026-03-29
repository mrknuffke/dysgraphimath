import { X, LineChart, Hash } from 'lucide-react';
import './DesmosPanel.css';

const DESMOS_URLS = {
  scientific: 'https://www.desmos.com/scientific?embed',
  graphing: 'https://www.desmos.com/calculator?embed',
};

const DesmosPanel = ({ isOpen, desmosType, onTypeChange, onClose }) => {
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
          <iframe
            className="desmos-iframe"
            src={DESMOS_URLS.scientific}
            title="Desmos Scientific Calculator"
            allow="clipboard-read; clipboard-write"
            style={{ display: desmosType === 'scientific' ? 'block' : 'none' }}
          />
          <iframe
            className="desmos-iframe"
            src={DESMOS_URLS.graphing}
            title="Desmos Graphing Calculator"
            allow="clipboard-read; clipboard-write"
            style={{ display: desmosType === 'graphing' ? 'block' : 'none' }}
          />
        </div>
      )}
    </div>
  );
};

export default DesmosPanel;
