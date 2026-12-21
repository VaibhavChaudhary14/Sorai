import { describe, it, expect } from 'vitest';
import { fmtMoney, countWords, getPetQuip } from '../services/helpers';
import { parseTimeHHMM, isMorningReflectionDue } from '../services/notifications';
import { TODAY_STR } from '../data/constants';

describe('helpers & notifications', () => {
  it('formats currency amounts cleanly', () => {
    expect(fmtMoney(1500, '₹')).toBe('₹1,500');
    expect(fmtMoney(0, '$')).toBe('$0');
    expect(fmtMoney(undefined, '€')).toBe('€0');
  });

  it('counts words accurately', () => {
    expect(countWords('Hello   world from  Sorai')).toBe(4);
    expect(countWords('   ')).toBe(0);
  });

  it('returns pet quip for each personality', () => {
    for (const personality of ['hype', 'zen', 'witty', 'gremlin']) {
      const quip = getPetQuip({ pet: { personality }, profile: { name: 'Maya' } }, 'habit');
      expect(typeof quip).toBe('string');
      expect(quip.length).toBeGreaterThan(0);
    }
  });

  it('clamps and parses morning time HH:MM', () => {
    expect(parseTimeHHMM('07:30')).toEqual({ hour: 7, minute: 30 });
    expect(parseTimeHHMM('99:99')).toEqual({ hour: 23, minute: 59 });
  });

  it('skips morning reflection if already delivered today or not onboarded', () => {
    expect(isMorningReflectionDue({ onboarded: false })).toBe(false);
    expect(
      isMorningReflectionDue({
        onboarded: true,
        lastReflectionDate: TODAY_STR,
        profile: { morningTime: '00:00' },
      })
    ).toBe(false);
  });
});
