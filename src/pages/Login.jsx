import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../state/auth'

export default function Login(){
  const navigate = useNavigate()
  const { login } = useAuth()
  const [user, setUser] = useState('')
  const [pass, setPass] = useState('')

  // reset default users on first load (same behavior as original)
  useEffect(()=>{
    const defaultUsers = [
      {user:'admin@lume.com', pass:'Admin123', role:'admin', name:'admin'},
      {user:'vendedor@lume.com', pass:'Vendedor123', role:'vendedor', name:'vendedor'}
    ]
    localStorage.setItem('usuarios', JSON.stringify(defaultUsers))
  },[])

  function handleLogin(){
    const users = JSON.parse(localStorage.getItem('usuarios')||'[]')
    const found = users.find(x=>x.user === user && x.pass === pass)
    if(!found){ alert('Usuario o contraseña incorrectos'); return }
    localStorage.setItem('currentUser', JSON.stringify(found))
    login(found)
    if(found.role === 'admin') navigate('/admin')
    else navigate('/vendedor')
  }

  return (
    <div className="center-card">
      <div className="card neon-card">
        <h1>AFTER — Iniciar sesión</h1>
        <p className="lead">Admin por defecto: <b>admin@lume.com / Admin123</b></p>
        <label>Usuario</label>
        <input value={user} onChange={e=>setUser(e.target.value)} placeholder="Ej: admin@lume.com" />
        <label>Contraseña</label>
        <input type="password" value={pass} onChange={e=>setPass(e.target.value)} placeholder="•••••••" />
        <button onClick={handleLogin}>Entrar</button>

        <div className="info"><b>Nota:</b> La sesión se guarda y cada usuario será enviado a su panel correspondiente.</div>
        <div className="small">Usuarios iniciales:<br/>• Admin: <b>admin@lume.com</b> / <b>Admin123</b><br/>• Vendedor: <b>vendedor@lume.com</b> / <b>Vendedor123</b></div>
      </div>
    </div>
  )
}
