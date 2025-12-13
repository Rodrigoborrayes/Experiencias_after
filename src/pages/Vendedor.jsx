import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Chart, registerables } from 'chart.js'
Chart.register(...registerables)
import { useAuth } from '../state/auth'
import { useBoletos, useReportes } from '../services/useServices'

export default function Vendedor(){
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  
  // Hooks para servicios
  const { boletos, loading: boletoLoading, error: boletoError, crear: crearBoleto, obtenerMios } = useBoletos()
  const { loading: reporteLoading, error: reporteError, obtenerResumenRP } = useReportes()

  // Estados locales
  const [lugar, setLugar] = useState('')
  const [cliente, setCliente] = useState('')
  const [telefono, setTelefono] = useState('')
  const [eventoId, setEventoId] = useState('')
  const [faseId, setFaseId] = useState('')
  const [precio, setPrecio] = useState('150')
  const [resumen, setResumen] = useState(null)
  
  const chartRef = React.useRef(null)
  const vendChartRef = React.useRef(null)
  const colorMap = React.useRef({})

  // Verificar permisos y cargar datos
  useEffect(()=>{
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      try {
        JSON.parse(storedUser);
      } catch(e) {
        console.error('Error parseando usuario:', e);
        navigate('/login');
        return;
      }
    } else if (!user || !user.email) { 
      alert('Inicia sesión desde login');
      navigate('/login');
      return;
    }
    
    loadAll();
  },[user, navigate])

  const loadAll = async () => {
    await obtenerMios()
    const res = await obtenerResumenRP()
    if(res) {
      setResumen(res.data)
      setTimeout(()=> refreshChart(), 100)
    }
  }

  // Crear nuevo boleto
  const createTicket = async () => {
    if(!lugar.trim() || !cliente.trim() || !telefono.trim() || !eventoId || !faseId){
      alert('Completa todos los campos')
      return
    }

    const resultado = await crearBoleto({
      event_id: parseInt(eventoId),
      phase_id: parseInt(faseId),
      customer_name: cliente,
      location: lugar,
      phone: telefono,
      price: parseFloat(precio)
    })

    if(resultado) {
      alert('Boleto creado exitosamente')
      setLugar('')
      setCliente('')
      setTelefono('')
      setEventoId('')
      setFaseId('')
      setPrecio('150')
      await obtenerMios()
    }
  }

  // Obtener boletos del RP autenticado
  const myTickets = boletos.filter(b => b.rp_id === user.id)

  // Actualizar gráfica de competencia
  const refreshChart = () => {
    if(!resumen || !resumen.competencia) return

    const labels = resumen.competencia.map(r => r.name || r.email)
    const values = resumen.competencia.map(r => r.totalVentas || 0)

    labels.forEach(v => {
      if(!colorMap.current[v]){
        colorMap.current[v] = `hsl(${Math.floor(Math.random()*360)}, 82%, 62%)`
      }
    })

    const ctx = chartRef.current?.getContext('2d')
    if(!ctx) return

    if(!vendChartRef.current){
      vendChartRef.current = new Chart(ctx, {
        type:'bar',
        data:{
          labels,
          datasets:[{
            label:'Ventas Totales por RP',
            data: values,
            backgroundColor: labels.map(l => colorMap.current[l]),
            borderColor: labels.map(l => colorMap.current[l]),
            borderWidth: 2
          }]
        },
        options:{
          responsive:true,
          animation:{
            duration:800,
            easing:'easeOutBounce'
          },
          scales:{ 
            y:{ beginAtZero:true } 
          },
          plugins:{
            legend:{ display:false }
          }
        }
      })
    } else {
      vendChartRef.current.data.labels = labels
      vendChartRef.current.data.datasets[0].data = values
      vendChartRef.current.data.datasets[0].backgroundColor = labels.map(l => colorMap.current[l])
      vendChartRef.current.data.datasets[0].borderColor = labels.map(l => colorMap.current[l])
      vendChartRef.current.update()
    }
  }

  // Calcular totales del RP
  const myTotal = resumen?.miTotal || 0
  const myCommission = resumen?.miComision || 0

  return (
    <div style={{padding:'20px', minHeight: '100vh', position: 'relative', zIndex: 100}}>
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20, background: 'rgba(15, 5, 32, 0.8)', backdropFilter: 'blur(15px)', padding: '16px 20px', borderRadius: '12px', border: '1px solid rgba(0, 200, 255, 0.2)'}}>
        <div>
          <h2 style={{margin: 0, color: '#b3e4ff'}}>Panel de Vendedor</h2>
          <p style={{margin: '4px 0 0 0', fontSize: '14px', color: '#80cfff', opacity: 0.8}}>Hola, {user?.name || user?.email}</p>
        </div>
        <button 
          className="btn-logout" 
          onClick={()=>{ logout(); navigate('/login') }}
        >
          Cerrar Sesión
        </button>
      </div>

      <div className="wrap vendor-wrap">
        <div className="card">
          <h3>Crear Nuevo Boleto</h3>

          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px'}}>
            <div>
              <label>ID del Evento</label>
              <input 
                type="number"
                value={eventoId} 
                onChange={e=>setEventoId(e.target.value)} 
                placeholder="1"
                style={{width: '100%'}}
              />
            </div>
            <div>
              <label>ID de la Fase</label>
              <input 
                type="number"
                value={faseId} 
                onChange={e=>setFaseId(e.target.value)} 
                placeholder="1"
                style={{width: '100%'}}
              />
            </div>
          </div>

          <label>Lugar del Evento</label>
          <input 
            value={lugar} 
            onChange={e=>setLugar(e.target.value)} 
            placeholder="Ej: Main Stage, VIP Area..."
          />

          <label>Nombre del Cliente</label>
          <input 
            value={cliente} 
            onChange={e=>setCliente(e.target.value)} 
            placeholder="Nombre completo del cliente"
          />

          <label>Teléfono de Contacto</label>
          <input 
            value={telefono} 
            onChange={e=>setTelefono(e.target.value)} 
            placeholder="1234567890"
            type="tel"
          />

          <label>Precio del Boleto</label>
          <input 
            type="number"
            value={precio} 
            onChange={e=>setPrecio(e.target.value)} 
            placeholder="150.00"
            step="0.01"
          />

          <button onClick={createTicket} disabled={boletoLoading} style={{marginTop: '16px'}}>
            {boletoLoading ? 'Creando boleto...' : 'Crear Boleto'}
          </button>

          <div style={{marginTop: '24px', paddingTop: '20px', borderTop: '1px solid rgba(0, 200, 255, 0.2)'}}>
            <h4 style={{color: '#80cfff', fontSize: '16px', marginBottom: 16}}>Mis Boletos Vendidos ({myTickets.length})</h4>
            <div id="myTickets" style={{maxHeight: '400px', overflowY: 'auto'}}>
              {boletoLoading ? (
                <div style={{textAlign: 'center', padding: '30px', color: '#80cfff'}}>
                  <div>Cargando boletos...</div>
                </div>
              ) : myTickets.length > 0 ? (
                myTickets.map((t,i)=>(
                  <div key={i} style={{
                    padding:'16px', 
                    borderRadius: '10px',
                    background: 'rgba(0, 150, 255, 0.05)',
                    marginBottom: '12px',
                    border: '1px solid rgba(0, 150, 255, 0.15)',
                    transition: 'all 0.3s ease'
                  }}>
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '8px'}}>
                      <div>
                        <div style={{fontWeight: 'bold', fontSize: '16px', color: '#b3e4ff', marginBottom: '4px'}}>
                          {t.customer_name}
                        </div>
                        <div style={{fontSize: '13px', color: '#80cfff'}}>
                          {t.location}
                        </div>
                      </div>
                      <div style={{
                        background: 'linear-gradient(135deg, #1aa0ff, #003e80)',
                        padding: '6px 16px',
                        borderRadius: '20px',
                        fontSize: '16px',
                        fontWeight: 'bold',
                        color: 'white'
                      }}>
                        ${t.price}
                      </div>
                    </div>
                    <div style={{
                      fontSize: '11px', 
                      color: '#6cd4ff', 
                      background: 'rgba(0, 0, 0, 0.3)',
                      padding: '6px 10px',
                      borderRadius: '6px',
                      fontFamily: 'monospace',
                      marginTop: '8px'
                    }}>
                      QR: {t.qr}
                    </div>
                  </div>
                ))
              ) : (
                <div style={{textAlign: 'center', padding: '40px', color: '#80cfff', opacity: 0.6}}>
                  <div style={{fontSize: '16px'}}>No tienes boletos creados aún</div>
                  <div style={{fontSize: '13px', marginTop: '8px', opacity: 0.7}}>¡Crea tu primer boleto arriba!</div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="card">
          <h3>Mi Resumen Personal</h3>
          <div className="card-stats" style={{display:'flex', gap:16, marginTop: 16}}>
            <div className="stat" style={{
              flex:1, 
              background:'linear-gradient(135deg, rgba(26, 160, 255, 0.15), rgba(0, 62, 128, 0.15))', 
              padding:24, 
              borderRadius:12,
              border: '1px solid rgba(26, 160, 255, 0.3)',
              textAlign: 'center'
            }}>
              <div style={{fontSize: '14px', color: '#80cfff', marginBottom: '8px'}}>Total Vendido</div>
              <div id="myTotal" className="num" style={{fontSize: '36px', fontWeight: 'bold', color: '#1aa0ff'}}>${Number(myTotal).toFixed(2)}</div>
            </div>

            <div className="stat" style={{
              flex:1,
              background:'linear-gradient(135deg, rgba(108, 212, 255, 0.15), rgba(77, 182, 255, 0.15))',
              padding:24,
              borderRadius:12,
              border: '1px solid rgba(108, 212, 255, 0.3)',
              textAlign: 'center'
            }}>
              <div style={{fontSize: '14px', color: '#80cfff', marginBottom: '8px'}}>Mi Comisión (10%)</div>
              <div id="myCommission" className="num" style={{fontSize: '36px', fontWeight: 'bold', color: '#6cd4ff'}}>${Number(myCommission).toFixed(2)}</div>
            </div>
          </div>

          <div style={{marginTop: 24}}>
            <h4 style={{color: '#80cfff', fontSize: '16px', marginBottom: 16}}>Competencia de Ventas</h4>
            {reporteLoading ? (
              <div style={{textAlign: 'center', padding: '60px', color: '#80cfff'}}>
                <div>Cargando gráfica...</div>
              </div>
            ) : (
              <canvas id="chartVend" ref={chartRef} height="240"></canvas>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
