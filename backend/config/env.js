const WEAK_SECRET_MARKERS = ["replace-with", "change-me", "changeme", "your-secret", "example"];

const isProduction = () => process.env.NODE_ENV === "production";

/**
 * Fail fast on unsafe configuration. Called once at startup, after dotenv.
 */
function validateEnv() {
    const errors = [];
    if (!process.env.DATABASE_URL) {
        errors.push("DATABASE_URL is not configured.");
    }
    if (!process.env.CLERK_SECRET_KEY) {
        errors.push("CLERK_SECRET_KEY is not configured.");
    }

    if (isProduction()) {
        const frontend = process.env.FRONTEND_URL || "";
        if (!/^https:\/\//i.test(frontend)) {
            errors.push("FRONTEND_URL must be set to an https:// URL when NODE_ENV=production.");
        }
        const hops = Number.parseInt(process.env.TRUST_PROXY || "0", 10);
        if (!(hops > 0)) {
            console.warn(
                "⚠️  TRUST_PROXY is not set. If this app runs behind a reverse proxy " +
                "(Render, Heroku, Nginx, Cloudflare...), set TRUST_PROXY=1 or every user " +
                "will share one rate-limit bucket."
            );
        }
    }

    if (!process.env.RESEND_API_KEY) {
        console.warn("⚠️  RESEND_API_KEY is not set: password-reset emails will not be sent.");
    }

    if (errors.length > 0) {
        throw new Error("Invalid configuration:\n - " + errors.join("\n - "));
    }
}

module.exports = { validateEnv, isProduction };
