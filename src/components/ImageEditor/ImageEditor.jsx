import React, { useState, useRef, useEffect } from 'react';
import { RotateCw, RotateCcw, Check, X } from 'lucide-react';
import './ImageEditor.css';

const ImageEditor = ({ imageUrl, onSave, onCancel }) => {
  const canvasRef = useRef(null);
  const [rotation, setRotation] = useState(0);
  const imageRef = useRef(null);

  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      imageRef.current = img;
      drawImage();
    };
    img.src = imageUrl;
  }, [imageUrl]);

  useEffect(() => {
    if (imageRef.current) {
      drawImage();
    }
  }, [rotation]);

  const drawImage = () => {
    const canvas = canvasRef.current;
    if (!canvas || !imageRef.current) return;

    const ctx = canvas.getContext('2d');
    const img = imageRef.current;

    const maxWidth = 800;
    const maxHeight = 600;

    let drawWidth = img.width;
    let drawHeight = img.height;

    if (rotation % 180 !== 0) {
      [drawWidth, drawHeight] = [drawHeight, drawWidth];
    }

    const scale = Math.min(maxWidth / drawWidth, maxHeight / drawHeight, 1);
    drawWidth *= scale;
    drawHeight *= scale;

    canvas.width = drawWidth;
    canvas.height = drawHeight;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((rotation * Math.PI) / 180);

    const origWidth = rotation % 180 !== 0 ? img.height * scale : img.width * scale;
    const origHeight = rotation % 180 !== 0 ? img.width * scale : img.height * scale;

    ctx.drawImage(img, -origWidth / 2, -origHeight / 2, origWidth, origHeight);
    ctx.restore();
  };

  const handleRotateRight = () => {
    setRotation((rotation + 90) % 360);
  };

  const handleRotateLeft = () => {
    setRotation((rotation - 90 + 360) % 360);
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], 'edited-image.jpg', { type: 'image/jpeg' });
        onSave(file);
      }
    }, 'image/jpeg', 0.95);
  };

  return (
    <div className="image-editor-overlay">
      <div className="image-editor-modal">
        <div className="image-editor-header">
          <h3>Rotate Image</h3>
          <button className="image-editor-close" onClick={onCancel}>
            <X size={20} />
          </button>
        </div>

        <div className="image-editor-canvas-wrapper">
          <canvas ref={canvasRef} className="image-editor-canvas" />
        </div>

        <div className="image-editor-controls">
          <button className="image-editor-btn" onClick={handleRotateLeft}>
            <RotateCcw size={20} />
            Rotate Left
          </button>
          <button className="image-editor-btn" onClick={handleRotateRight}>
            <RotateCw size={20} />
            Rotate Right
          </button>
        </div>

        <div className="image-editor-actions">
          <button className="image-editor-cancel" onClick={onCancel}>
            Cancel
          </button>
          <button className="image-editor-save" onClick={handleSave}>
            <Check size={20} />
            Continue
          </button>
        </div>
      </div>
    </div>
  );
};

export default ImageEditor;
