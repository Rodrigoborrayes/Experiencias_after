import { useState } from 'react';
import api from './api';

// =====================
// BOLETOS HOOKS
// =====================
export function useBoletos() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [boletos, setBoletos] = useState([]);

  const crear = async (boletoData) => {
    setError('');
    setLoading(true);
    try {
      const response = await api.crearBoleto(boletoData);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al crear boleto';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const obtenerMios = async () => {
    setError('');
    setLoading(true);
    try {
      const response = await api.obtenerBoletosRP();
      setBoletos(response.boletos || []);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al obtener boletos';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const obtenerPorEvento = async (eventoId) => {
    setError('');
    setLoading(true);
    try {
      const response = await api.obtenerBoletosEvento(eventoId);
      setBoletos(response.boletos || []);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al obtener boletos';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const obtenerPorQR = async (qr) => {
    setError('');
    setLoading(true);
    try {
      const response = await api.obtenerBoletoPorQR(qr);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al obtener boleto';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const eliminar = async (boletoId) => {
    setError('');
    setLoading(true);
    try {
      const response = await api.eliminarBoleto(boletoId);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al eliminar boleto';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { loading, error, boletos, crear, obtenerMios, obtenerPorEvento, obtenerPorQR, eliminar };
}

// =====================
// EVENTOS HOOKS
// =====================
export function useEventos() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [eventos, setEventos] = useState([]);

  const crear = async (eventoData) => {
    setError('');
    setLoading(true);
    try {
      const response = await api.crearEvento(eventoData);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al crear evento';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const obtenerTodos = async () => {
    setError('');
    setLoading(true);
    try {
      const response = await api.obtenerEventos();
      setEventos(response.eventos || []);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al obtener eventos';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const obtenerPorId = async (eventoId) => {
    setError('');
    setLoading(true);
    try {
      const response = await api.obtenerEventoPorId(eventoId);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al obtener evento';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const actualizar = async (eventoId, eventoData) => {
    setError('');
    setLoading(true);
    try {
      const response = await api.actualizarEvento(eventoId, eventoData);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al actualizar evento';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const eliminar = async (eventoId) => {
    setError('');
    setLoading(true);
    try {
      const response = await api.eliminarEvento(eventoId);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al eliminar evento';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { loading, error, eventos, crear, obtenerTodos, obtenerPorId, actualizar, eliminar };
}

// =====================
// FASES HOOKS
// =====================
export function useFases() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fases, setFases] = useState([]);

  const crear = async (faseData) => {
    setError('');
    setLoading(true);
    try {
      const response = await api.crearFase(faseData);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al crear fase';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const obtenerPorEvento = async (eventoId) => {
    setError('');
    setLoading(true);
    try {
      const response = await api.obtenerFasesPorEvento(eventoId);
      setFases(response.fases || []);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al obtener fases';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const obtenerPorId = async (faseId) => {
    setError('');
    setLoading(true);
    try {
      const response = await api.obtenerFasePorId(faseId);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al obtener fase';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const actualizar = async (faseId, faseData) => {
    setError('');
    setLoading(true);
    try {
      const response = await api.actualizarFase(faseId, faseData);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al actualizar fase';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const cambiarEstado = async (faseId, estado) => {
    setError('');
    setLoading(true);
    try {
      const response = await api.cambiarEstadoFase(faseId, estado);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al cambiar estado';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const eliminar = async (faseId) => {
    setError('');
    setLoading(true);
    try {
      const response = await api.eliminarFase(faseId);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al eliminar fase';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { loading, error, fases, crear, obtenerPorEvento, obtenerPorId, actualizar, cambiarEstado, eliminar };
}

// =====================
// REPORTES HOOKS
// =====================
export function useReportes() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const obtenerEstadisticas = async () => {
    setError('');
    setLoading(true);
    try {
      const response = await api.obtenerEstadisticas();
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al obtener estadísticas';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const obtenerRendimientoRPs = async () => {
    setError('');
    setLoading(true);
    try {
      const response = await api.obtenerRendimientoRPs();
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al obtener rendimiento';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const obtenerVentasPorEvento = async (eventoId) => {
    setError('');
    setLoading(true);
    try {
      const response = await api.obtenerVentasPorEvento(eventoId);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al obtener ventas';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const obtenerVentasPorFase = async (eventoId) => {
    setError('');
    setLoading(true);
    try {
      const response = await api.obtenerVentasPorFase(eventoId);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al obtener ventas';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const obtenerResumenRP = async () => {
    setError('');
    setLoading(true);
    try {
      const response = await api.obtenerResumenRP();
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al obtener resumen';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const obtenerAuditoria = async () => {
    setError('');
    setLoading(true);
    try {
      const response = await api.obtenerRegistrosAuditoria();
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al obtener auditoría';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { loading, error, obtenerEstadisticas, obtenerRendimientoRPs, obtenerVentasPorEvento, obtenerVentasPorFase, obtenerResumenRP, obtenerAuditoria };
}

// =====================
// RPs HOOKS
// =====================
export function useRPs() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [rps, setRps] = useState([]);

  const crear = async (rpData) => {
    setError('');
    setLoading(true);
    try {
      const response = await api.crearRP(rpData);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al crear RP';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const obtenerTodos = async () => {
    setError('');
    setLoading(true);
    try {
      const response = await api.obtenerRPs();
      setRps(response.rps || []);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al obtener RPs';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const obtenerPorId = async (rpId) => {
    setError('');
    setLoading(true);
    try {
      const response = await api.obtenerRPPorId(rpId);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al obtener RP';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const actualizar = async (rpId, rpData) => {
    setError('');
    setLoading(true);
    try {
      const response = await api.actualizarRP(rpId, rpData);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al actualizar RP';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const eliminar = async (rpId) => {
    setError('');
    setLoading(true);
    try {
      const response = await api.eliminarRP(rpId);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al eliminar RP';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { loading, error, rps, crear, obtenerTodos, obtenerPorId, actualizar, eliminar };
}
