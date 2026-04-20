'use client';

import { useState } from 'react';
import type { Card, Column } from '@/types';
import { fmt, cardStatus, getTypeStyle } from '@/lib/utils';
import GanttView from './GanttView';

interface Props {
  columns: Column[];
  cards: Card[];
  onEditCard: (id: string) => void;
}

type SortKey = 'tipo' | 'inicio' | 'termino' | 'canteiro';

const STATUS_LABELS: Record<string, string> = {
  ok: 'Em andamento', near: 'Próximo do fim', done: 'Concluído', overdue: 'Atrasado',
};
const STATUS_DOTS: Record<string, string> = {
  ok: '●', near: '◐', done: '○', overdue: '!',
};

export default function ListaView({ columns, cards, onEditCard }: Props) {
  const [sort, setSort] = useState<SortKey>('tipo');

  const sorted = [...cards].sort((a, b) => {
    if (sort === 'tipo')     return a.tipo.localeCompare(b.tipo);
    if (sort === 'inicio')   return (a.inicio || '').localeCompare(b.inicio || '');
    if (sort === 'termino')  return (a.termino || '').localeCompare(b.termino || '');
    if (sort === 'canteiro') {
      const ca = columns.find(c => c.id === a.columnId)?.name || '';
      const cb = columns.find(c => c.id === b.columnId)?.name || '';
      return ca.localeCompare(cb);
    }
    return 0;
  });

  return (
    <div className="lista-container">
      {/* Table */}
      <div className="lista-section">
        <div className="section-header">
          <h2>Lista de Maquinário</h2>
          <div className="sort-group">
            Ordenar por:
            <select value={sort} onChange={e => setSort(e.target.value as SortKey)}>
              <option value="tipo">Tipo</option>
              <option value="inicio">Início</option>
              <option value="termino">Término</option>
              <option value="canteiro">Canteiro</option>
            </select>
          </div>
        </div>
        <div className="table-wrapper">
          <table className="lista-table">
            <thead>
              <tr>
                <th>Maquinário</th>
                <th>Canteiro</th>
                <th>Início</th>
                <th>Término</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {sorted.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-3)', padding: '30px' }}>
                    Nenhum maquinário encontrado
                  </td>
                </tr>
              ) : sorted.map(card => {
                const col       = columns.find(c => c.id === card.columnId);
                const status    = cardStatus(card);
                const typeStyle = getTypeStyle(card.tipo);
                return (
                  <tr key={card.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{
                          background: typeStyle.bg, color: typeStyle.col,
                          width: '24px', height: '24px', borderRadius: '5px',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: '13px', flexShrink: 0,
                        }}>
                          {typeStyle.icon}
                        </span>
                        <div>
                          <div style={{ fontWeight: 500 }}>{card.tipo}</div>
                          {card.placa && (
                            <div style={{ fontSize: '11px', color: 'var(--text-3)', fontFamily: 'monospace' }}>
                              {card.placa}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{
                          width: '8px', height: '8px', borderRadius: '50%',
                          background: col?.color || '#ccc', flexShrink: 0,
                        }} />
                        {col?.name || '—'}
                      </span>
                    </td>
                    <td>{fmt(card.inicio)}</td>
                    <td>{fmt(card.termino)}</td>
                    <td>
                      <span className={`status-badge ${status}`}>
                        {STATUS_DOTS[status]} {STATUS_LABELS[status]}
                      </span>
                    </td>
                    <td>
                      <button className="btn-icon" title="Editar" onClick={() => onEditCard(card.id)}>
                        ✏
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Gantt */}
      <div className="gantt-section">
        <div className="section-header">
          <h2>Gantt de Operações</h2>
          <div className="gantt-legend">
            <span className="legend-item"><span className="legend-dot ok" /> Em andamento</span>
            <span className="legend-item"><span className="legend-dot alert" /> Próximo do fim</span>
            <span className="legend-item"><span className="legend-dot done" /> Concluído</span>
          </div>
        </div>
        <GanttView columns={columns} cards={cards} onEditCard={onEditCard} />
      </div>
    </div>
  );
}
