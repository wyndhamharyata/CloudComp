import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { type Env } from './env';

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
