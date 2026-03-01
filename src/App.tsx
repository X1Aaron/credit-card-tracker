import { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { Dashboard } from './components/features/dashboard';
import { CreditCards } from './components/features/credit-cards';
import { PayoffScenarios } from './components/features/payoff-scenarios';
import type { CreditCard } from './types';

const DEMO_CREDIT_CARDS: CreditCard[] = [
  { id: 'demo-1', name: 'Chase Sapphire Preferred', balance: 4250.00, interestRate: 24.49, minPayment: 127.50, lastFour: '4242', creditLimit: 8000 },
  { id: 'demo-2', name: 'Amex Blue Cash Everyday', balance: 1890.75, interestRate: 22.99, minPayment: 56.72, lastFour: '1005', creditLimit: 5000 },
  { id: 'demo-3', name: 'Citi Double Cash', balance: 6120.00, interestRate: 26.49, minPayment: 183.60, lastFour: '8872', creditLimit: 10000 },
  { id: 'demo-4', name: 'Capital One Venture', balance: 3200.00, interestRate: 25.24, minPayment: 96.00, lastFour: '5541', creditLimit: 7500 },
  { id: 'demo-5', name: 'Discover it Cash Back', balance: 1105.25, interestRate: 21.99, minPayment: 33.16, lastFour: '2298', creditLimit: 4000 },
  { id: 'demo-6', name: 'Wells Fargo Active Cash', balance: 4780.50, interestRate: 23.74, minPayment: 143.42, lastFour: '6633', creditLimit: 9000 },
  { id: 'demo-7', name: 'Bank of America Customized Cash', balance: 2560.00, interestRate: 24.99, minPayment: 76.80, lastFour: '4412', creditLimit: 6000 },
  { id: 'demo-8', name: 'Barclays Uber Card', balance: 890.00, interestRate: 22.49, minPayment: 26.70, lastFour: '7719', creditLimit: 3500 },
  { id: 'demo-9', name: 'US Bank Cash+', balance: 5340.00, interestRate: 25.99, minPayment: 160.20, lastFour: '0088', creditLimit: 12000 },
  { id: 'demo-10', name: 'PNC Cash Rewards', balance: 2150.00, interestRate: 23.24, minPayment: 64.50, lastFour: '3366', creditLimit: 5500 },
];

function App() {
  const [creditCards, setCreditCards] = useState<CreditCard[]>(() => {
    const saved = localStorage.getItem('creditCards');
    return saved ? JSON.parse(saved) : DEMO_CREDIT_CARDS;
  });

  useEffect(() => {
    localStorage.setItem('creditCards', JSON.stringify(creditCards));
  }, [creditCards]);

  const location = useLocation();
  const navLinkClass = (path: string) => `app-nav-link${location.pathname === path ? ' app-nav-link--active' : ''}`;

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-inner">
          <h1 className="app-logo"><span className="app-logo-emoji" aria-hidden>💳</span> Credit Card Tracker</h1>
          <p className="app-tagline">Track debt and plan your payoff</p>
          <nav className="app-nav" aria-label="Main">
            <Link to="/" className={navLinkClass('/')}>Dashboard</Link>
            <Link to="/cards" className={navLinkClass('/cards')}>Cards</Link>
            <Link to="/payoff" className={navLinkClass('/payoff')}>Payoff Simulator</Link>
          </nav>
        </div>
      </header>
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Dashboard creditCards={creditCards} />} />
          <Route path="/cards" element={<CreditCards creditCards={creditCards} setCreditCards={setCreditCards} />} />
          <Route path="/payoff" element={<PayoffScenarios creditCards={creditCards} />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
