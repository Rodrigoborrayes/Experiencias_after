import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../state/auth'
import { useLogin } from '../services/useLogin'

export default function Login(){
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [pass, setPass] = useState('')
  const { handleLogin, loading, error } = useLogin()
  const { user: authUser } = useAuth()

  // Redirigir si ya está autenticado
  useEffect(() => {
    if (authUser) {
      if (authUser.role === 'admin') {
        navigate('/admin')
      } else if (authUser.role === 'vendedor' || authUser.role === 'rp') {
        navigate('/vendedor')
      }
    }
  }, [authUser, navigate])

  const onSubmit = async (e) => {
    e.preventDefault()
    const userData = await handleLogin(email, pass)
    if (userData) {
      if (userData.role === 'admin') {
        navigate('/admin')
      } else if (userData.role === 'vendedor' || userData.role === 'rp') {
        navigate('/vendedor')
      }
    }
  }

  return (
    <div className="center-card">
      <div className="card neon-card">
        <h1>AFTER — Iniciar sesión</h1>
        <p className="lead">Ingresa tus credenciales</p>
        
        <form onSubmit={onSubmit}>
          <label>Email</label>
          <input 
            value={email} 
            onChange={e=>setEmail(e.target.value)} 
            placeholder="tu@email.com"
            disabled={loading}
            type="email"
          />
          <label>Contraseña</label>
          <input 
            type="password" 
            value={pass} 
            onChange={e=>setPass(e.target.value)} 
            placeholder="•••••••"
            disabled={loading}
          />
          {error && <div style={{color: 'red', marginBottom: '10px'}}>{error}</div>}
          <button type="submit" disabled={loading}>
            {loading ? 'Cargando...' : 'Entrar'}
          </button>
        </form>

        <div className="info"><b>Nota:</b> La sesión se guarda y cada usuario será enviado a su panel correspondiente.</div>
      </div>
    </div>
  )
}
