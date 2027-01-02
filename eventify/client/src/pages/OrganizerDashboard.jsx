import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { api } from '../api.js';
import { coverStyle, formatCurrency, formatDateTime } from '../lib.js';

export default function OrganizerDashboard() {
  const [events, setEvents] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api('/organizer/events')
      .then((data) => setEvents(data.events))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedId) {
      setBookings([]);
      setSummary(null);
      return;
    }

    setBookingsLoading(true);
    setActionError('');

    api(`/organizer/events/${selectedId}/bookings`)
      .then((data) => {
        setBookings(data.bookings);
        setSummary(data.summary);
      })
      .catch((err) => {
        setActionError(err.message);
        setBookings([]);
        setSummary(null);
      })
      .finally(() => setBookingsLoading(false));
  }, [selectedId]);

  const selectedEvent = events.find((event) => event.id === selectedId) || null;

  const totals = events.reduce(
    (acc, event) => ({
      tickets: acc.tickets + event.ticketsSold,
      revenue: acc.revenue + event.revenue,
      bookings: acc.bookings + event.bookingCount
    }),
    { tickets: 0, revenue: 0, bookings: 0 }
  );

  function removeEvent(event) {
    if (!window.confirm(`Delete "${event.title}"? This cannot be undone.`)) return;

    setBusy(true);
    setActionError('');

    api(`/organizer/events/${event.id}`, { method: 'DELETE' })
      .then(() => {
        setEvents((current) => current.filter((item) => item.id !== event.id));
        if (selectedId === event.id) setSelectedId(null);
      })
      .catch((err) => setActionError(err.message))
      .finally(() => setBusy(false));
  }

  function cancelBooking(booking) {
    if (!window.confirm(`Cancel booking ${booking.code} and restock the tickets?`)) return;

    setBusy(true);
    setActionError('');

    api(`/organizer/bookings/${booking.id}/cancel`, { method: 'POST' })
      .then(() => {
        setBookings((current) =>
          current.map((item) => (item.id === booking.id ? { ...item, status: 'cancelled' } : item))
        );
        setSummary((current) =>
          current
            ? {
                ...current,
                confirmed: Math.max(0, current.confirmed - 1),
                cancelled: current.cancelled + 1,
                revenue: Math.max(0, current.revenue - booking.total)
              }
            : current
        );
        setEvents((current) =>
          current.map((event) =>
            event.id === selectedEvent.id
              ? {
                  ...event,
                  ticketsSold: Math.max(0, event.ticketsSold - booking.quantity),
                  revenue: Math.max(0, event.revenue - booking.total)
                }
              : event
          )
        );
      })
      .catch((err) => setActionError(err.message))
      .finally(() => setBusy(false));
  }

  return (
    <div className="container page">
      <div className="page-head">
        <div>
          <span className="eyebrow">Organizer</span>
          <h1>Event management</h1>
          <p>Create events, manage ticket tiers and track every booking in one place.</p>
        </div>
        <Link className="btn btn-primary" to="/organizer/new">
          <Icon name="plus" size={18} />
          Create event
        </Link>
      </div>

      {actionError && <div className="form-error">{actionError}</div>}

      {loading && (
        <div className="page-loader">
          <span className="spinner" />
          <p>Loading your events...</p>
        </div>
      )}

      {!loading && error && (
        <div className="state-card error">
          <Icon name="alert" size={24} />
          <h3>Could not load dashboard</h3>
          <p>{error}</p>
        </div>
      )}

      {!loading && !error && (
        <>
          <div className="stats-row">
            <div className="stat-card">
              <span>My events</span>
              <strong>{events.length}</strong>
            </div>
            <div className="stat-card">
              <span>Tickets sold</span>
              <strong>{totals.tickets}</strong>
            </div>
            <div className="stat-card">
              <span>Revenue</span>
              <strong>{formatCurrency(totals.revenue)}</strong>
            </div>
            <div className="stat-card">
              <span>Confirmed bookings</span>
              <strong>{totals.bookings}</strong>
            </div>
          </div>

          {selectedEvent ? (
            <section className="panel">
              <div className="panel-head">
                <div>
                  <span className="eyebrow">Bookings</span>
                  <h2>{selectedEvent.title}</h2>
                  <p className="muted">
                    {formatDateTime(selectedEvent.dateTime)} · {selectedEvent.venue}, {selectedEvent.city}
                  </p>
                </div>
                <div className="panel-actions">
                  <Link className="btn btn-ghost btn-sm" to={`/organizer/${selectedEvent.id}/edit`}>
                    <Icon name="edit" size={16} />
                    Edit event
                  </Link>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSelectedId(null)}>
                    Back to events
                  </button>
                </div>
              </div>

              {bookingsLoading ? (
                <div className="page-loader small">
                  <span className="spinner" />
                  <p>Loading bookings...</p>
                </div>
              ) : summary && bookings.length === 0 ? (
                <div className="state-card compact">
                  <Icon name="ticket" size={26} />
                  <h3>No bookings yet</h3>
                  <p>When someone books this event, you will see their details here.</p>
                </div>
              ) : summary ? (
                <>
                  <div className="mini-stats">
                    <div>
                      <span>Total bookings</span>
                      <strong>{summary.total}</strong>
                    </div>
                    <div>
                      <span>Confirmed</span>
                      <strong>{summary.confirmed}</strong>
                    </div>
                    <div>
                      <span>Cancelled</span>
                      <strong>{summary.cancelled}</strong>
                    </div>
                    <div>
                      <span>Revenue</span>
                      <strong>{formatCurrency(summary.revenue)}</strong>
                    </div>
                  </div>

                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>Customer</th>
                          <th>Tier</th>
                          <th>Qty</th>
                          <th>Total</th>
                          <th>Status</th>
                          <th>Booked</th>
                          <th></th>
                        </tr>
                      </thead>
                      <tbody>
                        {bookings.map((booking) => (
                          <tr key={booking.id}>
                            <td>
                              <div className="cell-strong">{booking.user.name}</div>
                              <div className="cell-muted">{booking.user.email}</div>
                            </td>
                            <td>{booking.tier.name}</td>
                            <td>{booking.quantity}</td>
                            <td>{formatCurrency(booking.total)}</td>
                            <td>
                              <span className={`status ${booking.status}`}>{booking.status}</span>
                            </td>
                            <td className="muted">{formatCreated(booking.createdAt)}</td>
                            <td>
                              {booking.status === 'confirmed' ? (
                                <button
                                  type="button"
                                  className="btn btn-danger-ghost btn-xs"
                                  disabled={busy}
                                  onClick={() => cancelBooking(booking)}
                                >
                                  Cancel
                                </button>
                              ) : (
                                <span className="muted">—</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              ) : null}
            </section>
          ) : (
            <section className="panel">
              <div className="panel-head">
                <div>
                  <span className="eyebrow">Overview</span>
                  <h2>My events</h2>
                </div>
                <span className="muted">{events.length} total</span>
              </div>

              {events.length === 0 ? (
                <div className="state-card compact">
                  <Icon name="sparkles" size={28} />
                  <h3>No events yet</h3>
                  <p>Create your first event and start selling tickets.</p>
                  <Link className="btn btn-primary" to="/organizer/new">
                    <Icon name="plus" size={17} />
                    Create event
                  </Link>
                </div>
              ) : (
                <div className="admin-event-list">
                  {events.map((event) => (
                    <div className="admin-event" key={event.id}>
                      <div className="admin-event-cover" style={coverStyle(event)}>
                        <div className="cover-pattern" />
                        <span>{event.category}</span>
                        {event.status === 'cancelled' && <em>Cancelled</em>}
                      </div>

                      <div className="admin-event-info">
                        <h3>{event.title}</h3>
                        <p>
                          {formatDateTime(event.dateTime)} · {event.venue}, {event.city}
                        </p>
                        <div className="admin-event-stats">
                          <span>
                            <Icon name="users" size={15} /> {event.ticketsSold} tickets
                          </span>
                          <span>
                            <Icon name="ticket" size={15} /> {formatCurrency(event.revenue)}
                          </span>
                          <span>{event.seatsLeft} seats left</span>
                          <span>{event.bookingCount} bookings</span>
                        </div>
                      </div>

                      <div className="admin-event-actions">
                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSelectedId(event.id)}>
                          <Icon name="users" size={16} />
                          Bookings
                        </button>
                        <Link className="btn btn-ghost btn-sm" to={`/organizer/${event.id}/edit`}>
                          <Icon name="edit" size={16} />
                          Edit
                        </Link>
                        <button
                          type="button"
                          className="btn btn-danger-ghost btn-sm"
                          disabled={busy}
                          onClick={() => removeEvent(event)}
                        >
                          <Icon name="trash" size={16} />
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
}

function formatCreated(value) {
  if (!value) return '';
  return value.replace('T', ' ').slice(0, 16);
}