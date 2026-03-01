import { useMemo } from 'react';
import type { CreditCard } from '../../../types';
import './PaymentsDueThisWeek.css';

const AMOUNT_FORMAT: Intl.NumberFormatOptions = { minimumFractionDigits: 2, maximumFractionDigits: 2 };

interface PaymentsDueThisWeekProps {
  creditCards: CreditCard[];
}

/** Sunday 00:00 and Saturday 23:59:59.999 of the week containing d */
function getWeekBounds(d: Date): [Date, Date] {
  const day = d.getDay();
  const start = new Date(d);
  start.setDate(d.getDate() - day);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  return [start, end];
}

/** Return the date in the week when this card is due, or null if not due this week */
function dueDateInWeek(card: CreditCard, weekStart: Date, weekEnd: Date): Date | null {
  const dueDay = card.dueDate ? parseInt(card.dueDate, 10) : NaN;
  if (!Number.isFinite(dueDay) || dueDay < 1 || dueDay > 31) return null;
  const walk = new Date(weekStart);
  while (walk <= weekEnd) {
    if (walk.getDate() === dueDay) return new Date(walk);
    walk.setDate(walk.getDate() + 1);
  }
  return null;
}

export function PaymentsDueThisWeek({ creditCards }: PaymentsDueThisWeekProps) {
  const { weekLabel, dueItems } = useMemo(() => {
    const now = new Date();
    const [weekStart, weekEnd] = getWeekBounds(now);
    const weekLabel = `${weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} – ${weekEnd.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
    const items: { card: CreditCard; date: Date }[] = [];
    for (const card of creditCards) {
      const date = dueDateInWeek(card, weekStart, weekEnd);
      if (date) items.push({ card, date });
    }
    items.sort((a, b) => a.date.getTime() - b.date.getTime());
    return { weekLabel, dueItems: items };
  }, [creditCards]);

  return (
    <div className="payments-due-week summary-panel">
      <h3 className="summary-panel-title">Payments Due This Week</h3>
      <p className="payments-due-week-range" aria-live="polite">
        {weekLabel}
      </p>
      {dueItems.length === 0 ? (
        <p className="payments-due-week-empty">No payments due this week.</p>
      ) : (
        <ul className="payments-due-week-list" aria-label="Payments due this week">
          {dueItems.map(({ card, date }) => (
            <li key={card.id} className="payments-due-week-item">
              <span className="payments-due-week-date">
                {date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
              </span>
              <span className="payments-due-week-name">{card.name}</span>
              <span className="payments-due-week-amount">
                ${card.minPayment.toLocaleString('en-US', AMOUNT_FORMAT)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
