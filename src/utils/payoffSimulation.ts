import type { CreditCard } from '../types';

export type CardPayoffResult = {
  cardId: string;
  cardName: string;
  startBalance: number;
  interestPaid: number;
  monthPaidOff: number;
};

export type PayoffDetailedResult = {
  months: number;
  totalInterest: number;
  totalPaid: number;
  cardResults: CardPayoffResult[];
};

/** Simulate payoff with a fixed total monthly payment (extra toward highest APR first). */
export function simulatePayoff(
  cards: CreditCard[],
  totalBalance: number,
  totalMonthlyPayment: number
): { months: number; totalInterest: number } | null {
  if (cards.length === 0 || totalBalance <= 0 || totalMonthlyPayment <= 0) return null;
  const monthlyRate = (c: CreditCard) => c.interestRate / 100 / 12;
  const copy = cards.map(c => ({ ...c, balance: c.balance }));
  let months = 0;
  let totalInterest = 0;
  const maxMonths = 600;
  while (months < maxMonths) {
    for (const card of copy) {
      if (card.balance <= 0) continue;
      const interest = card.balance * monthlyRate(card);
      totalInterest += interest;
      card.balance += interest;
    }
    let remaining = totalMonthlyPayment;
    for (const card of copy) {
      if (card.balance <= 0) continue;
      const pay = Math.min(card.minPayment, card.balance);
      card.balance -= pay;
      remaining -= pay;
    }
    while (remaining > 0.01) {
      const withBalance = copy.filter(c => c.balance > 0.01).sort((a, b) => b.interestRate - a.interestRate);
      if (withBalance.length === 0) break;
      const target = withBalance[0];
      const pay = Math.min(remaining, target.balance);
      target.balance -= pay;
      remaining -= pay;
      if (target.balance < 0.01) target.balance = 0;
    }
    for (const card of copy) {
      if (card.balance < 0.01) card.balance = 0;
    }
    months++;
    if (copy.every(c => c.balance <= 0)) break;
  }
  return { months, totalInterest };
}

/** Avalanche with per-card breakdown (extra to highest APR first). */
export function simulatePayoffDetailed(
  cards: CreditCard[],
  totalBalance: number,
  totalMonthlyPayment: number
): PayoffDetailedResult | null {
  if (cards.length === 0 || totalBalance <= 0 || totalMonthlyPayment <= 0) return null;
  const monthlyRate = (c: CreditCard) => c.interestRate / 100 / 12;
  const copy = cards.map(c => ({ ...c, balance: c.balance }));
  const cardResults: CardPayoffResult[] = cards.map(c => ({
    cardId: c.id,
    cardName: c.name,
    startBalance: c.balance,
    interestPaid: 0,
    monthPaidOff: -1
  }));
  const resultById = new Map(cardResults.map(r => [r.cardId, r]));
  let months = 0;
  let totalInterest = 0;
  const maxMonths = 600;
  while (months < maxMonths) {
    for (const card of copy) {
      if (card.balance <= 0) continue;
      const interest = card.balance * monthlyRate(card);
      totalInterest += interest;
      const res = resultById.get(card.id)!;
      res.interestPaid += interest;
      card.balance += interest;
    }
    let remaining = totalMonthlyPayment;
    for (const card of copy) {
      if (card.balance <= 0) continue;
      const pay = Math.min(card.minPayment, card.balance);
      card.balance -= pay;
      remaining -= pay;
    }
    while (remaining > 0.01) {
      const withBalance = copy.filter(c => c.balance > 0.01).sort((a, b) => b.interestRate - a.interestRate);
      if (withBalance.length === 0) break;
      const target = withBalance[0];
      const pay = Math.min(remaining, target.balance);
      target.balance -= pay;
      remaining -= pay;
      if (target.balance < 0.01) target.balance = 0;
    }
    months++;
    for (const card of copy) {
      if (card.balance < 0.01) card.balance = 0;
      if (card.balance <= 0) {
        const res = resultById.get(card.id)!;
        if (res.monthPaidOff === -1) res.monthPaidOff = months;
      }
    }
    if (copy.every(c => c.balance <= 0)) break;
  }
  const totalPaid = totalBalance + totalInterest;
  return { months, totalInterest, totalPaid, cardResults };
}

