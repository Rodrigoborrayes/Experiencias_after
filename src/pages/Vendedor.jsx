  import React, { useEffect, useState } from 'react'
  import { useNavigate } from 'react-router-dom'
  import { Chart, registerables } from 'chart.js'
  Chart.register(...registerables)
  import { useAuth } from '../state/auth'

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

    // mapa de colores por vendedor para mantener color fijo
    const colorMap = React.useRef({})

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
      if(!lugar.trim()||!cliente.trim()||!telefono.trim()){
        alert('Completa todos los campos')
        return
      }
      const ticket = { 
        vendedor: user.user, 
        lugar, 
        cliente, 
        telefono, 
        precio:150, 
        fecha: new Date().toLocaleString() 
      }
      const all = JSON.parse(localStorage.getItem('boletos')||'[]')
      all.push(ticket)
      localStorage.setItem('boletos', JSON.stringify(all))
      localStorage.setItem('boletos_updated_at', Date.now())

      setLugar('')
      setCliente('')
      setTelefono('')
      renderAll()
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
            <input value={lugar} onChange={e=>setLugar(e.target.value)} />

            <label>Nombre cliente</label>
            <input value={cliente} onChange={e=>setCliente(e.target.value)} />

            <label>Teléfono</label>
            <input value={telefono} onChange={e=>setTelefono(e.target.value)} />

            <label>Precio (fijo)</label>
            <input disabled value="$150" />

            <button onClick={createTicket}>Crear boleto</button>

            <hr style={{margin:'12px 0', border:'none', borderTop:'1px solid rgba(255,255,255,0.03)'}} />

            <h3>Mis boletos</h3>
            <div id="myTickets" style={{marginTop:8}}>
              {myTickets().map((t,i)=>(
                <div key={i} style={{padding:8, borderBottom:'1px dashed rgba(255,255,255,0.04)'}}>
                  <b>{t.cliente}</b> — {t.lugar}
                  <br/>
                  <small>{t.fecha}</small>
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
      </div>
    )
  }
