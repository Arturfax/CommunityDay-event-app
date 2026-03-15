import { COUNTRIES } from './constants';

const ASCII_A_CODE = 65;
const FLAG_EMOJI_BASE = 0x1f1e6;

function countryCodeToFlagEmoji(countryCode: string): string | null {
  const normalizedCode = countryCode.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(normalizedCode)) {
    return null;
  }

  return String.fromCodePoint(
    ...normalizedCode.split('').map((character) => FLAG_EMOJI_BASE + character.charCodeAt(0) - ASCII_A_CODE)
  );
}

export function getFlagEmoji(countryCode: string): string {
  const normalizedCode = countryCode.trim().toUpperCase();
  const country = COUNTRIES.find((item) => item.code === normalizedCode);
  return countryCodeToFlagEmoji(country?.code ?? normalizedCode) ?? String.fromCodePoint(0x1f310);
}

export function getCountryName(countryCode: string): string {
  const normalizedCode = countryCode.trim().toUpperCase();
  const country = COUNTRIES.find((item) => item.code === normalizedCode);
  return country?.name ?? normalizedCode;
}

export function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

export function formatTimeRange(start: Date, end: Date): string {
  return `${formatTime(start)} - ${formatTime(end)}`;
}

export function isExpertAvailableNow(
  availability: Array<{ date: string; startTime: string; endTime: string }>
): boolean {
  const now = new Date();
  const today = now.toISOString().split('T')[0];
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  return availability.some(
    (slot) => slot.date === today && slot.startTime <= currentTime && currentTime <= slot.endTime
  );
}

export function getInitials(firstName: string, lastName: string): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

export function getVotePercentage(voteCount: number, totalVotes: number): number {
  if (totalVotes === 0) {
    return 0;
  }

  return Math.round((voteCount / totalVotes) * 100);
}

export function groupBy<T>(array: T[], key: keyof T): Record<string, T[]> {
  return array.reduce(
    (accumulator, item) => {
      const groupKey = String(item[key]);
      if (!accumulator[groupKey]) {
        accumulator[groupKey] = [];
      }

      accumulator[groupKey].push(item);
      return accumulator;
    },
    {} as Record<string, T[]>
  );
}
