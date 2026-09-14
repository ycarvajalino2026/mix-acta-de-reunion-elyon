/**
 * =======================================================================
 * SISTEMA DE GESTIÓN DE ACTAS DE REUNIÓN OFICIALES
 * INSTITUCIÓN DE EDUCACIÓN PARA EL TRABAJO Y DESARROLLO HUMANO ELYON YIREH
 * "Tu proyecto de Universidad"
 * 
 * Autoría y Desarrollo: Yesith Carvajalino
 * =======================================================================
 */

export interface Asistente {
  numero: number;
  nombreCompleto: string;
  cargoRol: string;
}

export interface TemaDesarrollado {
  numero: number;
  titulo: string;
  desarrollo: string;
}

export interface Compromiso {
  numero: number;
  compromisoAccion: string;
  responsable: string;
  fechaLimite: string;
}

export interface ActaEncabezado {
  numeroActa: string;
  fecha: string; // Formato estricto DD/MM/YYYY
  horario: string; // Formato: 09:00 AM - 10:30 AM
  lugar: string; // ej. Sala de Juntas de Rectoría / Sesión Virtual
  estado: string; // "Aprobada"
  objetivo: string; // Frase ejecutiva y directa
}

export interface ActaOficial {
  id: string;
  codigoFormato?: string; // "EY-FO 55"
  versionFormato?: string; // "version: 04"
  fechaVersionFormato?: string; // "23/09/2025"
  encabezado: ActaEncabezado;
  asistentes: Asistente[];
  ordenDelDia: string[];
  desarrolloTemas: TemaDesarrollado[];
  matrizCompromisos: Compromiso[];
  pieConstancia: string; // "En constancia de lo actuado, firman los presentes"
  autor: string; // "Desarrollado por Yesith Carvajalino"
  institucion: {
    nombre: string;
    subtitulo: string;
  };
  fechaCreacion: string;
}

export interface AudioRecordingState {
  isRecording: boolean;
  isPaused: boolean;
  durationSeconds: number;
  audioBlob: Blob | null;
  audioUrl: string | null;
}
