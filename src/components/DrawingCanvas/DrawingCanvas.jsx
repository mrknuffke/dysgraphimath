import React, { useRef, useState, useEffect, useImperativeHandle, forwardRef } from 'react';
import './DrawingCanvas.css';

const DrawingCanvas = forwardRef(({ width = "100%", height = "300px", strokeColor = "white", strokeWidth = 4, backgroundImage = null }, ref) => {
    const canvasRef = useRef(null);
    const containerRef = useRef(null);
    const [isDrawing, setIsDrawing] = useState(false);

    // We store history as array of image snapshots for simple undo, 
    // or array of paths if we want to redraw. 
    // For simplicity and performance with resize, snapshot is easier, 
    // but paths allow re-rendering with different styles or background.
    // Let's go with basic path history.
    const [paths, setPaths] = useState([]); // Array of { points: [{x,y}], color, width }
    const [currentPath, setCurrentPath] = useState([]);

    // Initialize canvas size
    useEffect(() => {
        const canvas = canvasRef.current;
        const container = containerRef.current;
        if (!canvas || !container) return;

        const resizeCanvas = () => {
            const rect = container.getBoundingClientRect();
            canvas.width = rect.width;
            canvas.height = rect.height;
            redraw(paths);
        };

        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);
        return () => window.removeEventListener('resize', resizeCanvas);
    }, [paths]);

    // Redraw function
    const redraw = (history) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        history.forEach(path => {
            if (path.points.length < 2) return;
            ctx.beginPath();
            ctx.strokeStyle = path.color;
            ctx.lineWidth = path.width;
            ctx.moveTo(path.points[0].x, path.points[0].y);
            for (let i = 1; i < path.points.length; i++) {
                ctx.lineTo(path.points[i].x, path.points[i].y);
            }
            ctx.stroke();
        });
    };

    // Expose methods to parent
    useImperativeHandle(ref, () => ({
        clear: () => {
            setPaths([]);
            redraw([]);
        },
        undo: () => {
            setPaths(prev => {
                const newPaths = prev.slice(0, -1);
                redraw(newPaths);
                return newPaths;
            });
        },
        getDataUrl: () => {
            const canvas = canvasRef.current;
            const ctx = canvas.getContext('2d');

            // Create a temporary canvas to composite the background
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = canvas.width;
            tempCanvas.height = canvas.height;
            const tempCtx = tempCanvas.getContext('2d');

            // Fill background
            tempCtx.fillStyle = '#1a1a1a'; // Match CSS background
            tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);

            // Draw original canvas on top
            tempCtx.drawImage(canvas, 0, 0);

            return tempCanvas.toDataURL("image/png");
        },
        isEmpty: () => paths.length === 0
    }));

    const getCoords = (e) => {
        const canvas = canvasRef.current;
        const rect = canvas.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        return {
            x: clientX - rect.left,
            y: clientY - rect.top
        };
    };

    const startDrawing = (e) => {
        e.preventDefault(); // Prevent scrolling on touch
        setIsDrawing(true);
        const coords = getCoords(e);
        setCurrentPath([coords]);

        // Draw dot
        const ctx = canvasRef.current.getContext('2d');
        ctx.beginPath();
        ctx.fillStyle = strokeColor;
        ctx.arc(coords.x, coords.y, strokeWidth / 2, 0, Math.PI * 2);
        ctx.fill();
    };

    const draw = (e) => {
        if (!isDrawing) return;
        e.preventDefault();
        const coords = getCoords(e);

        // Add to current path
        setCurrentPath(prev => [...prev, coords]);

        // Draw visually
        const ctx = canvasRef.current.getContext('2d');
        ctx.lineWidth = strokeWidth;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = strokeColor;

        const lastPoint = currentPath[currentPath.length - 1] || coords;
        ctx.beginPath();
        ctx.moveTo(lastPoint.x, lastPoint.y);
        ctx.lineTo(coords.x, coords.y);
        ctx.stroke();
    };

    const endDrawing = () => {
        if (!isDrawing) return;
        setIsDrawing(false);
        if (currentPath.length > 0) {
            const newPath = {
                points: currentPath,
                color: strokeColor,
                width: strokeWidth
            };
            setPaths(prev => [...prev, newPath]);
        }
        setCurrentPath([]);
    };

    return (
        <div
            ref={containerRef}
            className="drawing-canvas-container"
            style={{ width, height, backgroundImage: backgroundImage ? `url(${backgroundImage})` : 'none' }}
        >
            <canvas
                ref={canvasRef}
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={endDrawing}
                onMouseLeave={endDrawing}
                onTouchStart={startDrawing}
                onTouchMove={draw}
                onTouchEnd={endDrawing}
            />
        </div>
    );
});

DrawingCanvas.displayName = "DrawingCanvas";

export default DrawingCanvas;
