'use client';

import type { Card, Column, ViewType } from '@/types';

interface Props {
  currentView: ViewType;
  onSwitchView: (view: ViewType) => void;
  filterTipo: string;
  filterColuna: string;
  onFilterTipo: (v: string) => void;
  onFilterColuna: (v: string) => void;
  columns: Column[];
  cards: Card[];
  onNewCard: () => void;
}

export default function Header({
  currentView, onSwitchView,
  filterTipo, filterColuna, onFilterTipo, onFilterColuna,
  columns, cards, onNewCard,
}: Props) {
  const tipos = Array.from(new Set(cards.map(c => c.tipo))).sort();

  return (
    <header className="app-header">
      <div className="header-left">
        <div className="logo">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <rect x="3" y="3" width="7" height="9" rx="1" />
            <rect x="14" y="3" width="7" height="5" rx="1" />
            <rect x="14" y="12" width="7" height="9" rx="1" />
            <rect x="3" y="16" width="7" height="5" rx="1" />
          </svg>
        </div>
        <span className="app-title">GestãoObra</span>
        <span className="app-subtitle">Painel de Maquinário</span>
      </div>

      <div className="header-center">
        <div className="view-toggle">
          <button
            className={`toggle-btn ${currentView === 'kanban' ? 'active' : ''}`}
            onClick={() => onSwitchView('kanban')}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="5" height="18" rx="1" />
              <rect x="10" y="3" width="5" height="12" rx="1" />
              <rect x="17" y="3" width="5" height="15" rx="1" />
            </svg>
            Kanban
          </button>
          <button
            className={`toggle-btn ${currentView === 'lista' ? 'active' : ''}`}
            onClick={() => onSwitchView('lista')}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
            Lista
          </button>
        </div>
      </div>

      <div className="header-right">
        <div className="filter-group">
          <select value={filterTipo} onChange={e => onFilterTipo(e.target.value)}>
            <option value="">Todos os tipos</option>
            {tipos.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <select value={filterColuna} onChange={e => onFilterColuna(e.target.value)}>
            <option value="">Todos os canteiros</option>
            {columns.map(col => (
              <option key={col.id} value={col.id}>{col.name}</option>
            ))}
          </select>
        </div>
        <button className="btn-primary" onClick={onNewCard}>
          + Nova máquina
        </button>
      </div>
    </header>
  );
}
