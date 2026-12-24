import React, { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import './DrawingCanvas.css';

const INK_WIDTH = 4;

function drawStroke(ctx, points, color) {
    ctx.strokeStyle = ctx.fillStyle = color;
    ctx.lineWidth = INK_WIDTH;
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.beginPath();
    if (points.length === 1) {
        // A tap: a decimal point, or the dot on an i.
        ctx.arc(points[0].x, points[0].y, INK_WIDTH * 0.75, 0, Math.PI * 2);
        ctx.fill();
        return;
    }
    // Curve through the middle of each pair of points, so fast writing isn't jagged.
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length - 1; i++) {
        const [p, next] = [points[i], points[i + 1]];
        ctx.quadraticCurveTo(p.x, p.y, (p.x + next.x) / 2, (p.y + next.y) / 2);
    }
    const last = points[points.length - 1];
    ctx.lineTo(last.x, last.y);
    ctx.stroke();
}

/**
 * A pad to write on with a pencil, finger or mouse. Once a pencil has touched it,
 * touches are ignored, so a resting hand leaves no marks.
 * `onChange` runs whenever the ink changes.
 */
const DrawingCanvas = forwardRef(({ height = '300px', onChange, disabled = false }, ref) => {
    const canvasRef = useRef(null);
    const strokes = useRef([]);
    const active = useRef(null); // { id, type, points }
    const usesPen = useRef(false);

    const redraw = () => {
        const canvas = canvasRef.current;
        const scale = window.devicePixelRatio || 1;
        const { clientWidth, clientHeight } = canvas;
        // Setting the size also clears it.
        canvas.width = clientWidth * scale;
        canvas.height = clientHeight * scale;
        const ctx = canvas.getContext('2d');
        ctx.scale(scale, scale);
        const color = getComputedStyle(canvas).color;
        for (const points of strokes.current) drawStroke(ctx, points, color);
        if (active.current) drawStroke(ctx, active.current.points, color);
    };

    useEffect(() => {
        const canvas = canvasRef.current;
        const observer = new ResizeObserver(redraw);
        observer.observe(canvas);
        // Without this, iPads take quick pencil strokes for scrolling or Scribble and drop them.
        const stop = (e) => e.preventDefault();
        canvas.addEventListener('touchstart', stop, { passive: false });
        canvas.addEventListener('touchmove', stop, { passive: false });
        return () => {
            observer.disconnect();
            canvas.removeEventListener('touchstart', stop);
            canvas.removeEventListener('touchmove', stop);
        };
    }, []);

    const change = (next) => {
        strokes.current = next;
        redraw();
        onChange?.();
    };

    useImperativeHandle(ref, () => ({
        clear: () => change([]),
        undo: () => change(strokes.current.slice(0, -1)),
        isEmpty: () => strokes.current.length === 0,
        /** The ink alone, black on white and trimmed to what was written, which is easiest to read. */
        getDataUrl: () => {
            const points = strokes.current.flat();
            const xs = points.map(p => p.x);
            const ys = points.map(p => p.y);
            const margin = 30;
            const left = Math.min(...xs) - margin;
            const top = Math.min(...ys) - margin;
            const width = Math.max(...xs) + margin - left;
            const heightUsed = Math.max(...ys) + margin - top;
            const scale = Math.min(2, 2400 / Math.max(width, heightUsed));
            const canvas = document.createElement('canvas');
            canvas.width = Math.ceil(width * scale);
            canvas.height = Math.ceil(heightUsed * scale);
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = 'white';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.scale(scale, scale);
            ctx.translate(-left, -top);
            for (const stroke of strokes.current) drawStroke(ctx, stroke, 'black');
            return canvas.toDataURL('image/png');
        },
    }));

    const pointsOf = (e) => {
        const box = canvasRef.current.getBoundingClientRect();
        const between = e.nativeEvent.getCoalescedEvents?.() ?? [];
        return (between.length ? between : [e]).map(p => ({ x: p.clientX - box.left, y: p.clientY - box.top }));
    };

    const start = (e) => {
        if (disabled || e.button !== 0) return;
        if (e.pointerType === 'pen') {
            usesPen.current = true;
            // The hand often lands before the pencil does.
            if (active.current?.type === 'touch') active.current = null;
        } else if (e.pointerType === 'touch' && usesPen.current) return;
        if (active.current) return;
        canvasRef.current.setPointerCapture(e.pointerId);
        active.current = { id: e.pointerId, type: e.pointerType, points: pointsOf(e).slice(-1) };
        redraw();
    };

    const move = (e) => {
        if (active.current?.id !== e.pointerId) return;
        active.current.points.push(...pointsOf(e));
        redraw();
    };

    const end = (e) => {
        if (active.current?.id !== e.pointerId) return;
        const { points } = active.current;
        active.current = null;
        change([...strokes.current, points]);
    };

    return (
        <div className="drawing-canvas-container" style={{ height }}>
            <canvas
                ref={canvasRef}
                aria-label="Writing pad"
                onPointerDown={start}
                onPointerMove={move}
                onPointerUp={end}
                onPointerCancel={end}
            />
        </div>
    );
});

DrawingCanvas.displayName = "DrawingCanvas";

export default DrawingCanvas;
