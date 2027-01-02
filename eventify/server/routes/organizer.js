import { Router } from 'express';
import { db } from '../db.js';
import { auth, requireRole } from '../middleware/auth.js';
import { AppError, badRequest, notFound } from '../utils.js';

const router = Router();
router.use(auth, requireRole('organizer'));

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

function mapEvent(row) {
  const tiers = db
    .prepare('SELECT * FROM ticket_tiers WHERE event_id = ? ORDER BY price ASC')
    .all(row.id)
    .map(mapTier);

  const aggregates = db
    .prepare(`
      SELECT
        COALESCE(SUM(b.quantity), 0) AS tickets_sold,
        COALESCE(SUM(b.total), 0) AS revenue,
        COUNT(*) AS booking_count
      FROM bookings b
      WHERE b.event_id = ? AND b.status = 'confirmed'
    `)
    .get(row.id);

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
    seatsLeft: tiers.reduce((sum, tier) => sum + tier.available, 0),
    minPrice: tiers.length ? Math.min(...tiers.map((tier) => tier.price)) : 0,
    tiers,
    ticketsSold: aggregates.tickets_sold,
    revenue: aggregates.revenue,
    bookingCount: aggregates.booking_count
  };
}

function getEvent(eventId, organizerId) {
  return db
    .prepare(`
      SELECT e.*, u.name AS organizer_name
      FROM events e
      JOIN users u ON u.id = e.organizer_id
      WHERE e.id = ? AND e.organizer_id = ?
    `)
    .get(eventId, organizerId);
}

