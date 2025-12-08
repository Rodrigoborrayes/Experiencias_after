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

  // =============================
  //   VERIFICACIÓN Y CARGA INICIAL
  // =============================
  useEffect(()=>{
    if(!user || !user.email){ 
      alert('Inicia sesión desde login')
      navigate('/login')
      return 
    }
    loadAll()
  },[user, navigate])

  const loadAll = async () => {
    await obtenerMios()
    const res = await obtenerResumenRP()
    if(res) {
      setResumen(res.data)
      setTimeout(()=> refreshChart(), 100)
    }
  }

  // =============================
  //   CREAR BOLETO
  // =============================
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

  // =============================
  //   GRÁFICA DE COMPETENCIA
  // =============================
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
    <div style={{padding:20}}>
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:12}}>
        <h2>Vendedor — {user?.name || user?.email}</h2>
        <button 
          className="btn-logout" 
          onClick={()=>{ logout(); navigate('/login') }} 
          style={{background:'#ff6d6d'}}
        >
          Cerrar sesión
        </button>
      </div>

      {/* Mostrar errores */}
      {boletoError && <div style={{color: 'red', padding: '10px', background: '#ffe0e0', marginBottom: '10px'}}>{boletoError}</div>}
      {reporteError && <div style={{color: 'red', padding: '10px', background: '#ffe0e0', marginBottom: '10px'}}>{reporteError}</div>}

      <div className="wrap vendor-wrap">
        <div className="card">
          <h3>Crear Boleto</h3>

          <label>ID Evento</label>
          <input 
            type="number"
            value={eventoId} 
            onChange={e=>setEventoId(e.target.value)} 
            placeholder="ID del evento"
          />

          <label>ID Fase</label>
          <input 
            type="number"
            value={faseId} 
            onChange={e=>setFaseId(e.target.value)} 
            placeholder="ID de la fase"
          />

          <label>Lugar</label>
          <input value={lugar} onChange={e=>setLugar(e.target.value)} placeholder="Lugar del evento" />

          <label>Nombre cliente</label>
          <input value={cliente} onChange={e=>setCliente(e.target.value)} placeholder="Nombre del cliente" />

          <label>Teléfono</label>
          <input value={telefono} onChange={e=>setTelefono(e.target.value)} placeholder="Teléfono" />

          <label>Precio</label>
          <input 
            type="number"
            value={precio} 
            onChange={e=>setPrecio(e.target.value)} 
            placeholder="Precio del boleto"
          />

          <button onClick={createTicket} disabled={boletoLoading}>
            {boletoLoading ? 'Creando...' : 'Crear boleto'}
          </button>

          <hr style={{margin:'12px 0', border:'none', borderTop:'1px solid rgba(255,255,255,0.03)'}} />

          <h3>Mis boletos</h3>
          <div id="myTickets" style={{marginTop:8}}>
            {myTickets.length > 0 ? (
              myTickets.map((t,i)=>(
                <div key={i} style={{padding:8, borderBottom:'1px dashed rgba(255,255,255,0.04)'}}>
                  <b>{t.customer_name}</b> — {t.location}
                  <br/>
                  <small>QR: {t.qr}</small>
                  <br/>
                  <small>${t.price}</small>
                </div>
              ))
            ) : (
              <div className="small">{boletoLoading ? 'Cargando...' : 'No tienes boletos creados aún.'}</div>
            )}
          </div>
        </div>

        <div className="card">
          <h3>Mi Resumen</h3>
          <div className="card-stats" style={{display:'flex', gap:12}}>
            <div className="stat" style={{
              flex:1, 
              background:'rgba(255,255,255,0.02)', 
              padding:12, 
              borderRadius:8
            }}>
              <div className="small">Total vendido</div>
              <div id="myTotal" className="num">${Number(myTotal).toFixed(2)}</div>
            </div>

            <div className="stat" style={{
              width:220,
              background:'rgba(255,255,255,0.02)',
              padding:12,
              borderRadius:8
            }}>
              <div className="small">Mi comisión (10%)</div>
              <div id="myCommission" className="num">${Number(myCommission).toFixed(2)}</div>
            </div>
          </div>

          <h4 style={{marginTop:14}}>Gráfica: Competencia de Ventas (Venta de boletos)</h4>
          {reporteLoading ? (
            <div>Cargando gráfica...</div>
          ) : (
            <canvas id="chartVend" ref={chartRef} height="240"></canvas>
          )}
        </div>
      </div>
    </div>
  )
}
