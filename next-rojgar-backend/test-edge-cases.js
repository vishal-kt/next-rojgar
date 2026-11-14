import "dotenv/config";
import { app } from "./dist/app.js";

async function runEdgeCaseTests() {
  console.log("=== STARTING NEXTROJGAR EDGE CASE VERIFICATION SUITE ===");

  const server = app.listen(5096);
  const baseUrl = "http://localhost:5096/api/v1";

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
    // 1. Search matching existing keyword
    const searchMatchRes = await fetch(`${baseUrl}/jobs?search=UPSSSC`);
    const searchMatchJson = await searchMatchRes.json();
    assert(
      searchMatchRes.status === 200 &&
      searchMatchJson.success === true &&
      searchMatchJson.data.length >= 1,
      "Search for existing term ('UPSSSC') returns results"
    );

    // 2. Search with no matches (empty results test)
    const emptySearchRes = await fetch(`${baseUrl}/jobs?search=NonExistentSearchQueryXYZ12345`);
    const emptySearchJson = await emptySearchRes.json();
    assert(
      emptySearchRes.status === 200 &&
      emptySearchJson.success === true &&
      Array.isArray(emptySearchJson.data) &&
      emptySearchJson.data.length === 0 &&
      emptySearchJson.total === 0,
      "Search with no matches returns empty list gracefully with total=0"
    );

    // 3. Search on admit cards with empty results
    const emptyAdmitRes = await fetch(`${baseUrl}/admit-cards?search=NonExistentAdmitCardXYZ`);
    const emptyAdmitJson = await emptyAdmitRes.json();
    assert(
      emptyAdmitRes.status === 200 &&
      emptyAdmitJson.data.length === 0,
      "Admit cards empty search returns empty list"
    );

    // 4. Search on results with empty results
    const emptyResultsRes = await fetch(`${baseUrl}/results?search=NonExistentResultXYZ`);
    const emptyResultsJson = await emptyResultsRes.json();
    assert(
      emptyResultsRes.status === 200 &&
      emptyResultsJson.data.length === 0,
      "Results empty search returns empty list"
    );

    // 5. Search on answer keys with empty results
    const emptyAkRes = await fetch(`${baseUrl}/answer-keys?search=NonExistentAnswerKeyXYZ`);
    const emptyAkJson = await emptyAkRes.json();
    assert(
      emptyAkRes.status === 200 &&
      emptyAkJson.data.length === 0,
      "Answer keys empty search returns empty list"
    );

    // 6. Pagination beyond available pages
    const highPageRes = await fetch(`${baseUrl}/jobs?page=999&limit=10`);
    const highPageJson = await highPageRes.json();
    assert(
      highPageRes.status === 200 &&
      highPageJson.success === true &&
      highPageJson.data.length === 0 &&
      highPageJson.page === 999,
      "High page number (page=999) returns empty array with 200 OK"
    );

    // 7. Invalid pagination parameters: negative/zero page and non-numeric limit
    const invalidParamRes = await fetch(`${baseUrl}/jobs?page=-5&limit=notanumber`);
    const invalidParamJson = await invalidParamRes.json();
    assert(
      invalidParamRes.status === 200 &&
      invalidParamJson.page === 1 &&
      invalidParamJson.limit === 12,
      "Invalid page/limit clamped safely to defaults (page 1, default limit)"
    );

    // 8. Custom limit clamping (e.g. limit=1000 clamped to 50)
    const largeLimitRes = await fetch(`${baseUrl}/jobs?limit=1000`);
    const largeLimitJson = await largeLimitRes.json();
    assert(
      largeLimitRes.status === 200 &&
      largeLimitJson.limit === 50,
      "Excessive limit parameter safely clamped to max (50)"
    );

    // 9. Department filtering
    const deptRes = await fetch(`${baseUrl}/jobs?department=Revenue`);
    const deptJson = await deptRes.json();
    assert(
      deptRes.status === 200 &&
      Array.isArray(deptJson.data),
      "Department filter query parameter accepted and processed"
    );

    // 10. Organization filtering
    const orgRes = await fetch(`${baseUrl}/jobs?organization=UPSSSC`);
    const orgJson = await orgRes.json();
    assert(
      orgRes.status === 200 &&
      Array.isArray(orgJson.data),
      "Organization filter query parameter accepted and processed"
    );

    console.log(`\n=== EDGE CASE RESULTS: ${passed} PASSED, ${failed} FAILED ===`);
  } catch (err) {
    console.error("Edge case test execution exception:", err);
  } finally {
    server.close();
    process.exit(failed > 0 ? 1 : 0);
  }
}

runEdgeCaseTests();
