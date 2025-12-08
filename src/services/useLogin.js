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
      
      // Guardar usuario y token en localStorage
      const userData = {
        email: response.user.email,
        role: response.user.role,
        name: response.user.name,
        id: response.user.id,
        token: response.token,
      };

      login(userData);
      return userData;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al iniciar sesión';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { loading, error, handleLogin };
}
