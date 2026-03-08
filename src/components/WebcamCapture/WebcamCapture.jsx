import React, { useRef, useState, useEffect } from 'react';
import { Camera, X, RotateCw } from 'lucide-react';
import './WebcamCapture.css';
import { logger } from '../../utils/logger';

const WebcamCapture = ({ onCapture, onClose }) => {
  const videoRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [error, setError] = useState(null);
  const [facingMode, setFacingMode] = useState('environment');

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, [facingMode]);

  const startCamera = async () => {
    try {
      setError(null);
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: facingMode,
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        }
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      logger.error('Camera access error:', err);
      setError('Unable to access camera. Please check permissions.');
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  const handleCapture = () => {
    if (!videoRef.current) return;

    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);

    canvas.toBlob((blob) => {
      if (blob) {
        stopCamera();
        onCapture(blob);
      }
    }, 'image/jpeg', 0.95);
  };

  const toggleCamera = () => {
    setFacingMode(prev => prev === 'environment' ? 'user' : 'environment');
  };

  const handleClose = () => {
    stopCamera();
    onClose();
  };

  return (
    <div className="webcam-overlay">
      <div className="webcam-modal">
        <div className="webcam-header">
          <h3>Take Photo</h3>
          <button className="webcam-close" onClick={handleClose} title="Close">
            <X size={20} />
          </button>
        </div>

        {error ? (
          <div className="webcam-error">
            <p>{error}</p>
            <button className="webcam-retry" onClick={startCamera}>
              Try Again
            </button>
          </div>
        ) : (
          <>
            <div className="webcam-preview">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
              />
            </div>

            <div className="webcam-controls">
              <button className="webcam-flip" onClick={toggleCamera} title="Switch camera">
                <RotateCw size={20} />
              </button>
              <button className="webcam-capture" onClick={handleCapture}>
                <Camera size={24} />
                <span>Capture</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default WebcamCapture;
