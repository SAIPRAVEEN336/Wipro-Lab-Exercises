import { useEffect, useState } from 'react';
import EventCard from '../components/EventCard.jsx';
import Icon from '../components/Icon.jsx';
import { CATEGORIES } from '../lib.js';

const FEATURES = [
  {
    icon: 'search',
    title: 'Discover with ease',
    text: 'Search by event, venue or city and filter by category to find exactly what you are after.'
  },
  {
    icon: 'ticket',
    title: 'Instant booking',
    text: 'Choose your ticket tier, pick how many you need and complete a secure checkout in under a minute.'
  },
  {
    icon: 'sparkles',
    title: 'Built for organizers',
    text: 'Create events, manage ticket tiers and track sales, revenue and bookings from one dashboard.'
  }
];

export default function Home() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState('date');
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 250);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();

    if (debouncedSearch) params.set('search', debouncedSearch);
    if (category !== 'all') params.set('category', category);
    params.set('sort', sort);

    setLoading(true);
    setError('');

    fetch(`/api/events?${params.toString()}`, { signal: controller.signal })
      .then((response) => response.json().then((data) => ({ ok: response.ok, data })))
      .then(({ ok, data }) => {
        if (!ok) throw new Error(data.message || 'Could not load events');
        setEvents(data.events);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [debouncedSearch, category, sort, reload]);

  return (
    <div>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-copy">
            <span className="eyebrow light">
              <Icon name="sparkles" size={16} />
              Events worth showing up for
            </span>
            <h1>Find your next unforgettable event.</h1>
            <p className="hero-text">
              Discover concerts, conferences, festivals and community gatherings. Browse events, pick your
              tickets and get your booking instantly.
            </p>

            <div className="hero-search">
              <Icon name="search" size={20} />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search events, venues or cities"
                aria-label="Search events"
              />
              {search && (
                <button type="button" className="icon-btn light" onClick={() => setSearch('')} aria-label="Clear search">
                  <Icon name="x" size={18} />
                </button>
              )}
            </div>

            <div className="hero-chips">
              <button
                type="button"
                className={`chip ${category === 'all' ? 'active' : ''}`}
                onClick={() => setCategory('all')}
              >
                All events
              </button>
              {CATEGORIES.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`chip ${category === item ? 'active' : ''}`}
                  onClick={() => setCategory(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="hero-art" aria-hidden="true">
            <div className="hero-orbit" />
            <div className="hero-ticket">
              <span className="ticket-label">
                <Icon name="check" size={14} /> Ticket confirmed
              </span>
              <strong>TechNova 2027</strong>
              <span>22 Jan 2027 · 18:00</span>
              <span className="ticket-venue">Bangalore</span>
              <div className="ticket-stub" />
              <span className="ticket-code">EVT-482913</span>
            </div>
            <div className="hero-float stat">
              <span className="float-icon">
                <Icon name="users" size={18} />
              </span>
              <span>
                12k+ attendees
                <small>Last 12 months</small>
              </span>
            </div>
            <div className="hero-float pill">
              <Icon name="check" size={16} /> Secure checkout
            </div>
          </div>
        </div>
      </section>

      <section className="section container">
        <div className="section-head">
          <div>
            <span className="eyebrow">Discover</span>
            <h2>Upcoming events</h2>
          </div>
          <span className="results-count">
            {loading ? 'Loading events...' : `${events.length} ${events.length === 1 ? 'event' : 'events'} found`}
          </span>
        </div>

        <div className="toolbar">
          <div className="chips">
            <button
              type="button"
              className={`chip ${category === 'all' ? 'active' : ''}`}
              onClick={() => setCategory('all')}
            >
              All
            </button>
            {CATEGORIES.map((item) => (
              <button
                key={item}
                type="button"
                className={`chip ${category === item ? 'active' : ''}`}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <label className="sort">
            <span>Sort by</span>
            <select value={sort} onChange={(event) => setSort(event.target.value)}>
              <option value="date">Date: soonest</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="date-desc">Date: latest</option>
            </select>
          </label>
        </div>

        {loading && (
          <div className="events-grid">
            {[0, 1, 2, 3, 4, 5].map((item) => (
              <div className="event-card skeleton-card" key={item}>
                <div className="skeleton cover" />
                <div className="event-body">
                  <div className="skeleton line" />
                  <div className="skeleton line short" />
                  <div className="skeleton line medium" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="state-card error">
            <Icon name="alert" size={24} />
            <h3>Could not load events</h3>
            <p>{error}</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setReload((value) => value + 1)}
            >
              Try again
            </button>
          </div>
        )}

        {!loading && !error && events.length === 0 && (
          <div className="state-card">
            <Icon name="search" size={28} />
            <h3>No events found</h3>
            <p>Try a different search term or category.</p>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setSearch('');
                setCategory('all');
              }}
            >
              Clear filters
            </button>
          </div>
        )}

        {!loading && !error && events.length > 0 && (
          <div className="events-grid">
            {events.map((event) => (
              <EventCard event={event} key={event.id} />
            ))}
          </div>
        )}
      </section>

      <section className="section features-section">
        <div className="container">
          <div className="section-head center">
            <div>
              <span className="eyebrow">Why Eventify</span>
              <h2>Everything you need for a great event</h2>
            </div>
          </div>

          <div className="features-grid">
            {FEATURES.map((feature) => (
              <div className="feature-card" key={feature.title}>
                <span className="feature-icon">
                  <Icon name={feature.icon} size={22} />
                </span>
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}