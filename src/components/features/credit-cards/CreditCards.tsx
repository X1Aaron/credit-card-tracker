import { useState, useRef } from 'react';
import { CreditCard } from '../../../types';
import { simulatePayoffSingleCard, formatPayoffDate } from '../../../utils/payoffSimulation';
import './CreditCards.css';

const AMOUNT_FORMAT: Intl.NumberFormatOptions = { minimumFractionDigits: 2, maximumFractionDigits: 2 };

export interface ExportData {
  creditCards: CreditCard[];
  exportedAt: string;
}

interface CreditCardsProps {
  creditCards: CreditCard[];
  setCreditCards: (cards: CreditCard[]) => void;
}

export function CreditCards({ creditCards, setCreditCards }: CreditCardsProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingCard, setEditingCard] = useState<CreditCard | null>(null);
  type CardSortOption =
    | 'dueDate' | 'dueDateDesc'
    | 'balanceDesc' | 'balanceAsc'
    | 'aprDesc' | 'aprAsc'
    | 'nameAsc' | 'nameDesc'
    | 'minPaymentDesc' | 'minPaymentAsc';
  const [sortBy, setSortBy] = useState<CardSortOption>('nameAsc');
  const importInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    name: '',
    balance: '',
    interestRate: '',
    minPayment: '',
    lastFour: '',
    creditLimit: '',
    dueDate: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = formData.dueDate.trim();
    const dayNum = raw === '' ? undefined : parseInt(raw, 10);
    const due = dayNum >= 1 && dayNum <= 31 ? String(dayNum) : undefined;
    const minPaymentRaw = parseFloat(formData.minPayment);
    const minPaymentRounded = Math.round((Number.isFinite(minPaymentRaw) ? minPaymentRaw : 0) / 25) * 25;
    const newCard: CreditCard = {
      id: editingCard?.id || Date.now().toString(),
      name: formData.name,
      balance: parseFloat(formData.balance),
      interestRate: parseFloat(formData.interestRate),
      minPayment: Math.max(0, minPaymentRounded),
      lastFour: formData.lastFour.replace(/\D/g, '').slice(0, 4) || undefined,
      creditLimit: formData.creditLimit ? parseFloat(formData.creditLimit) : undefined,
      dueDate: due
    };

    if (editingCard) {
      setCreditCards(creditCards.map(card => card.id === editingCard.id ? newCard : card));
    } else {
      setCreditCards([...creditCards, newCard]);
    }

    setFormData({ name: '', balance: '', interestRate: '', minPayment: '', lastFour: '', creditLimit: '', dueDate: '' });
    setShowAddForm(false);
    setEditingCard(null);
  };

  const handleEdit = (card: CreditCard) => {
    let dueDay = card.dueDate ?? '';
    if (dueDay && dueDay.length > 2) {
      const parsed = new Date(dueDay + 'T12:00:00');
      if (!isNaN(parsed.getTime())) dueDay = String(parsed.getDate());
    }
    const minPaymentRounded = Math.round(card.minPayment / 25) * 25;
    setFormData({
      name: card.name,
      balance: card.balance.toString(),
      interestRate: card.interestRate.toString(),
      minPayment: minPaymentRounded.toString(),
      lastFour: card.lastFour ?? '',
      creditLimit: card.creditLimit != null ? card.creditLimit.toString() : '',
      dueDate: dueDay
    });
    setEditingCard(card);
    setShowAddForm(true);
  };

  const handleDelete = (cardId: string) => {
    setCreditCards(creditCards.filter(card => card.id !== cardId));
    setShowAddForm(false);
    setEditingCard(null);
    setFormData({ name: '', balance: '', interestRate: '', minPayment: '', lastFour: '', creditLimit: '', dueDate: '' });
  };

  function getMinPayoffDate(card: CreditCard): string | null {
    if (card.balance <= 0) return null;
    const result = simulatePayoffSingleCard(card, card.minPayment);
    return result ? formatPayoffDate(result.months) : null;
  }

  function getPayoffMonths(card: CreditCard): number | null {
    if (card.balance <= 0) return null;
    const result = simulatePayoffSingleCard(card, card.minPayment);
    return result ? result.months : null;
  }

  /** Cycle sort when clicking a table column: primary ↔ secondary */
  const tableSortCycles: Record<string, [CardSortOption, CardSortOption]> = {
    name: ['nameAsc', 'nameDesc'],
    balance: ['balanceDesc', 'balanceAsc'],
    minPayment: ['minPaymentDesc', 'minPaymentAsc'],
    due: ['dueDate', 'dueDateDesc'],
    apr: ['aprDesc', 'aprAsc']
  };

  function handleTableSort(column: keyof typeof tableSortCycles) {
    const [primary, secondary] = tableSortCycles[column];
    setSortBy(sortBy === primary ? secondary : primary);
  }

  function getTableSortDirection(column: keyof typeof tableSortCycles): 'asc' | 'desc' | null {
    const [primary, secondary] = tableSortCycles[column];
    if (sortBy === primary) return primary === 'dueDate' ? 'asc' : primary.endsWith('Asc') ? 'asc' : 'desc';
    if (sortBy === secondary) return secondary === 'dueDate' ? 'asc' : secondary.endsWith('Asc') ? 'asc' : 'desc';
    return null;
  }

  function formatDueDate(card: CreditCard): string | null {
    if (!card.dueDate) return null;
    let d = parseInt(card.dueDate, 10);
    if (d < 1 || d > 31) {
      const parsed = new Date(card.dueDate + 'T12:00:00');
      if (isNaN(parsed.getTime())) return null;
      d = parsed.getDate();
    }
    const suffix = d === 1 || d === 21 || d === 31 ? 'st' : d === 2 || d === 22 ? 'nd' : d === 3 || d === 23 ? 'rd' : 'th';
    return `${d}${suffix}`;
  }

  const sortedCards = [...creditCards].sort((a, b) => {
    switch (sortBy) {
      case 'dueDate': {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        const dayA = a.dueDate.length <= 2 ? parseInt(a.dueDate, 10) : new Date(a.dueDate + 'T12:00:00').getDate();
        const dayB = b.dueDate.length <= 2 ? parseInt(b.dueDate, 10) : new Date(b.dueDate + 'T12:00:00').getDate();
        return (dayA || 0) - (dayB || 0);
      }
      case 'dueDateDesc': {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        const dayA = a.dueDate.length <= 2 ? parseInt(a.dueDate, 10) : new Date(a.dueDate + 'T12:00:00').getDate();
        const dayB = b.dueDate.length <= 2 ? parseInt(b.dueDate, 10) : new Date(b.dueDate + 'T12:00:00').getDate();
        return (dayB || 0) - (dayA || 0);
      }
      case 'balanceDesc':
        return b.balance - a.balance;
      case 'balanceAsc':
        return a.balance - b.balance;
      case 'aprDesc':
        return b.interestRate - a.interestRate;
      case 'aprAsc':
        return a.interestRate - b.interestRate;
      case 'nameAsc':
        return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
      case 'nameDesc':
        return b.name.localeCompare(a.name, undefined, { sensitivity: 'base' });
      case 'minPaymentDesc':
        return b.minPayment - a.minPayment;
      case 'minPaymentAsc':
        return a.minPayment - b.minPayment;
      default:
        return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
    }
  });

  return (
    <div className="credit-cards-page">
      <div className="credit-cards-section">
        <div className="credit-cards-header">
          <h2>Credit Cards</h2>
          <div className="credit-cards-header-actions">
            <label className="export-import-label">
              <input
                type="file"
                accept=".json,application/json"
                ref={importInputRef}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    try {
                      const parsed = JSON.parse(reader.result as string);
                      if (Array.isArray(parsed)) {
                        setCreditCards(parsed);
                      } else if (parsed && Array.isArray(parsed.creditCards)) {
                        setCreditCards(parsed.creditCards);
                      }
                    } catch (_) { /* ignore */ }
                    e.target.value = '';
                  };
                  reader.readAsText(file);
                }}
                className="export-import-input"
              />
              <span className="import-btn">Import</span>
            </label>
            <button
              type="button"
              className="export-btn"
              onClick={() => {
                const data: ExportData = {
                  creditCards,
                  exportedAt: new Date().toISOString()
                };
                const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
                const a = document.createElement('a');
                a.href = URL.createObjectURL(blob);
                a.download = `credit-cards-${new Date().toISOString().slice(0, 10)}.json`;
                a.click();
                URL.revokeObjectURL(a.href);
              }}
            >
              Export JSON
            </button>
            <button
              type="button"
              className="export-btn"
              onClick={() => {
                const headers = ['name', 'balance', 'interestRate', 'minPayment', 'lastFour', 'creditLimit', 'dueDate'];
                const rows = creditCards.map(c => [
                  c.name,
                  c.balance,
                  c.interestRate,
                  c.minPayment,
                  c.lastFour ?? '',
                  c.creditLimit ?? '',
                  c.dueDate ?? ''
                ]);
                const csv = [headers.join(','), ...rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))].join('\n');
                const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
                const a = document.createElement('a');
                a.href = URL.createObjectURL(blob);
                a.download = `credit-cards-${new Date().toISOString().slice(0, 10)}.csv`;
                a.click();
                URL.revokeObjectURL(a.href);
              }}
            >
              Export CSV
            </button>
            <button
              className="add-card-btn"
              onClick={() => setShowAddForm(true)}
            >
              + Add card
            </button>
          </div>
        </div>

        {/* Add/Edit Form — modal popup */}
        {showAddForm && (
          <div
            className="add-card-modal-backdrop"
            onClick={() => {
              setShowAddForm(false);
              setEditingCard(null);
              setFormData({ name: '', balance: '', interestRate: '', minPayment: '', lastFour: '', creditLimit: '', dueDate: '' });
            }}
            role="presentation"
          >
            <div
              className="add-card-modal"
              onClick={e => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="add-card-modal-title"
            >
              <div className="add-card-form">
                <div className="add-card-form-header">
                  <h3 id="add-card-modal-title">{editingCard ? 'Edit card' : 'Add new card'}</h3>
                  <button
                    type="button"
                    className="add-card-modal-close"
                    onClick={() => {
                      setShowAddForm(false);
                      setEditingCard(null);
                    setFormData({ name: '', balance: '', interestRate: '', minPayment: '', lastFour: '', creditLimit: '', dueDate: '' });
                  }}
                  aria-label="Close"
                  >
                    ×
                  </button>
                </div>
                <form onSubmit={handleSubmit}>
                  {/* Card identity */}
                  <div className="form-group">
                    <label>Card Name</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Last 4 Digits</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      placeholder="4242"
                      maxLength={4}
                      value={formData.lastFour}
                      onChange={(e) => setFormData({ ...formData, lastFour: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                    />
                    <span className="form-hint">For reference only.</span>
                  </div>
                  {/* Amounts */}
                  <div className="form-group">
                    <label>Balance</label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.balance}
                      onChange={(e) => setFormData({...formData, balance: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Credit Limit</label>
                    <input
                      type="number"
                      step="1"
                      min="0"
                      placeholder="e.g. 10000"
                      value={formData.creditLimit}
                      onChange={(e) => setFormData({...formData, creditLimit: e.target.value})}
                    />
                    <span className="form-hint">Used for the Credit Used bar.</span>
                  </div>
                  {/* Terms */}
                  <div className="form-group">
                    <label>Interest Rate (%)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.interestRate}
                      onChange={(e) => setFormData({...formData, interestRate: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Minimum Payment</label>
                    <input
                      type="number"
                      min={0}
                      step={25}
                      value={formData.minPayment}
                      onChange={(e) => setFormData({...formData, minPayment: e.target.value})}
                      required
                    />
                    <span className="form-hint">$25 increments.</span>
                  </div>
                  {/* When due */}
                  <div className="form-group form-group-full">
                    <label>Due Date</label>
                    <input
                      type="number"
                      min={1}
                      max={31}
                      placeholder="e.g. 15"
                      value={formData.dueDate}
                      onChange={(e) => setFormData({...formData, dueDate: e.target.value})}
                    />
                    <span className="form-hint">Day of the month payment is due (1–31).</span>
                  </div>
              <div className="form-actions">
                {editingCard ? (
                  <button
                    type="button"
                    className="delete-btn-inline"
                    onClick={() => editingCard && handleDelete(editingCard.id)}
                  >
                    Delete card
                  </button>
                ) : null}
                <div className="form-actions-right">
                  <button type="submit" className="save-btn">
                    {editingCard ? 'Update card' : 'Add card'}
                  </button>
                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={() => {
                      setShowAddForm(false);
                      setEditingCard(null);
                      setFormData({ name: '', balance: '', interestRate: '', minPayment: '', lastFour: '', creditLimit: '', dueDate: '' });
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Overview + expandable cards */}
        <div className="cards-overview-section">
          <div className="cards-overview-section-header">
            <h3 className="overview-title">All Cards</h3>
            <div className="cards-view-controls">
              <label className="sort-by-label">
                <span className="sort-by-text">Sort:</span>
                <select
                  className="sort-by-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as CardSortOption)}
                >
                  <option value="dueDate">Due (soonest first)</option>
                  <option value="dueDateDesc">Due (latest first)</option>
                  <option value="balanceDesc">Balance (highest first)</option>
                  <option value="balanceAsc">Balance (lowest first)</option>
                  <option value="aprDesc">APR (highest first)</option>
                  <option value="aprAsc">APR (lowest first)</option>
                  <option value="nameAsc">Name (A–Z)</option>
                  <option value="nameDesc">Name (Z–A)</option>
                  <option value="minPaymentDesc">Min payment (highest first)</option>
                  <option value="minPaymentAsc">Min payment (lowest first)</option>
                </select>
              </label>
            </div>
          </div>

          <div className="cards-table-wrap">
            <table className="cards-table" aria-label="Credit cards">
              <thead>
                <tr>
                  <th scope="col">
                    <button type="button" className="cards-table-sort-trigger" onClick={() => handleTableSort('name')} aria-sort={getTableSortDirection('name') === 'asc' ? 'ascending' : getTableSortDirection('name') === 'desc' ? 'descending' : undefined}>
                      Name {getTableSortDirection('name') === 'asc' && '↑'} {getTableSortDirection('name') === 'desc' && '↓'}
                    </button>
                  </th>
                  <th scope="col">Last 4</th>
                  <th scope="col">
                    <button type="button" className="cards-table-sort-trigger" onClick={() => handleTableSort('balance')} aria-sort={getTableSortDirection('balance') === 'asc' ? 'ascending' : getTableSortDirection('balance') === 'desc' ? 'descending' : undefined}>
                      Balance {getTableSortDirection('balance') === 'asc' && '↑'} {getTableSortDirection('balance') === 'desc' && '↓'}
                    </button>
                  </th>
                  <th scope="col">Limit</th>
                  <th scope="col">Credit used</th>
                  <th scope="col">
                    <button type="button" className="cards-table-sort-trigger" onClick={() => handleTableSort('minPayment')} aria-sort={getTableSortDirection('minPayment') === 'asc' ? 'ascending' : getTableSortDirection('minPayment') === 'desc' ? 'descending' : undefined}>
                      Min Payment {getTableSortDirection('minPayment') === 'asc' && '↑'} {getTableSortDirection('minPayment') === 'desc' && '↓'}
                    </button>
                  </th>
                  <th scope="col">
                    <button type="button" className="cards-table-sort-trigger" onClick={() => handleTableSort('due')} aria-sort={getTableSortDirection('due') === 'asc' ? 'ascending' : getTableSortDirection('due') === 'desc' ? 'descending' : undefined}>
                      Due {getTableSortDirection('due') === 'asc' && '↑'} {getTableSortDirection('due') === 'desc' && '↓'}
                    </button>
                  </th>
                  <th scope="col">
                    <button type="button" className="cards-table-sort-trigger" onClick={() => handleTableSort('apr')} aria-sort={getTableSortDirection('apr') === 'asc' ? 'ascending' : getTableSortDirection('apr') === 'desc' ? 'descending' : undefined}>
                      APR {getTableSortDirection('apr') === 'asc' && '↑'} {getTableSortDirection('apr') === 'desc' && '↓'}
                    </button>
                  </th>
                  <th scope="col">Paid Off</th>
                  <th scope="col"><span className="visually-hidden">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {sortedCards.map(card => {
                  const utilizationPct = card.creditLimit != null && card.creditLimit > 0
                    ? Math.round((card.balance / card.creditLimit) * 100)
                    : null;
                  return (
                    <tr key={card.id} className={card.balance <= 0 ? 'cards-table-row--zero' : ''}>
                      <td className="cards-table-cell cards-table-cell--name">{card.name}</td>
                      <td className="cards-table-cell cards-table-cell--num">{card.lastFour ?? '—'}</td>
                      <td className="cards-table-cell cards-table-cell--balance">${card.balance.toLocaleString('en-US', AMOUNT_FORMAT)}</td>
                      <td className="cards-table-cell">
                        {card.creditLimit != null && card.creditLimit > 0
                          ? `$${card.creditLimit.toLocaleString('en-US', AMOUNT_FORMAT)}`
                          : '—'}
                      </td>
                      <td className="cards-table-cell cards-table-cell--credit-used">
                        {utilizationPct != null ? (
                          <div
                            className="cards-table-util-wrap"
                            data-util-level={utilizationPct >= 90 ? 'danger' : utilizationPct >= 30 ? 'warning' : 'ok'}
                            style={{ '--util-pct': Math.min(100, utilizationPct) } as React.CSSProperties}
                          >
                            <div className="cards-table-util-bar">
                              <div className="cards-table-util-fill" />
                            </div>
                            <span className="cards-table-util-text">
                              {utilizationPct}% used — ${card.balance.toLocaleString('en-US', AMOUNT_FORMAT)} / ${card.creditLimit!.toLocaleString('en-US', AMOUNT_FORMAT)}
                            </span>
                          </div>
                        ) : '—'}
                      </td>
                      <td className="cards-table-cell">${Math.round(card.minPayment).toLocaleString('en-US')}</td>
                      <td className="cards-table-cell">{card.dueDate ? formatDueDate(card) : '—'}</td>
                      <td className="cards-table-cell">{card.interestRate}%</td>
                      <td className="cards-table-cell">{getMinPayoffDate(card) ?? '—'}</td>
                      <td className="cards-table-cell cards-table-cell--actions">
                        <button
                          type="button"
                          className="card-action-trigger card-action-trigger--table"
                          onClick={() => handleEdit(card)}
                          aria-label="Edit card"
                        >
                          <svg className="card-action-pencil" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {creditCards.length === 0 && (
          <div className="empty-state">
            <h3>No Credit Cards</h3>
            <p>Add your first credit card to start tracking.</p>
          </div>
        )}
      </div>
    </div>
  );
}
