# Eventify - Event Management & Ticket Booking System

A full-stack, end-to-end event management and ticket booking application. Visitors can discover events,
book tickets through a mock checkout, and manage their reservations. Organizers can create events and
ticket tiers, then monitor bookings and revenue. Admins can monitor the whole platform and moderate
event listings.

## Features

- **Event discovery** - search by title, description, venue or city; filter by category; sort by date or price.
- **Ticket booking** - multiple ticket tiers per event, quantity limits, live availability and atomic stock checks.
- **Mock checkout** - card validation and a simulated payment step; no real charges.
- **My bookings** - view ticket codes, totals, booking history and cancel confirmed bookings before the event.
- **Organizer dashboard** - create/edit events and tiers, view tickets sold, revenue and bookings, cancel a booking and restock stock, delete unsold events.
- **Admin console** - platform statistics, user list, event listings with publish/cancel controls, and all bookings.
- **Secure sessions** - hashed passwords (bcrypt) and JWT auth; role-based access for attendees, organizers and admins.
- **Responsive UI** - modern, mobile-friendly interface with gradient event covers and no external image assets.

Tech stack: Node.js, Express, SQLite (built-in `node:sqlite`), bcryptjs, JSON Web Tokens, React, Vite,
React Router.

## Demo accounts

| Role     | Email                    | Password         |
|----------|--------------------------|------------------|
| Attendee | user@eventify.dev        | user123          |
| Organizer| organizer@eventify.dev   | organizer123     |
| Admin    | admin@eventify.dev       | admin123         |

The database is seeded automatically on first start.

## Run locally

Requirements: Node.js 24 recommended (the server uses the built-in `node:sqlite` module).

```bash
npm install
npm run dev
```

- Frontend: http://localhost:5173
- API: http://localhost:4000

Or run the two halves separately:

```bash
npm --prefix server run dev
npm --prefix client run dev
```

### Production build

```bash
npm run build
npm start
```

The server serves the built client from `client/dist` and the API from `/api`. Open http://localhost:4000.

## Project structure

```
.
├── package.json            # root scripts (dev, build, start)
├── server/
│   ├── server.js           # Express app, API mounting, static file serving
│   ├── db.js               # SQLite connection and schema
│   ├── seed.js             # demo data + accounts (auto-seeded when empty)
│   ├── middleware/auth.js  # JWT authentication and role guards
│   ├── routes/
│   │   ├── auth.js         # register, login, current user
│   │   ├── events.js       # event listing/detail and ticket booking
│   │   ├── bookings.js     # user bookings and cancellation
│   │   ├── organizer.js    # organizer event/tier/booking management
│   │   └── admin.js        # admin stats and moderation
│   └── data/               # SQLite database (created at runtime)
└── client/
    ├── src/
    │   ├── pages/          # Home, Event detail, Auth, Bookings, Organizer, Admin
    │   ├── components/     # Navbar, EventCard, icons
    │   ├── context/        # authentication context
    │   ├── api.js          # fetch wrapper with JWT
    │   └── styles.css
    └── vite.config.js      # dev proxy /api -> localhost:4000
```

## API overview

| Method | Path                          | Access      | Description                                  |
|--------|-------------------------------|-------------|----------------------------------------------|
| POST   | /api/auth/register            | Public      | Create an attendee/organizer account          |
| POST   | /api/auth/login               | Public      | Authenticate and receive a JWT                |
| GET    | /api/auth/me                  | Authenticated | Current user                               |
| GET    | /api/events                   | Public      | List upcoming published events                |
| GET    | /api/events/:id               | Public      | Event details with ticket tiers               |
| POST   | /api/events/:id/book          | User        | Book tickets (decrements tier stock atomically) |
| GET    | /api/bookings                 | User        | Current user's bookings                       |
| POST   | /api/bookings/:id/cancel      | User        | Cancel a booking before the event              |
| GET    | /api/organizer/events         | Organizer   | Own events with sales aggregates               |
| POST   | /api/organizer/events         | Organizer   | Create an event with tiers                     |
| PUT    | /api/organizer/events/:id     | Organizer   | Update an event and its tiers                  |
| DELETE | /api/organizer/events/:id     | Organizer   | Delete an unsold event                         |
| GET    | /api/organizer/events/:id/bookings | Organizer | Bookings for one of your events            |
| POST   | /api/organizer/bookings/:id/cancel | Organizer | Cancel a booking and restock stock          |
| GET    | /api/admin/stats              | Admin       | Platform statistics                           |
| GET    | /api/admin/users              | Admin       | User list with booking counts                  |
| GET    | /api/admin/events             | Admin       | All events with organizer and revenue          |
| GET    | /api/admin/bookings           | Admin       | All bookings with user/event details           |
| PATCH  | /api/admin/events/:id/status  | Admin       | Publish or cancel an event                    |

## Notes

- The checkout is a demo: payment details are validated client-side but never processed or stored.
- Booking cancellation is allowed for the attendee before the event starts. Organizers can cancel any
  booking, which restocks the tier.
- Deleting an organizer event is blocked when it has active (confirmed) bookings; cancel them first.
- The SQLite database is stored in `server/data/eventify.db`. Delete that file to reset the demo data.