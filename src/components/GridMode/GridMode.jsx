import { useState, useRef } from 'react';
import { Download, Upload, Loader2, AlertCircle, Grid3X3, Circle, Camera, Plus } from 'lucide-react';
import { generateGridPaperPDF, generateWorksheetPDF } from '../../utils/pdfGenerator';
import { extractEquation } from '../../services/ocrService';
import { isHeicFile, convertHeicToJpeg } from '../../utils/heicConverter';
import ExportOptionsModal from '../ExportOptions/ExportOptionsModal';
import WebcamCapture from '../WebcamCapture/WebcamCapture';
import { useToast } from '../../context/ToastContext';
import './GridMode.css';
import { logger } from '../../utils/logger';

const GridMode = ({ studentName, isOnline = true }) => {
  const toast = useToast();
  // Grid settings
  const [paperSize, setPaperSize] = useState('a4');
  const [gridStyle, setGridStyle] = useState('boxes');
  const [cellSize, setCellSize] = useState(8);
  const [pageCount, setPageCount] = useState(1);

  // Worksheet mode
  const [worksheetProblems, setWorksheetProblems] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const [showExportOptions, setShowExportOptions] = useState(null); // 'blank' | 'worksheet' | null
  const [showWebcam, setShowWebcam] = useState(false);
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const handleGenerateBlank = () => {
    setShowExportOptions('blank');
  };

  const handleExportConfirm = ({ studentName: name, topic }) => {
    const mode = showExportOptions;
    setShowExportOptions(null);
    if (mode === 'blank') {
      generateGridPaperPDF({ paperSize, gridStyle, cellSize, pages: pageCount, studentName: name, topic });
    } else if (mode === 'worksheet' && worksheetProblems) {
      generateWorksheetPDF({ problems: worksheetProblems, paperSize, gridStyle, cellSize, studentName: name, topic });
    }
  };

  const handleFile = async (file) => {
    if (!file) return;
    setError(null);

    if (!isOnline) {
      setError('Worksheet maker requires internet connection. Please go online to process problem sets.');
      return;
    }

    const MAX_MB = 20;
    if (file.size > MAX_MB * 1024 * 1024) {
      setError(`File too large (max ${MAX_MB}MB). Please compress or crop your image.`);
      return;
    }

    setIsProcessing(true);

    try {
      let processBlob = file;
      let mimeType = file.type || 'image/jpeg';
      if (isHeicFile(file)) {
        try {
          processBlob = await convertHeicToJpeg(file);
          mimeType = 'image/jpeg';
        } catch (err) {
          logger.error('HEIC conversion failed:', err);
          setError(err.message);
          setIsProcessing(false);
          return;
        }
      }

      const reader = new FileReader();
      const dataUrl = await new Promise((resolve, reject) => {
        reader.onloadend = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(processBlob);
      });

      const base64 = dataUrl.replace(/^data:.+;base64,/, '');
      const extracted = await extractEquation(base64, mimeType);

      if (!extracted) {
        setError('Could not find any problems in that file. Try a clearer image.');
        setIsProcessing(false);
        return;
      }

      const problems = extracted.split('\n').map(p => p.trim()).filter(Boolean);
      if (problems.length === 0) {
        setError('No problems found. Try a different image.');
        setIsProcessing(false);
        return;
      }

      setWorksheetProblems(prev => {
        if (prev) {
          toast.success(`Added ${problems.length} new problems to your worksheet!`);
          return [...prev, ...problems];
        } else {
          toast.success(`Extracted ${problems.length} problems successfully!`);
          return problems;
        }
      });
    } catch (err) {
      setError(err.message || 'Failed to process file.');
      toast.error('Failed to extract problems.');
    }
    setIsProcessing(false);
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

  const handleWebcamCapture = (blob) => {
    setShowWebcam(false);
    const file = new File([blob], 'webcam-capture.jpg', { type: 'image/jpeg' });
    handleFile(file);
  };

  const handleTakePhoto = () => {
    if (typeof navigator !== 'undefined' && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      setShowWebcam(true);
    } else {
      cameraInputRef.current?.click();
    }
  };

  const handleGenerateWorksheet = () => {
    if (!worksheetProblems) return;
    setShowExportOptions('worksheet');
  };

  const handleEditProblem = (index, newText) => {
    setWorksheetProblems(prev => {
      const updated = [...prev];
      updated[index] = newText;
      return updated;
    });
  };

  const handleRemoveProblem = (index) => {
    setWorksheetProblems(prev => prev.filter((_, i) => i !== index));
  };

  const handleClearWorksheet = () => {
    setWorksheetProblems(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="grid-mode-container">
      {/* Settings Panel */}
      <div className="grid-settings">
        <h2>Grid Paper Settings</h2>

        <div className="grid-settings-row">
          <label>Paper Size</label>
          <div className="grid-toggle-group">
            <button
              className={`grid-toggle ${paperSize === 'a4' ? 'active' : ''}`}
              onClick={() => setPaperSize('a4')}
            >
              A4 <span className="grid-dim">210 x 297mm</span>
            </button>
            <button
              className={`grid-toggle ${paperSize === 'a3' ? 'active' : ''}`}
              onClick={() => setPaperSize('a3')}
            >
              A3 <span className="grid-dim">297 x 420mm</span>
            </button>
          </div>
        </div>

        <div className="grid-settings-row">
          <label>Grid Style</label>
          <div className="grid-toggle-group">
            <button
              className={`grid-toggle ${gridStyle === 'boxes' ? 'active' : ''}`}
              onClick={() => setGridStyle('boxes')}
            >
              <Grid3X3 size={16} /> Boxes
            </button>
            <button
              className={`grid-toggle ${gridStyle === 'dots' ? 'active' : ''}`}
              onClick={() => setGridStyle('dots')}
            >
              <Circle size={10} /> Dots
            </button>
          </div>
        </div>

        <div className="grid-settings-row">
          <label>Cell Size</label>
          <div className="grid-toggle-group">
            <button className={`grid-toggle ${cellSize === 5 ? 'active' : ''}`} onClick={() => setCellSize(5)}>
              Small <span className="grid-dim">5mm</span>
            </button>
            <button className={`grid-toggle ${cellSize === 8 ? 'active' : ''}`} onClick={() => setCellSize(8)}>
              Medium <span className="grid-dim">8mm</span>
            </button>
            <button className={`grid-toggle ${cellSize === 12 ? 'active' : ''}`} onClick={() => setCellSize(12)}>
              Large <span className="grid-dim">12mm</span>
            </button>
          </div>
        </div>

        <div className="grid-settings-row">
          <label>Pages</label>
          <div className="grid-page-control">
            <button onClick={() => setPageCount(Math.max(1, pageCount - 1))} disabled={pageCount <= 1}>-</button>
            <span>{pageCount}</span>
            <button onClick={() => setPageCount(Math.min(20, pageCount + 1))}>+</button>
          </div>
        </div>

        <button className="grid-generate-btn" onClick={handleGenerateBlank}>
          <Download size={18} />
          Generate Blank Grid Paper
        </button>
      </div>

      {/* Worksheet Section */}
      <div className="grid-worksheet">
        <h2>Make a Worksheet</h2>
        <p className="grid-worksheet-desc">Upload a photo of problems to create gridded worksheets — one problem per page with work space below.</p>

        {!worksheetProblems ? (
          <>
            <div
              className={`grid-drop-zone ${isDragActive ? 'active' : ''}`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              {isProcessing ? (
                <>
                  <Loader2 size={36} className="spinner" />
                  <p>Extracting problems...</p>
                </>
              ) : (
                <>
                  <Upload size={36} />
                  <p>Drop a photo of your problem set here, or tap to browse</p>
                </>
              )}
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
            <button className="grid-camera-btn" onClick={handleTakePhoto}>
              <Camera size={18} />
              Take Photo
            </button>
            {error && (
              <div className="grid-error">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}
          </>
        ) : (
          <div className="grid-problems-preview">
            <p className="grid-problems-count">{worksheetProblems.length} problem{worksheetProblems.length !== 1 ? 's' : ''} found</p>
            <div className="grid-problems-list">
              {worksheetProblems.map((problem, i) => (
                <div key={i} className="grid-problem-item">
                  <span className="grid-problem-num">{i + 1}.</span>
                  <textarea
                    value={problem}
                    onChange={(e) => handleEditProblem(i, e.target.value)}
                    className="grid-problem-input"
                    placeholder="Enter problem text..."
                  />
                  <button className="grid-problem-remove" onClick={() => handleRemoveProblem(i)} title="Remove">×</button>
                </div>
              ))}
            </div>

            <div className="grid-problems-add-actions" style={{ display: 'flex', gap: '0.75rem', margin: '1rem 0' }}>
              <button className="grid-add-more-btn" onClick={() => fileInputRef.current?.click()} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
                <Upload size={14} /> Upload More
              </button>
              <button className="grid-add-more-btn" onClick={handleTakePhoto} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
                <Camera size={14} /> Take Photo
              </button>
            </div>

            <div className="grid-worksheet-actions">
              <button className="grid-generate-btn" onClick={handleGenerateWorksheet}>
                <Download size={18} />
                Generate Worksheet PDF
              </button>
              <button className="grid-clear-btn" onClick={handleClearWorksheet}>
                Start Over
              </button>
            </div>
          </div>
        )}
      </div>

      {showExportOptions && (
        <ExportOptionsModal
          studentName={studentName}
          onExport={handleExportConfirm}
          onCancel={() => setShowExportOptions(null)}
        />
      )}

      {showWebcam && (
        <WebcamCapture
          onCapture={handleWebcamCapture}
          onClose={() => setShowWebcam(false)}
        />
      )}
    </div>
  );
};

export default GridMode;
