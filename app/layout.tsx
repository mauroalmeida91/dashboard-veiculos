import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'GestãoObra — Painel de Maquinário',
  description: 'Gestão de maquinário em canteiros de obras',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
