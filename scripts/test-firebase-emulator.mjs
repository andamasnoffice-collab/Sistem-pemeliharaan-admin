const projectId = "demo-uns-fleet-test";
const apiKey = "demo-api-key";
const authBase = "http://127.0.0.1:9099";
const dbBase = "http://127.0.0.1:9000";
const namespace = `${projectId}-default-rtdb`;
const root = "/artifacts/uns-fleet-management-test/public/data/emulator-check";

async function request(url, options = {}) {
  const response = await fetch(url, options);
  const body = await response.text();
  return { status: response.status, body };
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

const deniedRead = await request(`${dbBase}${root}.json?ns=${namespace}`);
if (![401, 403].includes(deniedRead.status)) {
  throw new Error(`Unauthenticated RTDB read should be denied, got ${deniedRead.status}: ${deniedRead.body}`);
}

const write = await request(`${dbBase}${root}.json?ns=${namespace}&auth=${encodeURIComponent(token)}`, {
  method: "PUT",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ status: "ok", source: "firebase-emulator-ci" })
});
if (write.status !== 200) {
  throw new Error(`Authenticated RTDB write failed (${write.status}): ${write.body}`);
}

const read = await request(`${dbBase}${root}.json?ns=${namespace}&auth=${encodeURIComponent(token)}`);
if (read.status !== 200 || JSON.parse(read.body)?.status !== "ok") {
  throw new Error(`Authenticated RTDB read failed (${read.status}): ${read.body}`);
}

const prodPath = "/artifacts/uns-fleet-service/public/data/emulator-check";
const prodWrite = await request(`${dbBase}${prodPath}.json?ns=${namespace}&auth=${encodeURIComponent(token)}`, {
  method: "PUT",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ shouldBeDenied: true })
});
if (![401, 403].includes(prodWrite.status)) {
  throw new Error(`Production namespace must be denied, got ${prodWrite.status}: ${prodWrite.body}`);
}

console.log("Firebase Emulator tests passed: auth, authenticated read/write, unauthenticated denial, production namespace denial.");
