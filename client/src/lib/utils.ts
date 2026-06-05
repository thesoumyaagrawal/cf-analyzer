import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPercent(value: number, decimals = 1): string {
  return `${(value * 100).toFixed(decimals)}%`;
}

export function formatRating(rating: number): string {
  return rating.toLocaleString();
}

export function ratingToColor(rating: number): string {
  if (rating < 1200) return '#808080'; // gray
  if (rating < 1400) return '#008000'; // green
  if (rating < 1600) return '#03a89e'; // cyan
  if (rating < 1900) return '#0000ff'; // blue
  if (rating < 2100) return '#aa00aa'; // violet
  if (rating < 2400) return '#ff8c00'; // orange
  return '#ff0000'; // red
}

export function tagStrengthColor(acRate: number, solved: number): string {
  if (solved < 5 || acRate < 0.4) return '#ef4444'; // red — weak
  if (acRate < 0.65) return '#f59e0b'; // amber — mid
  return '#10b981'; // emerald — strong
}

export function difficultyBuckets(): string[] {
  const buckets: string[] = [];
  for (let lo = 800; lo <= 3400; lo += 200) {
    buckets.push(`${lo}-${lo + 199}`);
  }
  return buckets;
}

export function tsToDate(seconds: number): Date {
  return new Date(seconds * 1000);
}
