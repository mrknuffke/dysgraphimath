import { useState, useRef, useCallback } from 'react';
import { Upload, Copy, FileDown, Loader2, AlertCircle, Mic, Camera, Wand2, Check, X, Layers, Trash2, RefreshCw } from 'lucide-react';
import { cleanupHandwriting, applyCleanupCorrection } from '../../services/geminiService';
import { generateCleanupPDF, generateCleanupBatchPDF } from '../../utils/pdfGenerator';
import { useAudioRecorder } from '../../utils/useAudioRecorder';
import { transcribeSpeech } from '../../services/speech';
import { prepareFile } from '../../utils/prepareFile';
import { messageFor } from '../../utils/userError';
import { useToast } from '../../context/ToastContext';
import ExportOptionsModal from '../ExportOptions/ExportOptionsModal';
import WebcamCapture from '../WebcamCapture/WebcamCapture';
import './CleanupMode.css';
import { logger } from '../../utils/logger';

const CleanupMode = ({ studentName = '', isOnline = true }) => {
  const toast = useToast();
  const [phase, setPhase] = useState('upload'); // 'upload' | 'processing' | 'review'
  const [originalImage, setOriginalImage] = useState(null);
  const [imageDataUrl, setImageDataUrl] = useState(null); // full data URL for PDF embedding
  const [cleanedText, setCleanedText] = useState('');
  const [error, setError] = useState(null);
  const [copyFeedback, setCopyFeedback] = useState(false);
  const [isDragActive, setIsDragActive] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [showExportOptions, setShowExportOptions] = useState(null); // 'single' | 'batch' | null
  const [showWebcam, setShowWebcam] = useState(false);
  const [batchPages, setBatchPages] = useState([]); // Array of { cleanedText, originalImage, imageDataUrl }

  // Correction toolbar state
  const [selection, setSelection] = useState({ start: 0, end: 0, text: '' });
  const [correctionInput, setCorrectionInput] = useState('');
  const [isApplyingCorrection, setIsApplyingCorrection] = useState(false);
  const [correctionRecording, setCorrectionRecording] = useState(false);

  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const textareaRef = useRef(null);
  const { isRecording, startRecording, stopRecording } = useAudioRecorder();

  const handleFile = async (file) => {
    if (!file) return;
    setError(null);

    if (!isOnline) {
      setError('OCR requires internet connection. Please go online to process handwriting.');
      return;
    }

    setPhase('processing');
    let dataUrl;
    try {
      dataUrl = await prepareFile(file);
    } catch (err) {
      logger.error('Could not open file:', err);
      setError(messageFor(err, "I couldn't open that file. Try another one."));
      setPhase('upload');
      return;
    }
    setOriginalImage(dataUrl);
    setImageDataUrl(dataUrl.startsWith('data:image') ? dataUrl : null); // shown in the exported PDF
    processCleanup(dataUrl);
  };

  const processCleanup = async (dataUrl) => {
    setPhase('processing');
    setError(null);
    try {
      setCleanedText(await cleanupHandwriting(dataUrl));
    } catch (err) {
      logger.error('Cleanup failed:', err);
      setError(messageFor(err, "I couldn't read that page."));
      setCleanedText('');
    }
    setPhase('review');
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

  const handleExportPDF = () => setShowExportOptions('single');

  const handleExportConfirm = ({ studentName: name, topic }) => {
    const mode = showExportOptions;
    setShowExportOptions(null);
    if (mode === 'single') {
      generateCleanupPDF(cleanedText, name, topic, imageDataUrl);
    } else if (mode === 'batch') {
      generateCleanupBatchPDF(batchPages, name, topic);
    }
  };

  const handleSaveToBatch = () => {
    if (!cleanedText.trim()) return;
    setBatchPages(prev => [...prev, { cleanedText, originalImage, imageDataUrl }]);
    toast.success(`Saved Page ${batchPages.length + 1} to your batch!`);
    handleNewUpload();
  };

  const handleNewUpload = () => {
    setPhase('upload');
    setOriginalImage(null);
    setImageDataUrl(null);
    setCleanedText('');
    setError(null);
    setSelection({ start: 0, end: 0, text: '' });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // ── Selection tracking ─────────────────────────────────────────────────────

  const handleTextareaSelect = useCallback(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    if (start !== end) {
      setSelection({ start, end, text: ta.value.substring(start, end) });
    } else {
      setSelection({ start, end, text: '' });
    }
  }, []);

  const clearSelection = useCallback(() => {
    setSelection({ start: 0, end: 0, text: '' });
    setCorrectionInput('');
  }, []);

  // ── Apply AI correction to selected text ───────────────────────────────────

  const applyCorrection = async (instruction) => {
    if (!instruction.trim() || !selection.text) return;
    setIsApplyingCorrection(true);
    setError(null);
    try {
      const { correctedSelection } = await applyCleanupCorrection(
        cleanedText,
        selection.text,
        instruction
      );
      // Splice the correction back in
      const before = cleanedText.substring(0, selection.start);
      const after = cleanedText.substring(selection.end);
      const newText = before + correctedSelection + after;
      setCleanedText(newText);
      clearSelection();
    } catch (err) {
      setError(messageFor(err, "I couldn't make that change. Try again."));
    } finally {
      setIsApplyingCorrection(false);
    }
  };

  // ── Correction toolbar mic ─────────────────────────────────────────────────

  const handleCorrectionMic = async () => {
    if (correctionRecording) {
      setCorrectionRecording(false);
      const blob = await stopRecording();
      setIsApplyingCorrection(true);
      try {
        await applyCorrection(await transcribeSpeech(blob));
      } catch (err) {
        logger.error(err);
        setError(messageFor(err, "I couldn't use that recording. Try again."));
        setIsApplyingCorrection(false);
      }
    } else {
      setCorrectionRecording(await startRecording());
    }
  };

  // ── Main mic (no selection) — insert at cursor ─────────────────────────────

  const handleMicClick = async () => {
    if (isRecording) {
      const blob = await stopRecording();
      setIsTranscribing(true);
      try {
        const text = await transcribeSpeech(blob);
        const textarea = textareaRef.current;
        const start = textarea?.selectionStart ?? cleanedText.length;
        const end = textarea?.selectionEnd ?? cleanedText.length;
        setCleanedText(cleanedText.slice(0, start) + text + cleanedText.slice(end));
        requestAnimationFrame(() => {
          textarea?.focus();
          textarea?.setSelectionRange(start + text.length, start + text.length);
        });
      } catch (err) {
        logger.error(err);
        setError(messageFor(err, "I couldn't use that recording. Try again."));
      } finally {
        setIsTranscribing(false);
      }
    } else {
      await startRecording();
    }
  };

  const handleWebcamCapture = (blob) => {
    setShowWebcam(false);
    const file = new File([blob], 'webcam-capture.jpg', { type: 'image/jpeg' });
    handleFile(file);
  };

  const handleTakePhoto = async () => {
    if (typeof navigator !== 'undefined' && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        // Quick check: does the browser actually grant camera access?
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        // Got access – stop the test stream immediately and open the webcam UI
        stream.getTracks().forEach(track => track.stop());
        setShowWebcam(true);
      } catch {
        // Camera denied or unavailable — silently fallback to file input
        cameraInputRef.current?.click();
      }
    } else {
      cameraInputRef.current?.click();
    }
  };

  const exportWindow = showExportOptions && (
    <ExportOptionsModal
      studentName={studentName}
      onDownload={handleExportConfirm}
      onClose={() => setShowExportOptions(null)}
    />
  );

  if (phase === 'upload') {
    return (
      <div className="cleanup-container">
        {batchPages.length > 0 && (
          <div className="cleanup-batch-status" style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '0.75rem 1rem',
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-color)',
            borderRadius: '8px',
            marginBottom: '1rem',
            fontSize: '0.9rem',
            width: '100%',
            boxSizing: 'border-box'
          }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <Layers size={16} style={{ color: 'var(--accent-primary)' }} />
              <strong>Batch Queue:</strong> {batchPages.length} cleaned page{batchPages.length !== 1 ? 's' : ''} saved in queue.
            </span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className="cleanup-action-btn primary" onClick={() => setShowExportOptions('batch')} style={{ padding: '0.3rem 0.8rem', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                <FileDown size={14} /> Export Compiled Batch ({batchPages.length})
              </button>
              <button className="cleanup-action-btn secondary" onClick={() => { if (confirm('Discard all batch pages?')) setBatchPages([]); }} style={{ padding: '0.3rem 0.8rem', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: 'var(--error)' }}>
                <Trash2 size={14} /> Clear Batch
              </button>
            </div>
          </div>
        )}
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
          <button className="cleanup-camera-btn" onClick={handleTakePhoto}>
            <Camera size={18} />
            Take Photo
          </button>
          {error && (
            <div className="cleanup-error">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}
          {exportWindow}
        </div>
      </div>
    );
  }

  // ─── Processing phase ────────────────────────────────────────────────────────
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

  // ─── Review phase ────────────────────────────────────────────────────────────
  const hasSelection = selection.text.length > 0;

  return (
    <div className="cleanup-container">
      {batchPages.length > 0 && (
        <div className="cleanup-batch-status" style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '0.75rem 1rem',
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border-color)',
          borderRadius: '8px',
          marginBottom: '1rem',
          fontSize: '0.9rem',
          width: '100%',
          boxSizing: 'border-box'
        }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <Layers size={16} style={{ color: 'var(--accent-primary)' }} />
            <strong>Batch Queue:</strong> {batchPages.length} cleaned page{batchPages.length !== 1 ? 's' : ''} saved in queue.
          </span>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="cleanup-action-btn primary" onClick={() => setShowExportOptions('batch')} style={{ padding: '0.3rem 0.8rem', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
              <FileDown size={14} /> Export Compiled Batch ({batchPages.length})
            </button>
            <button className="cleanup-action-btn secondary" onClick={() => { if (confirm('Discard all batch pages?')) setBatchPages([]); }} style={{ padding: '0.3rem 0.8rem', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: 'var(--error)' }}>
              <Trash2 size={14} /> Clear Batch
            </button>
          </div>
        </div>
      )}
      <div className="cleanup-compare">
        <div className="cleanup-panel cleanup-original">
          <h3>Your Original</h3>
          <div className="cleanup-image-container">
            {imageDataUrl ? <img src={imageDataUrl} alt="Original work" /> : <p>Your PDF</p>}
          </div>
        </div>

        <div className="cleanup-panel cleanup-cleaned">
          <div className="cleanup-panel-header">
            <h3>Cleaned Up Version</h3>
            {/* Main mic — only shown when nothing is selected */}
            {!hasSelection && (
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
            )}
          </div>

          {/* Fix selection toolbar — shown only when text is selected */}
          {hasSelection && (
            <div className="cleanup-correction-bar">
              <div className="cleanup-correction-label">
                <Wand2 size={14} />
                <span>Fix selected text:</span>
              </div>
              <div className="cleanup-correction-preview">
                {selection.text}
              </div>
              <div className="cleanup-correction-controls">
                <input
                  className="cleanup-correction-input"
                  type="text"
                  placeholder="Type correction instruction…"
                  value={correctionInput}
                  onChange={(e) => setCorrectionInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && applyCorrection(correctionInput)}
                  disabled={isApplyingCorrection || correctionRecording}
                  autoFocus
                />
                <button
                  className={`cleanup-correction-mic ${correctionRecording ? 'recording' : ''}`}
                  onClick={handleCorrectionMic}
                  disabled={isApplyingCorrection}
                >
                  <Mic size={14} />
                  {correctionRecording ? 'Stop' : 'Speak'}
                </button>
                <button
                  className="cleanup-correction-apply"
                  onClick={() => applyCorrection(correctionInput)}
                  disabled={isApplyingCorrection || !correctionInput.trim()}
                >
                  {isApplyingCorrection ? <Loader2 size={14} className="spinner" /> : <Check size={14} />}
                  {isApplyingCorrection ? 'Fixing…' : 'Fix it'}
                </button>
                <button
                  className="cleanup-correction-cancel"
                  onClick={clearSelection}
                  disabled={isApplyingCorrection}
                >
                  <X size={14} />
                  Cancel
                </button>
              </div>
            </div>
          )}

          <textarea
            ref={textareaRef}
            className={`cleanup-editor ${hasSelection ? 'has-selection' : ''}`}
            value={cleanedText}
            onChange={(e) => setCleanedText(e.target.value)}
            onSelect={handleTextareaSelect}
            onMouseUp={handleTextareaSelect}
            onKeyUp={handleTextareaSelect}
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
          Export Page PDF
        </button>
        <button className="cleanup-action-btn secondary" onClick={handleSaveToBatch}>
          <Layers size={16} />
          Save to Batch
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
          {!cleanedText && (
            <button className="cleanup-action-btn secondary" onClick={() => processCleanup(originalImage)}>
              <RefreshCw size={16} />
              Try again
            </button>
          )}
        </div>
      )}

      {exportWindow}

      {showWebcam && (
        <WebcamCapture
          onCapture={handleWebcamCapture}
          onClose={() => setShowWebcam(false)}
        />
      )}
    </div>
  );
};

export default CleanupMode;
