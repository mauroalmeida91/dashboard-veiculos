export interface Column {
  id: string;
  name: string;
  color: string;
}

export interface LogEntry {
  ts: string;
  text: string;
}

export interface Card {
  id: string;
  columnId: string;
  tipo: string;
  placa?: string;
  inicio: string;
  termino: string;
  obs?: string;
  log: LogEntry[];
}

export interface AppState {
  columns: Column[];
  cards: Card[];
}

export interface CardFormData {
  tipo: string;
  placa: string;
  inicio: string;
  termino: string;
  obs: string;
  columnId: string;
}

export type ViewType = 'kanban' | 'lista';
export type CardStatus = 'ok' | 'near' | 'done' | 'overdue';
