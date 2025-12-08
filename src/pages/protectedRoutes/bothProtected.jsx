import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../state/auth';

function BothProtected() {
    const { user } = useAuth();
    
    if (!user) return <Navigate to="/login" replace />;
    if (user.role !== 'vendedor' && user.role !== 'admin') return <Navigate to="/" replace />;
    
    return <Outlet />;
}

export default BothProtected