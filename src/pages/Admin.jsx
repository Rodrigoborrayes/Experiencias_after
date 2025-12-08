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
  const [estadisticas, setEstadisticas] = useState(null)
  const [rendimiento, setRendimiento] = useState(null)

  const chartRef = useRef(null)
  const chartInstance = useRef(null)
  const colorMap = useRef({})

  // =============================
  //   VERIFICACIÓN Y CARGA INICIAL
  // =============================
  useEffect(()=>{
    if(!user || user.role !== 'admin'){ 
      alert('Acceso denegado. Inicia sesión como admin desde login.')
      navigate('/login') 
      return 
    }
    loadAll()
  },[user, navigate])

  const loadAll = async () => {
    // Cargar todos los datos
    await obtenerRPs()
    const est = await obtenerEstadisticas()
    const rend = await obtenerRendimientoRPs()
    if(est) setEstadisticas(est.data)
    if(rend) setRendimiento(rend.data)
    setTimeout(()=> refreshChart(), 100)
  }

  // =============================
  //   CREAR RP (USUARIO)
  // =============================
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
      await obtenerRPs()
    }
  }

  // =============================
  //   GRÁFICA MEJORADA
  // =============================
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

  // Calcular totales
  const totalVentas = rendimiento?.totalVentas || 0
  const totalBoletos = rendimiento?.totalBoletos || 0

  // =============================
  //   RENDER
  // =============================
  return (
    <div style={{padding:20}}>
      <div className="topbar" style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
        <h2>Admin — AFTER</h2>
        <button className="btn-logout" onClick={()=>{ logout(); navigate('/login') }} style={{background:'#ff6d6d'}}>Cerrar sesión</button>
      </div>

      {/* Mostrar errores */}
      {rpError && <div style={{color: 'red', padding: '10px', background: '#ffe0e0', marginBottom: '10px'}}>{rpError}</div>}
      {reporteError && <div style={{color: 'red', padding: '10px', background: '#ffe0e0', marginBottom: '10px'}}>{reporteError}</div>}

      <div className="wrap">
        {/* Crear Usuarios*/}
        <div className="card">
          <h3>Crear RP / Admin</h3>
          <label>Email</label><input value={newUserEmail} onChange={e=>setNewUserEmail(e.target.value)} type="email" />
          <label>Nombre</label><input value={newUserNombre} onChange={e=>setNewUserNombre(e.target.value)} />
          <label>Contraseña</label><input type="password" value={newUserPass} onChange={e=>setNewUserPass(e.target.value)} />
          <label>Rol</label>
          <select value={newUserRole} onChange={e=>setNewUserRole(e.target.value)}>
            <option value="rp">RP (Vendedor)</option>
            <option value="admin">Admin</option>
          </select>
          <button onClick={createRP} disabled={rpLoading}>{rpLoading ? 'Creando...' : 'Crear usuario'}</button>

          <div className="small" style={{marginTop: 16}}>RPs Registrados:</div>
          <div id="rpsList" style={{marginTop:8}}>
            {rpLoading ? (
              <div>Cargando RPs...</div>
            ) : rps.length > 0 ? (
              rps.map(rp => (
                <div key={rp.id} style={{padding:6, borderBottom:'1px dashed rgba(255,255,255,0.03)'}}>
                  {rp.name || rp.email} — <small style={{color:'#bfeeff'}}>{rp.role}</small>
                  <button 
                    onClick={async () => {
                      if(confirm('¿Eliminar este usuario?')) {
                        await eliminarRP(rp.id)
                        await obtenerRPs()
                      }
                    }}
                    style={{marginLeft: '10px', background: '#ff6d6d', padding: '4px 8px', border: 'none', color: 'white', cursor: 'pointer'}}
                  >
                    Eliminar
                  </button>
                </div>
              ))
            ) : (
              <div>No hay RPs registrados</div>
            )}
          </div>
        </div>

        {/* RESUMEN DE VENTAS */}
        <div className="card">
          <h3>Resumen de Ventas</h3>
          <div style={{display:'flex', gap:12, marginTop:10}}>
            <div style={{flex:1, background:'rgba(255,255,255,0.02)', padding:12, borderRadius:8}}>
              <div className="small">Ganancia total</div>
              <div style={{fontSize:20, color:'#6cd4ff', marginTop:6}}>${Number(totalVentas).toFixed(2)}</div>
            </div>
            <div style={{width:220, background:'rgba(255,255,255,0.02)', padding:12, borderRadius:8}}>
              <div className="small">Boletos vendidos</div>
              <div style={{fontSize:20, color:'#6cd4ff', marginTop:6}}>{totalBoletos}</div>
            </div>
          </div>

          <h4 style={{marginTop:14}}>Ventas por RP</h4>
          <table id="salesTable">
            <thead>
              <tr><th>RP</th><th>Boletos</th><th>Total</th><th>10% com.</th></tr>
            </thead>
            <tbody>
              {rendimiento?.rpVentas?.map(rp => {
                const commission = (rp.totalVentas * 0.10).toFixed(2)
                return (
                  <tr key={rp.id}>
                    <td>{rp.name || rp.email}</td>
                    <td>{rp.totalBoletos || 0}</td>
                    <td>${rp.totalVentas?.toFixed(2) || 0}</td>
                    <td>${commission}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          <h4 style={{marginTop:14}}>Gráfica en tiempo real</h4>
          {reporteLoading ? (
            <div>Cargando gráfica...</div>
          ) : (
            <canvas ref={chartRef} height="220"></canvas>
          )}
        </div>
      </div>
    </div>
  )
}
