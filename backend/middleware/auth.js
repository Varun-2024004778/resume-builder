const users = require("../repositories/users");
const { getAuth } = require("@clerk/express");

/**
 * Verifies the Clerk session and maps it to the application user record.
 */
module.exports = async function authenticateUser(req, res, next) {
    let auth;
    try {
        auth = getAuth(req);
    } catch (error) {
        console.error("Clerk session verification failed:", error.message);
        return res.status(401).json({ message: "Invalid or expired session" });
    }

    if (!auth?.userId) {
        return res.status(401).json({ message: "Authentication required" });
    }

    const claims = auth.sessionClaims || {};
    const email = typeof claims.email === "string"
        ? claims.email.trim().toLowerCase()
        : typeof claims["email_address"] === "string"
            ? claims["email_address"].trim().toLowerCase()
            : null;
    const name = typeof claims.name === "string"
        ? claims.name.trim().slice(0, 100)
        : "Clerk User";

    let user;
    try {
        user = await users.findOrCreateByClerkId({
            clerkId: auth.userId,
            name,
            email
        });
    } catch (error) {
        console.error("Clerk user mapping failed:", error.message);
        return res.status(500).json({ message: "Unable to initialize user account" });
    }

    if (!user) {
        console.error("Clerk user mapping returned no database user");
        return res.status(500).json({ message: "Unable to initialize user account" });
    }

    req.userId = user.id;
    req.clerkUserId = auth.userId;
    next();
};
