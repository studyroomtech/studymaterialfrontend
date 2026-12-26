// Display helpers for test series: clocks, durations and marks.

const SECONDS_PER_MINUTE = 60;
const SECONDS_PER_HOUR = 3600;

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

/** 754 -> "12:34"; 3725 -> "1:02:05". Negative input shows as 00:00. */
export function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / SECONDS_PER_HOUR);
  const minutes = Math.floor((safe % SECONDS_PER_HOUR) / SECONDS_PER_MINUTE);
  const seconds = safe % SECONDS_PER_MINUTE;
  return hours > 0
    ? `${hours}:${pad(minutes)}:${pad(seconds)}`
    : `${pad(minutes)}:${pad(seconds)}`;
}

/** 3600 -> "60 min"; 90 -> "1.5 min". */
export function formatMinutes(totalSeconds: number): string {
  const minutes = Math.round((totalSeconds / SECONDS_PER_MINUTE) * 10) / 10;
  return `${minutes} min`;
}

/** 1 -> "1"; 0.25 -> "0.25"; 22.5 -> "22.5". At most two decimals. */
export function formatMarks(value: number): string {
  return String(Math.round(value * 100) / 100);
}

/** 1 -> "+1"; -0.25 -> "−0.25"; 0 -> "0". For marks awarded per question. */
export function formatSignedMarks(value: number): string {
  if (value > 0) {
    return `+${formatMarks(value)}`;
  }
  if (value < 0) {
    return `−${formatMarks(Math.abs(value))}`;
  }
  return '0';
}
