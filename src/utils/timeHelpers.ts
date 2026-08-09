export function parseTimeToMinutes(timeStr: string): number {
  if (!timeStr) return 0;
  const [hours, minutes] = timeStr.split(':').map(Number);
  return (hours || 0) * 60 + (minutes || 0);
}

export function getCurrentMinutesFromMidnight(): number {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
}

export function formatTime12h(timeStr: string): string {
  if (!timeStr) return '';
  const [hours24, mins] = timeStr.split(':').map(Number);
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 || 12;
  const minsPadded = (mins < 10 ? '0' : '') + mins;
  return `${hours12}:${minsPadded} ${period}`;
}

export function isTaskActiveNow(startTime: string, endTime: string): boolean {
  const nowMins = getCurrentMinutesFromMidnight();
  const startMins = parseTimeToMinutes(startTime);
  let endMins = parseTimeToMinutes(endTime);

  // Handle overnight tasks (e.g. 21:00 to 00:30 or 00:30 to 07:00)
  if (endMins < startMins) {
    endMins += 24 * 60;
    if (nowMins < startMins) {
      return (nowMins + 24 * 60) >= startMins && (nowMins + 24 * 60) <= endMins;
    }
  }

  return nowMins >= startMins && nowMins <= endMins;
}

export function calculateTaskProgress(startTime: string, endTime: string): number {
  const nowMins = getCurrentMinutesFromMidnight();
  const startMins = parseTimeToMinutes(startTime);
  let endMins = parseTimeToMinutes(endTime);

  if (endMins < startMins) {
    endMins += 24 * 60;
  }

  const adjustedNow = (endMins > 24 * 60 && nowMins < startMins) ? nowMins + 24 * 60 : nowMins;

  if (adjustedNow < startMins) return 0;
  if (adjustedNow >= endMins) return 100;

  const total = endMins - startMins;
  const elapsed = adjustedNow - startMins;
  return Math.min(100, Math.max(0, Math.round((elapsed / total) * 100)));
}

export function formatMinutesToReadable(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h > 0 && m > 0) return `${h}h ${m}m`;
  if (h > 0) return `${h}h`;
  return `${m}m`;
}
