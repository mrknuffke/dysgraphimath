import { useState, useRef } from 'react';
import { Upload, Copy, FileDown, Loader2, AlertCircle } from 'lucide-react';
import { cleanupHandwriting } from '../../services/geminiService';
import { generateCleanupPDF } from '../../utils/pdfGenerator';
import './CleanupMode.css';

const CleanupMode = ({ studentName = '' }) => {
  const [phase, setPhase] = useState('upload'); // 'upload' | 'processing' | 'review'
  const [originalImage, setOriginalImage] = useState(null);
  const [cleanedText, setCleanedText] = useState('');
  const [error, setError] = useState(null);
  const [copyFeedback, setCopyFeedback] = useState(false);
  const [isDragActive, setIsDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const handleFile = (file) => {
    if (!file) return;
    setError(null);

    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = reader.result;
      setOriginalImage(dataUrl);
      const base64 = dataUrl.replace(/^data:.+;base64,/, '');
      const mimeType = file.type;
      processCleanup(base64, mimeType);
    };
    reader.readAsDataURL(file);
  };

  const processCleanup = async (base64, mimeType) => {
    setPhase('processing');
    try {
      const result = await cleanupHandwriting(base64, mimeType);
      setCleanedText(result);
      setPhase('review');
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
      setPhase('upload');
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(cleanedText);
      setCopyFeedback(true);
      setTimeout(() => setCopyFeedback(false), 2000);
    } catch {
      setError('Could not copy to clipboard.');
    }
  };

  const handleExportPDF = () => {
    generateCleanupPDF(cleanedText, studentName);
  };

  const handleNewUpload = () => {
    setPhase('upload');
    setOriginalImage(null);
    setCleanedText('');
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Upload phase
  if (phase === 'upload') {
    return (
      <div className="cleanup-container">
        <div className="cleanup-upload-area">
          <div
            className={`cleanup-drop-zone ${isDragActive ? 'active' : ''}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={48} />
            <h2>Upload Your Work</h2>
            <p>Drop a photo or scan of your handwritten work here, or tap to browse</p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,application/pdf"
              hidden
              onChange={handleFileSelect}
            />
          </div>
          {error && (
            <div className="cleanup-error">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Processing phase
  if (phase === 'processing') {
    return (
      <div className="cleanup-container">
        <div className="cleanup-processing">
          <Loader2 size={48} className="spinner" />
          <h2>Cleaning up your work...</h2>
          <p>This usually takes a few seconds</p>
        </div>
      </div>
    );
  }

  // Review phase (side-by-side)
  return (
    <div className="cleanup-container">
      <div className="cleanup-compare">
        <div className="cleanup-panel cleanup-original">
          <h3>Your Original</h3>
          <div className="cleanup-image-container">
            <img src={originalImage} alt="Original work" />
          </div>
        </div>

        <div className="cleanup-panel cleanup-cleaned">
          <h3>Cleaned Up Version</h3>
          <textarea
            className="cleanup-editor"
            value={cleanedText}
            onChange={(e) => setCleanedText(e.target.value)}
          />
        </div>
      </div>

      <div className="cleanup-actions">
        <button className="cleanup-action-btn" onClick={handleCopyText}>
          <Copy size={16} />
          {copyFeedback ? 'Copied!' : 'Copy Text'}
        </button>
        <button className="cleanup-action-btn primary" onClick={handleExportPDF}>
          <FileDown size={16} />
          Export PDF
        </button>
        <button className="cleanup-action-btn secondary" onClick={handleNewUpload}>
          <Upload size={16} />
          Upload Another
        </button>
      </div>

      {error && (
        <div className="cleanup-error">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};

export default CleanupMode;
