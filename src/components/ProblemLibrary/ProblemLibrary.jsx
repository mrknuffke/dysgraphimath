import React, { useState, useEffect } from 'react';
import { Dices, Zap, Link2, Check } from 'lucide-react';
import { renderMathText } from '../../utils/mathRenderer';
import './ProblemLibrary.css';
import problemBank from '../../data/problemBank.json';
import { generateProblem, imCurriculum } from '../../services/problemGenerator';

const ProblemLibrary = ({ onSelectProblem, onClose }) => {
    // Read initial course/unit from URL hash if present
    const getInitialFromHash = () => {
        const hash = decodeURIComponent(window.location.hash.slice(1));
        const parts = hash.split('/').filter(Boolean);
        if (parts[0] === 'library' && parts[1]) {
            const course = parts[1];
            const unitHint = parts[2] || '';
            if (imCurriculum[course]) {
                const units = Object.keys(imCurriculum[course]);
                const matchedUnit = units.find(u => u.includes(unitHint)) || units[0] || '';
                return { course, unit: matchedUnit };
            }
        }
        return { course: "Algebra 1", unit: "" };
    };

    const initial = getInitialFromHash();
    const [selectedCourse, setSelectedCourse] = useState(initial.course);
    const [selectedUnit, setSelectedUnit] = useState(initial.unit);
    const [selectedDifficulty, setSelectedDifficulty] = useState("all");
    const [linkCopied, setLinkCopied] = useState(false);

    const courses = Object.keys(imCurriculum);
    const difficulties = ["all", "intro", "practice", "challenge"];

    // Update selected unit when course changes (skip if initial load already set it)
    useEffect(() => {
        if (imCurriculum[selectedCourse]) {
            const units = Object.keys(imCurriculum[selectedCourse]);
            if (units.length > 0 && !units.includes(selectedUnit)) {
                setSelectedUnit(units[0]);
            } else if (units.length === 0) {
                setSelectedUnit("");
            }
        }
    }, [selectedCourse, selectedUnit]);

    // Update URL hash when course/unit changes
    useEffect(() => {
        if (selectedCourse && selectedUnit) {
            const unitKey = selectedUnit.split(':')[0]?.trim() || selectedUnit;
            window.location.hash = `#/library/${encodeURIComponent(selectedCourse)}/${encodeURIComponent(unitKey)}`;
        }
    }, [selectedCourse, selectedUnit]);

    function getFilteredProblems() {
        const courseData = problemBank[selectedCourse];
        if (!courseData) return [];

        let problems = courseData[selectedUnit] || [];
        if (selectedDifficulty !== "all") {
            problems = problems.filter(p => p.difficulty === selectedDifficulty);
        }
        return problems;
    }

    function handleGenerate(subtopic) {
        const problem = generateProblem(selectedCourse, selectedUnit, subtopic);
        onSelectProblem(problem);
    }

    function handleCopyLink() {
        const url = window.location.href;
        navigator.clipboard.writeText(url).then(() => {
            setLinkCopied(true);
            setTimeout(() => setLinkCopied(false), 2000);
        }).catch(() => {
            // Fallback for older browsers
            const input = document.createElement('input');
            input.value = url;
            document.body.appendChild(input);
            input.select();
            document.execCommand('copy');
            document.body.removeChild(input);
            setLinkCopied(true);
            setTimeout(() => setLinkCopied(false), 2000);
        });
    }

    function handleClose() {
        window.location.hash = '';
        onClose();
    }

    const currentUnits = imCurriculum[selectedCourse] ? Object.keys(imCurriculum[selectedCourse]) : [];

    return (
        <div className="library-overlay">
            <div className="library-panel">
                <div className="library-header">
                    <h2>Problem Library ({selectedCourse})</h2>
                    <div className="header-actions">
                        <button
                            className={`copy-link-btn ${linkCopied ? 'copied' : ''}`}
                            onClick={handleCopyLink}
                            title="Copy shareable link"
                        >
                            {linkCopied ? <><Check size={14} /> Copied!</> : <><Link2 size={14} /> Share Link</>}
                        </button>
                        <select
                            className="course-selector"
                            value={selectedCourse}
                            onChange={(e) => setSelectedCourse(e.target.value)}
                        >
                            {courses.map(course => (
                                <option key={course} value={course}>{course}</option>
                            ))}
                        </select>
                        <button className="close-btn" onClick={handleClose}>×</button>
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
                        {selectedUnit && imCurriculum[selectedCourse][selectedUnit] && imCurriculum[selectedCourse][selectedUnit].length > 0 && (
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
                                            <Dices size={14} /> {sub}
                                        </button>
                                    ))}
                                    <button
                                        className="gen-btn random"
                                        onClick={() => handleGenerate(imCurriculum[selectedCourse][selectedUnit][0])}
                                    >
                                        <Zap size={14} /> Surprise Me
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
                                        <div
                                            className="problem-text"
                                            dangerouslySetInnerHTML={{ __html: renderMathText(problem.problemText) }}
                                        />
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
