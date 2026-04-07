import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getDashboardPath } from '../utils/helpers';

function DashboardHomePage() {
  const { user } = useAuth();
  return <Navigate to={`${getDashboardPath(user.role)}?tab=overview`} replace />;
}

export default DashboardHomePage;
