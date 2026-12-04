import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createCareerNovaApp, DecodedAuthUser } from '../src/serverApp';
import { createEmptyWorkspaceState } from '../src/data/defaultState';

describe('Multi-User Security & API Access Control', () => {
  // Mock token verification for test isolation
  const mockVerifyToken = async (token: string): Promise<DecodedAuthUser> => {
    if (token === 'token-alice') {
      return { uid: 'user_alice_123', email: 'alice@careernova.test' };
    }
    if (token === 'token-bob') {
      return { uid: 'user_bob_456', email: 'bob@careernova.test' };
    }
    throw new Error('Invalid or expired token');
  };

  const app = createCareerNovaApp({
    verifyIdToken: mockVerifyToken,
    aiRateLimitPerMinute: 3,
  });

  it('rejects requests without an Authorization header with 401 AUTH_REQUIRED', async () => {
    const res = await request(app).get('/api/workspace/user_alice_123');
    expect(res.status).toBe(401);
    expect(res.body.code).toBe('AUTH_REQUIRED');
  });

  it('rejects requests with an invalid Bearer token with 401 AUTH_EXPIRED', async () => {
    const res = await request(app)
      .get('/api/workspace/user_alice_123')
      .set('Authorization', 'Bearer invalid-token');
    expect(res.status).toBe(401);
    expect(res.body.code).toBe('AUTH_EXPIRED');
  });

  it('rejects invalid or unsafe client IDs with 400 Bad Request', async () => {
    const res = await request(app)
      .get('/api/workspace/invalid!user@id')
      .set('Authorization', 'Bearer token-alice');
    expect(res.status).toBe(400);
  });

  it('enforces multi-user isolation: User Alice cannot READ User Bob workspace (403 Forbidden)', async () => {
    const res = await request(app)
      .get('/api/workspace/user_bob_456')
      .set('Authorization', 'Bearer token-alice');
    expect(res.status).toBe(403);
    expect(res.body.error).toContain('Forbidden');
  });

  it('enforces multi-user isolation: User Alice cannot MODIFY User Bob workspace (403 Forbidden)', async () => {
    const bobState = createEmptyWorkspaceState('user_bob_456');
    bobState.profile.name = 'Bob Malicious Edit';

    const res = await request(app)
      .put('/api/workspace/user_bob_456')
      .set('Authorization', 'Bearer token-alice')
      .send({ state: bobState });
    expect(res.status).toBe(403);
    expect(res.body.error).toContain('Forbidden');
  });

  it('enforces multi-user isolation: User Alice cannot DELETE User Bob workspace (403 Forbidden)', async () => {
    const res = await request(app)
      .delete('/api/workspace/user_bob_456')
      .set('Authorization', 'Bearer token-alice');
    expect(res.status).toBe(403);
    expect(res.body.error).toContain('Forbidden');
  });

  it('allows authorized User Alice to save and read her own workspace data', async () => {
    const aliceState = createEmptyWorkspaceState('user_alice_123');
    aliceState.profile.name = 'Alice Engineer';
    aliceState.profile.targetRole = 'Cloud Architect';

    const putRes = await request(app)
      .put('/api/workspace/user_alice_123')
      .set('Authorization', 'Bearer token-alice')
      .send({ state: aliceState });
    expect(putRes.status).toBe(200);
    expect(putRes.body.saved).toBe(true);

    const getRes = await request(app)
      .get('/api/workspace/user_alice_123')
      .set('Authorization', 'Bearer token-alice');
    expect(getRes.status).toBe(200);
    expect(getRes.body.state.profile.name).toBe('Alice Engineer');
    expect(getRes.body.state.profile.targetRole).toBe('Cloud Architect');
  });

  it('protects AI endpoints: requires valid authentication to access AI career plan', async () => {
    const res = await request(app).post('/api/ai/career-plan').send({ profile: { name: 'Test' } });
    expect(res.status).toBe(401);
  });

  it('validates required profile fields for AI generation', async () => {
    const res = await request(app)
      .post('/api/ai/career-plan')
      .set('Authorization', 'Bearer token-alice')
      .send({ profile: {} });
    expect(res.status).toBe(400);
    expect(res.body.error).toContain('Valid student profile with name and targetRole is required');
  });

  it('enforces AI request rate-limiting per user account', async () => {
    // Send requests exceeding the configured limit (3 req/min in test config)
    const promises = Array.from({ length: 5 }, () =>
      request(app)
        .post('/api/ai/career-plan')
        .set('Authorization', 'Bearer token-bob')
        .send({ profile: {} })
    );

    const results = await Promise.all(promises);
    const rateLimited = results.some((r) => r.status === 429);
    expect(rateLimited).toBe(true);
  });
});
