import React, { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { evaluate } from 'mathjs';
import './GraphDisplay.css';

const GraphDisplay = ({ currentEquation }) => {
    // Generate data points for the graph
    const data = useMemo(() => {
        const points = [];
        const range = 10; // -10 to 10

        // Parse equation to get y = ...
        // We need to handle forms like "y = 2x + 1" or "2x + 1 = 9"
        // For "2x + 1 = 9", we can graph y1 = 2x+1 and y2 = 9
        // For "y = ...", we graph just that.

        let leftSide = "";
        let rightSide = "";

        if (currentEquation.includes("=")) {
            const parts = currentEquation.split("=");
            leftSide = parts[0].trim();
            rightSide = parts[1].trim();
        } else {
            // Expression only? Assume y = expression
            rightSide = currentEquation;
        }

        // Helper to evaluate expression safely
        const safeEval = (expr, x) => {
            try {
                // simple replace x with (x) to handle multipliers
                const f = expr.replace(/x/g, `(${x})`);
                return evaluate(f);
            } catch (_) { // usage of _ to indicate unused
                return null;
            }
        };

        for (let x = -range; x <= range; x++) {
            const point = { x };

            // Try to evaluate left side (usually the variable part in standard form)
            if (leftSide) {
                // If left side is just "y", ignore it for calculation, otherwise plot it?
                // For "2x + 5 = 15", Left = 2x+5, Right = 15. Intersection is solution.
                if (leftSide !== "y") {
                    point.y1 = safeEval(leftSide, x);
                }
            }

            // Evaluate right side
            if (rightSide) {
                point.y2 = safeEval(rightSide, x);
            }

            points.push(point);
        }
        return points;
    }, [currentEquation]);

    return (
        <div className="graph-display">
            <h3>Visualizing: <span className="equation-math">{currentEquation}</span></h3>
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
                        <Tooltip />
                        <ReferenceLine x={0} stroke="#666" />
                        <ReferenceLine y={0} stroke="#666" />

                        {/* Line for Left Side (e.g., 2x + 5) */}
                        <Line
                            type="monotone"
                            dataKey="y1"
                            stroke="#8884d8"
                            strokeWidth={3}
                            dot={false}
                            name="Left Side"
                        />

                        {/* Line for Right Side (e.g., 15) */}
                        <Line
                            type="monotone"
                            dataKey="y2"
                            stroke="#82ca9d"
                            strokeWidth={3}
                            dot={false}
                            name="Right Side"
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
            <p className="graph-hint">The solution is where the lines intersect (or where the line matches the target value).</p>
        </div>
    );
};

export default GraphDisplay;
