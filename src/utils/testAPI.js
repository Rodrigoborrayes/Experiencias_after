import api from '../services/api'

/**
 * Archivo para probar la conexión con las APIs
 * Abre la consola del navegador (F12) y ejecuta:
 * 
 * import('./testAPI').then(m => m.testLogin())
 */

export async function testLogin() {
  console.log('🧪 Probando login...')
  try {
    const response = await api.login('admin@example.com', 'admin123')
    console.log('✅ Login exitoso:', response)
    return response
  } catch (err) {
    console.error('❌ Error en login:', err.message)
  }
}

export async function testObtenerRPs() {
  console.log('🧪 Probando obtener RPs...')
  try {
    const response = await api.obtenerRPs()
    console.log('✅ RPs obtenidos:', response)
    return response
  } catch (err) {
    console.error('❌ Error al obtener RPs:', err.message)
  }
}

export async function testObtenerEstadisticas() {
  console.log('🧪 Probando obtener estadísticas...')
  try {
    const response = await api.obtenerEstadisticas()
    console.log('✅ Estadísticas obtenidas:', response)
    return response
  } catch (err) {
    console.error('❌ Error al obtener estadísticas:', err.message)
  }
}

export async function testCrearRP() {
  console.log('🧪 Probando crear RP...')
  try {
    const response = await api.crearRP({
      email: `test${Date.now()}@example.com`,
      password: 'test123',
      nombre: 'RP Test',
      role: 'rp'
    })
    console.log('✅ RP creado:', response)
    return response
  } catch (err) {
    console.error('❌ Error al crear RP:', err.message)
  }
}

export async function testObtenerEventos() {
  console.log('🧪 Probando obtener eventos...')
  try {
    const response = await api.obtenerEventos()
    console.log('✅ Eventos obtenidos:', response)
    return response
  } catch (err) {
    console.error('❌ Error al obtener eventos:', err.message)
  }
}

export async function testCrearBoleto() {
  console.log('🧪 Probando crear boleto...')
  try {
    const response = await api.crearBoleto({
      evento_id: 1,
      fase_id: 1,
      cliente: 'Test Cliente',
      lugar: 'Test Lugar',
      telefono: '1234567890',
      precio: 150
    })
    console.log('✅ Boleto creado:', response)
    return response
  } catch (err) {
    console.error('❌ Error al crear boleto:', err.message)
  }
}

export async function runAllTests() {
  console.log('🚀 Ejecutando todas las pruebas...\n')
  
  console.log('--- TEST 1: Login ---')
  await testLogin()
  
  console.log('\n--- TEST 2: Obtener Eventos ---')
  await testObtenerEventos()
  
  console.log('\n--- TEST 3: Obtener RPs ---')
  await testObtenerRPs()
  
  console.log('\n--- TEST 4: Obtener Estadísticas ---')
  await testObtenerEstadisticas()
  
  console.log('\n✅ Todas las pruebas completadas!')
}

// Para usar en la consola del navegador:
// 1. Abre DevTools (F12)
// 2. Ve a la pestaña Console
// 3. Copia y pega una de estas líneas:
//
// import('./testAPI').then(m => m.testLogin())
// import('./testAPI').then(m => m.testObtenerRPs())
// import('./testAPI').then(m => m.testObtenerEventos())
// import('./testAPI').then(m => m.runAllTests())
