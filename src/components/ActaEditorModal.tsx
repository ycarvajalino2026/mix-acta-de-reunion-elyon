/**
 * =======================================================================
 * EDITOR INTERACTIVO DE ACTA DE REUNIÓN - ELYON YIREH
 * 
 * Permite ajustar detalles específicos del acta antes de imprimir o exportar.
 * Autoría: Desarrollado por Yesith Carvajalino
 * =======================================================================
 */

import React, { useState } from 'react';
import { X, Plus, Trash2, Save, Users, Calendar, CheckSquare, ListOrdered, FileText } from 'lucide-react';
import { ActaOficial, Asistente, Compromiso, TemaDesarrollado } from '../types';

interface ActaEditorModalProps {
  acta: ActaOficial;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedActa: ActaOficial) => void;
}

export const ActaEditorModal: React.FC<ActaEditorModalProps> = ({
  acta,
  isOpen,
  onClose,
  onSave,
}) => {
  const [formData, setFormData] = useState<ActaOficial>({ ...acta });

  if (!isOpen) return null;

  const handleEncabezadoChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      encabezado: {
        ...prev.encabezado,
        [field]: value,
      },
    }));
  };

  // Asistentes
  const handleAddAsistente = () => {
    setFormData((prev) => ({
      ...prev,
      asistentes: [
        ...prev.asistentes,
        {
          numero: prev.asistentes.length + 1,
          nombreCompleto: '',
          cargoRol: '',
        },
      ],
    }));
  };

  const handleUpdateAsistente = (index: number, field: keyof Asistente, value: any) => {
    const updated = [...formData.asistentes];
    updated[index] = { ...updated[index], [field]: value };
    setFormData((prev) => ({ ...prev, asistentes: updated }));
  };

  const handleRemoveAsistente = (index: number) => {
    const updated = formData.asistentes
      .filter((_, i) => i !== index)
      .map((item, idx) => ({ ...item, numero: idx + 1 }));
    setFormData((prev) => ({ ...prev, asistentes: updated }));
  };

  // Agenda / Orden del día
  const handleAddAgendaItem = () => {
    setFormData((prev) => ({
      ...prev,
      ordenDelDia: [...prev.ordenDelDia, ''],
    }));
  };

  const handleUpdateAgendaItem = (index: number, value: string) => {
    const updated = [...formData.ordenDelDia];
    updated[index] = value;
    setFormData((prev) => ({ ...prev, ordenDelDia: updated }));
  };

  const handleRemoveAgendaItem = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      ordenDelDia: prev.ordenDelDia.filter((_, i) => i !== index),
    }));
  };

  // Desarrollo de temas
  const handleUpdateTema = (index: number, field: keyof TemaDesarrollado, value: any) => {
    const updated = [...formData.desarrolloTemas];
    updated[index] = { ...updated[index], [field]: value };
    setFormData((prev) => ({ ...prev, desarrolloTemas: updated }));
  };

  // Compromisos
  const handleAddCompromiso = () => {
    setFormData((prev) => ({
      ...prev,
      matrizCompromisos: [
        ...prev.matrizCompromisos,
        {
          numero: prev.matrizCompromisos.length + 1,
          compromisoAccion: '',
          responsable: '',
          fechaLimite: '',
        },
      ],
    }));
  };

  const handleUpdateCompromiso = (index: number, field: keyof Compromiso, value: any) => {
    const updated = [...formData.matrizCompromisos];
    updated[index] = { ...updated[index], [field]: value };
    setFormData((prev) => ({ ...prev, matrizCompromisos: updated }));
  };

  const handleRemoveCompromiso = (index: number) => {
    const updated = formData.matrizCompromisos
      .filter((_, i) => i !== index)
      .map((item, idx) => ({ ...item, numero: idx + 1 }));
    setFormData((prev) => ({ ...prev, matrizCompromisos: updated }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl border border-neutral-200 overflow-hidden my-auto max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200 bg-[#1e3a8a] text-white">
          <div>
            <h3 className="text-base font-bold">Modificar Acta Oficial</h3>
            <p className="text-xs text-blue-200">
              Ajusta los campos conforme a la plantilla institucional de Elyon Yireh
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-white/10 transition-colors text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-6 text-xs flex-1">
          {/* Calidad & Membrete Oficial */}
          <div className="space-y-3 bg-neutral-50 p-3.5 rounded-xl border border-neutral-200">
            <h4 className="font-bold text-[#1e3a8a] uppercase tracking-wide text-xs flex items-center gap-1.5 pb-1 border-b border-neutral-200">
              <FileText className="w-3.5 h-3.5 text-[#76b82a]" /> Membrete Institucional (EY-FO 55)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-neutral-600 font-semibold mb-1">Código Formato:</label>
                <input
                  type="text"
                  value={formData.codigoFormato || 'EY-FO 55'}
                  onChange={(e) => setFormData((prev) => ({ ...prev, codigoFormato: e.target.value }))}
                  className="w-full p-2 border border-neutral-300 rounded-lg bg-white"
                  required
                />
              </div>
              <div>
                <label className="block text-neutral-600 font-semibold mb-1">Versión:</label>
                <input
                  type="text"
                  value={formData.versionFormato || 'version: 04'}
                  onChange={(e) => setFormData((prev) => ({ ...prev, versionFormato: e.target.value }))}
                  className="w-full p-2 border border-neutral-300 rounded-lg bg-white"
                  required
                />
              </div>
              <div>
                <label className="block text-neutral-600 font-semibold mb-1">Fecha de Versión:</label>
                <input
                  type="text"
                  value={formData.fechaVersionFormato || '23/09/2025'}
                  onChange={(e) => setFormData((prev) => ({ ...prev, fechaVersionFormato: e.target.value }))}
                  className="w-full p-2 border border-neutral-300 rounded-lg bg-white"
                  required
                />
              </div>
            </div>
          </div>

          {/* Encabezado */}
          <div className="space-y-3">
            <h4 className="font-bold text-[#1e3a8a] uppercase tracking-wide text-xs flex items-center gap-1.5 pb-1 border-b">
              <Calendar className="w-3.5 h-3.5" /> Encabezado General
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <label className="block text-neutral-600 font-semibold mb-1">N° Acta:</label>
                <input
                  type="text"
                  value={formData.encabezado.numeroActa}
                  onChange={(e) => handleEncabezadoChange('numeroActa', e.target.value)}
                  className="w-full p-2 border border-neutral-300 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-neutral-600 font-semibold mb-1">Fecha (DD/MM/YYYY):</label>
                <input
                  type="text"
                  value={formData.encabezado.fecha}
                  onChange={(e) => handleEncabezadoChange('fecha', e.target.value)}
                  className="w-full p-2 border border-neutral-300 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-neutral-600 font-semibold mb-1">Horario:</label>
                <input
                  type="text"
                  value={formData.encabezado.horario}
                  onChange={(e) => handleEncabezadoChange('horario', e.target.value)}
                  className="w-full p-2 border border-neutral-300 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-neutral-600 font-semibold mb-1">Lugar:</label>
                <input
                  type="text"
                  value={formData.encabezado.lugar}
                  onChange={(e) => handleEncabezadoChange('lugar', e.target.value)}
                  className="w-full p-2 border border-neutral-300 rounded-lg"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-neutral-600 font-semibold mb-1">Objetivo de la Reunión:</label>
              <textarea
                rows={2}
                value={formData.encabezado.objetivo}
                onChange={(e) => handleEncabezadoChange('objetivo', e.target.value)}
                className="w-full p-2 border border-neutral-300 rounded-lg"
                required
              />
            </div>
          </div>

          {/* 1. Asistentes */}
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-1 border-b">
              <h4 className="font-bold text-[#1e3a8a] uppercase tracking-wide text-xs flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" /> 1. Asistentes y Participantes
              </h4>
              <button
                type="button"
                onClick={handleAddAsistente}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1e3a8a] hover:underline cursor-pointer"
              >
                <Plus className="w-3 h-3" /> Agregar Asistente
              </button>
            </div>

            <div className="space-y-2">
              {formData.asistentes.map((asistente, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="w-6 text-center font-mono text-neutral-500 font-bold">{idx + 1}</span>
                  <input
                    type="text"
                    placeholder="Nombre Completo"
                    value={asistente.nombreCompleto}
                    onChange={(e) => handleUpdateAsistente(idx, 'nombreCompleto', e.target.value)}
                    className="flex-1 p-2 border border-neutral-300 rounded-lg"
                    required
                  />
                  <input
                    type="text"
                    placeholder="Cargo / Rol"
                    value={asistente.cargoRol}
                    onChange={(e) => handleUpdateAsistente(idx, 'cargoRol', e.target.value)}
                    className="w-1/3 p-2 border border-neutral-300 rounded-lg"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveAsistente(idx)}
                    className="p-2 text-neutral-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* 2. Orden del Día */}
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-1 border-b">
              <h4 className="font-bold text-[#1e3a8a] uppercase tracking-wide text-xs flex items-center gap-1.5">
                <ListOrdered className="w-3.5 h-3.5" /> 2. Orden del Día / Agenda
              </h4>
              <button
                type="button"
                onClick={handleAddAgendaItem}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1e3a8a] hover:underline cursor-pointer"
              >
                <Plus className="w-3 h-3" /> Agregar Punto
              </button>
            </div>

            <div className="space-y-2">
              {formData.ordenDelDia.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="w-6 text-center font-mono text-neutral-500 font-bold">{idx + 1}.</span>
                  <input
                    type="text"
                    value={item}
                    onChange={(e) => handleUpdateAgendaItem(idx, e.target.value)}
                    className="flex-1 p-2 border border-neutral-300 rounded-lg"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveAgendaItem(idx)}
                    className="p-2 text-neutral-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Desarrollo de Temas */}
          <div className="space-y-3">
            <h4 className="font-bold text-[#1e3a8a] uppercase tracking-wide text-xs flex items-center gap-1.5 pb-1 border-b">
              <FileText className="w-3.5 h-3.5" /> 3. Desarrollo de Temas Tratados
            </h4>

            <div className="space-y-4">
              {formData.desarrolloTemas.map((tema, idx) => (
                <div key={idx} className="p-3 border rounded-lg bg-neutral-50 space-y-2">
                  <input
                    type="text"
                    placeholder="Título del Tema"
                    value={tema.titulo}
                    onChange={(e) => handleUpdateTema(idx, 'titulo', e.target.value)}
                    className="w-full p-2 font-bold bg-white border border-neutral-300 rounded-lg"
                    required
                  />
                  <textarea
                    rows={3}
                    placeholder="Redacción ejecutiva en prosa profesional de lo discutido..."
                    value={tema.desarrollo}
                    onChange={(e) => handleUpdateTema(idx, 'desarrollo', e.target.value)}
                    className="w-full p-2 bg-white border border-neutral-300 rounded-lg"
                    required
                  />
                </div>
              ))}
            </div>
          </div>

          {/* 4. Matriz de Compromisos */}
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-1 border-b">
              <h4 className="font-bold text-[#1e3a8a] uppercase tracking-wide text-xs flex items-center gap-1.5">
                <CheckSquare className="w-3.5 h-3.5" /> 4. Matriz de Compromisos y Responsabilidades
              </h4>
              <button
                type="button"
                onClick={handleAddCompromiso}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1e3a8a] hover:underline cursor-pointer"
              >
                <Plus className="w-3 h-3" /> Agregar Compromiso
              </button>
            </div>

            <div className="space-y-2">
              {formData.matrizCompromisos.map((comp, idx) => (
                <div key={idx} className="flex flex-col sm:flex-row items-start sm:items-center gap-2 p-2 border rounded-lg bg-neutral-50">
                  <span className="font-bold text-neutral-600 px-2">{idx + 1}</span>
                  <input
                    type="text"
                    placeholder="Compromiso / Acción"
                    value={comp.compromisoAccion}
                    onChange={(e) => handleUpdateCompromiso(idx, 'compromisoAccion', e.target.value)}
                    className="flex-1 p-2 bg-white border border-neutral-300 rounded-lg"
                    required
                  />
                  <input
                    type="text"
                    placeholder="Responsable"
                    value={comp.responsable}
                    onChange={(e) => handleUpdateCompromiso(idx, 'responsable', e.target.value)}
                    className="w-full sm:w-44 p-2 bg-white border border-neutral-300 rounded-lg"
                    required
                  />
                  <input
                    type="text"
                    placeholder="Fecha Límite"
                    value={comp.fechaLimite}
                    onChange={(e) => handleUpdateCompromiso(idx, 'fechaLimite', e.target.value)}
                    className="w-full sm:w-28 p-2 bg-white border border-neutral-300 rounded-lg"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveCompromiso(idx)}
                    className="p-2 text-neutral-400 hover:text-red-600 cursor-pointer self-end sm:self-center"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Footer Save Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-neutral-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-neutral-300 text-neutral-700 hover:bg-neutral-100 font-medium cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#1e3a8a] hover:bg-[#172554] text-white font-bold cursor-pointer shadow-xs"
            >
              <Save className="w-4 h-4" />
              <span>Guardar Cambios</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
