import { Chart, registerables } from 'chart.js'
import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../state/auth'
Chart.register(...registerables)

export default function Vendedor(){
  const navigate = useNavigate()
  const { user } = useAuth()
  const [lugar, setLugar] = useState('')
  const [cliente, setCliente] = useState('')
  const [telefono, setTelefono] = useState('')
  const [tickets, setTickets] = useState([])
  const [chat, setChat] = useState([])
  const [msg, setMsg] = useState('')
  const chartRef = React.useRef(null)
  const vendChartRef = React.useRef(null)

  // Estados para el flujo de modales
  const [showTypeModal, setShowTypeModal] = useState(false)
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [selectedType, setSelectedType] = useState(null)
  const [isEditMode, setIsEditMode] = useState(false)
  const [errors, setErrors] = useState({})

  // mapa de colores por vendedor para mantener color fijo
  const colorMap = React.useRef({})

  const TICKET_TYPES = {
    general: { label: 'General', precio: 100 },
    vip: { label: 'VIP', precio: 150 }
  }

  useEffect(()=>{
    const cur = JSON.parse(localStorage.getItem('currentUser')||'null')
    if(!cur){ alert('Inicia sesión desde login'); navigate('/login'); return }
    renderAll()
    window.addEventListener('storage', onStorage)
    return ()=> window.removeEventListener('storage', onStorage)
  },[])

  function onStorage(ev){
    if(['boletos','boletos_updated_at','chat','chat_updated_at'].includes(ev.key)) renderAll()
  }

  function renderAll(){
    setTickets(JSON.parse(localStorage.getItem('boletos')||'[]'))
    setChat(JSON.parse(localStorage.getItem('chat')||'[]'))
    setTimeout(()=> refreshChart(),100)
  }

  function handleClickCreateTicket(){
    const newErrors = {}
    
    if(!lugar.trim()) newErrors.lugar = 'El lugar es requerido'
    if(!cliente.trim()) newErrors.cliente = 'El nombre del cliente es requerido'
    if(!telefono.trim()) newErrors.telefono = 'El teléfono es requerido'
    
    setErrors(newErrors)
    
    // Solo abrir modal si no hay errores
    if(Object.keys(newErrors).length === 0){
      setShowTypeModal(true)
    }
  }

  function handleSelectType(type){
    setSelectedType(type)
    setShowTypeModal(false)
    setShowConfirmModal(true)
    setIsEditMode(false)
  }

  function handleConfirmTicket(){
    const ticket = { 
      vendedor: user.user, 
      lugar, 
      cliente, 
      telefono, 
      tipo: selectedType,
      precio: TICKET_TYPES[selectedType].precio, 
      fecha: new Date().toLocaleString() 
    }
    const all = JSON.parse(localStorage.getItem('boletos')||'[]')
    all.push(ticket)
    localStorage.setItem('boletos', JSON.stringify(all))
    localStorage.setItem('boletos_updated_at', Date.now())

    // Limpiar estados
    setLugar('')
    setCliente('')
    setTelefono('')
    setSelectedType(null)
    setErrors({})
    setShowConfirmModal(false)
    setIsEditMode(false)
    renderAll()
  }

  function handleEditMode(){
    setIsEditMode(true)
  }

  function handleSaveEdit(){
    const newErrors = {}
    
    if(!lugar.trim()) newErrors.lugar = 'El lugar es requerido'
    if(!cliente.trim()) newErrors.cliente = 'El nombre del cliente es requerido'
    if(!telefono.trim()) newErrors.telefono = 'El teléfono es requerido'
    
    setErrors(newErrors)
    
    // Si no hay errores, salir del modo edición
    if(Object.keys(newErrors).length === 0){
      setIsEditMode(false)
    }
  }

  function handleCancelTicket(){
    setShowTypeModal(false)
    setShowConfirmModal(false)
    setSelectedType(null)
    setIsEditMode(false)
  }

  function myTickets(){ 
    return tickets.filter(t=>t.vendedor === user.user) 
  }

  function computeMyTotals(){
    const my = myTickets()
    const total = my.reduce((s,t)=>s + Number(t.precio||0),0)
    return { total, commission: total*0.10 }
  }

  // genera un color fijo por vendedor
  function randomColor(){
    return `hsl(${Math.floor(Math.random()*360)}, 82%, 62%)`
  }

  // GRAFICA DE COMPETENCIA
  function refreshChart(){
    const all = JSON.parse(localStorage.getItem('boletos')||'[]')
    const agg = {}

    // sumar ventas por vendedor
    all.forEach(t=>{
      if(!agg[t.vendedor]) agg[t.vendedor]=0
      agg[t.vendedor] += Number(t.precio||0)
    })

    // ordenar de mayor a menor (competencia)
    const sorted = Object.entries(agg).sort((a,b)=> b[1] - a[1])

    const labels = sorted.map(e => e[0])
    const values = sorted.map(e => e[1])

    // asignar color fijo a vendedores nuevos
    labels.forEach(v => {
      if(!colorMap.current[v]){
        colorMap.current[v] = randomColor()
      }
    })

    if(!vendChartRef.current){
      const ctx = chartRef.current.getContext('2d')
      vendChartRef.current = new Chart(ctx, {
        type:'bar',
        data:{
          labels,
          datasets:[{
            label:'Ventas Totales por Vendedor',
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
      // actualización en tiempo real
      vendChartRef.current.data.labels = labels
      vendChartRef.current.data.datasets[0].data = values
      vendChartRef.current.data.datasets[0].backgroundColor = labels.map(l => colorMap.current[l])
      vendChartRef.current.data.datasets[0].borderColor = labels.map(l => colorMap.current[l])
      vendChartRef.current.update()
    }
  }

  function sendMsg(){
    if(!msg.trim()) return
    const ch = JSON.parse(localStorage.getItem('chat')||'[]')
    ch.push({
      from: user.user,
      text: msg,
      at: new Date().toLocaleTimeString()
    })
    localStorage.setItem('chat', JSON.stringify(ch))
    localStorage.setItem('chat_updated_at', Date.now())
    setMsg('')
    renderAll()
  }

  useEffect(()=>{ renderAll() },[user])

  const my = computeMyTotals()

  return (
    <div style={{padding:20}}>
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:12}}>
        <h2>Vendedor — Neon Ice</h2>
        <Link to="/qr-registration" style={{marginRight:12, color:'#6cd4ff', textDecoration:'none', fontSize: '16px'}}> Busqueda de Boletos </Link>
        <button 
          className="btn-logout" 
          onClick={()=>{ localStorage.removeItem('currentUser'); navigate('/login') }} 
          style={{background:'#ff6d6d'}}
        >
          Cerrar sesión
        </button>
      </div>

      <div className="wrap vendor-wrap">
        <div className="card">
          <h3>Crear Boleto</h3>

          <label>Lugar</label>
          <input 
            value={lugar} 
            onChange={e=>{
              setLugar(e.target.value)
              if(e.target.value.trim()) setErrors({...errors, lugar: undefined})
            }}
            style={{
              borderColor: errors.lugar ? '#ff6d6d' : undefined,
              backgroundColor: errors.lugar ? 'rgba(255, 109, 109, 0.05)' : undefined
            }}
          />
          {errors.lugar && <div style={{color: '#ff6d6d', fontSize: '12px', marginTop: '4px'}}>{errors.lugar}</div>}

          <label>Nombre cliente</label>
          <input 
            value={cliente} 
            onChange={e=>{
              setCliente(e.target.value)
              if(e.target.value.trim()) setErrors({...errors, cliente: undefined})
            }}
            style={{
              borderColor: errors.cliente ? '#ff6d6d' : undefined,
              backgroundColor: errors.cliente ? 'rgba(255, 109, 109, 0.05)' : undefined
            }}
          />
          {errors.cliente && <div style={{color: '#ff6d6d', fontSize: '12px', marginTop: '4px'}}>{errors.cliente}</div>}

          <label>Teléfono</label>
          <input 
            value={telefono} 
            onChange={e=>{
              setTelefono(e.target.value)
              if(e.target.value.trim()) setErrors({...errors, telefono: undefined})
            }}
            style={{
              borderColor: errors.telefono ? '#ff6d6d' : undefined,
              backgroundColor: errors.telefono ? 'rgba(255, 109, 109, 0.05)' : undefined
            }}
          />
          {errors.telefono && <div style={{color: '#ff6d6d', fontSize: '12px', marginTop: '4px'}}>{errors.telefono}</div>}

          <label>Tipo de boleto</label>
          <input disabled value={selectedType ? TICKET_TYPES[selectedType].label : 'Selecciona un tipo'} />

          <button onClick={handleClickCreateTicket}>Crear boleto</button>

          <hr style={{margin:'12px 0', border:'none', borderTop:'1px solid rgba(255,255,255,0.03)'}} />

          <h3>Mis boletos</h3>
          <div id="myTickets" style={{marginTop:8}}>
            {myTickets().map((t,i)=>(
              <div key={i} style={{padding:8, borderBottom:'1px dashed rgba(255,255,255,0.04)'}}>
                <b>{t.cliente}</b> — {t.lugar}
                <br/>
                <small>{t.fecha}</small>
                <br/>
                <small style={{color: t.tipo === 'vip' ? '#ffb700' : '#6cd4ff'}}>
                  Tipo: {TICKET_TYPES[t.tipo]?.label || 'General'} - ${t.precio}
                </small>
              </div>
            ))}
            {myTickets().length===0 && <div className="small">No tienes ventas aún.</div>}
          </div>

          <h3 style={{marginTop:12}}>Chat con Admin</h3>

          <div id="chatBox" style={{
            height:200,
            overflow:'auto',
            padding:8,
            background:'rgba(0,0,0,0.25)',
            borderRadius:8,
            border:'1px solid rgba(108,212,255,0.08)'
          }}>
            {chat.map((m,i)=>(
              <div key={i} style={{marginBottom:6}}>
                <b style={{color: m.from==='admin' ? '#9ff' : '#9ffbda'}}>{m.from}:</b> {m.text}
                <br/>
                <small style={{color:'#bfeeff'}}>{m.at}</small>
              </div>
            ))}
          </div>

          <input 
            id="msgVend" 
            placeholder="Escribe mensaje" 
            value={msg} 
            onChange={e=>setMsg(e.target.value)} 
          />
          <button onClick={sendMsg}>Enviar</button>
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
              <div id="myTotal" className="num">${my.total.toFixed(2)}</div>
            </div>

            <div className="stat" style={{
              width:220,
              background:'rgba(255,255,255,0.02)',
              padding:12,
              borderRadius:8
            }}>
              <div className="small">Mi comisión (10%)</div>
              <div id="myCommission" className="num">${my.commission.toFixed(2)}</div>
            </div>
          </div>

          <h4 style={{marginTop:14}}>Gráfica: Competencia de Ventas (Venta de boletos)</h4>
          <canvas id="chartVend" ref={chartRef} height="240"></canvas>
        </div>
      </div>

      {/* MODAL 1: Seleccionar tipo de boleto */}
      {showTypeModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'rgba(0, 0, 0, 0.7)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'linear-gradient(135deg, rgba(10, 20, 40, 0.95) 0%, rgba(15, 30, 60, 0.95) 100%)',
            border: '2px solid rgba(108, 212, 255, 0.3)',
            borderRadius: '12px',
            padding: '32px',
            maxWidth: '500px',
            width: '90%',
            boxShadow: '0 0 20px rgba(108, 212, 255, 0.2)',
            animation: 'slideUp 0.3s ease-out'
          }}>
            <h2 style={{
              color: '#6cd4ff',
              marginBottom: '24px',
              textAlign: 'center',
              textShadow: '0 0 10px rgba(108, 212, 255, 0.5)'
            }}>
              Selecciona tipo de boleto
            </h2>

            <div style={{display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px'}}>
              {/* Botón General */}
              <button
                onClick={() => handleSelectType('general')}
                style={{
                  padding: '16px',
                  background: 'linear-gradient(135deg, rgba(108, 212, 255, 0.1) 0%, rgba(108, 212, 255, 0.05) 100%)',
                  border: '2px solid rgba(108, 212, 255, 0.5)',
                  color: '#6cd4ff',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  transition: 'all 0.3s ease',
                  textAlign: 'center'
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = 'linear-gradient(135deg, rgba(108, 212, 255, 0.2) 0%, rgba(108, 212, 255, 0.1) 100%)'
                  e.target.style.boxShadow = '0 0 15px rgba(108, 212, 255, 0.4)'
                  e.target.style.transform = 'translateY(-2px)'
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = 'linear-gradient(135deg, rgba(108, 212, 255, 0.1) 0%, rgba(108, 212, 255, 0.05) 100%)'
                  e.target.style.boxShadow = 'none'
                  e.target.style.transform = 'translateY(0)'
                }}
              >
                <div style={{fontSize: '24px', marginBottom: '8px'}}>🎫</div>
                <div>Boleto General</div>
                <div style={{fontSize: '20px', marginTop: '8px', color: '#6cd4ff', fontWeight: 'bold'}}>$100</div>
              </button>

              {/* Botón VIP */}
              <button
                onClick={() => handleSelectType('vip')}
                style={{
                  padding: '16px',
                  background: 'linear-gradient(135deg, rgba(255, 183, 0, 0.1) 0%, rgba(255, 183, 0, 0.05) 100%)',
                  border: '2px solid rgba(255, 183, 0, 0.5)',
                  color: '#ffb700',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  transition: 'all 0.3s ease',
                  textAlign: 'center'
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = 'linear-gradient(135deg, rgba(255, 183, 0, 0.2) 0%, rgba(255, 183, 0, 0.1) 100%)'
                  e.target.style.boxShadow = '0 0 15px rgba(255, 183, 0, 0.4)'
                  e.target.style.transform = 'translateY(-2px)'
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = 'linear-gradient(135deg, rgba(255, 183, 0, 0.1) 0%, rgba(255, 183, 0, 0.05) 100%)'
                  e.target.style.boxShadow = 'none'
                  e.target.style.transform = 'translateY(0)'
                }}
              >
                <div style={{fontSize: '24px', marginBottom: '8px'}}>👑</div>
                <div>Boleto VIP</div>
                <div style={{fontSize: '20px', marginTop: '8px', color: '#ffb700', fontWeight: 'bold'}}>$150</div>
              </button>
            </div>

            <button
              onClick={handleCancelTicket}
              style={{
                width: '100%',
                padding: '12px',
                background: 'rgba(255, 109, 109, 0.1)',
                border: '1px solid rgba(255, 109, 109, 0.3)',
                color: '#ff6d6d',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '14px',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.background = 'rgba(255, 109, 109, 0.2)'
                e.target.style.boxShadow = '0 0 10px rgba(255, 109, 109, 0.3)'
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'rgba(255, 109, 109, 0.1)'
                e.target.style.boxShadow = 'none'
              }}
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* MODAL 2: Confirmación de datos + Edición */}
      {showConfirmModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'rgba(0, 0, 0, 0.7)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000,
          overflowY: 'auto'
        }}>
          <div style={{
            background: 'linear-gradient(135deg, rgba(10, 20, 40, 0.95) 0%, rgba(15, 30, 60, 0.95) 100%)',
            border: '2px solid rgba(108, 212, 255, 0.3)',
            borderRadius: '12px',
            padding: '32px',
            maxWidth: '500px',
            width: '90%',
            boxShadow: '0 0 20px rgba(108, 212, 255, 0.2)',
            animation: 'slideUp 0.3s ease-out',
            margin: 'auto',
            my: 'auto'
          }}>
            <h2 style={{
              color: '#6cd4ff',
              marginBottom: '24px',
              textAlign: 'center',
              textShadow: '0 0 10px rgba(108, 212, 255, 0.5)'
            }}>
              {isEditMode ? 'Edita tus datos' : 'Confirma tus datos'}
            </h2>

            {isEditMode ? (
              // MODO EDICIÓN
              <div style={{marginBottom: '24px'}}>
                <label style={{color: '#aaa', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px'}}>Cliente</label>
                <input 
                  value={cliente}
                  onChange={e=>{
                    setCliente(e.target.value)
                    if(e.target.value.trim()) setErrors({...errors, cliente: undefined})
                  }}
                  style={{
                    width: '100%',
                    marginBottom: '12px',
                    borderColor: errors.cliente ? '#ff6d6d' : undefined,
                    backgroundColor: errors.cliente ? 'rgba(255, 109, 109, 0.05)' : undefined
                  }}
                />
                {errors.cliente && <div style={{color: '#ff6d6d', fontSize: '12px', marginBottom: '12px'}}>{errors.cliente}</div>}

                <label style={{color: '#aaa', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px'}}>Lugar</label>
                <input 
                  value={lugar}
                  onChange={e=>{
                    setLugar(e.target.value)
                    if(e.target.value.trim()) setErrors({...errors, lugar: undefined})
                  }}
                  style={{
                    width: '100%',
                    marginBottom: '12px',
                    borderColor: errors.lugar ? '#ff6d6d' : undefined,
                    backgroundColor: errors.lugar ? 'rgba(255, 109, 109, 0.05)' : undefined
                  }}
                />
                {errors.lugar && <div style={{color: '#ff6d6d', fontSize: '12px', marginBottom: '12px'}}>{errors.lugar}</div>}

                <label style={{color: '#aaa', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px'}}>Teléfono</label>
                <input 
                  value={telefono}
                  onChange={e=>{
                    setTelefono(e.target.value)
                    if(e.target.value.trim()) setErrors({...errors, telefono: undefined})
                  }}
                  style={{
                    width: '100%',
                    marginBottom: '12px',
                    borderColor: errors.telefono ? '#ff6d6d' : undefined,
                    backgroundColor: errors.telefono ? 'rgba(255, 109, 109, 0.05)' : undefined
                  }}
                />
                {errors.telefono && <div style={{color: '#ff6d6d', fontSize: '12px', marginBottom: '12px'}}>{errors.telefono}</div>}
              </div>
            ) : (
              // MODO VISUALIZACIÓN
              <div style={{
                background: 'rgba(0, 0, 0, 0.3)',
                border: '1px solid rgba(108, 212, 255, 0.2)',
                borderRadius: '8px',
                padding: '20px',
                marginBottom: '24px',
                lineHeight: '1.8'
              }}>
                <div style={{marginBottom: '16px'}}>
                  <span style={{color: '#aaa', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px'}}>Vendedor</span>
                  <div style={{color: '#6cd4ff', fontSize: '16px', fontWeight: 'bold', marginTop: '4px'}}>
                    {user.user}
                  </div>
                </div>

                <div style={{marginBottom: '16px'}}>
                  <span style={{color: '#aaa', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px'}}>Cliente</span>
                  <div style={{color: '#6cd4ff', fontSize: '16px', fontWeight: 'bold', marginTop: '4px'}}>
                    {cliente}
                  </div>
                </div>

                <div style={{marginBottom: '16px'}}>
                  <span style={{color: '#aaa', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px'}}>Lugar</span>
                  <div style={{color: '#6cd4ff', fontSize: '16px', fontWeight: 'bold', marginTop: '4px'}}>
                    {lugar}
                  </div>
                </div>

                <div style={{marginBottom: '16px'}}>
                  <span style={{color: '#aaa', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px'}}>Teléfono</span>
                  <div style={{color: '#6cd4ff', fontSize: '16px', fontWeight: 'bold', marginTop: '4px'}}>
                    {telefono}
                  </div>
                </div>

                <div style={{
                  borderTop: '1px solid rgba(108, 212, 255, 0.2)',
                  paddingTop: '16px',
                  marginTop: '16px'
                }}>
                  <span style={{color: '#aaa', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px'}}>Tipo de Boleto</span>
                  <div style={{
                    color: selectedType === 'vip' ? '#ffb700' : '#6cd4ff',
                    fontSize: '16px',
                    fontWeight: 'bold',
                    marginTop: '4px'
                  }}>
                    {selectedType === 'vip' ? '👑 VIP' : '🎫 General'}
                  </div>
                </div>

                <div style={{
                  borderTop: '1px solid rgba(108, 212, 255, 0.2)',
                  paddingTop: '16px',
                  marginTop: '16px'
                }}>
                  <span style={{color: '#aaa', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px'}}>Precio</span>
                  <div style={{
                    color: '#00ff88',
                    fontSize: '20px',
                    fontWeight: 'bold',
                    marginTop: '4px'
                  }}>
                    ${TICKET_TYPES[selectedType].precio}
                  </div>
                </div>
              </div>
            )}

            <div style={{display: 'flex', gap: '12px'}}>
              {isEditMode ? (
                <>
                  <button
                    onClick={handleSaveEdit}
                    style={{
                      flex: 1,
                      padding: '12px',
                      background: 'linear-gradient(135deg, rgba(0, 255, 136, 0.2) 0%, rgba(0, 255, 136, 0.1) 100%)',
                      border: '2px solid rgba(0, 255, 136, 0.5)',
                      color: '#00ff88',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '14px',
                      fontWeight: 'bold',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.background = 'linear-gradient(135deg, rgba(0, 255, 136, 0.3) 0%, rgba(0, 255, 136, 0.2) 100%)'
                      e.target.style.boxShadow = '0 0 15px rgba(0, 255, 136, 0.4)'
                      e.target.style.transform = 'translateY(-2px)'
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.background = 'linear-gradient(135deg, rgba(0, 255, 136, 0.2) 0%, rgba(0, 255, 136, 0.1) 100%)'
                      e.target.style.boxShadow = 'none'
                      e.target.style.transform = 'translateY(0)'
                    }}
                  >
                    ✓ Guardar cambios
                  </button>

                  <button
                    onClick={() => setIsEditMode(false)}
                    style={{
                      flex: 1,
                      padding: '12px',
                      background: 'linear-gradient(135deg, rgba(108, 212, 255, 0.1) 0%, rgba(108, 212, 255, 0.05) 100%)',
                      border: '2px solid rgba(108, 212, 255, 0.3)',
                      color: '#6cd4ff',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '14px',
                      fontWeight: 'bold',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.background = 'linear-gradient(135deg, rgba(108, 212, 255, 0.2) 0%, rgba(108, 212, 255, 0.1) 100%)'
                      e.target.style.boxShadow = '0 0 15px rgba(108, 212, 255, 0.3)'
                      e.target.style.transform = 'translateY(-2px)'
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.background = 'linear-gradient(135deg, rgba(108, 212, 255, 0.1) 0%, rgba(108, 212, 255, 0.05) 100%)'
                      e.target.style.boxShadow = 'none'
                      e.target.style.transform = 'translateY(0)'
                    }}
                  >
                    ✕ Cancelar edición
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={handleConfirmTicket}
                    style={{
                      flex: 1,
                      padding: '12px',
                      background: 'linear-gradient(135deg, rgba(0, 255, 136, 0.2) 0%, rgba(0, 255, 136, 0.1) 100%)',
                      border: '2px solid rgba(0, 255, 136, 0.5)',
                      color: '#00ff88',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '14px',
                      fontWeight: 'bold',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.background = 'linear-gradient(135deg, rgba(0, 255, 136, 0.3) 0%, rgba(0, 255, 136, 0.2) 100%)'
                      e.target.style.boxShadow = '0 0 15px rgba(0, 255, 136, 0.4)'
                      e.target.style.transform = 'translateY(-2px)'
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.background = 'linear-gradient(135deg, rgba(0, 255, 136, 0.2) 0%, rgba(0, 255, 136, 0.1) 100%)'
                      e.target.style.boxShadow = 'none'
                      e.target.style.transform = 'translateY(0)'
                    }}
                  >
                    ✓ Confirmar
                  </button>

                  <button
                    onClick={handleEditMode}
                    style={{
                      flex: 1,
                      padding: '12px',
                      background: 'linear-gradient(135deg, rgba(108, 212, 255, 0.1) 0%, rgba(108, 212, 255, 0.05) 100%)',
                      border: '2px solid rgba(108, 212, 255, 0.3)',
                      color: '#6cd4ff',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '14px',
                      fontWeight: 'bold',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.background = 'linear-gradient(135deg, rgba(108, 212, 255, 0.2) 0%, rgba(108, 212, 255, 0.1) 100%)'
                      e.target.style.boxShadow = '0 0 15px rgba(108, 212, 255, 0.3)'
                      e.target.style.transform = 'translateY(-2px)'
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.background = 'linear-gradient(135deg, rgba(108, 212, 255, 0.1) 0%, rgba(108, 212, 255, 0.05) 100%)'
                      e.target.style.boxShadow = 'none'
                      e.target.style.transform = 'translateY(0)'
                    }}
                  >
                    ✎ Editar
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  )
}