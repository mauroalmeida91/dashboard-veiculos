'use client';

import { useState } from 'react';
import type { Card, Column } from '@/types';
import { daysBetween } from '@/lib/utils';
import KanbanCard from './KanbanCard';

interface Props {
  column: Column;
  cards: Card[];
  dragCardIdRef: React.MutableRefObject<string | null>;
  onEditColumn: (id: string) => void;
  onDeleteColumn: (id: string) => void;
  onAddCard: (columnId: string) => void;
  onEditCard: (cardId: string) => void;
  onMoveCard: (cardId: string, colId: string) => void;
}

export default function KanbanColumn({
  column, cards, dragCardIdRef,
  onEditColumn, onDeleteColumn, onAddCard, onEditCard, onMoveCard,
}: Props) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [showPlaceholder, setShowPlaceholder] = useState(false);

  const totalDays = cards.reduce((acc, c) => {
    return acc + (c.inicio && c.termino ? Math.max(0, daysBetween(c.inicio, c.termino)) : 0);
  }, 0);

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
    setIsDragOver(true);
    setShowPlaceholder(true);
  }

  function handleDragLeave(e: React.DragEvent) {
    if (!(e.currentTarget as HTMLElement).contains(e.relatedTarget as Node)) {
      setIsDragOver(false);
      setShowPlaceholder(false);
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragOver(false);
    setShowPlaceholder(false);
    const cardId = dragCardIdRef.current;
    if (cardId) onMoveCard(cardId, column.id);
  }

  function handleCardDragStart(cardId: string) {
    dragCardIdRef.current = cardId;
  }

  function handleCardDragEnd() {
    dragCardIdRef.current = null;
    setIsDragOver(false);
    setShowPlaceholder(false);
  }

  return (
    <div
      className={`kanban-col ${isDragOver ? 'drag-over' : ''}`}
      data-col-id={column.id}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="col-header">
        <div className="col-title-row">
          <div className="col-color-dot" style={{ background: column.color }} />
          <span className="col-title">{column.name}</span>
          <div className="col-actions">
            <button className="btn-icon" title="Renomear" onClick={() => onEditColumn(column.id)}>
              ✏
            </button>
            <button className="btn-icon" title="Excluir canteiro" onClick={() => onDeleteColumn(column.id)}>
              🗑
            </button>
          </div>
        </div>
        <div className="col-stats">
          <span className="stat-chip"><strong>{cards.length}</strong> máquinas</span>
          {totalDays > 0 && (
            <span className="stat-chip"><strong>{totalDays}</strong> dias-ops</span>
          )}
        </div>
      </div>

      <div className="col-cards">
        {cards.length === 0 && !showPlaceholder && (
          <div className="empty-col">Nenhum maquinário neste canteiro</div>
        )}
        {cards.map(card => (
          <KanbanCard
            key={card.id}
            card={card}
            onEdit={onEditCard}
            onDragStart={handleCardDragStart}
            onDragEnd={handleCardDragEnd}
          />
        ))}
        {showPlaceholder && <div className="drag-placeholder" />}
      </div>

      <div className="col-footer">
        <button className="btn-add-card" onClick={() => onAddCard(column.id)}>
          <span style={{ fontSize: '16px', lineHeight: 1 }}>+</span> Adicionar maquinário
        </button>
      </div>
    </div>
  );
}
