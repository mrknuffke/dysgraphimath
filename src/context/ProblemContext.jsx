
import React, { createContext, useContext, useReducer, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';

const ProblemContext = createContext();

export const ProblemType = {
    LINEAR_EQUATION: 'linear_equation',
    SYSTEM_EQUATION: 'system_equation',
    ARITHMETIC: 'arithmetic',
    CUSTOM: 'custom'
};

const initialState = {
    problemId: null,
    problemType: null,
    currentState: null, // Flexible object based on type
    history: [], // Array of steps
    displayConfig: {
        mode: 'algebraic_steps', // 'graph', 'diagram', etc.
        showGraph: false
    },
    status: 'idle', // 'idle', 'solving', 'verified_step', 'completed'
    metadata: {
        originalImage: null, // For Mode 1
        variable: 'x'
    }
};

function problemReducer(state, action) {
    switch (action.type) {
        case 'SET_PROBLEM':
            return {
                ...initialState,
                problemId: action.payload.id || uuidv4(),
                problemType: action.payload.type,
                currentState: action.payload.initialState,
                displayConfig: { ...initialState.displayConfig, ...action.payload.displayConfig },
                status: 'solving',
                metadata: { ...initialState.metadata, ...action.payload.metadata }
            };

        case 'EXECUTE_STEP':
            // Optimistic update or confirmed step
            const { newState, command, explanation } = action.payload;
            return {
                ...state,
                currentState: newState,
                history: [
                    ...state.history,
                    {
                        stepNumber: state.history.length + 1,
                        command,
                        stateBefore: state.currentState,
                        stateAfter: newState,
                        timestamp: Date.now(),
                        explanation
                    }
                ]
            };

        case 'UNDO':
            if (state.history.length === 0) return state;
            const previousStep = state.history[state.history.length - 1];
            const newHistory = state.history.slice(0, -1);
            return {
                ...state,
                currentState: previousStep.stateBefore,
                history: newHistory
            };

        case 'UPDATE_DISPLAY':
            return {
                ...state,
                displayConfig: { ...state.displayConfig, ...action.payload }
            };

        case 'COMPLETE_PROBLEM':
            return {
                ...state,
                status: 'completed'
            };

        case 'RESET':
            return initialState;

        case 'LOAD_STATE':
            return {
                ...state,
                ...action.payload,
                status: action.payload.status || 'solving'
            };

        default:
            return state;
    }
}

export function ProblemProvider({ children }) {
    const [state, dispatch] = useReducer(problemReducer, initialState);

    const startProblem = useCallback((type, initialState, metadata = {}) => {
        dispatch({
            type: 'SET_PROBLEM',
            payload: { type, initialState, metadata }
        });
    }, []);

    const executeCommand = useCallback((command, newState, explanation) => {
        dispatch({
            type: 'EXECUTE_STEP',
            payload: { command, newState, explanation }
        });
    }, []);

    const undo = useCallback(() => {
        dispatch({ type: 'UNDO' });
    }, []);

    const completeProblem = useCallback(() => {
        dispatch({ type: 'COMPLETE_PROBLEM' });
    }, []);

    const loadState = useCallback((savedState) => {
        dispatch({
            type: 'LOAD_STATE',
            payload: savedState
        });
    }, []);

    return (
        <ProblemContext.Provider value={{
            state,
            dispatch,
            startProblem,
            executeCommand,
            undo,
            executeCommand,
            undo,
            completeProblem,
            loadState
        }}>
            {children}
        </ProblemContext.Provider>
    );
}

export function useProblem() {
    const context = useContext(ProblemContext);
    if (!context) {
        throw new Error('useProblem must be used within a ProblemProvider');
    }
    return context;
}
