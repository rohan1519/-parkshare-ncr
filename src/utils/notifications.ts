import { Booking, Language } from '../types';

// Web Audio API chime tone generator for notifications
export function playNotificationChime(): void {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();

    // Pleasant dual-tone chime (E5 -> A5)
    const now = ctx.currentTime;
    
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(659.25, now); // E5
    gain1.gain.setValueAtTime(0.15, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.3);

    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(880.0, now + 0.15); // A5
    gain2.gain.setValueAtTime(0.2, now + 0.15);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.15);
    osc2.stop(now + 0.55);
  } catch (err) {
    console.warn('Audio chime playback blocked or unsupported:', err);
  }
}

// Request Browser Native Notification Permission
export async function requestBrowserNotificationPermission(): Promise<boolean> {
  if (!('Notification' in window)) {
    console.warn('Browser does not support desktop notifications');
    return false;
  }

  if (Notification.permission === 'granted') {
    return true;
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  return false;
}

// Send Native Browser Notification
export function sendNativeBrowserNotification(
  title: string,
  body: string,
  iconUrl?: string
): void {
  if (!('Notification' in window) || Notification.permission !== 'granted') {
    return;
  }

  try {
    const notification = new Notification(title, {
      body,
      icon: iconUrl || '/favicon.ico',
      tag: 'parkshare-booking-alert',
    });

    notification.onclick = () => {
      window.focus();
      notification.close();
    };
  } catch (err) {
    console.error('Error triggering browser notification:', err);
  }
}

// Trigger 15-Minute Pre-Arrival Alert
export function trigger15MinBookingAlert(
  booking: Booking,
  language: Language,
  onToastMessage: (msg: string) => void
): void {
  // Play chime audio
  playNotificationChime();

  const titleEn = `⏰ Upcoming Parking Spot Starting Soon!`;
  const bodyEn = `Your spot at "${booking.spotTitle}" starts in 15 minutes (${booking.vehicleNumber}). Get ready!`;

  const titleHi = `⏰ आगामी पार्किंग समय जल्द शुरू होने वाला है!`;
  const bodyHi = `"${booking.spotTitle}" पर आपकी पार्किंग 15 मिनट में शुरू होगी (${booking.vehicleNumber})।`;

  const title = language === 'hi' ? titleHi : titleEn;
  const body = language === 'hi' ? bodyHi : bodyEn;

  // 1. Toast in-app
  onToastMessage(`🔔 ${title} - ${body}`);

  // 2. Native Browser Notification
  sendNativeBrowserNotification(title, body);
}

// Memory cache of notified booking IDs in this session
const notifiedSet = new Set<string>();

// Check active bookings and trigger alerts if within 15 minutes
export function checkUpcomingBookingReminders(
  bookings: Booking[],
  language: Language,
  onToastMessage: (msg: string) => void,
  onMarkNotified?: (bookingId: string) => void
): void {
  const now = Date.now();

  bookings.forEach((b) => {
    if (b.status !== 'active') return;
    if (notifiedSet.has(b.id) || b.notified15Min) return;

    const startTimeMs = new Date(b.startTime).getTime();
    if (isNaN(startTimeMs)) return;

    // Difference in minutes between start time and current time
    const diffMinutes = (startTimeMs - now) / (1000 * 60);

    // If start time is within 0 to 15.5 minutes from now (or slightly past, up to 2 mins ago)
    if (diffMinutes <= 15.5 && diffMinutes >= -2) {
      notifiedSet.add(b.id);
      trigger15MinBookingAlert(b, language, onToastMessage);
      if (onMarkNotified) {
        onMarkNotified(b.id);
      }
    }
  });
}
