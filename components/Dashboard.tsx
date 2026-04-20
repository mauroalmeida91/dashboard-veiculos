'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import type { AppState, Card, CardFormData, ViewType } from '@/types';
import { uid, COL_COLORS } from '@/lib/utils';
import { getDemoData } from '@/lib/demoData';
import Header from './Header';
import KanbanBoard from './KanbanBoard';
import ListaView from './ListaView';
import CardModal from './CardModal';
import ColumnModal from './ColumnModal';
import Toast from './Toast';

const STORAGE_KEY = 'gestao_obra_state';

function loadState(): AppState {
  if (typeof window === 'undefined') return { columns: [], cards: [] };
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try { return JSON.parse(raw); } catch { /* fall through */ }
  }
  return getDemoData();
}

function saveState(st: AppState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
}

export default function Dashboard() {
  const [state, setState]           = useState<AppState>({ columns: [], cards: [] });
  const [loaded, setLoaded]         = useState(false);
  const [currentView, setCurrentView] = useState<ViewType>('kanban');
  const [filterTipo, setFilterTipo] = useState('');
  const [filterColuna, setFilterColuna] = useState('');
  const [toastMsg, setToastMsg]     = useState('');
  const [toastVisible, setToastVisible] = useState(false);

  const [colModalOpen, setColModalOpen]   = useState(false);
  const [editingColId, setEditingColId]   = useState<string | null>(null);
  const [cardModalOpen, setCardModalOpen] = useState(false);
  const [editingCardId, setEditingCardId] = useState<string | null>(null);
  const [defaultColId, setDefaultColId]   = useState('');

  const dragCardIdRef  = useRef<string | null>(null);
  const toastTimerRef  = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Hydrate from localStorage once on mount
  useEffect(() => {
    setState(loadState());
    setLoaded(true);
  }, []);

  // Persist whenever state changes after initial load
  useEffect(() => {
    if (loaded) saveState(state);
  }, [state, loaded]);

  // ---- Toast ----
  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setToastVisible(true);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastVisible(false), 2500);
  }, []);

  // ---- Filtered cards ----
  const filteredCards = (): Card[] =>
    state.cards.filter(c => {
      if (filterTipo   && c.tipo      !== filterTipo)   return false;
      if (filterColuna && c.columnId  !== filterColuna) return false;
      return true;
    });

  // ---- Column operations ----
  const addColumn = useCallback((name: string) => {
    setState(prev => ({
      ...prev,
      columns: [...prev.columns, {
        id: uid(), name,
        color: COL_COLORS[prev.columns.length % COL_COLORS.length],
      }],
    }));
    showToast('Canteiro criado');
  }, [showToast]);

  const updateColumn = useCallback((id: string, name: string) => {
    setState(prev => ({
      ...prev,
      columns: prev.columns.map(c => c.id === id ? { ...c, name } : c),
    }));
    showToast('Canteiro renomeado');
  }, [showToast]);

  const deleteColumn = useCallback((id: string) => {
    setState(prev => {
      const col = prev.columns.find(c => c.id === id);
      const cnt = prev.cards.filter(c => c.columnId === id).length;
      const msg = cnt > 0
        ? `Excluir "${col?.name}"?\nEsta coluna tem ${cnt} maquinário(s). Todos serão removidos.`
        : `Excluir o canteiro "${col?.name}"?`;
      if (!confirm(msg)) return prev;
      return {
        ...prev,
        columns: prev.columns.filter(c => c.id !== id),
        cards:   prev.cards.filter(c => c.columnId !== id),
      };
    });
    showToast('Canteiro excluído');
  }, [showToast]);

  // ---- Card operations ----
  const addCard = useCallback((data: CardFormData) => {
    setState(prev => {
      const colName = prev.columns.find(c => c.id === data.columnId)?.name || '';
      return {
        ...prev,
        cards: [...prev.cards, {
          id: uid(),
          columnId: data.columnId,
          tipo:     data.tipo,
          placa:    data.placa,
          inicio:   data.inicio,
          termino:  data.termino,
          obs:      data.obs,
          log: [{ ts: new Date().toISOString(), text: `Card criado em "${colName}"` }],
        }],
      };
    });
    showToast('Maquinário adicionado');
  }, [showToast]);

  const updateCard = useCallback((id: string, data: CardFormData) => {
    setState(prev => {
      const card = prev.cards.find(c => c.id === id);
      if (!card) return prev;
      const log = [...(card.log || [])];
      const changes: string[] = [];
      if (card.tipo      !== data.tipo)     changes.push(`Tipo alterado para "${data.tipo}"`);
      if (card.inicio    !== data.inicio)   changes.push(`Início alterado`);
      if (card.termino   !== data.termino)  changes.push(`Término alterado`);
      if (card.columnId  !== data.columnId) {
        const from = prev.columns.find(c => c.id === card.columnId)?.name || '?';
        const to   = prev.columns.find(c => c.id === data.columnId)?.name || '?';
        changes.push(`Movido de "${from}" para "${to}"`);
      }
      if (changes.length > 0) {
        log.push({ ts: new Date().toISOString(), text: 'Editado: ' + changes.join('; ') });
      }
      return {
        ...prev,
        cards: prev.cards.map(c => c.id === id ? { ...c, ...data, log } : c),
      };
    });
    showToast('Maquinário atualizado');
  }, [showToast]);

  const deleteCard = useCallback((id: string) => {
    setState(prev => ({ ...prev, cards: prev.cards.filter(c => c.id !== id) }));
    showToast('Maquinário excluído');
  }, [showToast]);

  const moveCard = useCallback((cardId: string, targetColId: string) => {
    setState(prev => {
      const card = prev.cards.find(c => c.id === cardId);
      if (!card || card.columnId === targetColId) return prev;
      const from = prev.columns.find(c => c.id === card.columnId)?.name || '?';
      const to   = prev.columns.find(c => c.id === targetColId)?.name  || '?';
      const log  = [...(card.log || []), {
        ts:   new Date().toISOString(),
        text: `Movido de "${from}" para "${to}"`,
      }];
      return {
        ...prev,
        cards: prev.cards.map(c => c.id === cardId ? { ...c, columnId: targetColId, log } : c),
      };
    });
  }, []);

  if (!loaded) return null;

  const visible = filteredCards();

  return (
    <>
      <Header
        currentView={currentView}
        onSwitchView={setCurrentView}
        filterTipo={filterTipo}
        filterColuna={filterColuna}
        onFilterTipo={setFilterTipo}
        onFilterColuna={setFilterColuna}
        columns={state.columns}
        cards={state.cards}
        onNewCard={() => {
          setEditingCardId(null);
          setDefaultColId(state.columns[0]?.id || '');
          setCardModalOpen(true);
        }}
      />

      <div className={`view ${currentView === 'kanban' ? 'active' : ''}`}>
        <KanbanBoard
          columns={state.columns}
          cards={visible}
          dragCardIdRef={dragCardIdRef}
          onAddColumn={() => { setEditingColId(null); setColModalOpen(true); }}
          onEditColumn={id => { setEditingColId(id); setColModalOpen(true); }}
          onDeleteColumn={deleteColumn}
          onAddCard={colId => { setEditingCardId(null); setDefaultColId(colId); setCardModalOpen(true); }}
          onEditCard={id => { setEditingCardId(id); setCardModalOpen(true); }}
          onMoveCard={(cardId, colId) => {
            const toName = state.columns.find(c => c.id === colId)?.name;
            moveCard(cardId, colId);
            if (toName) showToast(`Movido para "${toName}"`);
          }}
        />
      </div>

      <div className={`view ${currentView === 'lista' ? 'active' : ''}`}>
        <ListaView
          columns={state.columns}
          cards={visible}
          onEditCard={id => { setEditingCardId(id); setCardModalOpen(true); }}
        />
      </div>

      <ColumnModal
        open={colModalOpen}
        editingId={editingColId}
        columns={state.columns}
        onSave={name => {
          editingColId ? updateColumn(editingColId, name) : addColumn(name);
          setColModalOpen(false);
        }}
        onClose={() => setColModalOpen(false)}
      />

      <CardModal
        open={cardModalOpen}
        editingId={editingCardId}
        defaultColumnId={defaultColId}
        columns={state.columns}
        cards={state.cards}
        onSave={data => {
          editingCardId ? updateCard(editingCardId, data) : addCard(data);
          setCardModalOpen(false);
        }}
        onDelete={id => {
          const card = state.cards.find(c => c.id === id);
          if (!confirm(`Excluir "${card?.tipo}"?`)) return;
          deleteCard(id);
          setCardModalOpen(false);
        }}
        onClose={() => setCardModalOpen(false)}
        showToast={showToast}
      />

      <Toast message={toastMsg} visible={toastVisible} />
    </>
  );
}
