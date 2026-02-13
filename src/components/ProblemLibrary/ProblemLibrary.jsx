import React, { useState, useEffect } from 'react';
import './ProblemLibrary.css';
import problemBank from '../../data/problemBank.json';
import { generateProblem, imCurriculum } from '../../services/problemGenerator';

const ProblemLibrary = ({ onSelectProblem, onClose }) => {
    const [selectedCourse, setSelectedCourse] = useState("Algebra 1");
    const [selectedUnit, setSelectedUnit] = useState("");
    const [selectedDifficulty, setSelectedDifficulty] = useState("all");

    const courses = Object.keys(imCurriculum);
    const difficulties = ["all", "intro", "practice", "challenge"];

    // Update selected unit when course changes
    useEffect(() => {
        if (imCurriculum[selectedCourse]) {
            const units = Object.keys(imCurriculum[selectedCourse]);
            if (units.length > 0) {
                // eslint-disable-next-line react-hooks/set-state-in-effect
                setSelectedUnit(units[0]);
            } else {
                setSelectedUnit("");
            }
        }
    }, [selectedCourse]);

    function getFilteredProblems() {
        // Current static bank is structure differnetly, mainly for Alg 1.
        // If we select Algebra 1, we might show some static problems if they match.
        // Ideally we'd restructuring problemBank.json too, but for now we'll just check if static topics match the unit name
        let problems = problemBank[selectedUnit] || [];
        if (selectedDifficulty !== "all") {
            problems = problems.filter(p => p.difficulty === selectedDifficulty);
        }
        return problems;
    }

    function handleGenerate(subtopic) {
        const problem = generateProblem(selectedCourse, selectedUnit, subtopic);
        onSelectProblem(problem);
    }

    const currentUnits = imCurriculum[selectedCourse] ? Object.keys(imCurriculum[selectedCourse]) : [];

    return (
        <div className="library-overlay">
            <div className="library-panel">
                <div className="library-header">
                    <h2>Problem Library ({selectedCourse})</h2>
                    <div className="header-actions">
                        <select
                            className="course-selector"
                            value={selectedCourse}
                            onChange={(e) => setSelectedCourse(e.target.value)}
                        >
                            {courses.map(course => (
                                <option key={course} value={course}>{course}</option>
                            ))}
                        </select>
                        <button className="close-btn" onClick={onClose}>×</button>
                    </div>
                </div>

                <div className="library-content">
                    <div className="sidebar">
                        <h3>Units</h3>
                        <div className="topic-list">
                            {currentUnits.map(unit => (
                                <button
                                    key={unit}
                                    className={`topic-btn ${selectedUnit === unit ? 'active' : ''}`}
                                    onClick={() => {
                                        setSelectedUnit(unit);
                                        setSelectedDifficulty("all");
                                    }}
                                >
                                    {unit}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="main-area">
                        {/* Generator Section */}
                        {selectedUnit && imCurriculum[selectedCourse][selectedUnit] && (
                            <div className="generator-section">
                                <h3>Unlimited Practice</h3>
                                <p>Generate problems for <strong>{selectedUnit}</strong>:</p>
                                <div className="generator-buttons">
                                    {imCurriculum[selectedCourse][selectedUnit].map(sub => (
                                        <button
                                            key={sub}
                                            className="gen-btn"
                                            onClick={() => handleGenerate(sub)}
                                        >
                                            🎲 {sub}
                                        </button>
                                    ))}
                                    <button
                                        className="gen-btn random"
                                        onClick={() => handleGenerate(imCurriculum[selectedCourse][selectedUnit][0])}
                                    >
                                        ⚡ Surprise Me
                                    </button>
                                </div>
                            </div>
                        )}

                        <div className="separator">
                            <span>OR Select from Bank (Static)</span>
                        </div>

                        <div className="filters">
                            <span className="filter-label">Difficulty:</span>
                            <div className="difficulty-selector">
                                {difficulties.map(diff => (
                                    <button
                                        key={diff}
                                        className={`difficulty-btn ${selectedDifficulty === diff ? 'active' : ''}`}
                                        onClick={() => setSelectedDifficulty(diff)}
                                    >
                                        {diff.charAt(0).toUpperCase() + diff.slice(1)}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="problems-grid">
                            {getFilteredProblems().length > 0 ? (
                                getFilteredProblems().map(problem => (
                                    <div key={problem.id} className="problem-card" onClick={() => onSelectProblem(problem)}>
                                        <div className="problem-subtopic">{problem.subtopic}</div>
                                        <div className="problem-text">{problem.problemText}</div>
                                        <div className="card-footer">
                                            <span className={`difficulty-badge ${problem.difficulty}`}>
                                                {problem.difficulty}
                                            </span>
                                            <button className="select-btn">Solve →</button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="no-problems">No static problems found. Try the generator above!</div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProblemLibrary;
