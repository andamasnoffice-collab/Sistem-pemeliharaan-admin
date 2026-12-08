const projectId = "demo-uns-fleet-test";
const apiKey = "demo-api-key";
const authBase = "http://127.0.0.1:9099";
const dbBase = "http://127.0.0.1:9000";
const namespace = `${projectId}-default-rtdb`;
const appRoot = "/artifacts/uns-fleet-management-test/public/data_v2";

async function request(url, options = {}) {
  const response = await fetch(url, options);
  const body = await response.text();
  return { status: response.status, body };
}

function dbUrl(path, token = "") {
  const query = `ns=${namespace}${token ? `&auth=${encodeURIComponent(token)}` : ""}`;
  return `${dbBase}${path}.json?${query}`;
}

const signup = await request(
  `${authBase}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=${apiKey}`,
  {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "ci-test@example.invalid",
      password: "TestOnly-123456",
      returnSecureToken: true
    })
  }
);
if (signup.status !== 200) {
  throw new Error(`Auth Emulator signup failed (${signup.status}): ${signup.body}`);
}
const token = JSON.parse(signup.body).idToken;
if (!token) throw new Error("Auth Emulator did not return an ID token.");

const deniedRead = await request(dbUrl(`${appRoot}/vehicles/CI-VEHICLE`));
if (![401, 403].includes(deniedRead.status)) {
  throw new Error(`Unauthenticated RTDB read should be denied, got ${deniedRead.status}: ${deniedRead.body}`);
}

const collections = [
  ["vehicles", "CI-VEHICLE", { plate: "CI-VEHICLE", currentKm: 1000 }],
  ["drivers", "CI-DRIVER", { name: "CI Test Driver", category: "operasional" }],
  ["logs", "CI-LOG", { id: "CI-LOG", vehicleId: "CI-VEHICLE", km: 1000, totalCost: 0 }],
  ["settings", "ci-check", { enabled: true }],
  ["keyStats", "ci-check", { count: 1 }]
];

for (const [collection, key, record] of collections) {
  const path = `${appRoot}/${collection}/${key}`;
  const write = await request(dbUrl(path, token), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(record)
  });
  if (write.status !== 200) {
    throw new Error(`Authenticated write failed for ${collection} (${write.status}): ${write.body}`);
  }

  const read = await request(dbUrl(path, token));
  if (read.status !== 200 || JSON.parse(read.body) == null) {
    throw new Error(`Authenticated read failed for ${collection} (${read.status}): ${read.body}`);
  }

  const update = await request(dbUrl(path, token), {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ciUpdated: true })
  });
  if (update.status !== 200) {
    throw new Error(`Authenticated update failed for ${collection} (${update.status}): ${update.body}`);
  }

  const remove = await request(dbUrl(path, token), { method: "DELETE" });
  if (remove.status !== 200) {
    throw new Error(`Authenticated delete failed for ${collection} (${remove.status}): ${remove.body}`);
  }
}

const prodPath = "/artifacts/uns-fleet-service/public/data_v2/vehicles/CI-PROD-BLOCK";
const prodWrite = await request(dbUrl(prodPath, token), {
  method: "PUT",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ shouldBeDenied: true })
});
if (![401, 403].includes(prodWrite.status)) {
  throw new Error(`Production namespace must be denied, got ${prodWrite.status}: ${prodWrite.body}`);
}

console.log("Firebase Emulator tests passed: Auth signup, unauthenticated denial, app-path CRUD (vehicles/drivers/logs/settings/keyStats), and production namespace denial.");
