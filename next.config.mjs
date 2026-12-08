export default {
  ...(process.env.SAVTECH_STANDALONE === '1' ? { output: 'standalone' } : {}),
  async rewrites() {
    return { beforeFiles: [{
      source: '/portfolio', has: [{ type: 'query', key: 'service' }], destination: '/portfolio/by-service',
    }], afterFiles: [], fallback: [] };
  },
  async headers() {
    return [{
      source: '/assets/:size(covers|gallery|walls)/:file*',
      headers: [{ key: 'Cache-Control', value: 'public, max-age=3600' }],
    }];
  },
};
