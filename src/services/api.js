// Servicio centralizado para todas las llamadas a la API
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

class APIService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  // Obtener token del localStorage
  getToken() {
    try {
      const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
      return user?.token || null;
    } catch {
      return null;
    }
  }

  // Configurar headers por defecto
  getHeaders() {
    const headers = {
      'Content-Type': 'application/json',
    };
    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }

  // Método genérico para peticiones
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      ...options,
      headers: {
        ...this.getHeaders(),
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `Error ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error(`Error en ${endpoint}:`, error);
      throw error;
    }
  }

  // =====================
  // AUTH ENDPOINTS
  // =====================
async login(email, password) {
  return this.request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

  async register(userData) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  // =====================
  // BOLETOS ENDPOINTS
  // =====================
  async crearBoleto(boletoData) {
    return this.request('/boletos', {
      method: 'POST',
      body: JSON.stringify(boletoData),
    });
  }

  async obtenerBoletosRP() {
    return this.request('/boletos/rp', {
      method: 'GET',
    });
  }

  async obtenerBoletosEvento(eventoId) {
    return this.request(`/boletos/evento/${eventoId}`, {
      method: 'GET',
    });
  }

  async obtenerBoletoPorQR(qr) {
    return this.request(`/boletos/qr/${qr}`, {
      method: 'GET',
    });
  }

  async eliminarBoleto(boletoId) {
    return this.request(`/boletos/${boletoId}`, {
      method: 'DELETE',
    });
  }

  // =====================
  // EVENTOS ENDPOINTS
  // =====================
  async crearEvento(eventoData) {
    return this.request('/eventos', {
      method: 'POST',
      body: JSON.stringify(eventoData),
    });
  }

  async obtenerEventos() {
    return this.request('/eventos', {
      method: 'GET',
    });
  }

  async obtenerEventoPorId(eventoId) {
    return this.request(`/eventos/${eventoId}`, {
      method: 'GET',
    });
  }

  async actualizarEvento(eventoId, eventoData) {
    return this.request(`/eventos/${eventoId}`, {
      method: 'PUT',
      body: JSON.stringify(eventoData),
    });
  }

  async eliminarEvento(eventoId) {
    return this.request(`/eventos/${eventoId}`, {
      method: 'DELETE',
    });
  }

  // =====================
  // FASES ENDPOINTS
  // =====================
  async crearFase(faseData) {
    return this.request('/fases', {
      method: 'POST',
      body: JSON.stringify(faseData),
    });
  }

  async obtenerFasesPorEvento(eventoId) {
    return this.request(`/fases/evento/${eventoId}`, {
      method: 'GET',
    });
  }

  async obtenerFasePorId(faseId) {
    return this.request(`/fases/${faseId}`, {
      method: 'GET',
    });
  }

  async actualizarFase(faseId, faseData) {
    return this.request(`/fases/${faseId}`, {
      method: 'PUT',
      body: JSON.stringify(faseData),
    });
  }

  async cambiarEstadoFase(faseId, estado) {
    return this.request(`/fases/${faseId}/estado`, {
      method: 'PATCH',
      body: JSON.stringify({ estado }),
    });
  }

  async eliminarFase(faseId) {
    return this.request(`/fases/${faseId}`, {
      method: 'DELETE',
    });
  }

  // =====================
  // REPORTES ENDPOINTS
  // =====================
  async obtenerEstadisticas() {
    return this.request('/reportes/estadisticas', {
      method: 'GET',
    });
  }

  async obtenerRendimientoRPs() {
    return this.request('/reportes/rendimiento-rps', {
      method: 'GET',
    });
  }

  async obtenerVentasPorEvento(eventoId) {
    return this.request(`/reportes/ventas-evento/${eventoId}`, {
      method: 'GET',
    });
  }

  async obtenerVentasPorFase(eventoId) {
    return this.request(`/reportes/ventas-fase/${eventoId}`, {
      method: 'GET',
    });
  }

  async obtenerResumenRP() {
    return this.request('/reportes/resumen', {
      method: 'GET',
    });
  }

  async obtenerRegistrosAuditoria() {
    return this.request('/reportes/auditoria', {
      method: 'GET',
    });
  }

  // =====================
  // RPs ENDPOINTS
  // =====================
  async crearRP(rpData) {
    return this.request('/rps', {
      method: 'POST',
      body: JSON.stringify(rpData),
    });
  }

  async obtenerRPs() {
    return this.request('/rps', {
      method: 'GET',
    });
  }

  async obtenerRPPorId(rpId) {
    return this.request(`/rps/${rpId}`, {
      method: 'GET',
    });
  }

  async actualizarRP(rpId, rpData) {
    return this.request(`/rps/${rpId}`, {
      method: 'PUT',
      body: JSON.stringify(rpData),
    });
  }

  async eliminarRP(rpId) {
    return this.request(`/rps/${rpId}`, {
      method: 'DELETE',
    });
  }
}

export default new APIService();
