const routes = [
  '/',
  '/jobs',
  '/jobs/upsssc-ro-aro',
  '/admit-card',
  '/results',
  '/answer-key',
  '/admissions',
  '/about',
  '/contact',
  '/tools',
  '/syllabus',
  '/current-affairs',
  '/study-material',
  '/robots.txt',
  '/sitemap.xml',
  '/admin/login'
];

async function checkFrontend() {
  console.log("=== CHECKING FRONTEND HTTP ROUTES (http://localhost:3000) ===");
  let passed = 0;
  let failed = 0;

  for (const r of routes) {
    try {
      const res = await fetch('http://localhost:3000' + r);
      if (res.status === 200) {
        console.log(`[PASS] ${r} -> status: 200 (${res.headers.get('content-type')})`);
        passed++;
      } else {
        console.error(`[FAIL] ${r} -> status: ${res.status}`);
        failed++;
      }
    } catch (e) {
      console.error(`[FAIL] ${r} -> error: ${e.message}`);
      failed++;
    }
  }

  console.log(`\n=== FRONTEND ROUTE RESULTS: ${passed} PASSED, ${failed} FAILED ===`);
  process.exit(failed > 0 ? 1 : 0);
}

checkFrontend();
