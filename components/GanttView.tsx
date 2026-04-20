'use client';

import type { Card, Column } from '@/types';
import { cardStatus, daysBetween, fmt } from '@/lib/utils';

interface Props {
  columns: Column[];
  cards: Card[];
  onEditCard: (id: string) => void;
}

export default function GanttView({ columns, cards, onEditCard }: Props) {
  const validCards = cards.filter(c => c.inicio && c.termino);

  if (validCards.length === 0) {
    return (
      <div className="gantt-empty">
        Nenhum maquinário com datas para exibir no Gantt.
      </div>
    );
  }

  const minDate = new Date(
    validCards.reduce((m, c) => (c.inicio < m ? c.inicio : m), validCards[0].inicio)
  );
  const maxDate = new Date(
    validCards.reduce((m, c) => (c.termino > m ? c.termino : m), validCards[0].termino)
  );
  minDate.setDate(minDate.getDate() - 2);
  maxDate.setDate(maxDate.getDate() + 2);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStr = today.toISOString().split('T')[0];

  // Build flat list of all days
  const allDays: string[] = [];
  const cur = new Date(minDate);
  while (cur <= maxDate) {
    allDays.push(cur.toISOString().split('T')[0]);
    cur.setDate(cur.getDate() + 1);
  }

  // Group days by month for the header
  const months: { key: string; label: string; count: number }[] = [];
  allDays.forEach(day => {
    const d = new Date(day);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    const existing = months.find(m => m.key === key);
    if (!existing) {
      months.push({
        key,
        label: d.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' }),
        count: 1,
      });
    } else {
      existing.count++;
    }
  });

  return (
    <div className="gantt-wrapper">
      <table className="gantt-table">
        <thead>
          <tr>
            <th className="gantt-label-col" style={{ borderRight: '1px solid var(--border)' }} />
            {months.map(m => (
              <th
                key={m.key}
                colSpan={m.count}
                className="gantt-month-header"
                style={{ borderLeft: '1px solid var(--border)' }}
              >
                {m.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {validCards.map(card => {
            const col     = columns.find(c => c.id === card.columnId);
            const status  = cardStatus(card);
            const startIdx = allDays.indexOf(card.inicio);
            const endIdx   = allDays.indexOf(card.termino);
            const safeStart = Math.max(0, startIdx < 0 ? 0 : startIdx);
            const safeEnd   = Math.min(allDays.length - 1, endIdx < 0 ? allDays.length - 1 : endIdx);
            const barSpan   = safeEnd - safeStart + 1;
            const label     = card.tipo.split(' ')[0];

            return (
              <tr key={card.id} className="gantt-row">
                <td
                  className="gantt-label"
                  style={{ padding: '0 12px 0 0', borderRight: '1px solid var(--border)' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '0 0 0 4px' }}>
                    <span style={{
                      width: '6px', height: '6px', borderRadius: '50%',
                      background: col?.color || '#ccc', flexShrink: 0,
                    }} />
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '12px' }}>
                      {card.tipo}
                    </span>
                  </div>
                </td>

                {allDays.map((day, idx) => (
                  <td
                    key={day}
                    className="gantt-bar-cell gantt-day-col"
                    style={day === todayStr ? { background: 'rgba(220,38,38,0.04)' } : undefined}
                  >
                    {idx === safeStart && (
                      <div
                        className={`gantt-bar ${status}`}
                        style={{ left: '2px', width: `calc(${barSpan * 100}% - 4px)` }}
                        title={`${card.tipo} (${fmt(card.inicio)} → ${fmt(card.termino)})`}
                        onClick={() => onEditCard(card.id)}
                      >
                        {label}
                      </div>
                    )}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
