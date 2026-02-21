import React, { useState, useEffect } from 'react';
import { Stage, Layer, Circle, Line, Text, Group, Rect } from 'react-konva';
import { MousePointer, CircleDot, Trash2, ZoomIn, ZoomOut, Check, Link } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

const VisualDisplay = ({ problem, onUpdate }) => {
    const toast = useToast();

    // Canvas size
    const width = window.innerWidth > 800 ? 600 : window.innerWidth - 40;
    const height = 400;
    const [scale, setScale] = useState(25); // Scales grid size
    const centerX = width / 2;
    const centerY = height / 2;

    // State for drawn elements
    const [elements, setElements] = useState({
        points: [],
        lines: [],
        shapes: []
    });

    const [tool, setTool] = useState('select'); // 'select', 'point', 'line'

    // Initialize from problem data if available
    useEffect(() => {
        if (problem.visualData) {
            setElements(problem.visualData);
        } else {
            // Reset for new blank problem
            setElements({ points: [], lines: [], shapes: [] });
        }
    }, [problem.id]);

    const getSnappedPos = (pos) => {
        const rawX = pos.x;
        const rawY = pos.y;
        // Snap to nearest grid intersection
        const x = Math.round((rawX - centerX) / scale) * scale + centerX;
        const y = Math.round((rawY - centerY) / scale) * scale + centerY;
        return { x, y };
    };

    const handleStageClick = (e) => {
        const stage = e.target.getStage();
        const pos = stage.getPointerPosition();

        // If clicking on a shape with select tool, let drag handle it
        if (tool === 'select' && e.target !== stage) return;

        if (tool === 'point') {
            const snapped = getSnappedPos(pos);
            const newPoint = {
                x: snapped.x,
                y: snapped.y,
                id: `p - ${Date.now()} `,
                label: String.fromCharCode(65 + elements.points.length), // A, B, C...
                // Store logical coords too for checking answers later
                logicalX: Math.round((snapped.x - centerX) / scale),
                logicalY: Math.round((centerY - snapped.y) / scale) // Invert Y for math coords
            };
            const newElements = {
                ...elements,
                points: [...elements.points, newPoint]
            };
            setElements(newElements);
            if (onUpdate) onUpdate(newElements);
        }
    };

    const handleDragEnd = (e, id, type) => {
        const newX = e.target.x();
        const newY = e.target.y();
        const snapped = getSnappedPos({ x: newX, y: newY });

        let newElements = { ...elements };

        if (type === 'point') {
            newElements.points = elements.points.map(p =>
                p.id === id ? {
                    ...p,
                    x: snapped.x,
                    y: snapped.y,
                    logicalX: Math.round((snapped.x - centerX) / scale),
                    logicalY: Math.round((centerY - snapped.y) / scale)
                } : p
            );
        }

        setElements(newElements);
        if (onUpdate) onUpdate(newElements);
    };

    const renderGrid = () => {
        const lines = [];
        // Vertical lines
        const numV = Math.ceil(width / scale);
        for (let i = -numV; i <= numV; i++) {
            const x = centerX + i * scale;
            if (x >= 0 && x <= width) {
                lines.push(
                    <Line
                        key={`v${i} `}
                        points={[x, 0, x, height]}
                        stroke={i === 0 ? "#1e293b" : "#e2e8f0"} // Darker for axis
                        strokeWidth={i === 0 ? 2 : 1}
                    />
                );
            }
        }
        // Horizontal lines
        const numH = Math.ceil(height / scale);
        for (let i = -numH; i <= numH; i++) {
            const y = centerY + i * scale;
            if (y >= 0 && y <= height) {
                lines.push(
                    <Line
                        key={`h${i} `}
                        points={[0, y, width, y]}
                        stroke={i === 0 ? "#1e293b" : "#e2e8f0"} // Darker for axis
                        strokeWidth={i === 0 ? 2 : 1}
                    />
                );
            }
        }
        return lines;
    };

    const handleConnect = () => {
        if (elements.points.length < 2) return;

        // Create lines connecting points in order of label (A->B->C...)
        const sortedPoints = [...elements.points].sort((a, b) => a.label.localeCompare(b.label));
        const newLines = [];

        for (let i = 0; i < sortedPoints.length; i++) {
            const p1 = sortedPoints[i];
            const p2 = sortedPoints[(i + 1) % sortedPoints.length]; // Close the loop
            newLines.push({
                start: { x: p1.x, y: p1.y, id: p1.id },
                end: { x: p2.x, y: p2.y, id: p2.id },
                id: `l - ${i} `
            });
        }

        const newElements = { ...elements, lines: newLines };
        setElements(newElements);
        if (onUpdate) onUpdate(newElements);
    };

    const handleCheck = () => {
        if (!problem.solutionData) {
            toast.info("This problem has no auto-check data yet.");
            return;
        }

        const userPoints = elements.points.map(p => ({ x: p.logicalX, y: p.logicalY }));
        const expected = problem.solutionData;

        // Check if every expected point exists in userPoints
        const allFound = expected.every(exp =>
            userPoints.some(up => up.x === exp.x && up.y === exp.y)
        );

        // Also check counts
        const correctCount = userPoints.length === expected.length;

        if (allFound && correctCount) {
            toast.success("Correct! Great job!");
        } else {
            toast.error("Not quite. Check your coordinates.");
        }
    };

    return (
        <div className="visual-display-container">
            <div className="visual-toolbar">
                <button
                    className={`tool - btn ${tool === 'select' ? 'active' : ''} `}
                    onClick={() => setTool('select')}
                    title="Select & Move"
                >
                    <MousePointer size={18} /> Select
                </button>
                <button
                    className={`tool - btn ${tool === 'point' ? 'active' : ''} `}
                    onClick={() => setTool('point')}
                    title="Add Point"
                >
                    <CircleDot size={18} /> Point
                </button>
                <button
                    className="tool-btn"
                    onClick={handleConnect}
                    title="Connect Points"
                >
                    <Link size={18} /> Connect
                </button>
                <div className="zoom-controls">
                    <button className="tool-btn" onClick={() => setScale(s => Math.max(10, s - 5))}>
                        <ZoomOut size={16} />
                    </button>
                    <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Zoom</span>
                    <button className="tool-btn" onClick={() => setScale(s => Math.min(100, s + 5))}>
                        <ZoomIn size={16} />
                    </button>
                </div>
                <button
                    className="tool-btn danger"
                    onClick={() => {
                        if (confirm('Clear all drawings?')) {
                            setElements({ points: [], lines: [], shapes: [] });
                        }
                    }}
                >
                    <Trash2 size={18} /> Clear
                </button>
            </div>

            <div className="canvas-wrapper">
                <Stage
                    width={width}
                    height={height}
                    onMouseDown={handleStageClick}
                    onTouchStart={handleStageClick}
                    style={{ background: 'white', cursor: tool === 'point' ? 'crosshair' : 'default' }}
                >
                    <Layer>
                        {/* Grid Background */}
                        <Rect x={0} y={0} width={width} height={height} fill="#f8fafc" />
                        {renderGrid()}

                        {/* Lines */}
                        {elements.lines.map((line, i) => (
                            <Line
                                key={line.id}
                                points={[line.start.x, line.start.y, line.end.x, line.end.y]}
                                stroke="#3b82f6"
                                strokeWidth={4}
                                lineCap="round"
                                lineJoin="round"
                                opacity={0.6}
                            />
                        ))}

                        {/* Points */}
                        {elements.points.map((point, i) => {
                            // Re-calculate visual position based on current scale if logical coords exist
                            const px = point.logicalX !== undefined ? centerX + point.logicalX * scale : point.x;
                            const py = point.logicalY !== undefined ? centerY - point.logicalY * scale : point.y;

                            return (
                                <Group
                                    key={point.id}
                                    x={px}
                                    y={py}
                                    draggable={tool === 'select'}
                                    onDragEnd={(e) => handleDragEnd(e, point.id, 'point')}
                                >
                                    <Circle
                                        radius={8}
                                        fill={tool === 'select' ? "#3b82f6" : "#64748b"}
                                        stroke="white"
                                        strokeWidth={2}
                                        shadowColor="rgba(0,0,0,0.2)"
                                        shadowBlur={4}
                                    />
                                    <Text
                                        text={point.label}
                                        y={-25}
                                        x={-6}
                                        fontSize={16}
                                        fontStyle="bold"
                                        fill="#1e293b"
                                    />
                                    <Text
                                        text={`(${point.logicalX !== undefined ? point.logicalX : Math.round((px - centerX) / scale)}, ${point.logicalY !== undefined ? point.logicalY : Math.round((centerY - py) / scale)})`}
                                        y={15}
                                        x={-15}
                                        fontSize={10}
                                        fill="#94a3b8"
                                    />
                                </Group>
                            );
                        })}
                    </Layer>
                </Stage>
            </div>
            <p className="visual-hint">
                {tool === 'point' ? "Tap intersection to plot. Points snap to grid." : "Drag points to move them."}
            </p>

            <div className="visual-actions" style={{ marginTop: '1rem' }}>
                <button className="check-btn" onClick={handleCheck} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.8rem 2rem',
                    background: '#10b981',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '1.1rem',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                }}>
                    <Check size={20} /> Check My Work
                </button>
            </div>

            {/* Inline CSS for this component for now */}
            <style jsx="true">{`
    .visual - display - container {
    display: flex;
    flex - direction: column;
    align - items: center;
    gap: 1rem;
    width: 100 %;
    max - width: 800px;
    margin: 0 auto;
}
                .visual - toolbar {
    display: flex;
    gap: 0.5rem;
    align - items: center;
    background: #f1f5f9;
    padding: 0.5rem;
    border - radius: 12px;
    flex - wrap: wrap;
    justify - content: center;
}
                .zoom - controls {
    display: flex;
    align - items: center;
    gap: 0.5rem;
    background: white;
    padding: 0.25rem 0.5rem;
    border - radius: 8px;
    border: 1px solid #e2e8f0;
    margin: 0 0.5rem;
}
                .tool - btn {
    display: flex;
    align - items: center;
    gap: 0.5rem;
    padding: 0.5rem 1rem;
    border: 1px solid transparent;
    border - radius: 8px;
    background: white;
    cursor: pointer;
    font - weight: 500;
    color: #475569;
    box - shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
    transition: all 0.2s;
}
                .tool - btn:hover {
    background: #e2e8f0;
}
                .tool - btn.active {
    background: #3b82f6;
    color: white;
    border - color: #2563eb;
}
                .tool - btn.danger:hover {
    background: #fee2e2;
    color: #ef4444;
}
                .canvas - wrapper {
    border: 2px solid #e2e8f0;
    border - radius: 12px;
    overflow: hidden;
    box - shadow: 0 4px 6px - 1px rgba(0, 0, 0, 0.1);
}
                .visual - hint {
    color: #64748b;
    font - size: 0.9rem;
}
`}</style>
        </div>
    );
};

export default VisualDisplay;
