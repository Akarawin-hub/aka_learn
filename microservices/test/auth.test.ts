import { describe, expect, it } from 'bun:test';
import { authDemoRoutes } from '../src/auth';

describe('Week 7 authentication demo', () => {
  it('returns 401 when no session cookie is provided', async () => {
    const response = await authDemoRoutes.handle(
      new Request('http://localhost/api/v1/week7/demo/resources'),
    );

    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({
      error: { code: 'UNAUTHENTICATED' },
    });
  });
});
  it('returns 401 when the session is unknown', async () => {
  const response = await authDemoRoutes.handle(
    new Request('http://localhost/api/v1/week7/demo/resources', {
      headers: { Cookie: 'demo_session=unknown' },
    }),
  );

  expect(response.status).toBe(401);
  expect(await response.json()).toEqual({
    error: { code: 'UNAUTHENTICATED' },
  });
});
it('allows a buyer with a known session to view resources', async () => {
  const response = await authDemoRoutes.handle(
    new Request('http://localhost/api/v1/week7/demo/resources', {
      headers: { Cookie: 'demo_session=week7-test-buyer' },
    }),
  );

  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({
    data: [
        { id: 'notebook', name: 'สมุดบันทึก', priceSatang: 12900, available: true },
        { id: 'pen', name: 'ปากกาสีน้ำเงิน', priceSatang: 2500, available: false },
    ],
  });
});
it('forbids a buyer from viewing admin audit', async () => {
  const response = await authDemoRoutes.handle(
    new Request('http://localhost/api/v1/week7/demo/admin/audit', {
      headers: { Cookie: 'demo_session=week7-test-buyer' },
    }),
  );

  expect(response.status).toBe(403);
  expect(await response.json()).toEqual({
    error: { code: 'FORBIDDEN' },
  });
});
it('allows an admin with a known session to view admin audit', async () => {
  const response = await authDemoRoutes.handle(
    new Request('http://localhost/api/v1/week7/demo/admin/audit', {
      headers: { Cookie: 'demo_session=week7-test-admin' },
    }),
  );

  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({
    data: { allowed: true },
  });
});