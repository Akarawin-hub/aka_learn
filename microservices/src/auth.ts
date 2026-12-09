import { Elysia } from 'elysia';

type DemoUser = { id: string; role: 'buyer' | 'admin' };

const demoSessions = new Map<string, DemoUser>([
  ['week7-test-buyer', { id: 'buyer-01', role: 'buyer' }],
  ['week7-test-admin', { id: 'admin-01', role: 'admin' }]
]);

export const authDemoRoutes = new Elysia({ name: 'week7-auth-demo' })
  .derive(({ cookie: { demo_session } }) => {
    const sessionId = demo_session!.value;
    const currentUser =
      typeof sessionId === 'string'
        ? demoSessions.get(sessionId) ?? null
        : null;
    return { currentUser };
  })
  .get('/api/v1/week7/demo/resources', ({ currentUser, status }) => {
    if (!currentUser) {
      return status(401, { error: { code: 'UNAUTHENTICATED' } });
    }
    return { data: [{ id: 'res-201', name: 'USB-C Adapter' }] };
  });