/** Snowball: extra payment toward lowest balance first. */
export function simulatePayoffSnowball(
  cards: CreditCard[],
  totalBalance: number,
  totalMonthlyPayment: number
): { months: number; totalInterest: number } | null {
  if (cards.length === 0 || totalBalance <= 0 || totalMonthlyPayment <= 0) return null;
  const monthlyRate = (c: CreditCard) => c.interestRate / 100 / 12;
  const copy = cards.map(c => ({ ...c, balance: c.balance }));
  let months = 0;
  let totalInterest = 0;
  const maxMonths = 600;
  while (months < maxMonths) {
    for (const card of copy) {
      if (card.balance <= 0) continue;
      const interest = card.balance * monthlyRate(card);
      totalInterest += interest;
      card.balance += interest;
    }
    let remaining = totalMonthlyPayment;
    for (const card of copy) {
      if (card.balance <= 0) continue;
      const pay = Math.min(card.minPayment, card.balance);
      card.balance -= pay;
      remaining -= pay;
    }
    while (remaining > 0.01) {
      const withBalance = copy.filter(c => c.balance > 0.01).sort((a, b) => a.balance - b.balance);
      if (withBalance.length === 0) break;
      const target = withBalance[0];
      const pay = Math.min(remaining, target.balance);
      target.balance -= pay;
      remaining -= pay;
      if (target.balance < 0.01) target.balance = 0;
    }
    for (const card of copy) {
      if (card.balance < 0.01) card.balance = 0;
    }
    months++;
    if (copy.every(c => c.balance <= 0)) break;
  }
  return { months, totalInterest };
}

/** Snowball with per-card breakdown (extra to lowest balance first). */
export function simulatePayoffSnowballDetailed(
  cards: CreditCard[],
  totalBalance: number,
  totalMonthlyPayment: number
): PayoffDetailedResult | null {
  if (cards.length === 0 || totalBalance <= 0 || totalMonthlyPayment <= 0) return null;
  const monthlyRate = (c: CreditCard) => c.interestRate / 100 / 12;
  const copy = cards.map(c => ({ ...c, balance: c.balance }));
  const cardResults: CardPayoffResult[] = cards.map(c => ({
    cardId: c.id,
    cardName: c.name,
    startBalance: c.balance,
    interestPaid: 0,
    monthPaidOff: -1
  }));
  const resultById = new Map(cardResults.map(r => [r.cardId, r]));
  let months = 0;
  let totalInterest = 0;
  const maxMonths = 600;
  while (months < maxMonths) {
    for (const card of copy) {
      if (card.balance <= 0) continue;
      const interest = card.balance * monthlyRate(card);
      totalInterest += interest;
      const res = resultById.get(card.id)!;
      res.interestPaid += interest;
      card.balance += interest;
    }
    let remaining = totalMonthlyPayment;
    for (const card of copy) {
      if (card.balance <= 0) continue;
      const pay = Math.min(card.minPayment, card.balance);
      card.balance -= pay;
      remaining -= pay;
    }
    while (remaining > 0.01) {
      const withBalance = copy.filter(c => c.balance > 0.01).sort((a, b) => a.balance - b.balance);
      if (withBalance.length === 0) break;
      const target = withBalance[0];
      const pay = Math.min(remaining, target.balance);
      target.balance -= pay;
      remaining -= pay;
      if (target.balance < 0.01) target.balance = 0;
    }
    months++;
    for (const card of copy) {
      if (card.balance < 0.01) card.balance = 0;
      if (card.balance <= 0) {
        const res = resultById.get(card.id)!;
        if (res.monthPaidOff === -1) res.monthPaidOff = months;
      }
    }
    if (copy.every(c => c.balance <= 0)) break;
  }
  const totalPaid = totalBalance + totalInterest;
  return { months, totalInterest, totalPaid, cardResults };
}

/** Single-card payoff: pay a fixed amount per month until balance is 0. */
export function simulatePayoffSingleCard(
  card: CreditCard,
  monthlyPayment: number
): { months: number; totalInterest: number } | null {
  if (card.balance <= 0 || monthlyPayment <= 0) return null;
  const monthlyRate = card.interestRate / 100 / 12;
  let balance = card.balance;
  let months = 0;
  let totalInterest = 0;
  const maxMonths = 600;
  while (months < maxMonths && balance > 0.01) {
    const interest = balance * monthlyRate;
    totalInterest += interest;
    balance += interest;
    const pay = Math.min(monthlyPayment, balance);
    balance -= pay;
    if (balance < 0.01) balance = 0;
    months++;
  }
  return { months, totalInterest };
}

export function formatPayoffMonths(months: number): string {
  if (months < 12) return `${months} mo`;
  const y = Math.floor(months / 12);
  const m = months % 12;
  return m ? `${y} yr ${m} mo` : `${y} yr`;
}

export function formatPayoffDate(months: number): string {
  const d = new Date();
  d.setMonth(d.getMonth() + months);
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}
