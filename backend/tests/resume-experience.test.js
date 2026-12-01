const test = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");

const updates = [];
const resumesPath = require.resolve("../repositories/resumes");
const authPath = require.resolve("../middleware/auth");

require.cache[resumesPath] = {
    id: resumesPath,
    filename: resumesPath,
    loaded: true,
    exports: {
        findByUserId: async () => ({
            contact: { firstname: "Alex" },
            education: [{}],
            experience: [],
            skills: ["JavaScript"],
            projects: [],
            certifications: []
        }),
        updateSection: async (...args) => updates.push(args)
    }
};

require.cache[authPath] = {
    id: authPath,
    filename: authPath,
    loaded: true,
    exports: (req, res, next) => {
        req.userId = "test-user";
        next();
    }
};

const resumeRoutes = require("../routes/resume");
const app = express();
app.use(express.json());
app.use("/api/resume", resumeRoutes);

let server;
let base;

test.before(async () => {
    await new Promise((resolve) => {
        server = app.listen(0, "127.0.0.1", resolve);
    });
    base = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
    if (server) await new Promise((resolve) => server.close(resolve));
});

async function post(path, body) {
    const response = await fetch(`${base}${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
    });
    return { status: response.status, json: await response.json() };
}

test("an empty experience list can be saved", async () => {
    updates.length = 0;
    const result = await post("/api/resume/experience", { experience: [] });

    assert.equal(result.status, 200);
    assert.deepEqual(updates, [["test-user", "experience", []]]);
});

test("partially completed experience entries are still rejected", async () => {
    updates.length = 0;
    const result = await post("/api/resume/experience", {
        experience: [{ company: "Example Corp" }]
    });

    assert.equal(result.status, 400);
    assert.equal(result.json.message, "Job title is required");
    assert.equal(updates.length, 0);
});

test("experience, projects, and certifications are optional for a completed resume", async () => {
    updates.length = 0;
    const result = await post("/api/resume/summary", {
        summary: "A recent graduate seeking an entry-level role."
    });

    assert.equal(result.status, 200);
    assert.deepEqual(updates, [
        ["test-user", "summary", "A recent graduate seeking an entry-level role."],
        ["test-user", "is_completed", true]
    ]);
});

test("projects can be saved as an empty list", async () => {
    updates.length = 0;
    const result = await post("/api/resume/projects", { projects: [] });

    assert.equal(result.status, 200);
    assert.deepEqual(updates, [["test-user", "projects", []]]);
});

test("project details remain required when a project is provided", async () => {
    updates.length = 0;
    const result = await post("/api/resume/projects", {
        projects: [{ title: "Example project" }]
    });

    assert.equal(result.status, 400);
    assert.equal(result.json.message, "Project description is required");
    assert.equal(updates.length, 0);
});

test("certifications can be saved as an empty list", async () => {
    updates.length = 0;
    const result = await post("/api/resume/certifications", { certifications: [] });

    assert.equal(result.status, 200);
    assert.deepEqual(updates, [["test-user", "certifications", []]]);
});

test("certification name and issuer remain required when one is provided", async () => {
    updates.length = 0;
    const result = await post("/api/resume/certifications", {
        certifications: [{ name: "Example certification" }]
    });

    assert.equal(result.status, 400);
    assert.equal(result.json.message, "Issuing organization is required");
    assert.equal(updates.length, 0);
});

test("multiple education entries accept graduation month and year", async () => {
    updates.length = 0;
    const result = await post("/api/resume/education", {
        education: [
            {
                institution: "Example School",
                location: "Example City",
                degree: "10th Standard",
                graduationDate: "2022-05",
                enrolled: false
            },
            {
                institution: "Example College",
                location: "Example City",
                degree: "PUC / Intermediate",
                graduationDate: "2024-05",
                enrolled: true
            }
        ]
    });

    assert.equal(result.status, 200);
    assert.deepEqual(updates, [[
        "test-user",
        "education",
        [
            {
                institution: "Example School",
                location: "Example City",
                degree: "10th Standard",
                graduationDate: "2022-05",
                enrolled: false
            },
            {
                institution: "Example College",
                location: "Example City",
                degree: "PUC / Intermediate",
                graduationDate: "2024-05",
                enrolled: true
            }
        ]
    ]]);
});

test("the legacy single education request remains accepted", async () => {
    updates.length = 0;
    const result = await post("/api/resume/education", {
        institution: "Example University",
        location: "Example City",
        degree: "Computer Science",
        graduationDate: "2025-11",
        enrolled: true
    });

    assert.equal(result.status, 200);
    assert.deepEqual(updates, [[
        "test-user",
        "education",
        [{
            institution: "Example University",
            location: "Example City",
            degree: "Computer Science",
            graduationDate: "2025-11",
            enrolled: true
        }]
    ]]);
});

test("certifications save only the issue date", async () => {
    updates.length = 0;
    const result = await post("/api/resume/certifications", {
        certifications: [{
            name: "Example Certification",
            issuer: "Example Organization",
            issueDate: "2025-11",
            url: "https://example.com/certificate"
        }]
    });

    assert.equal(result.status, 200);
    assert.deepEqual(updates, [[
        "test-user",
        "certifications",
        [{
            name: "Example Certification",
            issuer: "Example Organization",
            issueDate: "2025-11",
            url: "https://example.com/certificate"
        }]
    ]]);
});

test("certification URLs longer than 500 characters can be saved", async () => {
    updates.length = 0;
    const url = `https://example.com/${"a".repeat(600)}`;
    const result = await post("/api/resume/certifications", {
        certifications: [{
            name: "Example Certification",
            issuer: "Example Organization",
            issueDate: "2025-11",
            url
        }]
    });

    assert.equal(result.status, 200);
    assert.equal(updates[0][2][0].url, url);
});

test("certification URLs longer than 2048 characters are rejected", async () => {
    const url = `https://example.com/${"a".repeat(2030)}`;
    const result = await post("/api/resume/certifications", {
        certifications: [{
            name: "Example Certification",
            issuer: "Example Organization",
            issueDate: "2025-11",
            url
        }]
    });

    assert.equal(result.status, 400);
    assert.equal(result.json.message, "Credential URL must be at most 2048 characters");
});
