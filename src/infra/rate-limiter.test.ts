import { describe, it, expect } from 'vitest';
import { ChannelRateLimiter } from './rate-limiter.js';

describe('ChannelRateLimiter', () => {
  it('should allow requests within limits', () => {
    const limiter = new ChannelRateLimiter();
    expect(limiter.isAllowed('whatsapp')).toBe(true);
    expect(limiter.isAllowed('whatsapp')).toBe(true);
    // Up to 100
  });

  it('should block after limit', () => {
    const limiter = new ChannelRateLimiter();
    for (let i = 0; i < 100; i++) {
      limiter.isAllowed('whatsapp');
    }
    expect(limiter.isAllowed('whatsapp')).toBe(false);
  });

  it('should reset after window', async () => {
    const limiter = new ChannelRateLimiter({ whatsapp: { requests: 1, windowMs: 100 } });
    limiter.isAllowed('whatsapp');
    expect(limiter.isAllowed('whatsapp')).toBe(false);
    await new Promise(resolve => setTimeout(resolve, 150));
    expect(limiter.isAllowed('whatsapp')).toBe(true);
  });
});