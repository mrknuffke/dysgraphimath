import { useState, useRef, useEffect } from 'react';
import { Upload, Copy, FileDown, Loader2, AlertCircle, Mic, Camera } from 'lucide-react';
import { cleanupHandwriting } from '../../services/geminiService';
import { generateCleanupPDF } from '../../utils/pdfGenerator';
import { useAudioRecorder } from '../../utils/useAudioRecorder';
import { isHeicFile, convertHeicToJpeg } from '../../utils/heicConverter';
import ExportOptionsModal from '../ExportOptions/ExportOptionsModal';
import './CleanupMode.css';

const CleanupMode = ({ studentName = '' }) => {
  const [phase, setPhase] = useState('upload'); // 'upload' | 'processing' | 'review'
  const [originalImage, setOriginalImage] = useState(null);
  const [cleanedText, setCleanedText] = useState('');
  const [error, setError] = useState(null);
  const [copyFeedback, setCopyFeedback] = useState(false);
  const [isDragActive, setIsDragActive] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [showExportOptions, setShowExportOptions] = useState(false);
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const textareaRef = useRef(null);
  const { isRecording, startRecording, stopRecording } = useAudioRecorder();

  const handleFile = async (file) => {
    if (!file) return;
    setError(null);

    let processBlob = file;
    let mimeType = file.type || 'image/jpeg';

    if (isHeicFile(file)) {
      setPhase('processing');
      try {
        processBlob = await convertHeicToJpeg(file);
        mimeType = 'image/jpeg';
      } catch (err) {
        console.error('HEIC conversion failed:', err);
        setError(err.message);
        setPhase('upload');
        return;
      }
    }

    // Use object URL for fast image display
    const displayUrl = URL.createObjectURL(processBlob);
    setOriginalImage(displayUrl);

    // Read base64 for Gemini API
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result.replace(/^data:.+;base64,/, '');
      processCleanup(base64, mimeType);
    };
    reader.readAsDataURL(processBlob);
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
    setShowExportOptions(true);
  };

  const handleExportConfirm = ({ studentName: name, topic }) => {
    setShowExportOptions(false);
    generateCleanupPDF(cleanedText, name, topic);
  };

  // Revoke object URLs on cleanup
  useEffect(() => {
    return () => {
      if (originalImage && originalImage.startsWith('blob:')) {
        URL.revokeObjectURL(originalImage);
      }
    };
  }, [originalImage]);

  const handleNewUpload = () => {
    if (originalImage && originalImage.startsWith('blob:')) {
      URL.revokeObjectURL(originalImage);
    }
    setPhase('upload');
    setOriginalImage(null);
    setCleanedText('');
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleMicClick = async () => {
    if (isRecording) {
      const blob = await stopRecording();
      if (blob && blob.size > 0) {
        setIsTranscribing(true);
        try {
          const { transcribeAudio, isAIReady } = await import('../../services/intentParser');
          if (!isAIReady()) {
            setError('Speech transcription not available without API key.');
            setIsTranscribing(false);
            return;
          }
          const result = await transcribeAudio(blob);
          if (result.error) {
            setError('Transcription error: ' + result.error);
          } else if (result.text) {
            const textarea = textareaRef.current;
            if (textarea) {
              const start = textarea.selectionStart;
              const end = textarea.selectionEnd;
              const before = cleanedText.substring(0, start);
              const after = cleanedText.substring(end);
              const newText = before + result.text + after;
              setCleanedText(newText);
              requestAnimationFrame(() => {
                textarea.selectionStart = textarea.selectionEnd = start + result.text.length;
                textarea.focus();
              });
            } else {
              setCleanedText(prev => prev + ' ' + result.text);
            }
          } else {
            setError('Could not understand audio. Try speaking clearly.');
          }
        } catch (err) {
          console.error(err);
          setError('Transcription error: ' + err.message);
        } finally {
          setIsTranscribing(false);
        }
      }
    } else {
      await startRecording();
    }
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
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              hidden
              onChange={handleFileSelect}
            />
          </div>
          <button className="cleanup-camera-btn" onClick={() => cameraInputRef.current?.click()}>
            <Camera size={18} />
            Take Photo
          </button>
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
          <div className="cleanup-panel-header">
            <h3>Cleaned Up Version</h3>
            <button
              className={`cleanup-mic-btn ${isRecording ? 'recording' : ''}`}
              onClick={handleMicClick}
              disabled={isTranscribing}
              title={isRecording ? 'Stop recording' : isTranscribing ? 'Transcribing...' : 'Dictate corrections'}
            >
              <Mic size={18} />
              {isRecording && <span className="cleanup-mic-label">Listening...</span>}
              {isTranscribing && <span className="cleanup-mic-label">Transcribing...</span>}
            </button>
          </div>
          <textarea
            ref={textareaRef}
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

      {showExportOptions && (
        <ExportOptionsModal
          studentName={studentName}
          onExport={handleExportConfirm}
          onCancel={() => setShowExportOptions(false)}
        />
      )}
    </div>
  );
};

export default CleanupMode;
