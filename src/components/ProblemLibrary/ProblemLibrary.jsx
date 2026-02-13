import React, { useState } from 'react';
import './ProblemLibrary.css';
import problemBank from '../../data/problemBank.json';

const ProblemLibrary = ({ onSelectProblem, onClose }) => {
    const [selectedTopic, setSelectedTopic] = useState("Linear Equations"); // Default topic
    const [selectedDifficulty, setSelectedDifficulty] = useState("all");

    const topics = Object.keys(problemBank);
    const difficulties = ["all", "intro", "practice", "challenge"];

    function getFilteredProblems() {
        let problems = problemBank[selectedTopic] || [];
        if (selectedDifficulty !== "all") {
            problems = problems.filter(p => p.difficulty === selectedDifficulty);
        }
        return problems;
    }

    return (
        <div className="library-overlay">
            <div className="library-panel">
                <div className="library-header">
                    <h2>Problem Library</h2>
                    <button className="close-btn" onClick={onClose}>×</button>
                </div>

                <div className="library-content">
                    <div className="sidebar">
                        <h3>Topics</h3>
                        <div className="topic-list">
                            {topics.map(topic => (
                                <button
                                    key={topic}
                                    className={`topic-btn ${selectedTopic === topic ? 'active' : ''}`}
                                    onClick={() => {
                                        setSelectedTopic(topic);
                                        setSelectedDifficulty("all");
                                    }}
                                >
                                    {topic}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="main-area">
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
                                <div className="no-problems">No problems found for this filter.</div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProblemLibrary;
