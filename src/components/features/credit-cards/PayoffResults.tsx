import { CreditCard } from '../../../types';

const AMOUNT_FORMAT: Intl.NumberFormatOptions = { minimumFractionDigits: 2, maximumFractionDigits: 2 };

interface PayoffResultsProps {
  card: CreditCard;
  customPayment: number;
  minPaymentResult: { months: number; totalInterest: number; totalPaid: number };
  customPaymentResult: { months: number; totalInterest: number; totalPaid: number };
  savings: number;
}

export function PayoffResults({
  card,
  customPayment,
  minPaymentResult,
  customPaymentResult,
  savings
}: PayoffResultsProps) {
  return (
    <div className="generator-results">
      <div className="results-header">
        <h4>Payoff Results</h4>
      </div>
      <div className="results-summary">
        <div className="summary-item">
          <div className="summary-label">Months to Payoff</div>
          <div className="summary-value months">{customPaymentResult.months}</div>
        </div>
        <div className="summary-item">
          <div className="summary-label">Total Interest</div>
          <div className="summary-value interest">${customPaymentResult.totalInterest.toLocaleString('en-US', AMOUNT_FORMAT)}</div>
        </div>
        <div className="summary-item">
          <div className="summary-label">Total Paid</div>
          <div className="summary-value total">${customPaymentResult.totalPaid.toLocaleString('en-US', AMOUNT_FORMAT)}</div>
        </div>
        {savings > 0 && (
          <div className="summary-item">
            <div className="summary-label">Interest Saved</div>
            <div className="summary-value savings">${savings.toLocaleString('en-US', AMOUNT_FORMAT)}</div>
          </div>
        )}
      </div>
      <div className="comparison-section">
        <h4 className="comparison-title">Comparison</h4>
        <div className="comparison-grid">
          <div className="comparison-card minimum">
            <div className="comparison-header">
              <div className="comparison-title-card">Minimum Payment</div>
              <div className="comparison-payment">${card.minPayment.toLocaleString('en-US', AMOUNT_FORMAT)}</div>
            </div>
            <div className="comparison-details">
              <div className="comparison-row">
                <span className="comparison-label">Months</span>
                <span className="comparison-value">{minPaymentResult.months}</span>
              </div>
              <div className="comparison-row">
                <span className="comparison-label">Total Interest</span>
                <span className="comparison-value">${minPaymentResult.totalInterest.toLocaleString('en-US', AMOUNT_FORMAT)}</span>
              </div>
              <div className="comparison-row">
                <span className="comparison-label">Total Paid</span>
                <span className="comparison-value">${minPaymentResult.totalPaid.toLocaleString('en-US', AMOUNT_FORMAT)}</span>
              </div>
            </div>
          </div>
          <div className="comparison-card custom">
            <div className="comparison-header">
              <div className="comparison-title-card">Custom Payment</div>
              <div className="comparison-payment">${customPayment.toLocaleString('en-US', AMOUNT_FORMAT)}</div>
            </div>
            <div className="comparison-details">
              <div className="comparison-row">
                <span className="comparison-label">Months</span>
                <span className="comparison-value">{customPaymentResult.months}</span>
              </div>
              <div className="comparison-row">
                <span className="comparison-label">Total Interest</span>
                <span className="comparison-value">${customPaymentResult.totalInterest.toLocaleString('en-US', AMOUNT_FORMAT)}</span>
              </div>
              <div className="comparison-row">
                <span className="comparison-label">Total Paid</span>
                <span className="comparison-value">${customPaymentResult.totalPaid.toLocaleString('en-US', AMOUNT_FORMAT)}</span>
              </div>
            </div>
            {savings > 0 && (
              <div className="comparison-savings">
                {`Save $${savings.toLocaleString('en-US', AMOUNT_FORMAT)} in interest!`}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
