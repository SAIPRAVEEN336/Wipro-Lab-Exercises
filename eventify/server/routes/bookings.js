import { Router } from 'express';
import { db } from '../db.js';
import { auth } from '../middleware/auth.js';
import { AppError, badRequest, notFound } from '../utils.js';

const router = Router();

router.use(auth);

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
  const rows = db
    .prepare(`
      SELECT b.*, e.title AS event_title, e.date_time AS event_date_time,
        e.venue, e.city, e.color_start, e.color_end,
        t.name AS tier_name,
        CASE
          WHEN b.status = 'confirmed' AND julianday(e.date_time) > julianday('now') THEN 1
          ELSE 0
        END AS can_cancel
      FROM bookings b
      JOIN events e ON e.id = b.event_id
      JOIN ticket_tiers t ON t.id = b.tier_id
      WHERE b.user_id = ?
      ORDER BY b.created_at DESC
    `)
    .all(req.user.id);

  res.json({ bookings: rows.map(mapBooking) });
});

router.post('/:id/cancel', (req, res) => {
  const bookingId = Number(req.params.id);
  if (!Number.isInteger(bookingId)) throw badRequest('Invalid booking id');

  const booking = db
    .prepare('SELECT * FROM bookings WHERE id = ? AND user_id = ?')
    .get(bookingId, req.user.id);

  if (!booking) throw notFound('Booking not found');
  if (booking.status === 'cancelled') return res.json({ booking: { id: booking.id, status: 'cancelled' } });

  const event = db.prepare('SELECT date_time FROM events WHERE id = ?').get(booking.event_id);
  if (!event) throw notFound('Event not found');
  if (new Date(event.date_time).getTime() <= Date.now()) {
    throw badRequest('This event has already started, so the booking cannot be cancelled');
  }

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