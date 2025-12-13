import { useState } from 'react';
import { useAuth } from '../state/auth';
import api from './api';

export function useLogin() {
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (email, password) => {
    setError('');
    setLoading(true);

    try {
      const response = await api.login(email, password);
      
      const userData = {
        email: response.user.email || response.user.correo,
        role: response.user.role,
        name: response.user.nombre || response.user.name,
        id: response.user.id,
        token: response.token,
      };

      login(userData);
      return userData;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al iniciar sesión';
      setError(errorMessage);
      console.error('Error en handleLogin:', err);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { loading, error, handleLogin };
}
