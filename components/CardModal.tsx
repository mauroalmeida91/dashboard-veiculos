'use client';

import { useEffect, useState } from 'react';
import type { Card, Column, CardFormData } from '@/types';
import { tsFormat } from '@/lib/utils';

interface Props {
  open: boolean;
  editingId: string | null;
  defaultColumnId: string;
  columns: Column[];
  cards: Card[];
  onSave: (data: CardFormData) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
  showToast: (msg: string) => void;
}

const today = () => new Date().toISOString().split('T')[0];

export default function CardModal({
  open, editingId, defaultColumnId, columns, cards,
  onSave, onDelete, onClose, showToast,
}: Props) {
  const [form, setForm] = useState<CardFormData>({
    tipo: '', placa: '', inicio: today(), termino: '', obs: '', columnId: '',
  });

  useEffect(() => {
    if (!open) return;
    if (editingId) {
      const card = cards.find(c => c.id === editingId);
      if (!card) return;
      setForm({
        tipo: card.tipo,
        placa: card.placa || '',
        inicio: card.inicio,
        termino: card.termino,
        obs: card.obs || '',
        columnId: card.columnId,
      });
    } else {
      setForm({ tipo: '', placa: '', inicio: today(), termino: '', obs: '', columnId: defaultColumnId });
    }
  }, [open, editingId, defaultColumnId, cards]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (!open) return;
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  function set(field: keyof CardFormData, value: string) {
    setForm(f => ({ ...f, [field]: value }));
  }

  function handleSave() {
    if (!form.tipo.trim()) { showToast('Informe o tipo de maquinário'); return; }
    if (!form.inicio)      { showToast('Informe a data de início'); return; }
    if (!form.termino)     { showToast('Informe a data de término'); return; }
    if (new Date(form.termino) < new Date(form.inicio)) {
      showToast('Término deve ser após o início');
      return;
    }
    onSave(form);
  }

  const editingCard = editingId ? cards.find(c => c.id === editingId) : null;
  const log = editingCard?.log ?? [];

  return (
    <div
      className={`modal-overlay ${open ? 'open' : ''}`}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="modal modal-wide">
        <div className="modal-header">
          <h3>{editingId ? 'Editar Maquinário' : 'Novo Maquinário'}</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">Tipo de maquinário *</label>
            <input
              className="form-input"
              type="text"
              placeholder="Ex: Escavadeira Hidráulica"
              value={form.tipo}
              onChange={e => set('tipo', e.target.value)}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Placa / Modelo</label>
              <input
                className="form-input"
                type="text"
                placeholder="Ex: CAT 320D"
                value={form.placa}
                onChange={e => set('placa', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Canteiro</label>
              <select
                className="form-input"
                value={form.columnId}
                onChange={e => set('columnId', e.target.value)}
              >
                {columns.map(col => (
                  <option key={col.id} value={col.id}>{col.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Data de início *</label>
              <input
                className="form-input"
                type="date"
                value={form.inicio}
                onChange={e => set('inicio', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Data de término *</label>
              <input
                className="form-input"
                type="date"
                value={form.termino}
                onChange={e => set('termino', e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Observações</label>
            <textarea
              className="form-input form-textarea"
              placeholder="Operador, notas de manutenção..."
              value={form.obs}
              onChange={e => set('obs', e.target.value)}
            />
          </div>

          {log.length > 0 && (
            <div>
              <div className="log-divider">Histórico</div>
              <div className="log-list">
                {[...log].reverse().map((entry, i) => (
                  <div key={i} className="log-entry">
                    <span className="log-time">{tsFormat(entry.ts)}</span>
                    <span className="log-text">{entry.text}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn-primary" onClick={handleSave}>
            {editingId ? 'Salvar alterações' : 'Adicionar'}
          </button>
          <button className="btn-ghost" onClick={onClose}>Cancelar</button>
          {editingId && (
            <button
              className="btn-danger"
              style={{ marginLeft: 'auto' }}
              onClick={() => onDelete(editingId)}
            >
              Excluir
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
