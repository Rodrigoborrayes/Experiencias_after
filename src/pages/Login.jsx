import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../state/auth'
import { useUserAuth } from '../state/useAuth'

export default function Login(){
  const navigate = useNavigate()
  const [user, setUser] = useState('')
  const [pass, setPass] = useState('')
  const { handleSubmit, loading, error } = useUserAuth()
  const { user: authUser } = useAuth()

  // Redirigir si ya está autenticado
  useEffect(() => {
    if (authUser) {
      if (authUser.role === 'admin') {
        navigate('/admin')
      } else if (authUser.role === 'vendedor') {
        navigate('/vendedor')
      }
    }
  }, [authUser, navigate])

  // Inicializar usuarios por defecto
  useEffect(()=>{
    const defaultUsers = [
      {user:'admin@lume.com', pass:'Admin123', role:'admin', name:'admin'},
      {user:'vendedor@lume.com', pass:'Vendedor123', role:'vendedor', name:'vendedor'}
    ]
    localStorage.setItem('usuarios', JSON.stringify(defaultUsers))
  },[])

  const onSubmit = async (e) => {
    e.preventDefault()
    const userData = await handleSubmit(user, pass)
    if (userData) {
      if (userData.role === 'admin') {
        navigate('/admin')
      } else if (userData.role === 'vendedor') {
        navigate('/vendedor')
      }
    }
  }

  return (
    <div className="center-card">
      <div className="card neon-card">
        <h1>AFTER — Iniciar sesión</h1>
        <p className="lead">Admin por defecto: <b>admin@lume.com / Admin123</b></p>
        
        <form onSubmit={onSubmit}>
          <label>Usuario</label>
          <input 
            value={user} 
            onChange={e=>setUser(e.target.value)} 
            placeholder="Ej: admin@lume.com"
            disabled={loading}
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
        <div className="small">Usuarios iniciales:<br/>• Admin: <b>admin@lume.com</b> / <b>Admin123</b><br/>• Vendedor: <b>vendedor@lume.com</b> / <b>Vendedor123</b></div>
      </div>
    </div>
  )
}
