/**
 * =======================================================================
 * PLANTILLA OFICIAL DE ACTA - ELYON YIREH
 * "Tu proyecto de Universidad"
 * 
 * Autoría: Desarrollado por Yesith Carvajalino
 * =======================================================================
 */

import { ActaOficial } from '../types';

export function getOfficialTemplateActa(): ActaOficial {
  const today = new Date();
  const day = String(today.getDate()).padStart(2, '0');
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const year = today.getFullYear();

  return {
    id: `acta-${Date.now()}`,
    codigoFormato: 'EY-FO 55',
    versionFormato: 'version: 04',
    fechaVersionFormato: '23/09/2025',
    institucion: {
      nombre: 'INSTITUCIÓN DE EDUCACIÓN PARA EL TRABAJO Y DESARROLLO HUMANO ELYON YIREH',
      subtitulo: 'Tu proyecto de Universidad',
    },
    autor: 'Desarrollado por Yesith Carvajalino',
    encabezado: {
      numeroActa: '004-2026',
      fecha: `${day}/${month}/${year}`,
      horario: '08:30 AM - 10:45 AM',
      lugar: 'Sala de Juntas de Rectoría - Sede Principal',
      estado: 'Aprobada',
      objetivo: 'Definir el plan operativo y la asignación de recursos académicos y tecnológicos para la acreditación institucional del nuevo periodo lectivo.',
    },
    asistentes: [
      {
        numero: 1,
        nombreCompleto: 'Dr. Roberto Mendoza Valencia',
        cargoRol: 'Rector General y Presidente del Consejo',
      },
      {
        numero: 2,
        nombreCompleto: 'Mg. Claudia Patricia Gómez',
        cargoRol: 'Directora Académica',
      },
      {
        numero: 3,
        nombreCompleto: 'Ing. Yesith Carvajalino',
        cargoRol: 'Director de Tecnologías e Innovación Educativa',
      },
      {
        numero: 4,
        nombreCompleto: 'Dra. Sandra Milena Ortiz',
        cargoRol: 'Secretaria General y de Registro',
      },
      {
        numero: 5,
        nombreCompleto: 'Lic. Andrés Felipe Castro',
        cargoRol: 'Coordinador de Calidad y Desarrollo Humano',
      },
    ],
    ordenDelDia: [
      'Verificación del quórum y aprobación del orden del día.',
      'Presentación del informe de auditoría académica y renovación de registros calificados.',
      'Modernización de la infraestructura tecnológica y despliegue del campus digital.',
      'Definición de compromisos y asignación presupuestal para el periodo en curso.',
    ],
    desarrolloTemas: [
      {
        numero: 1,
        titulo: 'Verificación del quórum y aprobación del orden del día',
        desarrollo: 'Se verificó la asistencia presencial y virtual de los miembros requeridos para sesionar válidamente, confirmándose quórum estatutario decisorio. Se dio lectura a la agenda propuesta para la jornada de trabajo, la cual fue aprobada por unanimidad sin modificaciones por los asistentes.',
      },
      {
        numero: 2,
        titulo: 'Informe de auditoría académica y renovación de registros calificados',
        desarrollo: 'La Dirección Académica presentó el estado de avance en las carpetas de autoevaluación con fines de renovación curricular. Se destacó la actualización de las competencias laborales requeridas por el sector productivo regional, logrando un 94% de conformidad en los estándares pedagógicos e indicadores de retención estudiantil.',
      },
      {
        numero: 3,
        titulo: 'Modernización de la infraestructura tecnológica y despliegue del campus digital',
        desarrollo: 'La Dirección de Tecnología expuso la implementación de las nuevas aulas virtuales y la automatización de actas institucionales. Se acordó la integración de servidores de alta disponibilidad y la capacitación docente en herramientas digitales para el aseguramiento del aprendizaje activo.',
      },
      {
        numero: 4,
        titulo: 'Definición de compromisos y asignación presupuestal',
        desarrollo: 'Rectoría instruyó la asignación de las partidas correspondientes al plan de mejoramiento continuo y dispuso el cronograma de seguimiento mensual con los comités curriculares y financieros.',
      },
    ],
    matrizCompromisos: [
      {
        numero: 1,
        compromisoAccion: 'Consolidar y radicar informe final de registros calificados ante secretaría técnica.',
        responsable: 'Mg. Claudia Gómez (Dir. Académica)',
        fechaLimite: '25/09/2026',
      },
      {
        numero: 2,
        compromisoAccion: 'Completar migración y pruebas de estrés del campus virtual y repositorio de actas.',
        responsable: 'Ing. Yesith Carvajalino (Dir. TIC)',
        fechaLimite: '30/09/2026',
      },
      {
        numero: 3,
        compromisoAccion: 'Expedir resolución rectoral de cronograma de capacitación docente.',
        responsable: 'Dra. Sandra Ortiz (Sec. General)',
        fechaLimite: '18/09/2026',
      },
      {
        numero: 4,
        compromisoAccion: 'Diseñar matriz de indicadores de calidad y satisfacción estudiantil.',
        responsable: 'Lic. Andrés Castro (Coord. Calidad)',
        fechaLimite: '02/10/2026',
      },
    ],
    pieConstancia: 'En constancia de lo actuado, firman los presentes:',
    fechaCreacion: new Date().toISOString(),
  };
}
