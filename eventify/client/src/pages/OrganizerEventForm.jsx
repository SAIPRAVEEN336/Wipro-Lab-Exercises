import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { api } from '../api.js';
import { CATEGORIES, toInputDateTime } from '../lib.js';

function defaultDateTime() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  date.setHours(18, 0, 0, 0);

  const pad = (value) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function newTier() {
  return {
    key: `new-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    id: null,
    name: '',
    price: '0',
    capacity: '100',
    sold: 0
  };
}

export default function OrganizerEventForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const editing = Boolean(id);

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Technology',
    venue: '',
    city: '',
    dateTime: defaultDateTime(),
    colorStart: '#4f46e5',
    colorEnd: '#8b5cf6'
  });
  const [tiers, setTiers] = useState([newTier()]);
  const [loading, setLoading] = useState(editing);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!editing) return;

    let active = true;
    setLoading(true);
    setError('');

    api('/organizer/events')
      .then((data) => {
        const event = data.events.find((item) => String(item.id) === id);
        if (!event) throw new Error('Event not found');
        if (!active) return;

        setForm({
          title: event.title,
          description: event.description,
          category: event.category,
          venue: event.venue,
          city: event.city,
          dateTime: toInputDateTime(event.dateTime),
          colorStart: event.colorStart,
          colorEnd: event.colorEnd
        });
        setTiers(
          event.tiers.map((tier) => ({
            key: `existing-${tier.id}`,
            id: tier.id,
            name: tier.name,
            price: String(tier.price),
            capacity: String(tier.capacity),
            sold: tier.sold
          }))
        );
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
  }, [editing, id]);

  function updateField(field) {
    return (event) => setForm({ ...form, [field]: event.target.value });
  }

  function updateTier(key, field, value) {
    setTiers((current) => current.map((tier) => (tier.key === key ? { ...tier, [field]: value } : tier)));
  }

  function addTier() {
    setTiers((current) => [...current, newTier()]);
  }

  function removeTier(key) {
    setTiers((current) => current.filter((tier) => tier.key !== key));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    const payload = {
      ...form,
      tiers: tiers.map((tier) => ({
        id: tier.id,
        name: tier.name,
        price: tier.price,
        capacity: tier.capacity
      }))
    };

    try {
      if (editing) {
        await api(`/organizer/events/${id}`, { method: 'PUT', body: payload });
      } else {
        await api('/organizer/events', { method: 'POST', body: payload });
      }
      navigate('/organizer', { replace: true });
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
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

  return (
    <div className="container page">
      <Link to="/organizer" className="back-link">
        <Icon name="arrowLeft" size={17} />
        Back to dashboard
      </Link>

      <div className="page-head">
        <div>
          <span className="eyebrow">{editing ? 'Edit event' : 'New event'}</span>
          <h1>{editing ? 'Edit event' : 'Create an event'}</h1>
          <p>Fill in the details and set up your ticket tiers.</p>
        </div>
      </div>

      {error && <div className="form-error">{error}</div>}

      <form className="panel form-panel" onSubmit={handleSubmit}>
        <div className="form-grid">
          <label>
            Event title
            <input
              type="text"
              value={form.title}
              onChange={updateField('title')}
              placeholder="e.g. TechNova 2027"
              required
            />
          </label>

          <label>
            Category
            <select value={form.category} onChange={updateField('category')}>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>

          <label>
            Venue
            <input
              type="text"
              value={form.venue}
              onChange={updateField('venue')}
              placeholder="e.g. Bharat Mandapam"
              required
            />
          </label>

          <label>
            City
            <input
              type="text"
              value={form.city}
              onChange={updateField('city')}
              placeholder="e.g. Bangalore"
              required
            />
          </label>

          <label>
            Date and time
            <input
              type="datetime-local"
              value={form.dateTime}
              onChange={updateField('dateTime')}
              required
            />
          </label>

          <div className="color-picker">
            <span>Cover colors</span>
            <div className="color-fields">
              <label>
                Start
                <input
                  type="color"
                  value={form.colorStart}
                  onChange={updateField('colorStart')}
                  aria-label="Cover start color"
                />
              </label>
              <label>
                End
                <input
                  type="color"
                  value={form.colorEnd}
                  onChange={updateField('colorEnd')}
                  aria-label="Cover end color"
                />
              </label>
              <div
                className="color-preview"
                style={{
                  background: `linear-gradient(135deg, ${form.colorStart}, ${form.colorEnd})`
                }}
              />
            </div>
          </div>

          <label className="span-2">
            Description
            <textarea
              rows="5"
              value={form.description}
              onChange={updateField('description')}
              placeholder="Tell people what makes your event worth attending."
              required
            />
          </label>
        </div>

        <div className="tier-editor">
          <div className="tier-editor-head">
            <div>
              <h3>Ticket tiers</h3>
              <p className="muted">Set pricing and capacity for each tier. You cannot remove a tier that has bookings.</p>
            </div>
            <span className="count-pill">{tiers.length}</span>
          </div>

          <div className="tier-editor-list">
            {tiers.map((tier, index) => (
              <div className="tier-editor-row" key={tier.key}>
                <span className="tier-index">{index + 1}</span>
                <input
                  type="text"
                  value={tier.name}
                  onChange={(event) => updateTier(tier.key, 'name', event.target.value)}
                  placeholder="Tier name"
                  required
                />
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={tier.price}
                  onChange={(event) => updateTier(tier.key, 'price', event.target.value)}
                  placeholder="Price"
                  required
                />
                <input
                  type="number"
                  min="1"
                  value={tier.capacity}
                  onChange={(event) => updateTier(tier.key, 'capacity', event.target.value)}
                  placeholder="Capacity"
                  required
                />
                {tier.sold > 0 && <span className="tier-sold">{tier.sold} sold</span>}
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => removeTier(tier.key)}
                  disabled={tiers.length === 1 || tier.sold > 0}
                  aria-label="Remove tier"
                >
                  <Icon name="x" size={16} />
                </button>
              </div>
            ))}
          </div>

          <button type="button" className="btn btn-ghost btn-sm" onClick={addTier}>
            <Icon name="plus" size={16} />
            Add tier
          </button>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Saving...' : editing ? 'Save changes' : 'Create event'}
          </button>
          <Link to="/organizer" className="btn btn-ghost">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}