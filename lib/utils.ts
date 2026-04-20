import type { Card, CardStatus } from '@/types';

export const COL_COLORS = [
  '#2563eb', '#16a34a', '#d97706', '#9333ea', '#dc2626',
  '#0891b2', '#be185d', '#65a30d', '#ea580c', '#4338ca',
];

export const TYPE_ICONS: Record<string, { icon: string; bg: string; col: string }> = {
  'escavadeira':    { icon: '⛏', bg: '#eff6ff', col: '#2563eb' },
  'retroescavadeira': { icon: '🔧', bg: '#f0fdf4', col: '#16a34a' },
  'caminhão':       { icon: '🚛', bg: '#fffbeb', col: '#d97706' },
  'guindaste':      { icon: '🏗', bg: '#fdf4ff', col: '#9333ea' },
  'compactador':    { icon: '⚙',  bg: '#fff7ed', col: '#ea580c' },
  'motoniveladora': { icon: '🛤', bg: '#ecfdf5', col: '#059669' },
  'pá':             { icon: '🏚', bg: '#f0fdf4', col: '#16a34a' },
  'rolo':           { icon: '🔩', bg: '#fef3c7', col: '#d97706' },
  'perfuratriz':    { icon: '💎', bg: '#f5f3ff', col: '#7c3aed' },
  'plataforma':     { icon: '🧱', bg: '#eff6ff', col: '#3b82f6' },
};

export function getTypeStyle(tipo: string): { icon: string; bg: string; col: string } {
  const key = Object.keys(TYPE_ICONS).find(k => tipo.toLowerCase().includes(k));
  return key ? TYPE_ICONS[key] : { icon: '⚙', bg: '#f1f5f9', col: '#64748b' };
}

export function uid(): string {
  return 'id_' + Math.random().toString(36).slice(2, 10);
}

export function fmt(dateStr?: string): string {
  if (!dateStr) return '—';
  const [y, m, d] = dateStr.split('-');
  return `${d}/${m}/${y}`;
}

export function daysBetween(a: string, b: string): number {
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86400000);
}

export function cardStatus(card: Card): CardStatus {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const end = new Date(card.termino);
  end.setHours(0, 0, 0, 0);
  const diff = daysBetween(today.toISOString().split('T')[0], card.termino);
  if (end < today) return 'done';
  if (diff <= 5) return 'near';
  return 'ok';
}

export function cardProgress(card: Card): number {
  const start = new Date(card.inicio).getTime();
  const end = new Date(card.termino).getTime();
  const today = new Date().getTime();
  const total = end - start;
  if (total <= 0) return 100;
  return Math.min(100, Math.max(0, Math.round(((today - start) / total) * 100)));
}

export function tsFormat(iso: string): string {
  const d = new Date(iso);
  return (
    d.toLocaleDateString('pt-BR') +
    ' ' +
    d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  );
}
