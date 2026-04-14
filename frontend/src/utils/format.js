export function formatDate(value) {
  if (!value) {
    return 'Recently added';
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return 'Recently added';
  }

  return parsed.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatCount(value) {
  return new Intl.NumberFormat().format(Number(value) || 0);
}

export function normalizeType(type) {
  const rawType = String(type || 'Free').toLowerCase();
  return rawType === 'paid' ? 'Paid' : 'Free';
}