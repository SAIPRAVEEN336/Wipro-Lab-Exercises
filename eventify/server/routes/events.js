import { Router } from 'express';
import { randomInt } from 'node:crypto';
import { db } from '../db.js';
import { auth } from '../middleware/auth.js';
import { AppError, badRequest, notFound } from '../utils.js';

const router = Router();

function mapTier(row) {
  return {
    id: row.id,
    name: row.name,
    price: row.price,
    capacity: row.capacity,
    sold: row.sold,
    available: row.capacity - row.sold
  };
}

function mapEvent(row, tiers) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    venue: row.venue,
    city: row.city,
    dateTime: row.date_time,
    colorStart: row.color_start,
    colorEnd: row.color_end,
    status: row.status,
    organizerId: row.organizer_id,
    organizerName: row.organizer_name,
    seatsLeft: row.seats_left ?? null,
    minPrice: row.min_price ?? null,
    ...(tiers ? { tiers } : {})
  };
}

function mapBooking(row) {
  return {
    id: row.id,
    code: row.code,
    status: row.status,
    quantity: row.quantity,
    unitPrice: row.unit_price,
    total: row.total,
    createdAt: row.created_at,
    canCancel: Boolean(row.can_cancel),
    event: {
      id: row.event_id,
      title: row.event_title,
      dateTime: row.event_date_time,
      venue: row.venue,
      city: row.city,
      colorStart: row.color_start,
      colorEnd: row.color_end
    },
    tier: { id: row.tier_id, name: row.tier_name, price: row.unit_price }
  };
}

router.get('/', (req, res) => {
  const search = String(req.query.search || '').trim();
  const category = String(req.query.category || 'all').trim();
  const sort = String(req.query.sort || 'date');

  const where = ["e.status = 'published'", "julianday(e.date_time) > julianday('now')"];
  const params = [];

  if (search) {
    where.push('(e.title LIKE ? OR e.description LIKE ? OR e.venue LIKE ? OR e.city LIKE ?)');
    const like = `%${search}%`;
    params.push(like, like, like, like);
  }

  if (category && category !== 'all') {
    where.push('e.category = ?');
    params.push(category);
  }

  let order = 'e.date_time ASC';
  if (sort === 'price-asc') order = 'min_price ASC, e.date_time ASC';
  else if (sort === 'price-desc') order = 'min_price DESC, e.date_time ASC';
  else if (sort === 'date-desc') order = 'e.date_time DESC';

  const rows = db
    .prepare(`
      SELECT e.*, u.name AS organizer_name,
        COALESCE((SELECT SUM(t.capacity - t.sold) FROM ticket_tiers t WHERE t.event_id = e.id), 0) AS seats_left,
        (SELECT MIN(t.price) FROM ticket_tiers t WHERE t.event_id = e.id) AS min_price
      FROM events e
      JOIN users u ON u.id = e.organizer_id
      WHERE ${where.join(' AND ')}
      ORDER BY ${order}
    `)
    .all(...params);

  res.json({ events: rows.map((row) => mapEvent(row, null)) });
});

router.get('/:id', (req, res) => {
  const eventId = Number(req.params.id);
  if (!Number.isInteger(eventId)) throw badRequest('Invalid event id');

  const row = db
    .prepare(`
      SELECT e.*, u.name AS organizer_name
      FROM events e
      JOIN users u ON u.id = e.organizer_id
      WHERE e.id = ?
    `)
    .get(eventId);

  if (!row) throw notFound('Event not found');
  if (row.status !== 'published') throw notFound('Event not found');

  const tiers = db
    .prepare('SELECT * FROM ticket_tiers WHERE event_id = ? ORDER BY price ASC')
    .all(eventId)
    .map(mapTier);

  res.json({ event: mapEvent(row, tiers) });
});

router.post('/:id/book', auth, (req, res) => {
  const eventId = Number(req.params.id);
  const tierId = Number(req.body?.tierId);
  const quantity = Number(req.body?.quantity);

  if (!Number.isInteger(eventId)) throw badRequest('Invalid event id');
  if (!Number.isInteger(tierId)) throw badRequest('Select a ticket tier');
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
    throw badRequest('Choose between 1 and 10 tickets');
  }

  let created;

  db.exec('BEGIN');
  try {
    const event = db
      .prepare("SELECT * FROM events WHERE id = ? AND status = 'published'")
      .get(eventId);

    if (!event) throw notFound('Event not found');
    if (new Date(event.date_time).getTime() <= Date.now()) {
      throw badRequest('This event has already started');
    }

    const tier = db
      .prepare('SELECT * FROM ticket_tiers WHERE id = ? AND event_id = ?')
      .get(tierId, eventId);

    if (!tier) throw notFound('Ticket tier not found');
    if (tier.sold + quantity > tier.capacity) {
      throw new AppError(409, 'Not enough tickets left for this tier');
    }

    let code = `EVT-${randomInt(100000, 999999)}`;
    while (db.prepare('SELECT id FROM bookings WHERE code = ?').get(code)) {
      code = `EVT-${randomInt(100000, 999999)}`;
    }

    const info = db
      .prepare(`
        INSERT INTO bookings (code, user_id, event_id, tier_id, quantity, unit_price, total)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `)
      .run(code, req.user.id, eventId, tierId, quantity, tier.price, tier.price * quantity);

    db.prepare('UPDATE ticket_tiers SET sold = sold + ? WHERE id = ?').run(quantity, tierId);

    created = db
      .prepare(`
        SELECT b.*, e.title AS event_title, e.date_time AS event_date_time,
          e.venue, e.city, e.color_start, e.color_end,
          t.name AS tier_name
        FROM bookings b
        JOIN events e ON e.id = b.event_id
        JOIN ticket_tiers t ON t.id = b.tier_id
        WHERE b.id = ?
      `)
      .get(Number(info.lastInsertRowid));

    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }

  res.status(201).json({ booking: mapBooking(created) });
});

export default router;