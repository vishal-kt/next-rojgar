import "dotenv/config";
import { app } from "./dist/app.js";

async function runTests() {
  console.log("=== STARTING NEXTROJGAR VERIFICATION SUITE ===");

  const server = app.listen(5095);
  const baseUrl = "http://localhost:5095/api/v1";

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`[PASS] ${message}`);
      passed++;
    } else {
      console.error(`[FAIL] ${message}`);
      failed++;
    }
  }

  try {
    // 1. Health check
    const healthRes = await fetch(`${baseUrl}/health`);
    const healthJson = await healthRes.json();
    assert(healthRes.status === 200 && healthJson.success === true, "Health check endpoint returns 200 OK");

    // 2. Public Jobs endpoint
    const jobsRes = await fetch(`${baseUrl}/jobs`);
    const jobsJson = await jobsRes.json();
    assert(jobsRes.status === 200 && jobsJson.success === true && Array.isArray(jobsJson.data), "Public jobs returns 200 with list");

    // Check published only
    const allPublished = jobsJson.data.every((j) => j.status === "published");
    assert(allPublished, "Public jobs only returns published status");

    // 3. Public Job Details
    if (jobsJson.data.length > 0) {
      const slug = jobsJson.data[0].slug;
      const jobRes = await fetch(`${baseUrl}/jobs/${slug}`);
      const jobJson = await jobRes.json();
      assert(jobRes.status === 200 && jobJson.success === true && jobJson.data.slug === slug, `Public job details for slug '${slug}' returns 200`);
      assert(Array.isArray(jobJson.data.updates), "Public job details includes associated announcements");
    }

    // 4. Invalid Job Slug
    const invalidJobRes = await fetch(`${baseUrl}/jobs/invalid-job-slug-that-does-not-exist`);
    assert(invalidJobRes.status === 404, "Invalid job slug returns 404 Not Found");

    // 5. Public Admit Cards
    const admitRes = await fetch(`${baseUrl}/admit-cards`);
    const admitJson = await admitRes.json();
    assert(admitRes.status === 200 && admitJson.success === true && Array.isArray(admitJson.data), "Public admit cards returns 200 with list");

    // 6. Public Results
    const resultsRes = await fetch(`${baseUrl}/results`);
    const resultsJson = await resultsRes.json();
    assert(resultsRes.status === 200 && resultsJson.success === true && Array.isArray(resultsJson.data), "Public results returns 200 with list");

    // 7. Public Answer Keys
    const akRes = await fetch(`${baseUrl}/answer-keys`);
    const akJson = await akRes.json();
    assert(akRes.status === 200 && akJson.success === true && Array.isArray(akJson.data), "Public answer keys returns 200 with list");

    // 8. Public Admissions
    const admRes = await fetch(`${baseUrl}/admissions`);
    const admJson = await admRes.json();
    assert(admRes.status === 200 && admJson.success === true && Array.isArray(admJson.data), "Public admissions returns 200 with list");

    // 9. Public Updates feed
    const updRes = await fetch(`${baseUrl}/updates`);
    const updJson = await updRes.json();
    assert(updRes.status === 200 && updJson.success === true && Array.isArray(updJson.data), "Public updates feed returns 200 with list");

    // 10. Unauthorized access to admin endpoints
    const unauthMe = await fetch(`${baseUrl}/admin/me`);
    assert(unauthMe.status === 401, "Admin /me rejects unauthenticated request with 401");

    const unauthStats = await fetch(`${baseUrl}/admin/dashboard/stats`);
    assert(unauthStats.status === 401, "Admin /dashboard/stats rejects unauthenticated request with 401");

    const unauthJobs = await fetch(`${baseUrl}/admin/jobs`);
    assert(unauthJobs.status === 401, "Admin /jobs rejects unauthenticated request with 401");

    const unauthAdmit = await fetch(`${baseUrl}/admin/admit-cards`);
    assert(unauthAdmit.status === 401, "Admin /admit-cards rejects unauthenticated request with 401");

    const unauthResults = await fetch(`${baseUrl}/admin/results`);
    assert(unauthResults.status === 401, "Admin /results rejects unauthenticated request with 401");

    const unauthAk = await fetch(`${baseUrl}/admin/answer-keys`);
    assert(unauthAk.status === 401, "Admin /answer-keys rejects unauthenticated request with 401");

    // 11. Invalid token access
    const fakeToken = await fetch(`${baseUrl}/admin/me`, {
      headers: { Authorization: "Bearer invalid.fake.token" },
    });
    assert(fakeToken.status === 401, "Admin rejects invalid/forged JWT with 401");

    // 12. Unknown route returns 404
    const unknownRes = await fetch(`${baseUrl}/random-unknown-endpoint`);
    assert(unknownRes.status === 404, "Unknown API route returns 404");

    console.log(`\n=== RESULTS: ${passed} PASSED, ${failed} FAILED ===`);
  } catch (err) {
    console.error("Test execution exception:", err);
  } finally {
    server.close();
    process.exit(failed > 0 ? 1 : 0);
  }
}

runTests();
