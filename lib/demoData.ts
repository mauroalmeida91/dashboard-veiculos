import type { AppState } from '@/types';

export function getDemoData(): AppState {
  const today = new Date();
  const toStr = (d: Date) => d.toISOString().split('T')[0];
  const add = (d: Date, n: number): Date => {
    const x = new Date(d);
    x.setDate(x.getDate() + n);
    return x;
  };

  return {
    columns: [
      { id: 'c1', name: 'Obra Centro — Fase 1', color: '#2563eb' },
      { id: 'c2', name: 'Obra Norte — Fundação', color: '#16a34a' },
      { id: 'c3', name: 'Obra Sul — Estrutura',  color: '#d97706' },
      { id: 'c4', name: 'Disponível',             color: '#9333ea' },
    ],
    cards: [
      {
        id: 'k1', columnId: 'c1',
        tipo: 'Escavadeira Hidráulica', placa: 'CAT 320D',
        inicio: toStr(add(today, -20)), termino: toStr(add(today, 10)),
        obs: 'Operador: João Silva. Manutenção preventiva dia 15.',
        log: [{ ts: add(today, -20).toISOString(), text: 'Card criado em Obra Centro — Fase 1' }],
      },
      {
        id: 'k2', columnId: 'c1',
        tipo: 'Caminhão Basculante', placa: 'ABC-1234',
        inicio: toStr(add(today, -10)), termino: toStr(add(today, 3)),
        obs: 'Transporte de entulho. Limite 14t.',
        log: [{ ts: add(today, -10).toISOString(), text: 'Card criado em Obra Centro — Fase 1' }],
      },
      {
        id: 'k3', columnId: 'c2',
        tipo: 'Retroescavadeira', placa: 'JD-310L',
        inicio: toStr(add(today, -5)), termino: toStr(add(today, 25)),
        obs: 'Escavação de valas para fundação.',
        log: [{ ts: add(today, -5).toISOString(), text: 'Card criado em Obra Norte — Fundação' }],
      },
      {
        id: 'k4', columnId: 'c2',
        tipo: 'Compactador de Solo', placa: 'CS-531D',
        inicio: toStr(add(today, -15)), termino: toStr(add(today, -2)),
        obs: 'Compactação de aterro concluída.',
        log: [
          { ts: add(today, -30).toISOString(), text: 'Card criado em Disponível' },
          { ts: add(today, -15).toISOString(), text: 'Movido de Disponível para Obra Norte — Fundação' },
        ],
      },
      {
        id: 'k5', columnId: 'c3',
        tipo: 'Guindaste Telescópico', placa: 'LTM-1030',
        inicio: toStr(add(today, -8)), termino: toStr(add(today, 30)),
        obs: 'Içamento de vigas metálicas. Op: Pedro Alves.',
        log: [{ ts: add(today, -8).toISOString(), text: 'Card criado em Obra Sul — Estrutura' }],
      },
      {
        id: 'k6', columnId: 'c4',
        tipo: 'Pá Carregadeira', placa: 'CAT 950M',
        inicio: toStr(add(today, 5)), termino: toStr(add(today, 45)),
        obs: 'Reservada para Obra Leste em breve.',
        log: [{ ts: add(today, -3).toISOString(), text: 'Card criado em Disponível' }],
      },
    ],
  };
}
