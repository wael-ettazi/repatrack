# RépaTrack

A web app that runs a phone repair shop: customers, devices, repair tickets, spare parts and technicians. My final-year project (PFE) for the Développement Digital diploma at OFPPT. The interface is in French.

## What it does

- **Administrators** manage customers, devices, tickets, parts and technicians, with a dashboard
- **Technicians** see only their own tickets, move them forward and add parts
- Tickets follow a fixed workflow, on a drag-and-drop board, and every change is kept in a history
- Adding a part lowers the stock, is refused when there isn't enough, and keeps the price it had that day
- Each ticket has a printable repair sheet

## Two versions

| Branch | Back end |
|---|---|
| `main` | json-server, so it runs with Node alone |
| [`laravel`](../../tree/laravel) | Laravel 12 API with Sanctum and MySQL: rules enforced on the server, transactions and 32 automated tests |

## Stack

React 18, React Router 6, axios, json-server. On the `laravel` branch: Laravel 12, Sanctum, MySQL 8, PHPUnit.

## Run it

You need Node 18 or newer.

```bash
npm install
npm run dev      # app on http://localhost:3000, API on http://localhost:3001
```

Sign in with the demo account `admin@repatrack.ma` / `admin123`. All the data is made up.

The full guide, in French, is in [docs/guide.md](docs/guide.md).
