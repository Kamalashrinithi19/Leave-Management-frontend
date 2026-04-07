import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';

function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuth();

  return (
    <div className="app-shell">
      <Sidebar role={user.role} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="app-shell__main">
        <div className="app-shell__mobilebar">
          <button type="button" className="button button--primary" onClick={() => setSidebarOpen(true)}>Menu</button>
        </div>
        <Navbar role={user.role} />
        <div className="dashboard-page">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export default DashboardLayout;
