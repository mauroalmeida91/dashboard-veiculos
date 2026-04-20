'use client';

import { useEffect, useRef, useState } from 'react';
import type { Column } from '@/types';

interface Props {
  open: boolean;
  editingId: string | null;
  columns: Column[];
  onSave: (name: string) => void;
  onClose: () => void;
}

export default function ColumnModal({ open, editingId, columns, onSave, onClose }: Props) {
  const [name, setName] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    if (editingId) {
      setName(columns.find(c => c.id === editingId)?.name || '');
    } else {
      setName('');
    }
    setTimeout(() => inputRef.current?.focus(), 120);
  }, [open, editingId, columns]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (!open) return;
      if (e.key === 'Escape') { onClose(); return; }
      if (e.key === 'Enter') {
        const trimmed = name.trim();
        if (trimmed) onSave(trimmed);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, name, onClose, onSave]);

  function handleSave() {
    const trimmed = name.trim();
    if (trimmed) onSave(trimmed);
  }

  return (
    <div
      className={`modal-overlay ${open ? 'open' : ''}`}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="modal">
        <div className="modal-header">
          <h3>{editingId ? 'Renomear Canteiro' : 'Novo Canteiro'}</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">Nome do canteiro</label>
            <input
              ref={inputRef}
              className="form-input"
              type="text"
              placeholder="Ex: Obra Centro — Fase 1"
              value={name}
              onChange={e => setName(e.target.value)}
            />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn-primary" onClick={handleSave}>
            {editingId ? 'Salvar' : 'Criar canteiro'}
          </button>
          <button className="btn-ghost" onClick={onClose}>Cancelar</button>
        </div>
      </div>
    </div>
  );
}
