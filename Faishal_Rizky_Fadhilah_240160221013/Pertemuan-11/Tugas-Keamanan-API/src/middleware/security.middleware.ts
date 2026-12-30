/**
 * Pertemuan 11 — Security Middleware (Security Headers, CORS selektif, dan Rate Limiting).
 */

import type { Request, Response, NextFunction } from "../../../Pertemuan-8/uts/240160221013-faishal-rizky-fadhilah/node_modules/express/index.js";

export const securityHeaders = (_req: Request, res: Response, next: NextFunction) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("X-DNS-Prefetch-Control", "off");
  res.setHeader("Content-Security-Policy", "default-src 'self'");
  next();
};

export const selectiveCors = (allowedOrigins: string[]) =>
  (req: Request, res: Response, next: NextFunction) => {
    const origin = req.headers.origin;
    if (typeof origin === "string" && allowedOrigins.includes(origin)) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Vary", "Origin");
      res.setHeader("Access-Control-Allow-Methods", "GET,POST,PATCH,DELETE,OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type,Authorization");
    }
    if (req.method === "OPTIONS") {
      res.status(origin && allowedOrigins.includes(origin) ? 204 : 403).end();
      return;
    }
    next();
  };

export const createRateLimiter = (options: { windowMs: number; max: number; keyPrefix: string }) => {
  const buckets = new Map<string, { count: number; resetAt: number }>();

  const middleware = (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    const ip = req.ip ?? req.socket.remoteAddress ?? "unknown";
    const key = `${options.keyPrefix}:${ip}`;
    const current = buckets.get(key);

    if (!current || now >= current.resetAt) {
      buckets.set(key, { count: 1, resetAt: now + options.windowMs });
      res.setHeader("X-RateLimit-Limit", String(options.max));
      res.setHeader("X-RateLimit-Remaining", String(Math.max(0, options.max - 1)));
      next();
      return;
    }

    current.count += 1;
    const remaining = Math.max(0, options.max - current.count);
    res.setHeader("X-RateLimit-Limit", String(options.max));
    res.setHeader("X-RateLimit-Remaining", String(remaining));

    if (current.count > options.max) {
      res.status(429).json({
        success: false,
        code: "RATE_LIMIT_EXCEEDED",
        message: "Terlalu banyak permintaan, silakan coba lagi nanti",
      });
      return;
    }

    next();
  };

  middleware.reset = () => buckets.clear();
  return middleware;
};
