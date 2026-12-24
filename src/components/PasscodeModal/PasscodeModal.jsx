import React, { useEffect, useState } from 'react';
import { KeyRound } from 'lucide-react';
import { setPasscodePrompt } from '../../services/geminiProxy';
import './PasscodeModal.css';

/** Asks for the family passcode when the AI needs it. Whatever was being sent goes out again afterwards. */
const PasscodeModal = () => {
    const [request, setRequest] = useState(null); // { wasWrong, answer }
    const [passcode, setPasscode] = useState('');

    useEffect(() => {
        setPasscodePrompt((wasWrong) => new Promise((answer) => {
            setPasscode('');
            setRequest({ wasWrong, answer });
        }));
        return () => setPasscodePrompt(null);
    }, []);

    if (!request) return null;

    const finish = (value) => {
        setRequest(null);
        request.answer(value);
    };

    return (
        <div className="passcode-overlay" onKeyDown={(e) => e.key === 'Escape' && finish(null)}>
            <form
                className="passcode-modal"
                role="dialog"
                aria-labelledby="passcode-title"
                onSubmit={(e) => { e.preventDefault(); if (passcode.trim()) finish(passcode.trim()); }}
            >
                <h3 id="passcode-title"><KeyRound size={22} aria-hidden="true" /> Family passcode</h3>
                {request.wasWrong
                    ? <p role="alert" className="passcode-wrong">That passcode didn’t work. Check it and try again.</p>
                    : <p>The AI needs a passcode. You only type it once on this device. Capitals and spaces don’t matter.</p>}
                <input
                    type="text"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    aria-label="Family passcode"
                    autoCapitalize="off"
                    autoCorrect="off"
                    autoComplete="off"
                    spellCheck={false}
                    autoFocus
                />
                <div className="passcode-actions">
                    <button type="button" onClick={() => finish(null)}>Not now</button>
                    <button type="submit" className="passcode-ok" disabled={!passcode.trim()}>Continue</button>
                </div>
            </form>
        </div>
    );
};

export default PasscodeModal;
