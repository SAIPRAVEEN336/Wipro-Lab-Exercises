import { Router } from 'express';
import { db } from '../db.js';
import { auth, requireRole } from '../middleware/auth.js';
import { AppError, badRequest, notFound } from '../utils.js';

const router = Router();
router.use(auth, requireRole('admin'));

router.get('/stats', (_req, res) => {
  const stats = db
    .prepare(`
      SELECT
        (SELECT COUNT(*) FROM users) AS users,
        (SELECT COUNT(*) FROM users WHERE role = 'organizer') AS organizers,
        (SELECT COUNT(*) FROM events) AS events,
        (SELECT COUNT(*) FROM bookings) AS bookings,
        (SELECT COALESCE(SUM(quantity), 0) FROM bookings WHERE status = 'confirmed') AS tickets_sold,
        (SELECT COALESCE(SUM(total), 0) FROM bookings WHERE status = 'confirmed') AS revenue,
        (SELECT COUNT(*) FROM events WHERE status = 'published' AND julianday(date_time) > julianday('now')) AS upcoming_events
    `)
    .get();

  res.json({ stats });
});

router.get('/users', (_req, res) => {
  const rows = db
    .prepare(`
      SELECT u.id, u.name, u.email, u.role, u.created_at,
        COUNT(DISTINCT b.id) AS booking_count
      FROM users u
      LEFT JOIN bookings b ON b.user_id = u.id
      GROUP BY u.id
      ORDER BY u.created_at DESC
    `)
    .all();

  res.json({
    users: rows.map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role,
      createdAt: row.created_at,
      bookingCount: row.booking_count
    }))
  });
});

router.get('/events', (_req, res) => {
  const rows = db
    .prepare(`
      SELECT e.*, u.name AS organizer_name,
        (SELECT COUNT(*) FROM bookings b WHERE b.event_id = e.id) AS booking_count,
        (SELECT COALESCE(SUM(b.total), 0) FROM bookings b WHERE b.event_id = e.id AND b.status = 'confirmed') AS revenue
      FROM events e
      JOIN users u ON u.id = e.organizer_id
      ORDER BY e.date_time DESC
    `)
    .all();

  res.json({
    events: rows.map((row) => ({
      id: row.id,
      title: row.title,
      category: row.category,
      city: row.city,
      dateTime: row.date_time,
      status: row.status,
      organizerName: row.organizer_name,
      bookingCount: row.booking_count,
      revenue: row.revenue
    }))
  });
});

router.get('/bookings', (_req, res) => {
  const rows = db
    .prepare(`
      SELECT b.*, u.name AS user_name, u.email AS user_email,
        e.title AS event_title, e.date_time AS event_date_time,
        e.venue, e.city, t.name AS tier_name
      FROM bookings b
      JOIN users u ON u.id = b.user_id
      JOIN events e ON e.id = b.event_id
      JOIN ticket_tiers t ON t.id = b.tier_id
      ORDER BY b.created_at DESC
    `)
    .all();

  res.json({
    bookings: rows.map((row) => ({
      id: row.id,
      code: row.code,
      status: row.status,
      quantity: row.quantity,
      unitPrice: row.unit_price,
      total: row.total,
      createdAt: row.created_at,
      user: { id: row.user_id, name: row.user_name, email: row.user_email },
      event: {
        id: row.event_id,
        title: row.event_title,
        dateTime: row.event_date_time,
        venue: row.venue,
        city: row.city
      },
      tier: { id: row.tier_id, name: row.tier_name, price: row.unit_price }
    }))
  });
});

router.patch('/events/:id/status', (req, res) => {
  const eventId = Number(req.params.id);
  const { status } = req.body || {};

  if (!Number.isInteger(eventId)) throw badRequest('Invalid event id');
  if (!['published', 'cancelled'].includes(status)) throw badRequest('Invalid status');

  const info = db.prepare('UPDATE events SET status = ? WHERE id = ?').run(status, eventId);
  if (info.changes !== 1) throw notFound('Event not found');

  res.json({ message: 'Event updated', status });
});

export default router;