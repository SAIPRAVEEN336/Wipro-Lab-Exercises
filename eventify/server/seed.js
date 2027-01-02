import bcrypt from 'bcryptjs';
import { randomInt } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { db } from './db.js';

const hash = (password) => bcrypt.hashSync(password, 12);

function createUser(name, email, password, role) {
  const info = db
    .prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)')
    .run(name, email, hash(password), role);
  return Number(info.lastInsertRowid);
}

function createEvent(organizerId, event) {
  const info = db
    .prepare(`
      INSERT INTO events
        (organizer_id, title, description, category, venue, city, date_time, color_start, color_end)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      organizerId,
      event.title,
      event.description,
      event.category,
      event.venue,
      event.city,
      event.date_time,
      event.color_start,
      event.color_end
    );
  const eventId = Number(info.lastInsertRowid);

  for (const tier of event.tiers) {
    db.prepare('INSERT INTO ticket_tiers (event_id, name, price, capacity, sold) VALUES (?, ?, ?, ?, ?)')
      .run(eventId, tier.name, tier.price, tier.capacity, tier.sold ?? 0);
  }

  return eventId;
}

function createBooking(userId, eventId, tierId, quantity, unitPrice, status = 'confirmed') {
  const code = `EVT-${randomInt(100000, 999999)}`;
  db.prepare(`
    INSERT INTO bookings (code, user_id, event_id, tier_id, quantity, unit_price, total, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(code, userId, eventId, tierId, quantity, unitPrice, quantity * unitPrice, status);
  return code;
}

export function seedDatabase() {
  const { c } = db.prepare('SELECT COUNT(*) AS c FROM users').get();
  if (c > 0) return;

  const adminId = createUser('Admin', 'admin@eventify.dev', 'admin123', 'admin');
  const organizerId = createUser('Aria Organizer', 'organizer@eventify.dev', 'organizer123', 'organizer');
  const userId = createUser('Demo User', 'user@eventify.dev', 'user123', 'user');

  const techId = createEvent(organizerId, {
    title: 'TechNova 2027',
    description:
      'A two-day gathering of engineers, founders and product minds for talks, workshops and networking. Join industry leaders as they share what is next in AI, cloud and product design.',
    category: 'Technology',
    venue: 'Bharat Mandapam',
    city: 'Bangalore',
    date_time: '2027-01-22T18:00:00',
    color_start: '#4f46e5',
    color_end: '#8b5cf6',
    tiers: [
      { name: 'General Admission', price: 45, capacity: 200, sold: 60 },
      { name: 'VIP Lounge', price: 120, capacity: 40, sold: 12 }
    ]
  });

  const foodId = createEvent(organizerId, {
    title: 'Culinary Masters Live',
    description:
      'Watch master chefs cook live, taste seasonal dishes and take part in hands-on demonstrations. A celebration of local flavours and modern culinary technique.',
    category: 'Food & Beverage',
    venue: 'Leela Palace',
    city: 'Mumbai',
    date_time: '2027-02-05T19:30:00',
    color_start: '#f97316',
    color_end: '#ef4444',
    tiers: [
      { name: 'Tasting Pass', price: 35, capacity: 150, sold: 40 },
      { name: "Chef's Table", price: 150, capacity: 20, sold: 5 }
    ]
  });

  const musicId = createEvent(organizerId, {
    title: 'Groove Under Stars',
    description:
      'An outdoor night of live music, neon lights and city energy. Featuring indie headliners, DJ sets and a fireworks finale after the last song.',
    category: 'Music',
    venue: 'Nagarjuna Sagar Open Air',
    city: 'Hyderabad',
    date_time: '2027-02-18T19:00:00',
    color_start: '#0ea5e9',
    color_end: '#6366f1',
    tiers: [
      { name: 'General Admission', price: 30, capacity: 500, sold: 210 },
      { name: 'Premium Viewing', price: 80, capacity: 100, sold: 30 }
    ]
  });

  const businessId = createEvent(organizerId, {
    title: 'Future Leaders Summit',
    description:
      'A full-day summit for emerging leaders covering strategy, technology and personal growth. Includes keynote panels, case studies and a curated networking lunch.',
    category: 'Business',
    venue: 'Hyderabad International Convention Centre',
    city: 'Hyderabad',
    date_time: '2027-03-08T10:00:00',
    color_start: '#10b981',
    color_end: '#059669',
    tiers: [
      { name: 'Standard Pass', price: 50, capacity: 300, sold: 90 },
      { name: 'Business Pass', price: 200, capacity: 50, sold: 15 }
    ]
  });

  const artsId = createEvent(organizerId, {
    title: 'Artisan Craft Expo',
    description:
      'Explore pottery, textiles, jewellery and printmaking from regional makers. Shop directly from artisans and join short workshops in ceramics and block printing.',
    category: 'Arts',
    venue: 'Chennai Craft Centre',
    city: 'Chennai',
    date_time: '2027-01-30T11:00:00',
    color_start: '#f59e0b',
    color_end: '#ef4444',
    tiers: [
      { name: 'Entry Pass', price: 15, capacity: 250, sold: 120 },
      { name: 'Workshop Pass', price: 60, capacity: 40, sold: 18 }
    ]
  });

  const wellnessId = createEvent(organizerId, {
    title: 'Wellness Retreat',
    description:
      'A calm day of yoga, guided meditation, nutrition talks and organic plant-based meals. Designed to help you reset and build routines that last.',
    category: 'Health',
    venue: 'Om Shanti Ashram',
    city: 'Pune',
    date_time: '2027-03-20T07:00:00',
    color_start: '#ec4899',
    color_end: '#8b5cf6',
    tiers: [
      { name: 'Day Pass', price: 40, capacity: 120, sold: 25 },
      { name: 'Full Retreat', price: 180, capacity: 30, sold: 6 }
    ]
  });

  createBooking(userId, techId, 1, 2, 45);
  createBooking(userId, musicId, 2, 1, 80);

  console.log('Database seeded with demo accounts:');
  console.log('  admin@eventify.dev / admin123 (admin)');
  console.log('  organizer@eventify.dev / organizer123 (organizer)');
  console.log('  user@eventify.dev / user123 (user)');
  console.log(`Event IDs: tech=${techId}, food=${foodId}, music=${musicId}, business=${businessId}, arts=${artsId}, wellness=${wellnessId}`);
}

const isDirectRun =
  process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);

if (isDirectRun) {
  seedDatabase();
}