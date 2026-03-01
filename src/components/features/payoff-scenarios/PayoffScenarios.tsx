import { useState, useMemo } from 'react';
import type { CreditCard } from '../../../types';
import {
  simulatePayoffSingleCard,
  simulatePayoffDetailed,
  simulatePayoffSnowballDetailed,
  formatPayoffMonths,
  formatPayoffDate,
  type PayoffDetailedResult,
  type CardPayoffResult,
} from '../../../utils/payoffSimulation';
import './PayoffScenarios.css';

const AMOUNT_FORMAT: Intl.NumberFormatOptions = { minimumFractionDigits: 2, maximumFractionDigits: 2 };

interface PayoffScenariosProps {
  creditCards: CreditCard[];
}

export function PayoffScenarios({ creditCards }: PayoffScenariosProps) {
  const [viewMode, setViewMode] = useState<'single' | 'all'>('all');
  const [strategy, setStrategy] = useState<'avalanche' | 'snowball'>('avalanche');
  const [selectedCardId, setSelectedCardId] = useState<string>('');
  const [monthlyPaymentInput, setMonthlyPaymentInput] = useState<string>('');

  const cardsWithBalance = creditCards.filter(c => c.balance > 0);
  const selectedCard = selectedCardId ? creditCards.find(c => c.id === selectedCardId) ?? null : null;
  const totalBalance = creditCards.reduce((sum, c) => sum + c.balance, 0);
  const totalMinPayments = creditCards.reduce((sum, c) => sum + c.minPayment, 0);

  const roundTo25 = (n: number) => Math.round(n / 25) * 25;
  const roundUp25 = (n: number) => Math.ceil(n / 25) * 25;

  const paymentBounds = useMemo(() => {
    if (viewMode === 'single' && selectedCard) {
      const min = roundUp25(selectedCard.minPayment);
      const max = roundUp25(Math.max(selectedCard.balance * 1.5, selectedCard.minPayment + 800));
      return { min, max, step: 25 };
    }
    const min = roundUp25(totalMinPayments);
    const max = roundUp25(totalMinPayments + 1500);
    return { min, max, step: 25 };
  }, [viewMode, selectedCard, totalMinPayments]);
  const defaultPaymentRaw = viewMode === 'single' && selectedCard
    ? selectedCard.minPayment
    : totalMinPayments;
  const defaultPayment = roundTo25(defaultPaymentRaw);
  const paymentFromInput = useMemo(() => {
    const raw = monthlyPaymentInput.trim();
    if (raw === '') return defaultPayment;
    const n = parseFloat(raw.replace(/[$,]/g, ''));
    return Number.isFinite(n) ? roundTo25(Math.max(0, n)) : defaultPayment;
  }, [monthlyPaymentInput, defaultPayment]);
  const monthlyPayment = roundTo25(Math.min(paymentBounds.max, Math.max(paymentBounds.min, paymentFromInput)));

  const singleResult = useMemo(() => {
    if (viewMode !== 'single' || !selectedCard || selectedCard.balance <= 0) return null;
    return simulatePayoffSingleCard(selectedCard, monthlyPayment);
  }, [viewMode, selectedCard, monthlyPayment]);

  const allResult = useMemo((): PayoffDetailedResult | null => {
    if (viewMode !== 'all' || cardsWithBalance.length === 0 || totalBalance <= 0 || monthlyPayment <= 0) return null;
    return strategy === 'avalanche'
      ? simulatePayoffDetailed(creditCards, totalBalance, monthlyPayment)
      : simulatePayoffSnowballDetailed(creditCards, totalBalance, monthlyPayment);
  }, [viewMode, strategy, creditCards, totalBalance, monthlyPayment, cardsWithBalance.length]);

  const singleCardResults: CardPayoffResult[] = useMemo(() => {
    if (!selectedCard || !singleResult) return [];
    return [{
      cardId: selectedCard.id,
      cardName: selectedCard.name,
      startBalance: selectedCard.balance,
      interestPaid: singleResult.totalInterest,
      monthPaidOff: singleResult.months,
    }];
  }, [selectedCard, singleResult]);

  const displayResult = viewMode === 'single' ? singleResult : allResult;
  const displayCardResults = viewMode === 'single' ? singleCardResults : (allResult?.cardResults ?? []);
  const sortedCardResults = [...displayCardResults].sort((a, b) => a.monthPaidOff - b.monthPaidOff);
  const totalMonths = displayResult && 'months' in displayResult ? displayResult.months : singleResult?.months ?? 0;
  const totalInterest = displayResult && 'totalInterest' in displayResult ? displayResult.totalInterest : singleResult?.totalInterest ?? 0;
  const totalPaid = viewMode === 'all' && allResult ? allResult.totalPaid : (singleResult && selectedCard ? selectedCard.balance + singleResult.totalInterest : 0);

  const hasBalance = viewMode === 'single' ? (selectedCard?.balance ?? 0) > 0 : totalBalance > 0;

  return (
    <div className="payoff-page">
      <div className="payoff-page-header">
        <h2 className="payoff-page-title">Payoff Simulator</h2>
      </div>

      <div className="summary-panel payoff-controls-panel">
        <div className="payoff-mode-row">
          <div className="view-mode-tabs" role="tablist" aria-label="Simulator mode">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'all'}
              className={`view-mode-tab ${viewMode === 'all' ? 'view-mode-tab--active' : ''}`}
              onClick={() => { setViewMode('all'); setMonthlyPaymentInput(''); }}
            >
              All cards
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'single'}
              className={`view-mode-tab ${viewMode === 'single' ? 'view-mode-tab--active' : ''}`}
              onClick={() => { setViewMode('single'); setMonthlyPaymentInput(''); }}
            >
              One card
            </button>
          </div>
        </div>

        {viewMode === 'all' && (
          <div className="payoff-strategy-row">
            <span className="payoff-label">Strategy</span>
            <div className="view-mode-tabs payoff-strategy-tabs" role="group">
              <button
                type="button"
                className={`view-mode-tab ${strategy === 'avalanche' ? 'view-mode-tab--active' : ''}`}
                onClick={() => setStrategy('avalanche')}
              >
                Avalanche
              </button>
              <button
                type="button"
                className={`view-mode-tab ${strategy === 'snowball' ? 'view-mode-tab--active' : ''}`}
                onClick={() => setStrategy('snowball')}
              >
                Snowball
              </button>
            </div>
            <p className="payoff-hint">
              {strategy === 'avalanche'
                ? 'Extra money to highest APR first (saves the most interest).'
                : 'Extra money to lowest balance first (quick wins).'}
            </p>
          </div>
        )}

        {viewMode === 'single' && (
          <div className="payoff-card-select-row">
            <label className="payoff-label" htmlFor="payoff-card-select">Card</label>
            <select
              id="payoff-card-select"
              className="payoff-select"
              value={selectedCardId}
              onChange={(e) => {
                setSelectedCardId(e.target.value);
                setMonthlyPaymentInput('');
              }}
            >
              <option value="">Choose a card…</option>
              {cardsWithBalance.map((card) => (
                <option key={card.id} value={card.id}>
                  {card.name} {card.lastFour ? `••${card.lastFour}` : ''} — ${card.balance.toLocaleString('en-US', AMOUNT_FORMAT)}
                </option>
              ))}
            </select>
          </div>
        )}

        {hasBalance && (
          <div className="payoff-payment-row">
            <label className="payoff-label" htmlFor="payoff-payment-slider">
              {viewMode === 'all' ? 'Total monthly payment' : 'Monthly payment toward this card'}
            </label>
            <div className="payoff-payment-controls">
              <input
                id="payoff-payment-slider"
                type="range"
                className="payoff-slider"
                min={paymentBounds.min}
                max={paymentBounds.max}
                step={paymentBounds.step}
                value={monthlyPayment}
                onChange={(e) => setMonthlyPaymentInput(e.target.value)}
                aria-valuemin={paymentBounds.min}
                aria-valuemax={paymentBounds.max}
                aria-valuenow={monthlyPayment}
                aria-label="Monthly payment"
              />
              <div className="payoff-payment-input-wrap">
                <span className="payoff-currency">$</span>
                <input
                  type="text"
                  className="payoff-payment-input"
                  value={monthlyPaymentInput || monthlyPayment.toFixed(0)}
                  onChange={(e) => setMonthlyPaymentInput(e.target.value)}
                  onBlur={() => {
                    const n = parseFloat(monthlyPaymentInput.replace(/[$,]/g, ''));
                    if (!Number.isFinite(n)) setMonthlyPaymentInput('');
                  }}
                  aria-label="Monthly payment amount"
                />
                <span className="payoff-per-mo">/mo</span>
              </div>
            </div>
            <p className="payoff-hint">
              {viewMode === 'all'
                ? `Minimum total: $${roundTo25(totalMinPayments).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}/mo (in $25 increments)`
                : selectedCard
                  ? `Card minimum: $${roundTo25(selectedCard.minPayment).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}/mo (in $25 increments)`
                  : ''}
            </p>
          </div>
        )}
      </div>

      {!hasBalance && (
        <div className="summary-panel payoff-empty-state">
          <p className="payoff-empty-text">
            {viewMode === 'single'
              ? 'Select a card with a balance, or add cards on the main page.'
              : 'Add cards with a balance on the main page to run the simulator.'}
          </p>
        </div>
      )}

      {hasBalance && displayResult && (
        <>
          <section className="summary-panel payoff-summary-section" aria-labelledby="payoff-summary-heading">
            <h3 id="payoff-summary-heading" className="summary-panel-title">Summary</h3>
            <div className="summary-cards payoff-summary-cards">
              <div className="summary-card">
                <span className="summary-label">Time to payoff</span>
                <span className="summary-value">{formatPayoffMonths(totalMonths)}</span>
              </div>
              <div className="summary-card">
                <span className="summary-label">Payoff by</span>
                <span className="summary-value">{formatPayoffDate(totalMonths)}</span>
              </div>
              <div className="summary-card">
                <span className="summary-label">Total interest</span>
                <span className="summary-value balance">${totalInterest.toLocaleString('en-US', AMOUNT_FORMAT)}</span>
              </div>
              <div className="summary-card">
                <span className="summary-label">Total paid</span>
                <span className="summary-value">${totalPaid.toLocaleString('en-US', AMOUNT_FORMAT)}</span>
              </div>
            </div>
          </section>

          {sortedCardResults.length > 0 && (
            <section className="summary-panel payoff-table-section" aria-labelledby="payoff-table-heading">
              <h3 id="payoff-table-heading" className="summary-panel-title">
                {viewMode === 'single' ? 'Card result' : 'Payoff order by card'}
              </h3>
              <div className="cards-table-wrap">
                <table className="cards-table payoff-results-table" aria-label="Payoff by card">
                  <thead>
                    <tr>
                      {viewMode === 'all' && <th scope="col">Order</th>}
                      <th scope="col">Card</th>
                      {viewMode === 'all' && <th scope="col">APR</th>}
                      <th scope="col">Start balance</th>
                      <th scope="col">Interest paid</th>
                      <th scope="col">Paid off in</th>
                      <th scope="col">Payoff date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedCardResults.map((row, index) => (
                      <tr key={row.cardId}>
                        {viewMode === 'all' && (
                          <td className="cards-table-cell">{index + 1}</td>
                        )}
                        <td className="cards-table-cell cards-table-cell--name">{row.cardName}</td>
                        {viewMode === 'all' && (
                          <td className="cards-table-cell">
                            {creditCards.find(c => c.id === row.cardId)?.interestRate ?? '—'}%
                          </td>
                        )}
                        <td className="cards-table-cell">
                          ${row.startBalance.toLocaleString('en-US', AMOUNT_FORMAT)}
                        </td>
                        <td className="cards-table-cell cards-table-cell--balance">
                          ${row.interestPaid.toLocaleString('en-US', AMOUNT_FORMAT)}
                        </td>
                        <td className="cards-table-cell">
                          {row.monthPaidOff > 0 ? formatPayoffMonths(row.monthPaidOff) : '—'}
                        </td>
                        <td className="cards-table-cell">
                          {row.monthPaidOff > 0 ? formatPayoffDate(row.monthPaidOff) : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
