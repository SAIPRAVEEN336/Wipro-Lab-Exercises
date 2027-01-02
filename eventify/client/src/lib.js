export const CATEGORIES = [
  'Technology',
  'Music',
  'Business',
  'Food & Beverage',
  'Arts',
  'Health'
];

export function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(Number(value) || 0);
}

export function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

export function formatTime(iso) {
  return new Date(iso).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function formatDateTime(iso) {
  return `${formatDate(iso)} at ${formatTime(iso)}`;
}

export function coverStyle(event) {
  return {
    background: `linear-gradient(135deg, ${event.colorStart || '#4f46e5'} 0%, ${event.colorEnd || '#8b5cf6'} 100%)`
  };
}

export function toInputDateTime(iso) {
  if (!iso) return '';
  return iso.slice(0, 16);
}

export function seatsLabel(total, sold) {
  const left = Math.max(0, total - sold);
  return left === 0 ? 'Sold out' : `${left} left`;
}