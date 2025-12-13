import React, { useEffect, useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Chart, registerables } from 'chart.js'
import { useAuth } from '../state/auth'
import { useRPs, useReportes } from '../services/useServices'
Chart.register(...registerables)

export default function Admin(){
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  
  // Hooks para servicios
  const { rps, loading: rpLoading, error: rpError, obtenerTodos: obtenerRPs, crear: crearRP, eliminar: eliminarRP } = useRPs()
  const { loading: reporteLoading, error: reporteError, obtenerEstadisticas, obtenerRendimientoRPs } = useReportes()

  // Estados locales
  const [newUserEmail, setNewUserEmail] = useState('')
  const [newUserPass, setNewUserPass] = useState('')
  const [newUserRole, setNewUserRole] = useState('rp')
  const [newUserNombre, setNewUserNombre] = useState('')
  const [formKey, setFormKey] = useState(0)
  const [estadisticas, setEstadisticas] = useState(null)
  const [rendimiento, setRendimiento] = useState(null)

  const chartRef = useRef(null)
  const chartInstance = useRef(null)
  const colorMap = useRef({})

  // Verificar permisos y cargar datos
  useEffect(()=>{
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        if (userData.role !== 'admin') {
          alert('Acceso denegado. Necesitas permisos de administrador.');
          navigate('/login');
          return;
        }
      } catch(e) {
        console.error('Error parseando usuario:', e);
        navigate('/login');
        return;
      }
    } else if (!user || user.role !== 'admin') { 
      alert('Acceso denegado. Inicia sesión como admin desde login.');
      navigate('/login');
      return;
    }
    
    loadAll();
  },[user, navigate])

  const loadAll = async () => {
    const rpsResponse = await obtenerRPs()
    const est = await obtenerEstadisticas()
    const rend = await obtenerRendimientoRPs()
    if(est) setEstadisticas(est.data)
    if(rend) setRendimiento(rend.data)
    setTimeout(()=> refreshChart(), 100)
  }

  // Crear nuevo usuario RP o admin
  const createRP = async () => {
    if(!newUserEmail.trim() || !newUserPass.trim() || !newUserNombre.trim()){ 
      alert('Completa todos los campos')
      return 
    }
    
    const resultado = await crearRP({
      email: newUserEmail,
      password: newUserPass,
      name: newUserNombre,
      role: newUserRole
    })
    
    if(resultado) {
      alert('Usuario creado exitosamente')
      setNewUserEmail('')
      setNewUserPass('')
      setNewUserNombre('')
      setNewUserRole('rp')
      setFormKey(prev => prev + 1) // Forzar re-render del formulario
      await obtenerRPs()
    }
  }

  // Actualizar gráfica de ventas
  const refreshChart = () => {
    if(!rendimiento || !rendimiento.rpVentas) return

    const labels = rendimiento.rpVentas.map(r => r.name || r.email)
    const values = rendimiento.rpVentas.map(r => r.totalVentas || 0)

    labels.forEach(v => {
      if(!colorMap.current[v]){
        colorMap.current[v] = `hsl(${Math.floor(Math.random()*360)}, 82%, 62%)`
      }
    })

    const ctx = chartRef.current?.getContext('2d')
    if(!ctx) return

    if(!chartInstance.current){
      chartInstance.current = new Chart(ctx, {
        type:'bar',
        data:{
          labels,
          datasets:[{
            label:'Ventas Totales por RP',
            data: values,
            backgroundColor: labels.map(l=>colorMap.current[l]),
            borderColor: labels.map(l=>colorMap.current[l]),
            borderWidth:2
          }]
        },
        options:{
          responsive:true,
          animation:{ duration:800, easing:'easeOutBounce' },
          scales:{ y:{ beginAtZero:true } },
          plugins:{ legend:{ display:false } }
        }
      })
    } else {
      chartInstance.current.data.labels = labels
      chartInstance.current.data.datasets[0].data = values
      chartInstance.current.data.datasets[0].backgroundColor = labels.map(l=>colorMap.current[l])
      chartInstance.current.data.datasets[0].borderColor = labels.map(l=>colorMap.current[l])
      chartInstance.current.update()
    }
  }

  const totalVentas = rendimiento?.totalVentas || 0
  const totalBoletos = rendimiento?.totalBoletos || 0
  return (
    <div style={{padding:'20px', minHeight: '100vh', position: 'relative', zIndex: 100}}>
      <div className="topbar" style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
        <div>
          <h2 style={{margin: 0}}>Panel de Administración</h2>
          <p style={{margin: '4px 0 0 0', fontSize: '14px', color: '#80cfff', opacity: 0.8}}>Bienvenido, {user?.name || user?.email}</p>
        </div>
        <button className="btn-logout" onClick={()=>{ logout(); navigate('/login') }}>Cerrar Sesión</button>
      </div>

      <div className="wrap">
        {/* Crear Usuarios*/}
        <div className="card">
          <h3>Crear Nuevo Usuario</h3>
          <label>Email</label>
          <input 
            key={`email-${formKey}`}
            value={newUserEmail} 
            onChange={e=>setNewUserEmail(e.target.value)} 
            type="email" 
            placeholder="usuario@ejemplo.com"
            autoComplete="off"
          />
          <label>Nombre Completo</label>
          <input 
            key={`nombre-${formKey}`}
            value={newUserNombre} 
            onChange={e=>setNewUserNombre(e.target.value)}
            placeholder="Nombre del usuario"
            autoComplete="off"
          />
          <label>Contraseña</label>
          <input 
            key={`password-${formKey}`}
            type="password" 
            value={newUserPass} 
            onChange={e=>setNewUserPass(e.target.value)}
            placeholder="Mínimo 6 caracteres"
            autoComplete="new-password"
          />
          <label>Rol del Usuario</label>
          <select value={newUserRole} onChange={e=>setNewUserRole(e.target.value)}>
            <option value="rp">RP (Vendedor)</option>
            <option value="admin">Administrador</option>
          </select>
          <button onClick={createRP} disabled={rpLoading}>
            {rpLoading ? 'Creando usuario...' : 'Crear Usuario'}
          </button>

          <div style={{marginTop: 24, paddingTop: 20, borderTop: '1px solid rgba(0, 200, 255, 0.2)'}}>
            <h4 style={{color: '#80cfff', fontSize: '15px', marginBottom: 12}}>
              Usuarios Registrados ({rps?.length || 0})
            </h4>
            <div id="rpsList">
              {rpLoading ? (
                <div style={{textAlign: 'center', padding: '20px', color: '#80cfff'}}>
                  <div>Cargando usuarios...</div>
                </div>
              ) : (rps && rps.length > 0) ? (
                rps.map(rp => (
                  <div key={rp.id} style={{
                    padding: '12px',
                    borderRadius: '8px',
                    background: 'rgba(0, 150, 255, 0.05)',
                    marginBottom: '8px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    transition: 'all 0.3s ease'
                  }}>
                    <div>
                      <div style={{color: '#80cfff', fontSize: '11px', opacity: 0.7, marginBottom: '4px'}}>
                        ID: {rp.id}
                      </div>
                      <div style={{fontWeight: 'bold', color: '#b3e4ff', fontSize: '14px'}}>
                        Usuario: {rp.name || rp.nombre || rp.email || `Sin nombre`}
                      </div>
                      <small style={{color: '#80cfff', fontSize: '12px'}}>
                        {rp.email && <div style={{marginTop: '4px'}}>{rp.email}</div>}
                        <div style={{marginTop: '2px'}}>
                          {rp.role === 'admin' ? 'Administrador' : (rp.role === 'rp' || rp.role === 'vendedor') ? 'Vendedor' : 'Usuario'}
                        </div>
                      </small>
                    </div>
                    <button 
                      onClick={async () => {
                        const userName = rp.name || rp.nombre || rp.email || `Usuario ${rp.id}`;
                        if(confirm(`¿Eliminar a ${userName}?`)) {
                          await eliminarRP(rp.id)
                          await obtenerRPs()
                        }
                      }}
                      style={{
                        background: 'rgba(255, 109, 109, 0.2)',
                        padding: '6px 16px',
                        border: '1px solid #ff6d6d',
                        color: '#ff6d6d',
                        cursor: 'pointer',
                        borderRadius: '6px',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        transition: 'all 0.3s ease',
                        width: 'auto'
                      }}
                    >
                      Eliminar
                    </button>
                  </div>
                ))
              ) : (
                <div style={{textAlign: 'center', padding: '30px', color: '#80cfff', opacity: 0.6}}>
                  <div>No hay usuarios registrados aún</div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RESUMEN DE VENTAS */}
        <div className="card">
          <h3>Resumen de Ventas</h3>
          <div style={{display:'flex', gap:16, marginTop:16}}>
            <div style={{
              flex:1, 
              background:'linear-gradient(135deg, rgba(26, 160, 255, 0.15), rgba(0, 62, 128, 0.15))', 
              padding:20, 
              borderRadius:12,
              border: '1px solid rgba(26, 160, 255, 0.3)',
              transition: 'transform 0.3s ease',
              cursor: 'default'
            }}>
              <div style={{fontSize: '14px', color: '#80cfff', marginBottom: '8px'}}>Ganancia Total</div>
              <div style={{fontSize:32, fontWeight: 'bold', color:'#1aa0ff', marginTop:4}}>${Number(totalVentas).toFixed(2)}</div>
            </div>
            <div style={{
              flex:1, 
              background:'linear-gradient(135deg, rgba(108, 212, 255, 0.15), rgba(77, 182, 255, 0.15))', 
              padding:20, 
              borderRadius:12,
              border: '1px solid rgba(108, 212, 255, 0.3)',
              transition: 'transform 0.3s ease',
              cursor: 'default'
            }}>
              <div style={{fontSize: '14px', color: '#80cfff', marginBottom: '8px'}}>Boletos Vendidos</div>
              <div style={{fontSize:32, fontWeight: 'bold', color:'#6cd4ff', marginTop:4}}>{totalBoletos}</div>
            </div>
          </div>

          <div style={{marginTop: 24}}>
            <h4 style={{color: '#80cfff', fontSize: '16px', marginBottom: 16}}>Rendimiento por Vendedor</h4>
            {rendimiento?.rpVentas && rendimiento.rpVentas.length > 0 ? (
              <div style={{overflowX: 'auto'}}>
                <table id="salesTable">
                  <thead>
                    <tr>
                      <th>Vendedor</th>
                      <th>Boletos</th>
                      <th>Total</th>
                      <th>Comisión (10%)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rendimiento.rpVentas.map(rp => {
                      const commission = (rp.totalVentas * 0.10).toFixed(2)
                      return (
                        <tr key={rp.id}>
                          <td style={{fontWeight: 'bold'}}>{rp.name || rp.email}</td>
                          <td>{rp.totalBoletos || 0}</td>
                          <td style={{color: '#1aa0ff', fontWeight: 'bold'}}>${rp.totalVentas?.toFixed(2) || 0}</td>
                          <td style={{color: '#6cd4ff', fontWeight: 'bold'}}>${commission}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={{textAlign: 'center', padding: '40px', color: '#80cfff', opacity: 0.6}}>
                <div>No hay datos de ventas aún</div>
              </div>
            )}
          </div>

          <div style={{marginTop: 24}}>
            <h4 style={{color: '#80cfff', fontSize: '16px', marginBottom: 16}}>Gráfica de Ventas en Tiempo Real</h4>
            {reporteLoading ? (
              <div style={{textAlign: 'center', padding: '60px', color: '#80cfff'}}>
                <div>Cargando gráfica...</div>
              </div>
            ) : (
              <canvas ref={chartRef} height="240"></canvas>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
