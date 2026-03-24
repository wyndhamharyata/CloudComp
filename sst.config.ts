/// <reference path="./.sst/platform/config.d.ts" />
export default $config({
  app(input) {
    return {
      name: 'cloudcomp',
      removal: input?.stage === 'production' ? 'retain' : 'remove',
      protect: ['production'].includes(input?.stage),
      home: 'cloudflare',
      providers: { cloudflare: '6.3.1' },
    };
  },
  async run() {
    const secrets = new sst.cloudflare.Kv('Secrets');

    const hono = new sst.cloudflare.Worker('CloudComp', {
      url: true,
      handler: './server/src/index.ts',
      assets: {
        directory: './dist',
      },
      domain: 'module-2.mwyndham.dev',
      link: [secrets],
    });
    return {
      api: hono.url,
    };
  },
});
