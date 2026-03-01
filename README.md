# Credit Card Tracker

Standalone credit card debt tracker extracted from the Budjet app. Track balances, interest rates, minimum payments, and use the payoff calculator to see how different payment amounts affect payoff time and total interest.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview   # preview production build
```

## Features

- Add, edit, and delete credit cards (name, balance, APR, minimum payment, color)
- Summary: total balance, total monthly payments, card count
- Per-card **Payoff Calculator**: compare minimum payment vs custom payment (months to payoff, total interest, interest saved)
- Data persisted in `localStorage` (key: `creditCards`)
