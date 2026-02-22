/**
 * Format date to YYYY-MM-DD
 */
export function formatDate(date) {
  if (!date) return '';
  const d = new Date(date);
  return d.toISOString().split('T')[0];
}

/**
 * Format date to readable format
 */
export function formatReadableDate(date) {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Format time to 12-hour format
 */
export function formatTime(time) {
  if (!time) return '';
  const [hours, minutes] = time.split(':');
  const h = parseInt(hours);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const displayHour = h % 12 || 12;
  return `${displayHour}:${minutes} ${suffix}`;
}

/**
 * Format datetime
 */
export function formatDateTime(date, time) {
  return `${formatReadableDate(date)} at ${formatTime(time)}`;
}

/**
 * Get minimum date (today) for date input
 */
export function getMinDate() {
  return formatDate(new Date());
}

/**
 * Get maximum date (3 months from now) for date input
 */
export function getMaxDate() {
  const date = new Date();
  date.setMonth(date.getMonth() + 3);
  return formatDate(date);
}
