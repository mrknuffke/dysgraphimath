import { WifiOff, Wifi } from 'lucide-react';
import './OfflineIndicator.css';

/**
 * Displays an offline indicator banner when the app is offline
 * Shows which features are still available without internet
 */
export default function OfflineIndicator({ isOnline }) {
  if (isOnline) return null;

  return (
    <div className="offline-indicator">
      <div className="offline-indicator-content">
        <WifiOff size={18} />
        <span className="offline-indicator-text">
          <strong>Offline Mode</strong> — Basic math operations work.
          AI features (voice, problem generation, coaching) unavailable.
        </span>
      </div>
    </div>
  );
}
