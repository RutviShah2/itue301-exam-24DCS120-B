import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// No token -> "/". Wrong role (when `role` is given) -> "/my-parcels".
export default function ProtectedRoute({ children, role }) {
  const { token, role: userRole } = useAuth();
  if (!token) return <Navigate to="/" replace />;
  if (role && userRole !== role) return <Navigate to="/my-parcels" replace />;
  return children;
}
