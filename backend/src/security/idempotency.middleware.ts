import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import * as crypto from 'crypto';

interface CachedIdempotentResponse {
  statusCode: number;
  body: unknown;
  expiresAt: number;
}

@Injectable()
export class IdempotencyMiddleware implements NestMiddleware {
  private readonly cache = new Map<string, CachedIdempotentResponse>();
  private readonly ttlMs = 15 * 60 * 1000;
  private readonly maxEntries = 5000;

  use(request: Request, response: Response, next: NextFunction): void {
    if (request.method !== 'POST') {
      next();
      return;
    }

    const rawKey = request.headers['idempotency-key'];
    const idempotencyKey = Array.isArray(rawKey) ? rawKey[0]?.trim() : rawKey?.trim();
    if (!idempotencyKey || idempotencyKey.length > 128) {
      next();
      return;
    }

    const path = (request.originalUrl || request.url || request.path || '').split('?')[0];
    const isProtectedMutation =
      path.endsWith('/transfers/draft') ||
      /\/transfers\/[^/]+\/confirm$/.test(path) ||
      /\/accounts\/[^/]+\/card-deposit$/.test(path);

    if (!isProtectedMutation) {
      next();
      return;
    }

    const authHeader = String(request.headers['authorization'] || '');
    const scopeHash = crypto.createHash('sha256').update(authHeader).digest('hex').slice(0, 16);
    const cacheKey = `${scopeHash}:${request.method}:${path}:${idempotencyKey}`;
    const now = Date.now();

    const existing = this.cache.get(cacheKey);
    if (existing && now < existing.expiresAt) {
      response.setHeader('X-Idempotent-Replayed', 'true');
      response.status(existing.statusCode).json(existing.body);
      return;
    }

    const originalJson = response.json.bind(response);
    response.json = ((body: unknown) => {
      if (response.statusCode >= 200 && response.statusCode < 300) {
        if (this.cache.size >= this.maxEntries) {
          this.prune(now);
        }
        this.cache.set(cacheKey, {
          statusCode: response.statusCode,
          body,
          expiresAt: Date.now() + this.ttlMs,
        });
      }
      return originalJson(body);
    }) as Response['json'];

    next();
  }

  private prune(now: number): void {
    for (const [key, entry] of this.cache) {
      if (now >= entry.expiresAt) {
        this.cache.delete(key);
      }
    }
  }
}
