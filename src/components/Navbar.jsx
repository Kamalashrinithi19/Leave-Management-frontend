import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAppData } from '../context/AppDataContext';
import { formatRole } from '../utils/helpers';

function Navbar({ role }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const { getInboxForUser, getOwnLeaves } = useAppData();
  const navigate = useNavigate();

  const summaryText = useMemo(() => {
    if (!user) return 'Institution workspace';
    if (role === 'student') {
      const activeLeaves = getOwnLeaves(user).filter((item) => item.overallStatus === 'Pending' || item.overallStatus === 'Forwarded').length;
      return `${activeLeaves} live request${activeLeaves === 1 ? '' : 's'} in progress`;
    }

    const approvals = getInboxForUser(user).length;
    return `${approvals} request${approvals === 1 ? '' : 's'} waiting for review`;
  }, [getInboxForUser, getOwnLeaves, role, user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="topbar">
      <div className="topbar__identity">
        <div className="topbar__avatar">{user?.name?.charAt(0) || 'U'}</div>
        <div>
          <p className="topbar__label">Welcome back</p>
          <h1 className="topbar__name">{user?.name || 'Campus User'}</h1>
          <p className="topbar__meta">{user?.department || 'Institution'} • {formatRole(role)}</p>
        </div>
      </div>
      <div className="topbar__actions">
        <div className="topbar__pill">{summaryText}</div>
        <button type="button" className="topbar__menu-button" onClick={() => setMenuOpen((prev) => !prev)}>Account</button>
        {menuOpen ? (
          <div className="topbar__menu">
            <p className="topbar__menu-name">{user?.name}</p>
            <p className="topbar__menu-email">{user?.email}</p>
            <button type="button" className="button button--danger topbar__logout" onClick={handleLogout}>Logout</button>
          </div>
        ) : null}
      </div>
    </header>
  );
}

export default Navbar;
