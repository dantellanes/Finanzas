
export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  category: string;
  type: TransactionType;
  date: string;
}

export interface Debt {
  id: string;
  name: string;
  totalAmount: number;
  balance: number;
  interestRate: number;
  monthlyPayment: number;
  dueDate: string;
}

export interface Budget {
  id: string;
  category: string;
  limit: number;
}

export interface FinancialState {
  transactions: Transaction[];
  debts: Debt[];
  budgets: Budget[];
}
