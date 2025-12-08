import { Chart, registerables } from 'chart.js'
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../state/auth'

Chart.register(...registerables)

export default function Vendedor() {
  // State management
  const [tickets, setTickets] = useState([])
  const [chat, setChat] = useState([])
  const [msg, setMsg] = useState('')

  // Form state
  const [lugar, setLugar] = useState('')
  const [cliente, setCliente] = useState('')
  const [telefono, setTelefono] = useState('')

  // Modal state
  const [showPriceModal, setShowPriceModal] = useState(false)
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [selectedPrice, setSelectedPrice] = useState(null)

  // Navigation & auth
  const navigate = useNavigate()
  const { user } = useAuth()

  // Chart reference
  const chartRef = useRef(null)
  const chartInstanceRef = useRef(null)

  // Mapa de colores por vendedor para mantener color fijo
  const colorMap = useRef({})

  // Genera un color aleatorio fijo por vendedor
  function randomColor() {
    return `hsl(${Math.floor(Math.random() * 360)}, 82%, 62%)`
  }

  // Initialize component
  useEffect(() => {
    const cur = JSON.parse(localStorage.getItem('currentUser') || 'null')
    if (!cur) {
      alert('Inicia sesión desde login')
      navigate('/login')
      return
    }
    loadData()
    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [navigate])

  // Handle external storage changes
  function handleStorageChange(ev) {
    if (['boletos', 'boletos_updated_at', 'chat', 'chat_updated_at'].includes(ev.key)) {
      loadData()
    }
  }

  // Load all data from localStorage
  function loadData() {
    setTickets(JSON.parse(localStorage.getItem('boletos') || '[]'))
    setChat(JSON.parse(localStorage.getItem('chat') || '[]'))
  }

  // Get user's tickets
  function getMyTickets() {
    return tickets.filter(t => t.vendedor === user.user)
  }

  // Calculate totals
  function computeMyTotals() {
    const my = getMyTickets()
    const total = my.reduce((sum, t) => sum + Number(t.precio || 0), 0)
    return { total, commission: total * 0.1 }
  }

  // Validate and start ticket creation
  function validateAndStartTicketCreation() {
    if (!lugar.trim() || !cliente.trim() || !telefono.trim()) {
      alert('Completa todos los campos')
      return
    }
    setShowPriceModal(true)
  }

  // Select price and show confirmation
  function selectTicketType(price) {
    setSelectedPrice(price)
    setShowPriceModal(false)
    setShowConfirmModal(true)
  }

  // Confirm and save ticket
  function confirmAndSaveTicket() {
    const ticket = {
      vendedor: user.user,
      lugar,
      cliente,
      telefono,
      precio: selectedPrice,
      fecha: new Date().toLocaleString()
    }

    const allTickets = JSON.parse(localStorage.getItem('boletos') || '[]')
    allTickets.push(ticket)
    localStorage.setItem('boletos', JSON.stringify(allTickets))
    localStorage.setItem('boletos_updated_at', Date.now())

    // Reset form
    setLugar('')
    setCliente('')
    setTelefono('')
    setSelectedPrice(null)

    // Close confirmation modal
    setShowConfirmModal(false)

    // Auto-reload data
    loadData()
  }

  // Manage chart - Gráfica de competencia
  function refreshChart() {
    const all = JSON.parse(localStorage.getItem('boletos') || '[]')
    const agg = {}

    // Sumar ventas por vendedor
    all.forEach(t => {
      if (!agg[t.vendedor]) agg[t.vendedor] = 0
      agg[t.vendedor] += Number(t.precio || 0)
    })

    // Ordenar de mayor a menor (competencia)
    const sorted = Object.entries(agg).sort((a, b) => b[1] - a[1])

      // asignar color fijo a vendedores nuevos
      labels.forEach(v => {
        if(!colorMap.current[v]){
          colorMap.current[v] = randomColor()
        }
      })

    // Asignar color fijo a vendedores nuevos
    labels.forEach(v => {
      if (!colorMap.current[v]) {
        colorMap.current[v] = randomColor()
      }
    })

    if (!chartRef.current) return

    if (!chartInstanceRef.current) {
      const ctx = chartRef.current.getContext('2d')
      chartInstanceRef.current = new Chart(ctx, {
        type: 'bar',
        data: {
          labels,
          datasets: [
            {
              label: 'Ventas Totales por Vendedor',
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
    } else {
      // Actualización en tiempo real
      chartInstanceRef.current.data.labels = labels
      chartInstanceRef.current.data.datasets[0].data = values
      chartInstanceRef.current.data.datasets[0].backgroundColor = labels.map(l => colorMap.current[l])
      chartInstanceRef.current.data.datasets[0].borderColor = labels.map(l => colorMap.current[l])
      chartInstanceRef.current.update()
      localStorage.setItem('chat', JSON.stringify(ch))
      localStorage.setItem('chat_updated_at', Date.now())
      setMsg('')
      renderAll()
    }

  // Send chat message
  function sendMsg() {
    if (!msg.trim()) return

    const allChat = JSON.parse(localStorage.getItem('chat') || '[]')
    allChat.push({
      from: user.user,
      text: msg,
      at: new Date().toLocaleTimeString()
    })

    localStorage.setItem('chat', JSON.stringify(allChat))
    localStorage.setItem('chat_updated_at', Date.now())
    setMsg('')
    loadData()
  }

  // Logout handler
  function handleLogout() {
    localStorage.removeItem('currentUser')
    navigate('/login')
  }

  // Refresh chart after state updates
  useEffect(() => {
    refreshChart()
  }, [tickets])

  const my = computeMyTotals()

  return (
    <div style={{ padding: 20 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <h2>Vendedor — Neon Ice</h2>
        <button
          className="btn-logout"
          onClick={handleLogout}
          style={{ background: '#ff6d6d' }}
        >
          Cerrar sesión
        </button>
      </div>

      {/* Main content */}
      <div className="wrap vendor-wrap">
        {/* Left card: Ticket creation & chat */}
        <div className="card">
          <h3>Crear Boleto</h3>
          <label>Lugar</label>
          <input value={lugar} onChange={e => setLugar(e.target.value)} />

          <label>Nombre cliente</label>
          <input value={cliente} onChange={e => setCliente(e.target.value)} />

          <label>Teléfono</label>
          <input value={telefono} onChange={e => setTelefono(e.target.value)} />

          <label>Tipo de boleto</label>
          <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <small style={{ color: '#aaa' }}>General: $100 | VIP: $150</small>
          </div>

          <button onClick={validateAndStartTicketCreation}>Crear boleto</button>

          <hr style={{ margin: '12px 0', border: 'none', borderTop: '1px solid rgba(255,255,255,0.03)' }} />

          <h3>Mis boletos</h3>
          <div id="myTickets" style={{ marginTop: 8 }}>
            {getMyTickets().map((t, i) => (
              <div key={i} style={{ padding: 8, borderBottom: '1px dashed rgba(255,255,255,0.04)' }}>
                <b>{t.cliente}</b> — {t.lugar}
                <br />
                <small style={{ color: '#9ff' }}>${t.precio}</small> | <small>{t.fecha}</small>
              </div>
            ))}
            {getMyTickets().length === 0 && <div className="small">No tienes ventas aún.</div>}
          </div>

          <h3 style={{ marginTop: 12 }}>Chat con Admin</h3>
          <div
            id="chatBox"
            style={{
              height: 200,
              overflow: 'auto',
              padding: 8,
              background: 'rgba(0,0,0,0.25)',
              borderRadius: 8,
              border: '1px solid rgba(108,212,255,0.08)'
            }}
          >
            {chat.map((m, i) => (
              <div key={i} style={{ marginBottom: 6 }}>
                <b style={{ color: m.from === 'admin' ? '#9ff' : '#9ffbda' }}>{m.from}:</b> {m.text}
                <br />
                <small style={{ color: '#bfeeff' }}>{m.at}</small>
              </div>
            ))}
          </div>
          <input
            id="msgVend"
            placeholder="Escribe mensaje"
            value={msg}
            onChange={e => setMsg(e.target.value)}
            onKeyPress={e => e.key === 'Enter' && sendMsg()}
          />
          <button onClick={sendMsg}>Enviar</button>
        </div>

        {/* Right card: Stats & chart */}
        <div className="card">
          <h3>Mi Resumen</h3>
          <div className="card-stats" style={{ display: 'flex', gap: 12 }}>
            <div className="stat" style={{ flex: 1, background: 'rgba(255,255,255,0.02)', padding: 12, borderRadius: 8 }}>
              <div className="small">Total vendido</div>
              <div id="myTotal" className="num">
                ${my.total.toFixed(2)}
              </div>
            </div>
            <div className="stat" style={{ width: 220, background: 'rgba(255,255,255,0.02)', padding: 12, borderRadius: 8 }}>
              <div className="small">Mi comisión (10%)</div>
              <div id="myCommission" className="num">
                ${my.commission.toFixed(2)}
              </div>
            </div>
          </div>

          <h4 style={{ marginTop: 14 }}>Gráfica: Competencia de Ventas (Venta de boletos)</h4>
          <canvas id="chartVend" ref={chartRef} height="240"></canvas>
        </div>
      </div>

      {/* Price selection modal */}
      {showPriceModal && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            width: '100%',
            height: '100%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.7)',
            zIndex: 1000
          }}
          onClick={() => setShowPriceModal(false)}
        >
          <div className="modal-card neon-card" onClick={e => e.stopPropagation()} style={{ maxWidth: 500 }}>
            <h2>Revisa la información del boleto</h2>

            <div
              style={{
                background: 'rgba(108,212,255,0.08)',
                padding: 16,
                borderRadius: 8,
                marginBottom: 20,
                border: '1px solid rgba(108,212,255,0.2)'
              }}
            >
              <div style={{ marginBottom: 12 }}>
                <label style={{ color: '#9ff', fontSize: 12, fontWeight: 'bold' }}>LUGAR</label>
                <p style={{ margin: '4px 0 0 0', fontSize: 16, color: '#fff' }}>{lugar}</p>
              </div>

              <div style={{ marginBottom: 12 }}>
                <label style={{ color: '#9ff', fontSize: 12, fontWeight: 'bold' }}>NOMBRE DEL CLIENTE</label>
                <p style={{ margin: '4px 0 0 0', fontSize: 16, color: '#fff' }}>{cliente}</p>
              </div>

              <div style={{ marginBottom: 0 }}>
                <label style={{ color: '#9ff', fontSize: 12, fontWeight: 'bold' }}>TELÉFONO</label>
                <p style={{ margin: '4px 0 0 0', fontSize: 16, color: '#fff' }}>{telefono}</p>
              </div>
            </div>

            <h3 style={{ marginBottom: 12, color: '#aaa' }}>Selecciona tipo de boleto:</h3>

            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginBottom: 12 }}>
              <button
                onClick={() => selectTicketType(100)}
                style={{
                  flex: 1,
                  padding: '12px 16px',
                  cursor: 'pointer'
                }}
              >
                <div style={{ fontSize: 14, fontWeight: 'bold' }}>General</div>
                <div style={{ fontSize: 18, color: '#6cd4ff', marginTop: 4 }}>$100</div>
              </button>
              <button
                onClick={() => selectTicketType(150)}
                style={{
                  flex: 1,
                  padding: '12px 16px',
                  cursor: 'pointer'
                }}
              >
                <div style={{ fontSize: 14, fontWeight: 'bold' }}>VIP</div>
                <div style={{ fontSize: 18, color: '#ffa500', marginTop: 4 }}>$150</div>
              </button>
            </div>

            <button
              onClick={() => setShowPriceModal(false)}
              style={{ width: '100%' }}
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Confirmation modal */}
      {showConfirmModal && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            width: '100%',
            height: '100%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.7)',
            zIndex: 1000
          }}
        >
          <div
            className="modal-card neon-card"
            style={{ textAlign: 'center', maxWidth: 500 }}
            onClick={e => e.stopPropagation()}
          >
            <h2 style={{ color: '#6cd4ff', marginBottom: 20 }}>Confirma tu boleto</h2>

            <div
              style={{
                background: 'rgba(108,212,255,0.08)',
                padding: 16,
                borderRadius: 8,
                border: '1px solid rgba(108,212,255,0.2)',
                marginBottom: 20,
                textAlign: 'left'
              }}
            >
              <div style={{ marginBottom: 12, paddingBottom: 12, borderBottom: '1px dashed rgba(255,255,255,0.1)' }}>
                <label style={{ color: '#9ff', fontSize: 12, fontWeight: 'bold' }}>LUGAR</label>
                <p style={{ margin: '6px 0 0 0', fontSize: 16, color: '#fff' }}>{lugar}</p>
              </div>

              <div style={{ marginBottom: 12, paddingBottom: 12, borderBottom: '1px dashed rgba(255,255,255,0.1)' }}>
                <label style={{ color: '#9ff', fontSize: 12, fontWeight: 'bold' }}>CLIENTE</label>
                <p style={{ margin: '6px 0 0 0', fontSize: 16, color: '#fff' }}>{cliente}</p>
              </div>

              <div style={{ marginBottom: 12, paddingBottom: 12, borderBottom: '1px dashed rgba(255,255,255,0.1)' }}>
                <label style={{ color: '#9ff', fontSize: 12, fontWeight: 'bold' }}>TELÉFONO</label>
                <p style={{ margin: '6px 0 0 0', fontSize: 16, color: '#fff' }}>{telefono}</p>
              </div>

              <div>
                <label style={{ color: '#ffa500', fontSize: 12, fontWeight: 'bold' }}>TIPO DE BOLETO</label>
                <p style={{ margin: '6px 0 0 0', fontSize: 18, color: '#ffa500', fontWeight: 'bold' }}>
                  {selectedPrice === 100 ? 'General' : 'VIP'} — ${selectedPrice.toFixed(2)}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
              <button
                onClick={() => {
                  setShowConfirmModal(false)
                  setShowPriceModal(true)
                }}
                style={{
                  flex: 1,
                  background: 'transparent',
                  borderColor: '#666',
                  cursor: 'pointer'
                }}
              >
                Editar
              </button>
              <button
                onClick={confirmAndSaveTicket}
                style={{
                  flex: 1,
                  cursor: 'pointer',
                  fontWeight: 'bold'
                }}
              >
                Confirmar Boleto
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
