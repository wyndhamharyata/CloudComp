import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { ref, get } from 'firebase/database';
import { type Env } from './env';
import { db } from './firebase';
import { seedMockData } from './db/mock';

const apiApp = new Hono<{ Bindings: Env }>()
  .get('/users', async (c) => {
    const snapshot = await get(ref(db, 'users'));
    return c.json(snapshot.val());
  })
  .get('/posts', async (c) => {
    const snapshot = await get(ref(db, 'posts'));
    return c.json(snapshot.val());
  })
  .post('/seed', async (c) => {
    await seedMockData();
    return c.json({ ok: true });
  });

const app = new Hono<{ Bindings: Env }>()
  .use(
    '*',
    cors({
      origin: [
        'http://localhost:5173',
        'https://module-2.mwyndham.dev',
      ],
      allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    })
  )
  .route('/api', apiApp)
  .get('*', async (c) => {
    try {
      const assetResponse = await c.env.ASSETS.fetch(c.req.url);
      if (assetResponse.status !== 404) {
        return assetResponse;
      }
      const indexResponse = await c.env.ASSETS.fetch(new URL('/', c.req.url));
      return c.html(await indexResponse.text());
    } catch {
      const indexResponse = await c.env.ASSETS.fetch(new URL('/', c.req.url));
      return c.html(await indexResponse.text());
    }
  });

export default app;

export type AppType = typeof app;
