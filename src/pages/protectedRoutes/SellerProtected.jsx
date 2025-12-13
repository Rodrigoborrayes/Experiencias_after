import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../state/auth';

function SellerProtected() {
    const { user } = useAuth();
    
    if (!user) return <Navigate to="/login" replace />;
    if (user.role !== 'rp' && user.role !== 'vendedor') return <Navigate to="/" replace />;
    
    return <Outlet />;
}

export default SellerProtected