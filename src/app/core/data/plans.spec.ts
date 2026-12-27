import { describe, expect, it } from 'vitest';
import { LAUNCH_OFFER, launchOfferOpen, planTiers } from './plans';

describe('the plans and the launch offer', () => {
  it('runs through its last day and not a second longer', () => {
    expect(launchOfferOpen(new Date('2027-01-10T09:00:00Z'))).toBe(true);
    expect(launchOfferOpen(new Date(LAUNCH_OFFER.endsAt))).toBe(true);
    expect(launchOfferOpen(new Date('2027-02-02T00:00:00Z'))).toBe(false);
  });

  it('sells Pro at nothing for three months, then its price, while the offer runs', () => {
    const [free, pro, unlimited] = planTiers(true);

    expect(free.price).toBe('$0');
    expect([pro.price, pro.period, pro.then]).toEqual(['$0', 'for 3 months', 'then $5 / month']);
    expect(pro.note).toBe('No card needed to start');
    expect(pro.includes).not.toContain('7 days free to start');
    // The offer is Pro's alone: Pro Unlimited reads as it always does.
    expect([unlimited.price, unlimited.period, unlimited.then]).toEqual(['$10', '/ month', undefined]);
  });

  it('shows the plans as they were once the offer is over', () => {
    const [, pro] = planTiers(false);

    expect([pro.price, pro.period, pro.then]).toEqual(['$5', '/ month', undefined]);
    expect(pro.includes).toContain('7 days free to start');
  });
});
