import { Bell, ShieldCheck } from "lucide-react";

export default function Header() {
  return (
    <header className="top-header">
      <div className="header-title">
        <h2>UPI Fraud Detection</h2>
        <p>Real-time transaction monitoring</p>
      </div>

      <div className="header-actions">
        <div className="system-status">
          <span className="status-dot"></span>
          System Online
        </div>

        <button className="notification-button" aria-label="Notifications">
          <Bell size={20} />
        </button>

        <div className="user-profile">
          <div className="profile-avatar">
            <ShieldCheck size={19} />
          </div>
          <span>Admin</span>
        </div>
      </div>
    </header>
  );
}