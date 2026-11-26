import { Navigate, useLocation } from 'react-router-dom';
import Card from '../common/Card.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export default function ProtectedRoute({ children }) {
  const { authStatus, isAuthenticated } = useAuth();
  const location = useLocation();

  if (authStatus === 'loading') {
    return (
      <div className="min-h-screen bg-[#F8F7F4] flex items-center justify-center p-6">
        <Card className="max-w-sm w-full text-center space-y-3">
          <div className="h-5 w-40 bg-[#F1EFE9] rounded mx-auto animate-pulse" />
          <p className="text-sm text-[#475569]">Verifying caregiver session...</p>
        </Card>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
