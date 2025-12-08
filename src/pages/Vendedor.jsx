import { Chart, registerables } from 'chart.js'
import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../state/auth'
Chart.register(...registerables)

export default function Vendedor(){
  const [ticketModal, setTicketModal] = useState(false)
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

  function createTicket(){
    if(!lugar.trim()||!cliente.trim()||!telefono.trim()){ alert('Completa todos los campos'); return }
    const ticket = { vendedor: user.user, lugar, cliente, telefono, precio:150, fecha: new Date().toLocaleString() }
    const all = JSON.parse(localStorage.getItem('boletos')||'[]')
    all.push(ticket)
    localStorage.setItem('boletos', JSON.stringify(all))
    localStorage.setItem('boletos_updated_at', Date.now())
    setLugar(''); setCliente(''); setTelefono('')
    setTicketModal(true)
    //renderAll()
  }

  function myTickets(){ return tickets.filter(t=>t.vendedor === user.user) }

  function computeMyTotals(){
    const my = myTickets()
    const total = my.reduce((s,t)=>s + Number(t.precio||0),0)
    return { total, commission: total*0.10 }
  }

  function refreshChart(){
    const all = JSON.parse(localStorage.getItem('boletos')||'[]')
    const agg = {}
    all.forEach(t=>{ if(!agg[t.vendedor]) agg[t.vendedor]=0; agg[t.vendedor]+= Number(t.precio||0) })
    const labels = Object.keys(agg)
    const values = labels.map(l=>agg[l])
    if(!vendChartRef.current){
      const ctx = chartRef.current.getContext('2d')
      vendChartRef.current = new Chart(ctx, {
        type:'bar',
        data:{ labels, datasets:[{ label:'Ventas (MXN)', data: values, backgroundColor:'rgba(108,212,255,0.18)', borderColor:'#6cd4ff' }]},
        options:{ responsive:true, scales:{ y:{ beginAtZero:true } } }
      })
    } else {
      vendChartRef.current.data.labels = labels
      vendChartRef.current.data.datasets[0].data = values
      vendChartRef.current.update()
    }
  }

  function sendMsg(){
    if(!msg.trim()) return
    const ch = JSON.parse(localStorage.getItem('chat')||'[]')
    ch.push({from: user.user, text: msg, at: new Date().toLocaleTimeString()})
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
        <button className="btn-logout" onClick={()=>{ localStorage.removeItem('currentUser'); navigate('/login') }} style={{background:'#ff6d6d'}}>Cerrar sesión</button>
      </div>

      <div className="wrap vendor-wrap">
        <div className="card">
          <h3>Crear Boleto</h3>
          <label>Lugar</label><input value={lugar} onChange={e=>setLugar(e.target.value)} />
          <label>Nombre cliente</label><input value={cliente} onChange={e=>setCliente(e.target.value)} />
          <label>Teléfono</label><input value={telefono} onChange={e=>setTelefono(e.target.value)} />
          <label>Precio (fijo)</label><input disabled value="$150" />
          <button onClick={createTicket}>Crear boleto</button>

          <hr style={{margin:'12px 0', border:'none', borderTop:'1px solid rgba(255,255,255,0.03)'}} />
          <h3>Mis boletos</h3>
          <div id="myTickets" style={{marginTop:8}}>
            {myTickets().map((t,i)=>(<div key={i} style={{padding:8, borderBottom:'1px dashed rgba(255,255,255,0.04)'}}><b>{t.cliente}</b> — {t.lugar}<br/><small>{t.fecha}</small></div>))}
            {myTickets().length===0 && <div className="small">No tienes ventas aún.</div>}
          </div>

          <h3 style={{marginTop:12}}>Chat con Admin</h3>
          <div id="chatBox" style={{height:200, overflow:'auto', padding:8, background:'rgba(0,0,0,0.25)', borderRadius:8, border:'1px solid rgba(108,212,255,0.08)'}}>
            {chat.map((m,i)=>(<div key={i} style={{marginBottom:6}}><b style={{color: m.from==='admin' ? '#9ff' : '#9ffbda'}}>{m.from}:</b> {m.text}<br/><small style={{color:'#bfeeff'}}>{m.at}</small></div>))}
          </div>
          <input id="msgVend" placeholder="Escribe mensaje" value={msg} onChange={e=>setMsg(e.target.value)} />
          <button onClick={sendMsg}>Enviar</button>
        </div>

        <div className="card">
          <h3>Mi Resumen</h3>
          <div className="card-stats" style={{display:'flex', gap:12}}>
            <div className="stat" style={{flex:1, background:'rgba(255,255,255,0.02)', padding:12, borderRadius:8}}>
              <div className="small">Total vendido</div>
              <div id="myTotal" className="num">${my.total.toFixed(2)}</div>
            </div>
            <div className="stat" style={{width:220, background:'rgba(255,255,255,0.02)', padding:12, borderRadius:8}}>
              <div className="small">Mi comisión (10%)</div>
              <div id="myCommission" className="num">${my.commission.toFixed(2)}</div>
            </div>
          </div>

          <h4 style={{marginTop:14}}>Gráfica: Ventas por vendedor (tiempo real)</h4>
          <canvas id="chartVend" ref={chartRef} height="240"></canvas>
        </div>
      </div>
      {
        ticketModal && (
          <div style={{position:'fixed', top:0, width:'100%', height:'100%', display:'flex',justifyContent:'center', alignItems:'center', left:0, right:0, bottom:0, backgroundColor:'rgba(0,0,0,0.7)'}} onClick={()=>setTicketModal(false)}>
            <div className="modal-card neon-card" onClick={e=>e.stopPropagation()}>
              <h2>Detalle del Boleto</h2>
              {/* Detalles del boleto */}
              <button onClick={()=>setTicketModal(false)}>Cerrar</button>
            </div>
          </div>
        )
      }
    </div>
  )
}
