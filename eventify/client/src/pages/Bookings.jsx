import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { api } from '../api.js';
import { coverStyle, formatCurrency, formatDateTime } from '../lib.js';

function formatCreated(value) {
  if (!value) return '';
  return value.replace('T', ' ').slice(0, 16);
}

export default function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [cancelling, setCancelling] = useState(null);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const data = await api('/bookings');
      setBookings(data.bookings);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function cancel(booking) {
    if (!window.confirm(`Cancel ${booking.quantity} ticket(s) for "${booking.event.title}"?`)) return;

    setCancelling(booking.id);
    setActionError('');

    try {
      await api(`/bookings/${booking.id}/cancel`, { method: 'POST' });
      setBookings((current) =>
        current.map((item) =>
          item.id === booking.id ? { ...item, status: 'cancelled', canCancel: false } : item
        )
      );
    } catch (err) {
      setActionError(err.message);
    } finally {
      setCancelling(null);
    }
  }

  const confirmed = bookings.filter((booking) => booking.status === 'confirmed');
  const spent = confirmed.reduce((sum, booking) => sum + booking.total, 0);

  return (
    <div className="container page">
      <div className="page-head">
        <div>
          <span className="eyebrow">Your account</span>
          <h1>My bookings</h1>
          <p>View tickets, keep your codes and cancel before an event starts.</p>
        </div>
        <Link className="btn btn-primary" to="/">
          <Icon name="search" size={18} />
          Browse events
        </Link>
      </div>

      <div className="stats-row">
        <div className="stat-card">
          <span>Total bookings</span>
          <strong>{bookings.length}</strong>
        </div>
        <div className="stat-card">
          <span>Active tickets</span>
          <strong>{confirmed.length}</strong>
        </div>
        <div className="stat-card">
          <span>Total spent</span>
          <strong>{formatCurrency(spent)}</strong>
        </div>
      </div>

      {actionError && <div className="form-error">{actionError}</div>}

      {loading && (
        <div className="page-loader">
          <span className="spinner" />
          <p>Loading bookings...</p>
        </div>
      )}

      {!loading && error && (
        <div className="state-card error">
          <Icon name="alert" size={24} />
          <h3>Could not load bookings</h3>
          <p>{error}</p>
          <button type="button" className="btn btn-primary" onClick={load}>
            Try again
          </button>
        </div>
      )}

      {!loading && !error && bookings.length === 0 && (
        <div className="state-card">
          <Icon name="ticket" size={32} />
          <h3>No bookings yet</h3>
          <p>When you book an event, your ticket code will show up here.</p>
          <Link className="btn btn-primary" to="/">
            Find an event
          </Link>
        </div>
      )}

      {!loading && !error && bookings.length > 0 && (
        <div className="booking-list">
          {bookings.map((booking) => (
            <article className="booking-card" key={booking.id}>
              <div className="booking-cover" style={coverStyle(booking.event)}>
                <div className="cover-pattern" />
                <span className="booking-cover-title">{booking.event.title}</span>
                <span className="booking-cover-date">{formatDateTime(booking.event.dateTime)}</span>
              </div>

              <div className="booking-body">
                <div className="booking-top">
                  <div>
                    <span className={`status ${booking.status}`}>{booking.status}</span>
                    <h3>{booking.event.title}</h3>
                    <p className="muted">
                      {formatDateTime(booking.event.dateTime)} · {booking.event.venue}, {booking.event.city}
                    </p>
                  </div>
                  <div className="code-box">
                    <span>Ticket code</span>
                    <strong>{booking.code}</strong>
                  </div>
                </div>

                <div className="booking-details">
                  <div>
                    <span>Tier</span>
                    <strong>{booking.tier.name}</strong>
                  </div>
                  <div>
                    <span>Quantity</span>
                    <strong>
                      {booking.quantity} ticket{booking.quantity > 1 ? 's' : ''}
                    </strong>
                  </div>
                  <div>
                    <span>Unit price</span>
                    <strong>{formatCurrency(booking.unitPrice)}</strong>
                  </div>
                  <div>
                    <span>Total paid</span>
                    <strong>{formatCurrency(booking.total)}</strong>
                  </div>
                </div>

                <div className="booking-foot">
                  <span className="muted">Booked on {formatCreated(booking.createdAt)}</span>
                  {booking.canCancel ? (
                    <button
                      type="button"
                      className="btn btn-danger-ghost btn-sm"
                      disabled={cancelling === booking.id}
                      onClick={() => cancel(booking)}
                    >
                      {cancelling === booking.id ? 'Cancelling...' : 'Cancel booking'}
                    </button>
                  ) : (
                    <span className="auto-cancel-note">
                      <Icon name="check" size={15} />
                      {booking.status === 'cancelled'
                        ? 'Booking cancelled'
                        : 'No cancellations available for this event'}
                    </span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}