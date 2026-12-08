// Helper for the README timing table: node scripts/measureCache.js [baseUrl]
// Run it right after hitting PATCH /hubs/:id (or after 60s idle) so the first call is a MISS.
const base = process.argv[2] || 'http://localhost:5000/api/v1';

(async () => {
  for (let i = 1; i <= 6; i++) {
    const t = performance.now();
    const res = await fetch(`${base}/hubs`);
    await res.json();
    console.log(`call ${i}: X-Cache=${res.headers.get('x-cache')}  ${(performance.now() - t).toFixed(1)} ms`);
  }
})();
