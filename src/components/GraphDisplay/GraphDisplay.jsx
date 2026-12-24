import React, { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import KatexEquation from '../EquationDisplay/KatexEquation';
import { graphPoints } from './graphData';
import './GraphDisplay.css';

const GraphDisplay = ({ currentEquation }) => {
    const data = useMemo(() => graphPoints(currentEquation), [currentEquation]);
    const [left, right] = currentEquation.split('=');
    const isFunction = left.trim() === 'y' || right === undefined;

    return (
        <div className="graph-display">
            <h3><KatexEquation equation={currentEquation} highlight={false} /></h3>
            <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                        data={data}
                        margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis
                            dataKey="x"
                            type="number"
                            domain={[-10, 10]}
                            allowDataOverflow={true}
                            label={{ value: 'x', position: 'bottom', offset: 0 }}
                        />
                        <YAxis
                            domain={['auto', 'auto']}
                            allowDataOverflow={true}
                            label={{ value: 'y', angle: -90, position: 'insideLeft' }}
                        />
                        <Tooltip formatter={v => Math.round(v * 100) / 100} contentStyle={{ backgroundColor: 'var(--bg-secondary)' }} />
                        <ReferenceLine x={0} stroke="#666" />
                        <ReferenceLine y={0} stroke="#666" />

                        {/* Line for Left Side (e.g., 2x + 5) */}
                        <Line
                            type="monotone"
                            dataKey="y1"
                            stroke="var(--accent-primary)"
                            strokeWidth={3}
                            dot={false}
                            name={left}
                        />

                        {/* Line for Right Side (e.g., 15) */}
                        <Line
                            type="monotone"
                            dataKey="y2"
                            stroke="var(--accent-secondary)"
                            strokeWidth={3}
                            dot={false}
                            name={right ?? left}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
            {!isFunction && <p className="graph-hint">One line is the left side and the other is the right side. They cross at the solutions.</p>}
        </div>
    );
};

export default GraphDisplay;
