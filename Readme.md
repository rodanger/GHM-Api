# GHM Inventory Management System

**Graydon Hall Manor** — Professional inventory management system for luxury hospitality.

---

## Overview

Full-stack web app to manage beverages, cleaning supplies, and event bottle tracking. Built with real-time analytics and an AI-powered assistant.

---

## Tech Stack

**Frontend:** React 19 · Vite · Tailwind CSS · Framer Motion · Chart.js  
**Backend:** Django 4 · Django REST Framework · PostgreSQL  
**AI:** Claude Sonnet 4 (Anthropic API)

---

## Features

### Dashboard
- Manage beverages and cleaners with full CRUD
- Search by name or brand, filter by category
- Low stock badges when quantity falls below threshold
- Brand logos via Clearbit API (fallback to initials)
- Inline editing and modal creation
- AI Inventory Assistant (floating chat)

### Analytics
- KPI cards: total products, total units, low stock count, categories
- Category bar chart and inventory value breakdown
- Low stock alerts with progress bars
- Pie chart for inventory distribution
- AI Analytics Assistant for trend insights

### Events (Parties)
- Create and manage events/parties
- Register opened bottles per event (from inventory or custom)
- Track cost, quantity, who opened it, and notes
- Total cost and bottle count per event
- AI Event Assistant for consumption analysis

### Authentication & Roles
| Role              | Access                                     |
|-------------------|--------------------------------------------|
| Admin             | Full access to all features                |
| Beverage Manager  | Beverages, Analytics, Events               |
| Bartender         | View beverages, Analytics, Events          |
| Chef              | Cleaners, Analytics                        |

### UI/UX
- Dark / Light theme toggle (persistent)
- Responsive design (mobile, tablet, desktop)
- Smooth animations with Framer Motion

---

## API Endpoints

```
POST   /api-token-auth/                        Auth token
GET    /api/me/                                Current user

GET/POST           /api/beverages/             List / create beverages
GET/PUT/DELETE     /api/beverages/<id>/        Beverage detail

GET/POST           /api/cleaners/              List / create cleaners
GET/PUT/DELETE     /api/cleaners/<id>/         Cleaner detail

GET/POST           /api/parties/               List / create events
GET/PUT/DELETE     /api/parties/<id>/          Event detail

GET/POST           /api/parties/<id>/bottles/          List / add bottles
GET/PUT/DELETE     /api/parties/<id>/bottles/<id>/     Bottle detail

GET    /api/health/                            Health check
```

---

## Quick Start

```bash
# Backend
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver

# Frontend
cd frontend
npm install
npm run dev
```

---

## Example Requests

**Create a beverage**
```json
POST /api/beverages/
{
  "name": "Smirnoff",
  "brand": "Diageo",
  "quantity": 7,
  "unit": "bottles",
  "category": "Vodka",
  "min_stock": 3
}
```

**Register an opened bottle in an event**
```json
POST /api/parties/1/bottles/
{
  "name": "Black Label",
  "brand": "Diageo",
  "price_per_unit": 85.00,
  "opened_by": "John",
  "notes": "Table 5"
}
```

---

*Last updated: 2026-05-20*
