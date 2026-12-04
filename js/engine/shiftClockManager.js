export class ShiftClockManager {
  constructor() {
    this.reset();
  }

  reset() {
    // Start shift at 06:30 AM (390 minutes) so operator quickly sees morning & peak transitions
    this.simMinutes = 6 * 60 + 30;
  }

  update(deltaSeconds) {
    // 1 real second = 6 simulated minutes (full 24h cycle = 240 real seconds)
    this.simMinutes = (this.simMinutes + deltaSeconds * 6) % 1440;

    const hour = Math.floor(this.simMinutes / 60);
    const minute = Math.floor(this.simMinutes % 60);
    const formattedTime = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

    let periodId = 'STANDARD';
    let periodLabel = 'STANDARD DAY (1.0x)';
    let tariffMultiplier = 1.0;

    if (hour >= 17 && hour <= 22) {
      periodId = 'PEAK';
      periodLabel = 'EVENING PEAK (1.75x)';
      tariffMultiplier = 1.75;
    } else if (hour < 7 || hour === 23) {
      periodId = 'OFFPEAK';
      periodLabel = 'OFF-PEAK NIGHT (0.75x)';
      tariffMultiplier = 0.75;
    }

    // Smooth daylight factor (0.0 = midnight, 1.0 = noon)
    const dayAngle = ((this.simMinutes - 360) / 1440) * Math.PI * 2;
    const daylight = Math.max(0, Math.min(1, 0.5 + 0.5 * Math.sin(dayAngle)));

    return {
      hour,
      formattedTime,
      periodId,
      periodLabel,
      tariffMultiplier,
      daylight
    };
  }
}