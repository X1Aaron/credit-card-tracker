import { useState, useMemo } from 'react';
import type { CreditCard } from '../../../types';
import './PaymentCalendar.css';

const AMOUNT_FORMAT: Intl.NumberFormatOptions = { minimumFractionDigits: 2, maximumFractionDigits: 2 };

interface PaymentCalendarProps {
  creditCards: CreditCard[];
}

function getDueDay(card: CreditCard): number | null {
  if (!card.dueDate) return null;
  const d = parseInt(card.dueDate, 10);
  return d >= 1 && d <= 31 ? d : null;
}

/** Cards with a due date on this day of month (for a given month; day must be valid for that month) */
function cardsDueOnDay(cards: CreditCard[], year: number, month: number, day: number): CreditCard[] {
  const lastDay = new Date(year, month, 0).getDate();
  if (day < 1 || day > lastDay) return [];
  return cards.filter((card) => getDueDay(card) === day);
}

export function PaymentCalendar({ creditCards }: PaymentCalendarProps) {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  const { weekDays, weeks } = useMemo(() => {
    const first = new Date(viewYear, viewMonth, 1);
    const last = new Date(viewYear, viewMonth + 1, 0);
    const firstWeekday = first.getDay();
    const lastDay = last.getDate();
    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const weeks: (number | null)[][] = [];
    let week: (number | null)[] = [];
    for (let i = 0; i < firstWeekday; i++) week.push(null);
    for (let d = 1; d <= lastDay; d++) {
      week.push(d);
      if (week.length === 7) {
        weeks.push(week);
        week = [];
      }
    }
    if (week.length) {
      while (week.length < 7) week.push(null);
      weeks.push(week);
    }
    return { weekDays, weeks };
  }, [viewYear, viewMonth]);

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else setViewMonth((m) => m - 1);
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else setViewMonth((m) => m + 1);
  };

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="payment-calendar summary-panel">
      <div className="payment-calendar-header">
        <h3 className="summary-panel-title">Payment Calendar</h3>
        <div className="payment-calendar-nav">
          <button type="button" className="payment-calendar-nav-btn" onClick={prevMonth} aria-label="Previous month">
            ‹
          </button>
          <span className="payment-calendar-month-label" aria-live="polite">
            {monthLabel}
          </span>
          <button type="button" className="payment-calendar-nav-btn" onClick={nextMonth} aria-label="Next month">
            ›
          </button>
        </div>
      </div>
      <div className="payment-calendar-grid-wrap">
        <table className="payment-calendar-grid" role="grid" aria-label={`Calendar for ${monthLabel}`}>
          <thead>
            <tr>
              {weekDays.map((d) => (
                <th key={d} scope="col" className="payment-calendar-day-name">
                  {d}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((row, wi) => (
              <tr key={wi}>
                {row.map((day, di) => {
                  if (day === null) {
                    return <td key={di} className="payment-calendar-cell payment-calendar-cell--empty" />;
                  }
                  const dueCards = cardsDueOnDay(creditCards, viewYear, viewMonth, day);
                  const hasDue = dueCards.length > 0;
                  const isToday =
                    today.getDate() === day &&
                    today.getMonth() === viewMonth &&
                    today.getFullYear() === viewYear;
                  return (
                    <td
                      key={di}
                      className={`payment-calendar-cell ${hasDue ? 'payment-calendar-cell--has-due' : ''} ${isToday ? 'payment-calendar-cell--today' : ''}`}
                      data-day={day}
                    >
                      <span className="payment-calendar-day-inner">
                        {day}
                        {hasDue && <span className="payment-calendar-dot" aria-hidden />}
                      </span>
                      {/* Accessible tooltip on hover (CSS can show it) */}
                      {hasDue && (
                        <div className="payment-calendar-tooltip" role="tooltip">
                          <div className="payment-calendar-tooltip-title">Payments due</div>
                          <ul className="payment-calendar-tooltip-list">
                            {dueCards.map((c) => (
                              <li key={c.id}>
                                {c.name}: ${c.minPayment.toLocaleString('en-US', AMOUNT_FORMAT)}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
