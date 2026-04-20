'use client';

import type { Card, Column } from '@/types';
import KanbanColumn from './KanbanColumn';

interface Props {
  columns: Column[];
  cards: Card[];
  dragCardIdRef: React.MutableRefObject<string | null>;
  onAddColumn: () => void;
  onEditColumn: (id: string) => void;
  onDeleteColumn: (id: string) => void;
  onAddCard: (columnId: string) => void;
  onEditCard: (cardId: string) => void;
  onMoveCard: (cardId: string, colId: string) => void;
}

export default function KanbanBoard({
  columns, cards, dragCardIdRef,
  onAddColumn, onEditColumn, onDeleteColumn,
  onAddCard, onEditCard, onMoveCard,
}: Props) {
  return (
    <div className="kanban-board">
      {columns.map(col => (
        <KanbanColumn
          key={col.id}
          column={col}
          cards={cards.filter(c => c.columnId === col.id)}
          dragCardIdRef={dragCardIdRef}
          onEditColumn={onEditColumn}
          onDeleteColumn={onDeleteColumn}
          onAddCard={onAddCard}
          onEditCard={onEditCard}
          onMoveCard={onMoveCard}
        />
      ))}
      <button className="add-col-btn" onClick={onAddColumn}>
        <span style={{ fontSize: '18px', lineHeight: 1 }}>+</span> Novo Canteiro
      </button>
    </div>
  );
}
