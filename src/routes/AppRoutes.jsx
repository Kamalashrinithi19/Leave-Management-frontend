import { Navigate, Route, Routes } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import LoginPage from '../pages/LoginPage';
import PrincipalDashboardPage from '../pages/PrincipalDashboardPage';
import HodDashboardPage from '../pages/HodDashboardPage';
import ProfessorDashboardPage from '../pages/ProfessorDashboardPage';
import StudentDashboardPage from '../pages/StudentDashboardPage';
import DashboardHomePage from '../pages/DashboardHomePage';
import ProtectedRoute from './ProtectedRoute';
import { ROLES } from '../utils/constants';

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<DashboardHomePage />} />
          <Route element={<ProtectedRoute allowedRoles={[ROLES.PRINCIPAL]} />}>
            <Route path="principal" element={<PrincipalDashboardPage />} />
          </Route>
          <Route element={<ProtectedRoute allowedRoles={[ROLES.HOD]} />}>
            <Route path="hod" element={<HodDashboardPage />} />
          </Route>
          <Route element={<ProtectedRoute allowedRoles={[ROLES.PROFESSOR]} />}>
            <Route path="professor" element={<ProfessorDashboardPage />} />
          </Route>
          <Route element={<ProtectedRoute allowedRoles={[ROLES.STUDENT]} />}>
            <Route path="student" element={<StudentDashboardPage />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default AppRoutes;
