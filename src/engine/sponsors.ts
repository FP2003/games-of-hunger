import type { EventTemplate } from '../domain';

export const MAX_SPONSOR_GIFTS = 2;
/** Chance per eligible ordinary day or night assignment. */
export const SPONSOR_GIFT_CHANCE = 0.013125;

export function isSponsorGift(template: Pick<EventTemplate, 'id'>): boolean {
  return template.id.startsWith('sponsor-gift-');
}
