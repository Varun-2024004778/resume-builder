const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");

require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = crypto.randomBytes(48).toString("hex");
process.env.FRONTEND_URL = "http://127.0.0.1:5500";
process.env.RESEND_API_KEY = "test-key";
process.env.TRUST_PROXY ??= "1";

const realFetch = global.fetch;
const sentEmails = [];
global.fetch = async (url, options) => {
    if (String(url).startsWith("https://api.resend.com/emails")) {
        sentEmails.push(JSON.parse(options.body));
        return new Response("{}", { status: 200 });
    }
    return realFetch(url, options);
};

const app = require("../server");
const { sql } = require("../config/db");
const users = require("../repositories/users");
const resumes = require("../repositories/resumes");

let server;
let base;
const password = "correct-horse-battery";
const email = `supabase-migration-${crypto.randomUUID()}@example.com`;
const clerkUserId = `user_test_${crypto.randomUUID()}`;
const clerkEmail = `clerk-mapping-${crypto.randomUUID()}@example.com`;

async function call(method, path, { body, token } = {}) {
    const response = await fetch(base + path, {
        method,
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: body === undefined ? undefined : JSON.stringify(body)
    });
    let json = null;
    try {
        json = await response.json();
    } catch {}
    return { status: response.status, json };
}

test.before(async () => {
    if (!sql) throw new Error("DATABASE_URL is not configured");
    await new Promise((resolve) => {
        server = app.listen(0, "127.0.0.1", resolve);
    });
    base = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
    await sql`delete from public.users where email = ${email}`;
    await sql`delete from public.users where clerk_user_id = ${clerkUserId}`;
    await sql.end({ timeout: 5 });
    if (server) await new Promise((resolve) => server.close(resolve));
});

test("Supabase: Clerk session is required for resume requests", async () => {
    assert.equal((await call("GET", "/api/resume")).status, 401);
});

test("Supabase: tampered and anonymous resume requests are rejected", async () => {
    assert.equal((await call("GET", "/api/resume")).status, 401);
    assert.equal((await call("GET", "/api/resume", {
        token: "tampered-token"
    })).status, 401);
});

test("Supabase: Clerk identities map to a persistent resume owner", async () => {
    const user = await users.findOrCreateByClerkId({
        clerkId: clerkUserId,
        name: "Clerk Mapping Test",
        email: clerkEmail
    });
    const sameUser = await users.findOrCreateByClerkId({
        clerkId: clerkUserId,
        name: "Clerk Mapping Test",
        email: clerkEmail
    });
    const resume = await resumes.createForUser(user.id);

    assert.equal(sameUser.id, user.id);
    assert.equal(user.clerk_user_id, clerkUserId);
    assert.equal(resume.user_id, user.id);
});
