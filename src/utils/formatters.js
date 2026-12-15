/**
 * Mask middle letters/digits of an Indian vehicle registration number.
 * Example: "XX 00 AB 1001" -> "XX 00 ** 1001"
 */
export function maskRegistrationNumber(reg = '') {
  const parts = reg.trim().split(/\s+/);
  if (parts.length >= 4) {
    return `${parts[0]} ${parts[1]} ** ${parts.slice(3).join(' ')}`;
  }
  if (reg.length > 6) {
    return `${reg.slice(0, 4)} ** ${reg.slice(-4)}`;
  }
  return reg;
}

/**
 * Format truck dimensions object into readable string.
 */
export function formatDimensions(dimensions) {
  if (!dimensions) return '—';
  const { lengthFt, widthFt, heightFt } = dimensions;
  return `${lengthFt} × ${widthFt} × ${heightFt} ft`;
}

/**
 * Format ISO or display timestamp cleanly.
 */
export function formatDateTime(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}
