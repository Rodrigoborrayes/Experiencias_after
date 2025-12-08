import { Chart, registerables } from 'chart.js'
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
Chart.register(...registerables)

export default function Admin(){
  const navigate = useNavigate()
  const [users, setUsers] = useState([])
  const [boletos, setBoletos] = useState([])
  const [chat, setChat] = useState([])
  const [newUser, setNewUser] = useState('')
  const [newPass, setNewPass] = useState('')
  const [newRole, setNewRole] = useState('vendor')
  const [adminMsg, setAdminMsg] = useState('')

  const chartRef = useRef(null)
  const chartInstance = useRef(null)
  const colorMap = useRef({})

  // =============================
  //   INICIO / LOGIN / RECARGA
  // =============================
  useEffect(()=>{
    const cur = JSON.parse(localStorage.getItem('currentUser')||'null')
    if(!cur || cur.role !== 'admin'){ 
      alert('Acceso denegado. Inicia sesión como admin desde login.')
      navigate('/login') 
      return 
    }
    loadAll()
    window.addEventListener('storage', onStorage)
    return ()=> window.removeEventListener('storage', onStorage)
  },[])

  function onStorage(ev){
    if(['boletos','usuarios','chat','boletos_updated_at','usuarios_updated_at','chat_updated_at'].includes(ev.key)){
      loadAll()
    }
  }

  function loadAll(){
    setUsers(JSON.parse(localStorage.getItem('usuarios')||'[]'))
    setBoletos(JSON.parse(localStorage.getItem('boletos')||'[]'))
    setChat(JSON.parse(localStorage.getItem('chat')||'[]'))
    setTimeout(()=> refreshChart(),100)
  }

  // =============================
  //   CREAR USUARIO
  // =============================
  function createUser(){
    if(!newUser.trim()||!newPass.trim()){ alert('Completa los campos'); return }
    const us = JSON.parse(localStorage.getItem('usuarios')||'[]')
    if(us.find(x=>x.user===newUser)){ alert('Usuario ya existe'); return }
    us.push({user:newUser, pass:newPass, role: newRole==='vendor'?'vendedor':'admin', name:newUser.split('@')[0]})
    localStorage.setItem('usuarios', JSON.stringify(us))
    localStorage.setItem('usuarios_updated_at', Date.now())
    setNewUser(''); setNewPass('')
    loadAll()
  }

  // =============================
  //   CHAT ADMIN
  // =============================
  function sendAdminMsg(){
    if(!adminMsg.trim()) return
    const ch = JSON.parse(localStorage.getItem('chat')||'[]')
    ch.push({from:'admin', text:adminMsg, at: new Date().toLocaleTimeString()})
    localStorage.setItem('chat', JSON.stringify(ch))
    localStorage.setItem('chat_updated_at', Date.now())
    setAdminMsg('')
    loadAll()
  }

  // =============================
  //   VENTAS / COMPUTO
  // =============================
  function computeSales(){
    const tickets = JSON.parse(localStorage.getItem('boletos')||'[]')
    const agg = {}
    let total=0
    tickets.forEach(t=>{
      if(!agg[t.vendedor]) agg[t.vendedor] = {count:0, total:0}
      agg[t.vendedor].count +=1
      agg[t.vendedor].total += Number(t.precio||0)
      total += Number(t.precio||0)
    })
    return {agg, total, count: tickets.length}
  }

  // =============================
  //   COLORES FIJOS POR VENDEDOR
  // =============================
  function randomColor(){
    return `hsl(${Math.floor(Math.random()*360)}, 82%, 62%)`
  }

  // =============================
  //   GRÁFICA MEJORADA
  // =============================
  function refreshChart(){
    const {agg} = computeSales()
    const labels = Object.keys(agg)
    const values = labels.map(l=>agg[l].total)

    labels.forEach(v=>{
      if(!colorMap.current[v]){
        colorMap.current[v] = randomColor()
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
            label:'Ventas Totales',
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

  function navigateQR(){
    navigate('/qr-registration')
  }
  const {agg, total, count} = computeSales()

  // =============================
  //   RENDER
  // =============================
  return (
    <div style={{padding:20}}>
      <div className="topbar" style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
        <h2>Admin — AFTER</h2>
        <button className="btn-logout" onClick={()=>{ localStorage.removeItem('currentUser'); navigate('/login') }} style={{background:'#ff6d6d'}}>Cerrar sesión</button>
      </div>

      <div className="wrap">
        {/* CREAR USUARIO */}
        <div className="card">
          <h3>Crear Vendedor / Admin</h3>
          <label>Usuario</label><input value={newUser} onChange={e=>setNewUser(e.target.value)} />
          <label>Contraseña</label><input type="password" value={newPass} onChange={e=>setNewPass(e.target.value)} />
          <label>Rol</label>
          <select value={newRole} onChange={e=>setNewRole(e.target.value)}>
            <option value="vendor">Vendedor</option>
            <option value="admin">Admin</option>
          </select>
          <button onClick={createUser}>Crear usuario</button>

          <div className="small">Usuarios registrados:</div>
          <div id="usersList" style={{marginTop:8}}>
            {users.map(u => <div key={u.user} style={{padding:6, borderBottom:'1px dashed rgba(255,255,255,0.03)'}}>{u.user} — <small style={{color:'#bfeeff'}}>{u.role}</small></div>)}
          </div>

          <hr style={{margin:'12px 0', border:'none', borderTop:'1px solid rgba(255,255,255,0.03)'}} />

          {/* CHAT */}
          <h3>Chat (Admin ↔ Vendedores)</h3>
          <div id="chatBox" style={{height:220, overflow:'auto', padding:8, background:'rgba(0,0,0,0.25)', borderRadius:8, border:'1px solid rgba(108,212,255,0.08)'}}>
            {chat.map((m,i)=>(
              <div key={i} className={m.from==='admin'?'msgAdmin':'msgVend'}>
                <b>{m.from.toUpperCase()}:</b> {m.text} <br/>
                <small style={{color:'#bfeeff'}}>{m.at}</small>
              </div>
            ))}
          </div>
          <input value={adminMsg} onChange={e=>setAdminMsg(e.target.value)} placeholder="Escribe mensaje..." style={{marginTop:8}} />
          <button onClick={sendAdminMsg}>Enviar</button>
        </div>

        {/* RESUMEN DE VENTAS */}
        <div className="card">
          <h3>Resumen de Ventas</h3>
          <div style={{display:'flex', gap:12, marginTop:10}}>
            <div style={{flex:1, background:'rgba(255,255,255,0.02)', padding:12, borderRadius:8}}>
              <div className="small">Ganancia total</div>
              <div style={{fontSize:20, color:'#6cd4ff', marginTop:6}}>${total.toFixed(2)}</div>
            </div>
            <div id='to-qr' onClick={navigateQR} style={{width:220, background:'rgba(255,255,255,0.02)', padding:12, borderRadius:8, cursor:"pointer"}}>
              <div  className="small">Boletos vendidos </div>
              <div style={{fontSize:20, color:'#6cd4ff', marginTop:6}}>{count}</div>
              <span style={{color:"gray", fontSize:"10px"}}>Click para ir a ver los boletos vendidos</span>
            </div>
          </div>

          <h4 style={{marginTop:14}}>Ventas por Vendedor</h4>
          <table id="salesTable">
            <thead>
              <tr><th>Vendedor</th><th>Boletos</th><th>Total</th><th>10% com.</th></tr>
            </thead>
            <tbody>
              {Object.keys(agg).map(v => {
                const row = agg[v]
                const commission = (row.total*0.10).toFixed(2)
                return (<tr key={v}><td>{v}</td><td>{row.count}</td><td>${row.total.toFixed(2)}</td><td>${commission}</td></tr>)
              })}
            </tbody>
          </table>

          <h4 style={{marginTop:14}}>Gráfica en tiempo real</h4>
          <canvas ref={chartRef} height="220"></canvas>
        </div>
      </div>
    </div>
  )
}
