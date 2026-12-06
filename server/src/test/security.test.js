import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../app.js';

describe('Security & API Guardrails', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(console, 'info').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  it('includes X-Request-Id header on responses', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.headers['x-request-id']).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    );
  });

  it('allows configured CORS_ORIGIN and rejects untrusted origins', async () => {
    const allowed = await request(app)
      .get('/api/health')
      .set('Origin', 'http://localhost:5173');
    expect(allowed.status).toBe(200);
    expect(allowed.headers['access-control-allow-origin']).toBe('http://localhost:5173');

    const blocked = await request(app)
      .get('/api/health')
      .set('Origin', 'https://evil.example.com');
    expect(blocked.status).toBe(403);
    expect(blocked.body.success).toBe(false);
    expect(blocked.body.error.code).toBe('CORS_FORBIDDEN');
  });

  it('returns 413 PAYLOAD_TOO_LARGE for JSON bodies exceeding 100kb', async () => {
    const oversized = { text: 'a'.repeat(120 * 1024) };
    const res = await request(app)
      .post('/api/health')
      .send(oversized);

    expect(res.status).toBe(413);
    expect(res.body).toEqual({
      success: false,
      error: {
        message: expect.stringMatching(/100kb/i),
        code: 'PAYLOAD_TOO_LARGE',
      },
    });
  });

  it('includes security headers from helmet and does not leak stack traces on 404', async () => {
    const res = await request(app).get('/api/unknown-route');
    expect(res.status).toBe(404);
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.body.success).toBe(false);
    expect(res.body.error).toEqual({
      message: 'Cannot GET /api/unknown-route',
      code: 'NOT_FOUND',
    });
  });
});
