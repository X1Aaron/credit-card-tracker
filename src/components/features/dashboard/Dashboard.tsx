import { useMemo } from 'react';
import type { CreditCard } from '../../../types';
import { PaymentCalendar } from './PaymentCalendar';
import { PaymentsDueThisWeek } from './PaymentsDueThisWeek';
import './Dashboard.css';

const AMOUNT_FORMAT: Intl.NumberFormatOptions = { minimumFractionDigits: 2, maximumFractionDigits: 2 };

interface DashboardProps {
  creditCards: CreditCard[];
}

export function Dashboard({ creditCards }: DashboardProps) {
  const totalBalance = creditCards.reduce((sum, card) => sum + card.balance, 0);
  const totalMinPayments = creditCards.reduce((sum, card) => sum + card.minPayment, 0);
  const totalCreditLimit = creditCards.reduce((sum, card) => sum + (card.creditLimit ?? 0), 0);
  const overallUtilization = totalCreditLimit > 0 ? Math.round((totalBalance / totalCreditLimit) * 100) : null;

  const chartData = useMemo(() => {
    const sorted = [...creditCards].sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
    const maxBalance = Math.max(1, ...sorted.map(c => c.balance));
    return sorted.map(card => ({
      ...card,
      barPct: maxBalance > 0 ? (card.balance / maxBalance) * 100 : 0
    }));
  }, [creditCards]);

  return (
    <div className="dashboard-page">
      <div className="summary-panel dashboard-overview">
        <h3 className="summary-panel-title">Overview</h3>
        <div className="summary-cards">
          <div className="summary-card">
            <div className="summary-label">Cards</div>
            <div className="summary-value">{creditCards.length}</div>
          </div>
          <div className="summary-card">
            <div className="summary-label">Monthly Payments</div>
            <div className="summary-value">${totalMinPayments.toLocaleString('en-US', AMOUNT_FORMAT)}</div>
          </div>
          <div className="summary-card">
            <div className="summary-label">Total Balance</div>
            <div className="summary-value balance">${totalBalance.toLocaleString('en-US', AMOUNT_FORMAT)}</div>
          </div>
        </div>
        <div className="overview-utilization">
          <div className="total-utilization-header">
            <span className="total-utilization-label">Total Utilization</span>
            {totalCreditLimit > 0 ? (
              <span className="total-utilization-value">
                {overallUtilization}% used — ${totalBalance.toLocaleString('en-US', AMOUNT_FORMAT)} / ${totalCreditLimit.toLocaleString('en-US', AMOUNT_FORMAT)}
              </span>
            ) : (
              <span className="total-utilization-empty">Add credit limits to cards to see utilization.</span>
            )}
          </div>
          <div className="total-utilization-track">
            {totalCreditLimit > 0 ? (
              <div
                className="total-utilization-fill"
                style={{ width: `${Math.min(overallUtilization ?? 0, 100)}%` }}
              />
            ) : (
              <div className="total-utilization-fill total-utilization-fill--empty" style={{ width: '0%' }} />
            )}
          </div>
        </div>
      </div>

      <div className="dashboard-widgets-row">
        <PaymentsDueThisWeek creditCards={creditCards} />
        <PaymentCalendar creditCards={creditCards} />
      </div>

      {creditCards.length > 0 && (
        <div className="summary-panel dashboard-chart-panel">
          <h3 className="summary-panel-title">Balance By Card</h3>
          <div className="dashboard-bar-chart" role="img" aria-label="Bar chart of balance per credit card">
            {chartData.map((card) => (
              <div key={card.id} className="dashboard-bar-row">
                <div className="dashboard-bar-label" title={card.name}>
                  {card.name}
                </div>
                <div className="dashboard-bar-track">
                  <div
                    className="dashboard-bar-fill"
                    style={{ width: `${card.barPct}%` }}
                  />
                </div>
                <div className="dashboard-bar-value">
                  ${card.balance.toLocaleString('en-US', AMOUNT_FORMAT)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
