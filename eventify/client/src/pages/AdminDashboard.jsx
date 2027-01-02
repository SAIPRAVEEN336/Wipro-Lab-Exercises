import { useEffect, useState } from 'react';
import Icon from '../components/Icon.jsx';
import { api } from '../api.js';
import { formatCurrency, formatDateTime } from '../lib.js';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'users', label: 'Users' },
  { id: 'events', label: 'Events' },
  { id: 'bookings', label: 'Bookings' }
];

export default function AdminDashboard() {
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(null);

  useEffect(() => {
    let active = true;

    Promise.all([api('/admin/stats'), api('/admin/users'), api('/admin/events'), api('/admin/bookings')])
      .then(([statsData, usersData, eventsData, bookingsData]) => {
        if (!active) return;
        setStats(statsData.stats);
        setUsers(usersData.users);
        setEvents(eventsData.events);
        setBookings(bookingsData.bookings);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function toggleStatus(event) {
    const nextStatus = event.status === 'published' ? 'cancelled' : 'published';
    setBusy(`event-${event.id}`);
    setActionError('');

    try {
      await api(`/admin/events/${event.id}/status`, { method: 'PATCH', body: { status: nextStatus } });
      setEvents((current) =>
        current.map((item) => (item.id === event.id ? { ...item, status: nextStatus } : item))
      );
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(null);
    }
  }

  if (loading) {
    return (
      <div className="container page-loader">
        <span className="spinner" />
        <p>Loading admin dashboard...</p>
      </div>
    );
  }

  return (
    <div className="container page">
      <div className="page-head">
        <div>
          <span className="eyebrow">Admin</span>
          <h1>Admin console</h1>
          <p>Monitor users, events, bookings and revenue across the platform.</p>
        </div>
      </div>

      {actionError && <div className="form-error">{actionError}</div>}

      <div className="admin-tabs" role="tablist">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className={tab === item.id ? 'active' : ''}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="state-card error">
          <Icon name="alert" size={24} />
          <h3>Could not load admin data</h3>
          <p>{error}</p>
        </div>
      )}

      {!error && tab === 'overview' && (
        <>
          <div className="stats-row six">
            <div className="stat-card">
              <span>Users</span>
              <strong>{stats.users}</strong>
            </div>
            <div className="stat-card">
              <span>Organizers</span>
              <strong>{stats.organizers}</strong>
            </div>
            <div className="stat-card">
              <span>Events</span>
              <strong>{stats.events}</strong>
            </div>
            <div className="stat-card">
              <span>Bookings</span>
              <strong>{stats.bookings}</strong>
            </div>
            <div className="stat-card">
              <span>Tickets sold</span>
              <strong>{stats.tickets_sold}</strong>
            </div>
            <div className="stat-card">
              <span>Revenue</span>
              <strong>{formatCurrency(stats.revenue)}</strong>
            </div>
          </div>

          <section className="panel">
            <div className="panel-head">
              <div>
                <span className="eyebrow">Recent activity</span>
                <h2>Latest bookings</h2>
              </div>
              <span className="muted">{stats.upcoming_events} upcoming events</span>
            </div>

            {bookings.length === 0 ? (
              <div className="state-card compact">
                <p>No bookings yet.</p>
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Code</th>
                      <th>Customer</th>
                      <th>Event</th>
                      <th>Tier</th>
                      <th>Qty</th>
                      <th>Total</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.slice(0, 6).map((booking) => (
                      <tr key={booking.id}>
                        <td className="mono">{booking.code}</td>
                        <td>
                          <div className="cell-strong">{booking.user.name}</div>
                          <div className="cell-muted">{booking.user.email}</div>
                        </td>
                        <td>{booking.event.title}</td>
                        <td>{booking.tier.name}</td>
                        <td>{booking.quantity}</td>
                        <td>{formatCurrency(booking.total)}</td>
                        <td>
                          <span className={`status ${booking.status}`}>{booking.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      {!error && tab === 'users' && (
        <section className="panel">
          <div className="panel-head">
            <div>
              <span className="eyebrow">Accounts</span>
              <h2>Users</h2>
            </div>
            <span className="muted">{users.length} total</span>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Bookings</th>
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div className="cell-strong">{user.name}</div>
                    </td>
                    <td>{user.email}</td>
                    <td>
                      <span className={`role-pill ${user.role}`}>{user.role}</span>
                    </td>
                    <td>{user.bookingCount}</td>
                    <td className="muted">{user.createdAt?.slice(0, 10)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {!error && tab === 'events' && (
        <section className="panel">
          <div className="panel-head">
            <div>
              <span className="eyebrow">Event listings</span>
              <h2>Events</h2>
            </div>
            <span className="muted">{events.length} total</span>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Organizer</th>
                  <th>Date</th>
                  <th>Bookings</th>
                  <th>Revenue</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {events.map((event) => (
                  <tr key={event.id}>
                    <td>
                      <div className="cell-strong">{event.title}</div>
                      <div className="cell-muted">
                        {event.category} · {event.city}
                      </div>
                    </td>
                    <td>{event.organizerName}</td>
                    <td className="muted">{formatDateTime(event.dateTime)}</td>
                    <td>{event.bookingCount}</td>
                    <td>{formatCurrency(event.revenue)}</td>
                    <td>
                      <span className={`status ${event.status}`}>{event.status}</span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-ghost btn-xs"
                        disabled={busy === `event-${event.id}`}
                        onClick={() => toggleStatus(event)}
                      >
                        {busy === `event-${event.id}`
                          ? 'Updating...'
                          : event.status === 'published'
                            ? 'Cancel event'
                            : 'Re-publish'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {!error && tab === 'bookings' && (
        <section className="panel">
          <div className="panel-head">
            <div>
              <span className="eyebrow">Transactions</span>
              <h2>All bookings</h2>
            </div>
            <span className="muted">{bookings.length} total</span>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Customer</th>
                  <th>Event</th>
                  <th>Tier</th>
                  <th>Qty</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Booked</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking.id}>
                    <td className="mono">{booking.code}</td>
                    <td>
                      <div className="cell-strong">{booking.user.name}</div>
                      <div className="cell-muted">{booking.user.email}</div>
                    </td>
                    <td>
                      <div className="cell-strong">{booking.event.title}</div>
                      <div className="cell-muted">{formatDateTime(booking.event.dateTime)}</div>
                    </td>
                    <td>{booking.tier.name}</td>
                    <td>{booking.quantity}</td>
                    <td>{formatCurrency(booking.total)}</td>
                    <td>
                      <span className={`status ${booking.status}`}>{booking.status}</span>
                    </td>
                    <td className="muted">{booking.createdAt?.slice(0, 10)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}