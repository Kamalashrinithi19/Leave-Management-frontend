import { useLocation, useNavigate } from 'react-router-dom';
import { ROLES } from '../utils/constants';

function Sidebar({ role, isOpen, onClose }) {
  const location = useLocation();
  const navigate = useNavigate();

  const links = {
    [ROLES.STUDENT]: [
      { label: 'Overview', to: '/dashboard/student?tab=overview' },
      { label: 'Apply Leave', to: '/dashboard/student?tab=apply' },
      { label: 'Leave Status', to: '/dashboard/student?tab=history' }
    ],
    [ROLES.PRINCIPAL]: [
      { label: 'Overview', to: '/dashboard/principal?tab=overview' },
      { label: 'User Management', to: '/dashboard/principal?tab=team' },
      { label: 'Approval Desk', to: '/dashboard/principal?tab=requests' }
    ],
    [ROLES.HOD]: [
      { label: 'Overview', to: '/dashboard/hod?tab=overview' },
      { label: 'Apply Leave', to: '/dashboard/hod?tab=apply' },
      { label: 'Leave Status', to: '/dashboard/hod?tab=history' },
      { label: 'User Management', to: '/dashboard/hod?tab=team' },
      { label: 'Approval Desk', to: '/dashboard/hod?tab=requests' }
    ],
    [ROLES.PROFESSOR]: [
      { label: 'Overview', to: '/dashboard/professor?tab=overview' },
      { label: 'Apply Leave', to: '/dashboard/professor?tab=apply' },
      { label: 'Leave Status', to: '/dashboard/professor?tab=history' },
      { label: 'User Management', to: '/dashboard/professor?tab=team' },
      { label: 'Approval Desk', to: '/dashboard/professor?tab=requests' }
    ]
  }[role] || [];

  const currentUrl = `${location.pathname}${location.search}`;

  return (
    <>
      {isOpen ? <button type="button" className="sidebar-overlay" onClick={onClose} /> : null}
      <aside className={`sidebar ${isOpen ? 'sidebar--open' : ''}`}>
        <div className="sidebar__brand">
          <p className="sidebar__eyebrow">Institutional Portal</p>
          <h2 className="sidebar__title">CareSync</h2>
          <p className="sidebar__copy">Soft, structured leave workflows for every department, reviewer, and reporting layer.</p>
        </div>
        <nav className="sidebar__nav">
          {links.map((link) => (
            <button
              key={link.to}
              type="button"
              onClick={() => {
                navigate(link.to);
                onClose();
              }}
              className={`sidebar__link ${currentUrl === link.to ? 'sidebar__link--active' : ''}`}
            >
              {link.label}
            </button>
          ))}
        </nav>
      </aside>
    </>
  );
}

export default Sidebar;
