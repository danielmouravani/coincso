export interface Collection {
  id: string;
  date: string; // ISO string YYYY-MM-DD
  amount: number;
  note: string;
  monthKey: string; // YYYY-MM helper for indexing
  createdAt: number;
}

export interface Deposit {
  id: string;
  date: string;
  amount: number;
  monthKey: string;
  createdAt: number;
}

export interface MonthSummary {
  monthKey: string;
  totalCollected: number;
  totalDeposited: number;
  difference: number;
  status: 'Fechado' | 'Pendente' | 'Excedente';
  collections: Collection[];
  deposit: Deposit | null;
}