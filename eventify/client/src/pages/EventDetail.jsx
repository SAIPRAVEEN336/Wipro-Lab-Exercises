import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { coverStyle, formatCurrency, formatDateTime } from '../lib.js';

const emptyPayment = { name: '', email: '', card: '', expiry: '', cvc: '' };

export default function EventDetail() {
  const { id } = useParams();
  const { user, loading: authLoading } = useAuth();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tierId, setTierId] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [confirmed, setConfirmed] = useState(null);
  const [paying, setPaying] = useState(false);
  const [formError, setFormError] = useState('');
  const [payment, setPayment] = useState(emptyPayment);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    fetch(`/api/events/${id}`)
      .then((response) => response.json().then((data) => ({ ok: response.ok, data })))
      .then(({ ok, data }) => {
        if (!ok) throw new Error(data.message || 'Could not load event');
        if (!active) return;
        setEvent(data.event);
        setTierId((current) =>
          current && data.event.tiers.some((tier) => tier.id === current)
            ? current
            : data.event.tiers[0]?.id ?? null
        );
        setQuantity(1);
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
  }, [id]);

  useEffect(() => {
    if (!user) return;
    setPayment((current) => ({ ...current, name: user.name, email: user.email }));
  }, [user]);

  const selectedTier = event?.tiers.find((tier) => tier.id === tierId) || null;
  const maxQty = selectedTier ? Math.min(10, selectedTier.available) : 0;
  const soldOut = event?.tiers.length ? event.tiers.every((tier) => tier.available === 0) : false;
  const total = selectedTier ? selectedTier.price * quantity : 0;

  useEffect(() => {
    setQuantity((current) => Math.min(current, Math.max(1, maxQty || 1)));
  }, [maxQty]);

  function chooseTier(tier) {
    setTierId(tier.id);
    setQuantity(Math.min(1, tier.available));
  }

  async function handlePayment(eventSubmit) {
    eventSubmit.preventDefault();
    setFormError('');

    if (!payment.name.trim() || !payment.email.trim() || !payment.card.trim() || !payment.expiry.trim() || !payment.cvc.trim()) {
      setFormError('Fill in all payment details to continue.');
      return;
    }
    if (!payment.card.replace(/\s/g, '').match(/^\d{15,16}$/)) {
      setFormError('Enter a valid 16-digit card number.');
      return;
    }
    if (!payment.expiry.match(/^(0[1-9]|1[0-2])\/\d{2}$/)) {
      setFormError('Enter the expiry as MM/YY.');
      return;
    }
    if (!payment.cvc.match(/^\d{3,4}$/)) {
      setFormError('Enter a valid CVC.');
      return;
    }

    setPaying(true);

    try {
      const data = await api(`/events/${event.id}/book`, {
        method: 'POST',
        body: { tierId: selectedTier.id, quantity }
      });
      setConfirmed(data.booking);
      setCheckoutOpen(false);
      setPayment(emptyPayment);

      const refreshed = await fetch(`/api/events/${event.id}`);
      if (refreshed.ok) {
        const data2 = await refreshed.json();
        setEvent(data2.event);
        setTierId((current) =>
          data2.event.tiers.some((tier) => tier.id === current) ? current : data2.event.tiers[0]?.id ?? null
        );
      }
    } catch (err) {
      setFormError(err.message);
    } finally {
      setPaying(false);
    }
  }

  if (loading) {
    return (
      <div className="container page-loader">
        <span className="spinner" />
        <p>Loading event...</p>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="container page-center">
        <div className="state-card error">
          <Icon name="alert" size={26} />
          <h3>Event not available</h3>
          <p>{error || 'This event may no longer exist.'}</p>
          <Link className="btn btn-primary" to="/">
            Browse events
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="container page-top">
        <Link to="/" className="back-link">
          <Icon name="arrowLeft" size={17} />
          Back to events
        </Link>
      </div>

      <section className="event-hero" style={coverStyle(event)}>
        <div className="cover-pattern" />
        <div className="container event-hero-content">
          <span className="cover-badge">{event.category}</span>
          <h1>{event.title}</h1>
          <div className="event-hero-meta">
            <span>
              <Icon name="calendar" size={17} />
              {formatDateTime(event.dateTime)}
            </span>
            <span>
              <Icon name="pin" size={17} />
              {event.venue}, {event.city}
            </span>
          </div>
          <p className="event-organizer">Organized by {event.organizerName}</p>
        </div>
      </section>

      <main className="container event-layout">
        <div className="event-main">
          <h2>About this event</h2>
          <p className="event-description">{event.description}</p>

          <div className="info-grid">
            <div>
              <span>Category</span>
              <strong>{event.category}</strong>
            </div>
            <div>
              <span>Venue</span>
              <strong>
                {event.venue}, {event.city}
              </strong>
            </div>
            <div>
              <span>Date</span>
              <strong>{formatDateTime(event.dateTime)}</strong>
            </div>
            <div>
              <span>Seats available</span>
              <strong>{event.seatsLeft}</strong>
            </div>
          </div>

          <h3 className="section-subtitle">Ticket tiers</h3>
          <div className="tier-list">
            {event.tiers.map((tier) => (
              <div
                className={`tier-option ${tierId === tier.id ? 'selected' : ''} ${tier.available === 0 ? 'disabled' : ''}`}
                key={tier.id}
              >
                <span className="tier-radio" />
                <span className="tier-info">
                  <strong>{tier.name}</strong>
                  <small>
                    {tier.available === 0
                      ? 'Sold out'
                      : `${tier.available} of ${tier.capacity} available`}
                  </small>
                </span>
                <span className="tier-price">{formatCurrency(tier.price)}</span>
              </div>
            ))}
          </div>
        </div>

        <aside className="booking-card">
          <div className="booking-summary">
            <div>
              <span>Tickets from</span>
              <strong>{formatCurrency(event.minPrice)}</strong>
            </div>
            <div>
              <span>Seats left</span>
              <strong>{event.seatsLeft}</strong>
            </div>
          </div>

          {soldOut ? (
            <div className="soldout-box">
              <Icon name="ticket" size={26} />
              <h3>Sold out</h3>
              <p>This event is fully booked right now. Check back later for more availability.</p>
            </div>
          ) : (
            <>
              <div className="tier-picker">
                {event.tiers.map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    className={`tier-option ${tierId === tier.id ? 'selected' : ''} ${tier.available === 0 ? 'disabled' : ''}`}
                    onClick={() => chooseTier(tier)}
                    disabled={tier.available === 0}
                  >
                    <span className="tier-radio" />
                    <span className="tier-info">
                      <strong>{tier.name}</strong>
                      <small>
                        {tier.available === 0
                          ? 'Sold out'
                          : `${tier.available} of ${tier.capacity} available`}
                      </small>
                    </span>
                    <span className="tier-price">{formatCurrency(tier.price)}</span>
                  </button>
                ))}
              </div>

              {selectedTier ? (
                <>
                  <div className="quantity-row">
                    <label>Quantity</label>
                    <div className="stepper">
                      <button
                        type="button"
                        onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                        disabled={quantity <= 1}
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>
                      <span>{quantity}</span>
                      <button
                        type="button"
                        onClick={() => setQuantity((value) => Math.min(maxQty, value + 1))}
                        disabled={quantity >= maxQty}
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>
                    <div className="total">
                      <span>Total</span>
                      <strong>{formatCurrency(total)}</strong>
                    </div>
                  </div>

                  {authLoading ? (
                    <span className="spinner" />
                  ) : user ? (
                    <button type="button" className="btn btn-primary btn-block" onClick={() => setCheckoutOpen(true)}>
                      Proceed to checkout
                    </button>
                  ) : (
                    <Link
                      className="btn btn-primary btn-block"
                      to={`/login?next=${encodeURIComponent(`/events/${event.id}`)}`}
                    >
                      Sign in to book
                    </Link>
                  )}

                  <p className="secure-note">
                    <Icon name="check" size={15} />
                    Secure checkout · Free cancellation until the event starts
                  </p>
                </>
              ) : null}
            </>
          )}
        </aside>
      </main>

      {checkoutOpen && selectedTier && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="checkout-title">
          <div className="modal checkout-modal">
            <div className="modal-head">
              <div>
                <span className="eyebrow">Checkout</span>
                <h2 id="checkout-title">Complete your booking</h2>
              </div>
              <button type="button" className="icon-btn" onClick={() => setCheckoutOpen(false)} aria-label="Close checkout">
                <Icon name="x" />
              </button>
            </div>

            <div className="checkout-summary">
              <div>
                <span>Event</span>
                <strong>{event.title}</strong>
              </div>
              <div>
                <span>Tier</span>
                <strong>{selectedTier.name}</strong>
              </div>
              <div>
                <span>Quantity</span>
                <strong>
                  {quantity} ticket{quantity > 1 ? 's' : ''} · {formatCurrency(selectedTier.price)} each
                </strong>
              </div>
              <div className="checkout-total">
                <span>Total</span>
                <strong>{formatCurrency(total)}</strong>
              </div>
            </div>

            <form className="form-grid" onSubmit={handlePayment}>
              <label>
                Full name
                <input
                  type="text"
                  autoComplete="name"
                  value={payment.name}
                  onChange={(event) => setPayment({ ...payment, name: event.target.value })}
                  placeholder="Alex Morgan"
                  required
                />
              </label>
              <label>
                Email
                <input
                  type="email"
                  autoComplete="email"
                  value={payment.email}
                  onChange={(event) => setPayment({ ...payment, email: event.target.value })}
                  placeholder="you@example.com"
                  required
                />
              </label>
              <label className="span-2">
                Cardholder name
                <input
                  type="text"
                  autoComplete="cc-name"
                  value={payment.name}
                  onChange={(event) => setPayment({ ...payment, name: event.target.value })}
                  placeholder="Alex Morgan"
                  required
                />
              </label>
              <label>
                Card number
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="cc-number"
                  value={payment.card}
                  onChange={(event) =>
                    setPayment({ ...payment, card: event.target.value.replace(/[^\d]/g, '').slice(0, 16) })
                  }
                  placeholder="1234 5678 9012 3456"
                  required
                />
              </label>
              <label>
                Expiry
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="cc-exp"
                  value={payment.expiry}
                  onChange={(event) => setPayment({ ...payment, expiry: event.target.value })}
                  placeholder="MM/YY"
                  required
                />
              </label>
              <label>
                CVC
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="cc-csc"
                  value={payment.cvc}
                  onChange={(event) => setPayment({ ...payment, cvc: event.target.value.replace(/\D/g, '').slice(0, 4) })}
                  placeholder="123"
                  required
                />
              </label>

              {formError && <div className="form-error span-2">{formError}</div>}

              <button type="submit" className="btn btn-primary btn-block span-2" disabled={paying}>
                {paying ? (
                  <>
                    <span className="spinner small" /> Processing payment...
                  </>
                ) : (
                  `Pay ${formatCurrency(total)}`
                )}
              </button>

              <p className="demo-note span-2">Demo checkout. No real payment will be charged.</p>
            </form>
          </div>
        </div>
      )}

      {confirmed && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="success-title">
          <div className="modal success-modal">
            <div className="success-icon">
              <Icon name="check" size={30} />
            </div>
            <span className="eyebrow">Booking confirmed</span>
            <h2 id="success-title">Your tickets are ready</h2>
            <p className="muted">Keep this code handy at the event entrance.</p>

            <div className="ticket">
              <div className="ticket-main">
                <span className="ticket-code">{confirmed.code}</span>
                <strong>{event.title}</strong>
                <span>{formatDateTime(event.dateTime)}</span>
                <span>
                  {event.venue}, {event.city}
                </span>
                <span className="ticket-tier">
                  {confirmed.tier.name} · {confirmed.quantity} ticket{confirmed.quantity > 1 ? 's' : ''}
                </span>
              </div>
              <div className="ticket-stub">
                <span>{formatCurrency(confirmed.total)}</span>
              </div>
            </div>

            <div className="success-actions">
              <Link className="btn btn-primary" to="/bookings">
                View my bookings
              </Link>
              <button type="button" className="btn btn-ghost" onClick={() => setConfirmed(null)}>
                Browse more
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}