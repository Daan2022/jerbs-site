'use client';

import { createContext, useContext, useState } from 'react';
import { trackAnalyticsEvent } from '@/services/analytics';

type Selection = { id: string; nome: string };
type TurmaSelectionContext = {
  selection: Selection | null;
  selectTurma: (turma: Selection) => void;
};

const Context = createContext<TurmaSelectionContext | null>(null);

export function TurmaSelectionProvider({ children }: { children: React.ReactNode }) {
  const [selection, setSelection] = useState<Selection | null>(null);

  const selectTurma = (turma: Selection) => {
    setSelection({ ...turma });
    trackAnalyticsEvent({ name: 'select_turma', turma_id: turma.id, turma_nome: turma.nome });
  };

  return <Context.Provider value={{ selection, selectTurma }}>{children}</Context.Provider>;
}

export function useTurmaSelection() {
  const context = useContext(Context);
  if (!context) throw new Error('TurmaSelectionProvider não encontrado.');
  return context;
}

export function encontrarFaixaDaTurma(nome: string, faixas: string[]): string | null {
  const normalizar = (valor: string) => valor.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
  const nomeNormalizado = normalizar(nome);
  const matches = faixas.filter((faixa) => {
    const valor = normalizar(faixa);
    return valor === nomeNormalizado || [' (', ' -', ' –', ' —', ':'].some(s => valor.startsWith(nomeNormalizado + s));
  });
  return matches.length === 1 ? matches[0] : null;
}
