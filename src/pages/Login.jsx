import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserAuth } from '../state/useAuth';
import { useAuth } from '../state/auth';
import afterLogo from '../assets/Logo-after.jpg';
import floatingLogo from '../assets/THE_AFTER__1_-removebg-preview.png';

export default function Login() {
  const navigate = useNavigate();
  const { user: authUser } = useAuth();
  const { loading, error, handleSubmit } = useUserAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (authUser) {
      if (authUser.role === 'admin') navigate('/admin');
      else if (authUser.role === 'vendedor') navigate('/vendedor');
    }
  }, [authUser, navigate]);

  useEffect(() => {
    const defaultUsers = [
      { user: 'admin@lume.com', pass: 'Admin123', role: 'admin', name: 'admin' },
      { user: 'vendedor@lume.com', pass: 'Vendedor123', role: 'vendedor', name: 'vendedor' }
    ];
    if (!localStorage.getItem('usuarios')) {
      localStorage.setItem('usuarios', JSON.stringify(defaultUsers));
    }
  }, []);

  const onSubmit = async (e) => {
    e.preventDefault();
    const userData = await handleSubmit(email, password);
    if (userData) {
      if (userData.role === 'admin') navigate('/admin');
      else if (userData.role === 'vendedor') navigate('/vendedor');
    }
  };

  return (
    <>
      <div className="cyber-grid"></div>
      <div className="glow-circle glow1"></div>
      <div className="glow-circle glow2"></div>

      {/* LOGOS FLOTANTES DE FONDO - MÚLTIPLES */}
      <div className="floating-logos-container">
        <div className="floating-bg-logo">
          <img src={floatingLogo} alt="Background" />
        </div>
        <div className="floating-bg-logo">
          <img src={floatingLogo} alt="Background" />
        </div>
        <div className="floating-bg-logo">
          <img src={floatingLogo} alt="Background" />
        </div>
        <div className="floating-bg-logo">
          <img src={floatingLogo} alt="Background" />
        </div>
        <div className="floating-bg-logo">
          <img src={floatingLogo} alt="Background" />
        </div>
        <div className="floating-bg-logo">
          <img src={floatingLogo} alt="Background" />
        </div>
        <div className="floating-bg-logo">
          <img src={floatingLogo} alt="Background" />
        </div>
        <div className="floating-bg-logo">
          <img src={floatingLogo} alt="Background" />
        </div>
      </div>

      <div className="center-card">
        <div className="neon-card improved-card">

          {/* LOGO REDONDO */}
          <div className="login-logo round-logo">
            <img src={afterLogo} alt="Logo" />
          </div>

          <h1 className="login-title improved-title">Bienvenido a AFTER</h1>
          <p className="login-subtitle">Ingresa tus credenciales</p>

          <form onSubmit={onSubmit}>

            {/* INPUT USUARIO */}
            <div className="input-icon improved-input">
              <span className="icon">👤</span>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Correo electrónico"
                disabled={loading}
              />
            </div>

            {/* INPUT PASSWORD */}
            <div className="input-icon improved-input">
              <span className="icon">🔒</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Contraseña"
                disabled={loading}
              />
            </div>

            {/* ERROR */}
            {error && <div className="error-text">{error}</div>}

            <button className="neon-button" type="submit" disabled={loading}>
              {loading ? 'Cargando...' : 'Entrar'}
            </button>
          </form>

        </div>
      </div>
    </>
  );
}