
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../state/auth'

function BothScannerQr(){
  const navigate = useNavigate()
  const { user } = useAuth()
  const [tickets, setTickets] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filteredTickets, setFilteredTickets] = useState([])

  useEffect(()=>{
    const cur = JSON.parse(localStorage.getItem('currentUser')||'null')
    if(!cur){ alert('Inicia sesión desde login'); navigate('/login'); return }
    renderAll()
    window.addEventListener('storage', onStorage)
    return ()=> window.removeEventListener('storage', onStorage)
  },[])

  function onStorage(ev){
    if(['boletos','boletos_updated_at'].includes(ev.key)) renderAll()
  }

  function renderAll(){
    const allTickets = JSON.parse(localStorage.getItem('boletos')||'[]')
    setTickets(allTickets)
    filterTickets(allTickets, searchTerm)
  }

  function filterTickets(data, search){
    if(!search.trim()){
      setFilteredTickets(data)
      return
    }

    const lowercaseSearch = search.toLowerCase().trim()
    
    const filtered = data.filter(ticket => {
      const matchesNombre = ticket.cliente.toLowerCase().includes(lowercaseSearch)
      const matchesPhone = ticket.telefono.includes(lowercaseSearch)
      const matchesId = generateQRId(ticket).toLowerCase().includes(lowercaseSearch)
      
      return matchesNombre || matchesPhone || matchesId
    })

    setFilteredTickets(filtered)
  }

  function handleSearchChange(e){
    const value = e.target.value
    setSearchTerm(value)
    filterTickets(tickets, value)
  }

  // Generar ID único basado en datos del ticket (simulando QR)
  function generateQRId(ticket){
    const index = tickets.indexOf(ticket)
    return `QR-${String(index + 1).padStart(5, '0')}`
  }

  function returnToPrev(){
    navigate(-1)
  }
  useEffect(()=>{ renderAll() },[user])

  return (
    <div style={{padding: '20px', minHeight: '100vh'}} >
        <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '32px',
        paddingBottom: '20px',
        borderBottom: '2px solid rgba(108, 212, 255, 0.2)'
      }}>
        <h1 style={{
          color: '#6cd4ff',
          margin: 0,
          fontSize: '28px',
          textShadow: '0 0 10px rgba(108, 212, 255, 0.5)'
        }}>
          Lista de Boletos
        </h1>
      <button onClick={returnToPrev}  style={{ marginBottom: '20px', boxShadow: '0 0 0px rgba(108, 212, 255, 0.1)', background: 'none', border: 'none', color: '#6cd4ff', cursor: 'pointer', fontSize: '16px' }}> volver al inicio </button>

        <button
          onClick={()=>{ localStorage.removeItem('currentUser'); navigate('/login') }}
          style={{
            background: '#ff6d6d',
            color: 'white',
            border: 'none',
            padding: '10px 20px',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: 'bold',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.target.style.background = '#ff5252'
            e.target.style.boxShadow = '0 0 15px rgba(255, 109, 109, 0.4)'
          }}
          onMouseLeave={(e) => {
            e.target.style.background = '#ff6d6d'
            e.target.style.boxShadow = 'none'
          }}
        >
          Cerrar sesión
        </button>
      </div>

      {/* Barra de búsqueda */}
      <div style={{
        marginBottom: '32px',
        maxWidth: '600px'
      }}>
        <div style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center'
        }}>
          <span style={{
            position: 'absolute',
            left: '16px',
            color: '#6cd4ff',
            fontSize: '20px'
          }}>
            🔍
          </span>
          <input
            type="text"
            placeholder="Buscar por nombre, teléfono o ID-QR..."
            value={searchTerm}
            onChange={handleSearchChange}
            style={{
              width: '100%',
              padding: '14px 16px 14px 48px',
              background: 'linear-gradient(135deg, rgba(108, 212, 255, 0.05) 0%, rgba(108, 212, 255, 0.02) 100%)',
              border: '2px solid rgba(108, 212, 255, 0.3)',
              borderRadius: '8px',
              color: '#6cd4ff',
              fontSize: '14px',
              transition: 'all 0.3s ease',
              outline: 'none'
            }}
            onFocus={(e) => {
              e.target.style.borderColor = 'rgba(108, 212, 255, 0.6)'
              e.target.style.boxShadow = '0 0 20px rgba(108, 212, 255, 0.2)'
            }}
            onBlur={(e) => {
              e.target.style.borderColor = 'rgba(108, 212, 255, 0.3)'
              e.target.style.boxShadow = 'none'
            }}
          />
          {searchTerm && (
            <button
              onClick={() => {
                setSearchTerm('')
                filterTickets(tickets, '')
              }}
              style={{
                position: 'absolute',
                right: '12px',
                background: 'rgba(255, 109, 109, 0.1)',
                border: 'none',
                color: '#ff6d6d',
                cursor: 'pointer',
                fontSize: '18px',
                padding: '4px 8px',
                borderRadius: '4px',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.background = 'rgba(255, 109, 109, 0.2)'
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'rgba(255, 109, 109, 0.1)'
              }}
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Contador de resultados */}
      <div style={{
        marginBottom: '20px',
        color: '#9ffbda',
        fontSize: '14px'
      }}>
        {searchTerm ? (
          <span>Se encontraron <strong style={{color: '#6cd4ff'}}>{filteredTickets.length}</strong> resultados</span>
        ) : (
          <span>Total de boletos: <strong style={{color: '#6cd4ff'}}>{tickets.length}</strong></span>
        )}
      </div>

      {/* Lista de boletos */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
        gap: '16px',
        marginBottom: '32px'
      }}>
        {filteredTickets.length > 0 ? (
          filteredTickets.map((ticket, index) => (
            <div
              key={index}
              style={{
                background: 'linear-gradient(135deg, rgba(108, 212, 255, 0.05) 0%, rgba(108, 212, 255, 0.02) 100%)',
                border: '2px solid rgba(108, 212, 255, 0.2)',
                borderRadius: '12px',
                padding: '20px',
                transition: 'all 0.3s ease',
                cursor: 'pointer',
                position: 'relative',
                overflow: 'hidden'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'rgba(108, 212, 255, 0.6)'
                e.currentTarget.style.boxShadow = '0 0 20px rgba(108, 212, 255, 0.3)'
                e.currentTarget.style.transform = 'translateY(-4px)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'rgba(108, 212, 255, 0.2)'
                e.currentTarget.style.boxShadow = 'none'
                e.currentTarget.style.transform = 'translateY(0)'
              }}
            >
              {/* Indicador de tipo */}
              <div style={{
                position: 'absolute',
                top: 0,
                right: 0,
                background: ticket.tipo === 'vip' ? 'rgba(255, 183, 0, 0.2)' : 'rgba(108, 212, 255, 0.1)',
                padding: '8px 16px',
                borderBottomLeftRadius: '8px',
                borderTopRightRadius: '12px'
              }}>
                <span style={{
                  color: ticket.tipo === 'vip' ? '#ffb700' : '#6cd4ff',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}>
                  {ticket.tipo === 'vip' ? '👑 VIP' : '🎫 General'}
                </span>
              </div>

              {/* Contenido */}
              <div style={{marginTop: '8px'}}>
                {/* Nombre del usuario */}
                <div style={{marginBottom: '20px'}}>
                  <div style={{
                    fontSize: '12px',
                    color: '#aaa',
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    marginBottom: '6px'
                  }}>
                    Nombre del Usuario
                  </div>
                  <div style={{
                    fontSize: '18px',
                    fontWeight: 'bold',
                    color: '#6cd4ff',
                    wordBreak: 'break-word'
                  }}>
                    {ticket.cliente}
                  </div>
                </div>

                {/* ID-QR */}
                <div style={{
                  background: 'rgba(0, 0, 0, 0.3)',
                  border: '1px solid rgba(108, 212, 255, 0.15)',
                  borderRadius: '8px',
                  padding: '12px',
                  marginBottom: '16px'
                }}>
                  <div style={{
                    fontSize: '11px',
                    color: '#aaa',
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    marginBottom: '6px'
                  }}>
                    ID-QR
                  </div>
                  <div style={{
                    fontSize: '16px',
                    fontWeight: 'bold',
                    color: '#00ff88',
                    fontFamily: 'monospace',
                    letterSpacing: '0.5px'
                  }}>
                    {generateQRId(ticket)}
                  </div>
                </div>

                {/* Número telefónico */}
                <div style={{
                  background: 'rgba(0, 0, 0, 0.3)',
                  border: '1px solid rgba(108, 212, 255, 0.15)',
                  borderRadius: '8px',
                  padding: '12px',
                  marginBottom: '16px'
                }}>
                  <div style={{
                    fontSize: '11px',
                    color: '#aaa',
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    marginBottom: '6px'
                  }}>
                    Número Telefónico
                  </div>
                  <div style={{
                    fontSize: '16px',
                    fontWeight: 'bold',
                    color: '#9ffbda',
                    fontFamily: 'monospace',
                    letterSpacing: '1px'
                  }}>
                    {ticket.telefono}
                  </div>
                </div>

                {/* Información adicional */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '12px',
                  paddingTop: '12px',
                  borderTop: '1px solid rgba(108, 212, 255, 0.1)'
                }}>
                  <div>
                    <div style={{
                      fontSize: '10px',
                      color: '#aaa',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                      marginBottom: '4px'
                    }}>
                      Lugar
                    </div>
                    <div style={{
                      fontSize: '12px',
                      color: '#6cd4ff',
                      fontWeight: '500'
                    }}>
                      {ticket.lugar}
                    </div>
                  </div>
                  <div>
                    <div style={{
                      fontSize: '10px',
                      color: '#aaa',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                      marginBottom: '4px'
                    }}>
                      Precio
                    </div>
                    <div style={{
                      fontSize: '12px',
                      color: '#00ff88',
                      fontWeight: 'bold'
                    }}>
                      ${ticket.precio}
                    </div>
                  </div>
                </div>

                {/* Fecha */}
                <div style={{
                  marginTop: '12px',
                  paddingTop: '12px',
                  borderTop: '1px solid rgba(108, 212, 255, 0.1)',
                  fontSize: '11px',
                  color: '#bfeeff'
                }}>
                  📅 {ticket.fecha}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div style={{
            gridColumn: '1 / -1',
            textAlign: 'center',
            padding: '60px 20px',
            color: '#9ffbda'
          }}>
            <div style={{fontSize: '48px', marginBottom: '16px'}}>🔍</div>
            <div style={{fontSize: '18px', marginBottom: '8px'}}>
              {searchTerm ? 'No se encontraron resultados' : 'No hay boletos disponibles'}
            </div>
            <div style={{fontSize: '14px', color: '#aaa'}}>
              {searchTerm ? `Intenta con otro término de búsqueda` : 'Los boletos aparecerán aquí'}
            </div>
          </div>
        )}
      </div>

      {/* Estilos globales */}
      <style>{`
        input::placeholder {
          color: rgba(108, 212, 255, 0.4);
        }

        input:-webkit-autofill,
        input:-webkit-autofill:hover,
        input:-webkit-autofill:focus {
          -webkit-box-shadow: 0 0 0 1000px rgba(10, 20, 40, 0.9) inset !important;
          -webkit-text-fill-color: #6cd4ff !important;
        }
      `}</style>
    </div>
  )
}


export default BothScannerQr