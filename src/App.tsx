import { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { Dashboard } from './components/features/dashboard';
import { CreditCards } from './components/features/credit-cards';
import { PayoffScenarios } from './components/features/payoff-scenarios';
import type { CreditCard } from './types';

function App() {
  const [creditCards, setCreditCards] = useState<CreditCard[]>(() => {
    const saved = localStorage.getItem('creditCards');
    return saved ? JSON.parse(saved) : [];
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
