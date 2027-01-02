import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import { coverStyle, formatCurrency, formatDate } from '../lib.js';

export default function EventCard({ event }) {
  const soldOut = event.seatsLeft === 0;

  return (
    <Link to={`/events/${event.id}`} className="event-card">
      <div className="event-cover" style={coverStyle(event)}>
        <div className="cover-pattern" />
        <span className="cover-badge">{event.category}</span>
        <span className="cover-date">
          <Icon name="calendar" size={15} />
          {formatDate(event.dateTime)}
        </span>
        {soldOut && <span className="cover-soldout">Sold out</span>}
      </div>

      <div className="event-body">
        <h3>{event.title}</h3>
        <p className="event-meta">
          <Icon name="pin" size={15} />
          {event.venue}, {event.city}
        </p>
        <div className="event-foot">
          <span className="event-price">
            From <strong>{formatCurrency(event.minPrice)}</strong>
          </span>
          <span className={`seats ${soldOut ? 'sold' : ''}`}>
            {soldOut ? 'Sold out' : `${event.seatsLeft} seats left`}
          </span>
        </div>
      </div>
    </Link>
  );
}