function parseDateTime(value) {
  if (typeof value !== 'string' || !value) throw badRequest('Date and time are required');
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw badRequest('Invalid date and time');

  const pad = (num) => String(num).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function parseTiers(raw) {
  if (!Array.isArray(raw) || raw.length < 1 || raw.length > 10) {
    throw badRequest('Add between 1 and 10 ticket tiers');
  }

  const seen = new Set();

  return raw.map((tier, index) => {
    if (!tier || typeof tier !== 'object') throw badRequest(`Invalid tier ${index + 1}`);

    const name = typeof tier.name === 'string' ? tier.name.trim() : '';
    if (!name) throw badRequest(`Tier ${index + 1} name is required`);
    if (seen.has(name.toLowerCase())) throw badRequest('Tier names must be unique');
    seen.add(name.toLowerCase());

    const price = Number(tier.price);
    const capacity = Number(tier.capacity);
    const id = tier.id ? Number(tier.id) : null;

    if (!Number.isFinite(price) || price < 0) throw badRequest(`Tier ${index + 1} price must be 0 or more`);
    if (!Number.isInteger(capacity) || capacity < 1) throw badRequest(`Tier ${index + 1} capacity must be a positive whole number`);
    if (id !== null && !Number.isInteger(id)) throw badRequest('Invalid tier id');

    return { id, name, price, capacity };
  });
}

function parseEventBody(body) {
  const { title, description, category, venue, city, dateTime, colorStart, colorEnd, tiers } = body || {};

  if (typeof title !== 'string' || !title.trim()) throw badRequest('Event title is required');
  if (typeof description !== 'string' || !description.trim()) throw badRequest('Description is required');
  if (typeof category !== 'string' || !category.trim()) throw badRequest('Category is required');
  if (typeof venue !== 'string' || !venue.trim()) throw badRequest('Venue is required');
  if (typeof city !== 'string' || !city.trim()) throw badRequest('City is required');

  return {
    title: title.trim(),
    description: description.trim(),
    category: category.trim(),
    venue: venue.trim(),
    city: city.trim(),
    dateTime: parseDateTime(dateTime),
    colorStart: typeof colorStart === 'string' && colorStart ? colorStart : '#4f46e5',
    colorEnd: typeof colorEnd === 'string' && colorEnd ? colorEnd : '#8b5cf6',
    tiers: parseTiers(tiers)
  };
}

router.get('/events', (req, res) => {
  const rows = db
    .prepare(`
      SELECT e.*, u.name AS organizer_name,
        (SELECT COALESCE(SUM(t.capacity - t.sold), 0) FROM ticket_tiers t WHERE t.event_id = e.id) AS seats_left,
        (SELECT MIN(t.price) FROM ticket_tiers t WHERE t.event_id = e.id) AS min_price,
        (SELECT COALESCE(SUM(b.quantity), 0) FROM bookings b WHERE b.event_id = e.id AND b.status = 'confirmed') AS tickets_sold,
        (SELECT COALESCE(SUM(b.total), 0) FROM bookings b WHERE b.event_id = e.id AND b.status = 'confirmed') AS revenue,
        (SELECT COUNT(*) FROM bookings b WHERE b.event_id = e.id) AS booking_count
      FROM events e
      JOIN users u ON u.id = e.organizer_id
      WHERE e.organizer_id = ?
      ORDER BY e.date_time DESC
    `)
    .all(req.user.id);

  res.json({ events: rows.map(mapEvent) });
});

router.post('/events', (req, res) => {
  const data = parseEventBody(req.body);
  let eventId;

  db.exec('BEGIN');
  try {
    const info = db
      .prepare(`
        INSERT INTO events
          (organizer_id, title, description, category, venue, city, date_time, color_start, color_end)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        req.user.id,
        data.title,
        data.description,
        data.category,
        data.venue,
        data.city,
        data.dateTime,
        data.colorStart,
        data.colorEnd
      );

    eventId = Number(info.lastInsertRowid);

    const insertTier = db.prepare(
      'INSERT INTO ticket_tiers (event_id, name, price, capacity, sold) VALUES (?, ?, ?, ?, 0)'
    );
    for (const tier of data.tiers) {
      insertTier.run(eventId, tier.name, tier.price, tier.capacity);
    }

    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }

  const event = getEvent(eventId, req.user.id);
  res.status(201).json({ event: mapEvent(event) });
});

router.put('/events/:id', (req, res) => {
  const eventId = Number(req.params.id);
  if (!Number.isInteger(eventId)) throw badRequest('Invalid event id');

  const existing = getEvent(eventId, req.user.id);
  if (!existing) throw notFound('Event not found');

  const data = parseEventBody(req.body);
  const submittedIds = new Set(data.tiers.map((tier) => tier.id).filter((id) => id !== null));
  const existingTiers = db.prepare('SELECT * FROM ticket_tiers WHERE event_id = ?').all(eventId);

  for (const tier of existingTiers) {
    if (!submittedIds.has(tier.id) && tier.sold > 0) {
      throw new AppError(409, 'Cannot remove a ticket tier that has bookings. Remove its bookings first.');
    }
  }

  db.exec('BEGIN');
  try {
    db.prepare(`
      UPDATE events
      SET title = ?, description = ?, category = ?, venue = ?, city = ?,
          date_time = ?, color_start = ?, color_end = ?
      WHERE id = ? AND organizer_id = ?
    `).run(
      data.title,
      data.description,
      data.category,
      data.venue,
      data.city,
      data.dateTime,
      data.colorStart,
      data.colorEnd,
      eventId,
      req.user.id
    );

    for (const tier of data.tiers) {
      if (tier.id === null) {
        db.prepare('INSERT INTO ticket_tiers (event_id, name, price, capacity, sold) VALUES (?, ?, ?, ?, 0)')
          .run(eventId, tier.name, tier.price, tier.capacity);
      } else {
        const current = existingTiers.find((item) => item.id === tier.id);
        if (!current) throw badRequest('One or more ticket tiers are invalid');
        if (tier.capacity < current.sold) {
          throw badRequest('Capacity cannot be lower than the number of tickets already sold');
        }
        db.prepare('UPDATE ticket_tiers SET name = ?, price = ?, capacity = ? WHERE id = ? AND event_id = ?')
          .run(tier.name, tier.price, tier.capacity, tier.id, eventId);
      }
    }

    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }

  const event = getEvent(eventId, req.user.id);
  res.json({ event: mapEvent(event) });
});

router.delete('/events/:id', (req, res) => {
  const eventId = Number(req.params.id);
  if (!Number.isInteger(eventId)) throw badRequest('Invalid event id');

  const event = getEvent(eventId, req.user.id);
  if (!event) throw notFound('Event not found');

  const confirmedBookings = db
    .prepare("SELECT COUNT(*) AS c FROM bookings WHERE event_id = ? AND status = 'confirmed'")
    .get(eventId).c;

  if (confirmedBookings > 0) {
    throw new AppError(409, 'Cannot delete an event that has active bookings. Cancel the bookings first.');
  }

  db.prepare('DELETE FROM events WHERE id = ? AND organizer_id = ?').run(eventId, req.user.id);
  res.json({ message: 'Event deleted' });
});

router.get('/events/:id/bookings', (req, res) => {
  const eventId = Number(req.params.id);
  if (!Number.isInteger(eventId)) throw badRequest('Invalid event id');

  const event = getEvent(eventId, req.user.id);
  if (!event) throw notFound('Event not found');

  const rows = db
    .prepare(`
      SELECT b.*, u.name AS user_name, u.email AS user_email, t.name AS tier_name
      FROM bookings b
      JOIN users u ON u.id = b.user_id
      JOIN ticket_tiers t ON t.id = b.tier_id
      WHERE b.event_id = ?
      ORDER BY b.created_at DESC
    `)
    .all(eventId);

  const bookings = rows.map((row) => ({
    id: row.id,
    code: row.code,
    status: row.status,
    quantity: row.quantity,
    unitPrice: row.unit_price,
    total: row.total,
    createdAt: row.created_at,
    user: { id: row.user_id, name: row.user_name, email: row.user_email },
    tier: { id: row.tier_id, name: row.tier_name, price: row.unit_price }
  }));

  const confirmed = bookings.filter((booking) => booking.status === 'confirmed');
  res.json({
    bookings,
    summary: {
      total: bookings.length,
      confirmed: confirmed.length,
      cancelled: bookings.length - confirmed.length,
      revenue: confirmed.reduce((sum, booking) => sum + booking.total, 0)
    }
  });
});

router.post('/bookings/:id/cancel', (req, res) => {
  const bookingId = Number(req.params.id);
  if (!Number.isInteger(bookingId)) throw badRequest('Invalid booking id');

  const booking = db
    .prepare(`
      SELECT b.*, e.organizer_id
      FROM bookings b
      JOIN events e ON e.id = b.event_id
      WHERE b.id = ?
    `)
    .get(bookingId);

  if (!booking || booking.organizer_id !== req.user.id) throw notFound('Booking not found');
  if (booking.status === 'cancelled') return res.json({ booking: { id: booking.id, status: 'cancelled' } });

  let updated;

  db.exec('BEGIN');
  try {
    const result = db
      .prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ? AND status = 'confirmed'")
      .run(bookingId);

    if (result.changes !== 1) throw new AppError(409, 'This booking could not be cancelled');

    db.prepare('UPDATE ticket_tiers SET sold = MAX(0, sold - ?) WHERE id = ?').run(booking.quantity, booking.tier_id);

    updated = db.prepare('SELECT id, status FROM bookings WHERE id = ?').get(bookingId);
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }

  res.json({ booking: updated });
});

export default router;