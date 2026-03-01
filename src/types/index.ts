export interface CreditCard {
  id: string;
  name: string;
  balance: number;
  interestRate: number;
  minPayment: number;
  lastFour?: string; // last 4 digits of the card (e.g. "4242")
  creditLimit?: number; // optional; when set, used for utilization bar
  dueDate?: string; // optional; day of month 1–31 (e.g. "15")
}
