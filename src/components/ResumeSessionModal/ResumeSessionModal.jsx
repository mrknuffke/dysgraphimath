import { Play, Trash2, X } from 'lucide-react';
import './ResumeSessionModal.css';

const ResumeSessionModal = ({ session, onResume, onDiscard, onCancel }) => {
  if (!session) return null;

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) {
      return `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`;
    } else if (diffHours < 24) {
      return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
    } else if (diffDays < 7) {
      return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const getProblemSummary = () => {
    const total = (session.sessionProblems?.length || 0) +
                  (session.problemQueue?.length || 0) +
                  (session.currentProblem ? 1 : 0);
    const completed = session.sessionProblems?.filter(p => p.finalEquation)?.length || 0;
    return `${completed} of ${total} problem${total !== 1 ? 's' : ''} completed`;
  };

  return (
    <div className="resume-session-overlay" onClick={onCancel}>
      <div className="resume-session-modal" onClick={(e) => e.stopPropagation()}>
        <button className="resume-close-btn" onClick={onCancel} title="Close">
          <X size={18} />
        </button>

        <div className="resume-icon-badge">
          <Play size={32} />
        </div>

        <h2>Resume Previous Session?</h2>
        <p className="resume-subtitle">
          You have an unfinished session from {formatDate(session.timestamp)}
        </p>

        <div className="resume-session-info">
          <div className="resume-info-item">
            <strong>Progress:</strong> {getProblemSummary()}
          </div>
          {session.currentProblem && (
            <div className="resume-info-item">
              <strong>Current Problem:</strong> {session.currentProblem.topic || 'Math Problem'}
            </div>
          )}
          {session.steps && session.steps.length > 0 && (
            <div className="resume-info-item">
              <strong>Steps Completed:</strong> {session.steps.length}
            </div>
          )}
        </div>

        <div className="resume-actions">
          <button className="resume-btn primary" onClick={onResume}>
            <Play size={20} />
            Resume Session
          </button>
          <button className="resume-btn secondary" onClick={onDiscard}>
            <Trash2 size={20} />
            Start Fresh
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResumeSessionModal;
