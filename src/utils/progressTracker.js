const STORAGE_KEY = 'dysgraphimath_progress';

export function getProgress() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        return stored ? JSON.parse(stored) : initializeProgress();
    } catch (e) {
        console.error("Failed to load progress", e);
        return initializeProgress();
    }
}

function initializeProgress() {
    const initial = {
        studentId: generateId(),
        sessions: [],
        problemsCompleted: {}, // Map of problemId -> { stats }
        totalSolved: 0
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    return initial;
}

export function updateProgress(problemId, isCompleted, stepCount) {
    try {
        const progress = getProgress();

        if (isCompleted) {
            if (!progress.problemsCompleted[problemId]) {
                progress.totalSolved += 1;
            }

            progress.problemsCompleted[problemId] = {
                completedAt: Date.now(),
                stepCount,
                attempts: (progress.problemsCompleted[problemId]?.attempts || 0) + 1
            };

            localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
        }
    } catch (e) {
        console.error("Failed to save progress", e);
    }
}

export function getProblemStatus(problemId) {
    const progress = getProgress();
    return progress.problemsCompleted[problemId] || null;
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}
