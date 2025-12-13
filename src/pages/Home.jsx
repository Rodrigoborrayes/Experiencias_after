import React from 'react'
import { useNavigate } from 'react-router-dom'

export default function Home(){
  const navigate = useNavigate()
  
  const goToLogin = () => {
    console.log('Navegando a login...')
    navigate('/login')
  }
  
  return (
    <div style={{
      padding: '24px',
      textAlign: 'center',
      marginTop: '50px',
      minHeight: '100vh',
      background: '#0a0e27'
    }}>
      <h1 style={{color: '#6cd4ff', fontSize: '3rem', marginBottom: '20px'}}>
        Experiencias Ámbar
      </h1>
      <h2 style={{color: '#fff', marginBottom: '30px'}}>
        Sistema de Gestión de Eventos
      </h2>
      
      <div style={{marginTop: '40px'}}>
        <button 
          onClick={goToLogin}
          style={{
            padding: '16px 48px',
            background: 'linear-gradient(135deg, #6cd4ff 0%, #4ea8d8 100%)',
            color: '#000',
            border: 'none',
            borderRadius: '12px',
            fontSize: '1.2rem',
            fontWeight: 'bold',
            cursor: 'pointer',
            boxShadow: '0 4px 15px rgba(108, 212, 255, 0.4)',
            transition: 'all 0.3s ease'
          }}
          onMouseOver={(e) => {
            e.target.style.transform = 'scale(1.05)'
            e.target.style.boxShadow = '0 6px 20px rgba(108, 212, 255, 0.6)'
          }}
          onMouseOut={(e) => {
            e.target.style.transform = 'scale(1)'
            e.target.style.boxShadow = '0 4px 15px rgba(108, 212, 255, 0.4)'
          }}
        >
          INICIAR SESIÓN
        </button>
      </div>
      
      <p style={{color: '#888', marginTop: '30px'}}>
        Haz clic en el botón para acceder al sistema
      </p>
    </div>
  )
}
