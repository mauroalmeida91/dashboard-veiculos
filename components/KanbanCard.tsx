'use client';

import { useState } from 'react';
import type { Card } from '@/types';
import { fmt, cardStatus, cardProgress, getTypeStyle } from '@/lib/utils';

interface Props {
  card: Card;
  onEdit: (id: string) => void;
  onDragStart: (id: string) => void;
  onDragEnd: () => void;
}

export default function KanbanCard({ card, onEdit, onDragStart, onDragEnd }: Props) {
  const [isDragging, setIsDragging] = useState(false);

  const status    = cardStatus(card);
  const progress  = cardProgress(card);
  const typeStyle = getTypeStyle(card.tipo);

  const endClass =
    status === 'near'                              ? 'end-near' :
    status === 'done' || status === 'overdue'      ? 'end-past' : '';

  const progressClass =
    status === 'near'    ? 'near' :
    status === 'overdue' ? 'over' : '';

  function handleDragStart() {
    setIsDragging(true);
    onDragStart(card.id);
  }

  function handleDragEnd() {
    setIsDragging(false);
    onDragEnd();
  }

  return (
    <div
      className={`kanban-card ${isDragging ? 'dragging' : ''}`}
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="card-type-row">
        <div
          className="card-type-icon"
          style={{ background: typeStyle.bg, color: typeStyle.col }}
        >
          {typeStyle.icon}
        </div>
        <span className="card-type-name" title={card.tipo}>{card.tipo}</span>
        <button
          className="btn-icon card-edit-btn"
          title="Editar"
          onClick={() => onEdit(card.id)}
        >
          ✏
        </button>
      </div>

      {card.placa && <div className="card-placa">{card.placa}</div>}

      <div className="card-dates">
        <div className="date-chip">📅 {fmt(card.inicio)}</div>
        <div className={`date-chip ${endClass}`}>🏁 {fmt(card.termino)}</div>
      </div>

      <div className="card-progress">
        <div
          className={`card-progress-fill ${progressClass}`}
          style={{ width: `${progress}%` }}
        />
      </div>

      {card.obs && <div className="card-obs">{card.obs}</div>}
    </div>
  );
}
