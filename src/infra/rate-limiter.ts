export type RateLimitConfig = {
  requests: number;
  windowMs: number; // time window in milliseconds
};

export type ChannelRateLimits = {
  whatsapp: RateLimitConfig;
  slack: RateLimitConfig;
  twitter: RateLimitConfig;
  gmail: RateLimitConfig;
  telegram: RateLimitConfig;
  discord: RateLimitConfig;
};

const DEFAULT_RATE_LIMITS: ChannelRateLimits = {
  whatsapp: { requests: 100, windowMs: 3600000 }, // 100/hour
  slack: { requests: 50, windowMs: 60000 }, // 50/min
  twitter: { requests: 300, windowMs: 3600000 }, // 300/hour
  gmail: { requests: 250, windowMs: 60000 }, // 250/min
  telegram: { requests: 30, windowMs: 1000 }, // 30/sec
  discord: { requests: 5, windowMs: 1000 }, // 5/sec
};

type RequestRecord = {
  timestamp: number;
};

class SlidingWindowRateLimiter {
  private records: RequestRecord[] = [];
  private config: RateLimitConfig;

  constructor(config: RateLimitConfig) {
    this.config = config;
  }

  isAllowed(): boolean {
    const now = Date.now();
    // Remove old records outside the window
    this.records = this.records.filter(record => now - record.timestamp < this.config.windowMs);
    if (this.records.length < this.config.requests) {
      this.records.push({ timestamp: now });
      return true;
    }
    return false;
  }

  getRemainingTime(): number {
    if (this.records.length === 0) return 0;
    const now = Date.now();
    const oldest = Math.min(...this.records.map(r => r.timestamp));
    return Math.max(0, this.config.windowMs - (now - oldest));
  }
}

export class ChannelRateLimiter {
  private limiters: Map<string, SlidingWindowRateLimiter> = new Map();

  constructor(limits: Partial<ChannelRateLimits> = {}) {
    const mergedLimits = { ...DEFAULT_RATE_LIMITS, ...limits };
    for (const [channel, config] of Object.entries(mergedLimits)) {
      this.limiters.set(channel, new SlidingWindowRateLimiter(config));
    }
  }

  isAllowed(channel: string): boolean {
    const limiter = this.limiters.get(channel);
    if (!limiter) return true; // no limit set
    return limiter.isAllowed();
  }

  getRemainingTime(channel: string): number {
    const limiter = this.limiters.get(channel);
    if (!limiter) return 0;
    return limiter.getRemainingTime();
  }

  // For queue system, we can add a simple queue
  private queues: Map<string, Array<() => void>> = new Map();

  async enqueue(channel: string, fn: () => Promise<void>): Promise<void> {
    if (this.isAllowed(channel)) {
      await fn();
      return;
    }
    // Enqueue
    if (!this.queues.has(channel)) {
      this.queues.set(channel, []);
    }
    const queue = this.queues.get(channel)!;
    queue.push(async () => await fn());

    // Process queue when allowed
    const processQueue = async () => {
      while (queue.length > 0 && this.isAllowed(channel)) {
        const next = queue.shift();
        if (next) await next();
      }
    };

    // Wait for the window to allow
    const waitTime = this.getRemainingTime(channel);
    if (waitTime > 0) {
      setTimeout(processQueue, waitTime);
    } else {
      await processQueue();
    }
  }
}