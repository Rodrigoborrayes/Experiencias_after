import { useState } from 'react';
import { useAuth } from './auth';

export function useUserAuth() {
    const { login } = useAuth();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (email, password) => {
        setError('');
        setLoading(true);

        try {
            // Obtener usuarios del localStorage (para esta demostración)
            const users = JSON.parse(localStorage.getItem('usuarios') || '[]');
            const found = users.find(x => x.user === email && x.pass === password);

            if (!found) {
                setError('Usuario o contraseña incorrectos');
                return;
            }

            // Simular respuesta del servidor
            const userData = {
                email: found.user,
                role: found.role,
                name: found.name
            };

            // Usar el login del AuthContext
            login(userData);
            
            return userData;
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error al iniciar sesión');
        } finally {
            setLoading(false);
        }
    };

    return { loading, error, handleSubmit };
}

