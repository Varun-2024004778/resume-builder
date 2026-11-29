// ============================================================
// Central API configuration - the ONLY place the API address lives.
//
// Local development (page opened from localhost / 127.0.0.1 / file://):
//   talks to http://127.0.0.1:5000 automatically.
//
// Production: set PRODUCTION_API_BASE to your HTTPS API origin, e.g.
//   const PRODUCTION_API_BASE = "https://api.yourdomain.com";
// or leave it empty ("") if the API is served from the same origin as
// this site (reverse proxy forwarding /api to the backend).
// ============================================================
const PRODUCTION_API_BASE = "";
const CLERK_PUBLISHABLE_KEY = "pk_test_ZmlybS1kcmFrZS02NjM1LmNsZXJrLmFjY291bnRzLmRldiQ";

(function () {
    const host = window.location.hostname;
    const isLocal = host === "" || host === "localhost" || host === "127.0.0.1";

    let apiBase = isLocal ? "http://127.0.0.1:5000" : PRODUCTION_API_BASE;

    // VS Code Dev Tunnels expose one stable tunnel hostname with a
    // port-specific subdomain. Derive the API tunnel from the frontend URL.
    if (/\.devtunnels\.ms$/i.test(host)) {
        apiBase = window.location.protocol + "//" +
            host.replace(/-\d+(\..*)$/i, "-5000$1");
    }

    window.API_BASE = apiBase
        .replace(/\/+$/, "");

    // Never send passwords or tokens over plain HTTP from a secure page.
    if (window.location.protocol === "https:" && window.API_BASE.startsWith("http://")) {
        console.error("Insecure API_BASE: refusing to talk to an http:// API from an https:// page.");
        window.API_BASE = "about:invalid";
    }
})();

window.CLERK_PUBLISHABLE_KEY = CLERK_PUBLISHABLE_KEY;

window.CLERK_READY = new Promise((resolve, reject) => {
    if (!CLERK_PUBLISHABLE_KEY || CLERK_PUBLISHABLE_KEY.includes("REPLACE_WITH")) {
        reject(new Error("Set CLERK_PUBLISHABLE_KEY in frontend/js/config.js"));
        return;
    }

    const clerkDomain = atob(CLERK_PUBLISHABLE_KEY.split("_")[2]).slice(0, -1);
    const uiScript = document.createElement("script");
    uiScript.src = `https://${clerkDomain}/npm/@clerk/ui@1/dist/ui.browser.js`;
    uiScript.async = true;
    uiScript.crossOrigin = "anonymous";

    uiScript.addEventListener("load", () => {
        const clerkScript = document.createElement("script");
        clerkScript.src = `https://${clerkDomain}/npm/@clerk/clerk-js@6/dist/clerk.browser.js`;
        clerkScript.async = true;
        clerkScript.crossOrigin = "anonymous";
        clerkScript.dataset.clerkPublishableKey = CLERK_PUBLISHABLE_KEY;

        clerkScript.addEventListener("load", async () => {
            try {
                await window.Clerk.load({
                    ui: { ClerkUI: window.__internal_ClerkUICtor }
                });
                if (window.Clerk.session) {
                    const token = await window.Clerk.session.getToken();
                    if (token) {
                        localStorage.setItem("token", token);
                        localStorage.setItem("sessionStartedAt", String(Date.now()));
                    }
                }
                resolve(window.Clerk);
            } catch (error) {
                reject(error);
            }
        });
        clerkScript.addEventListener("error", () =>
            reject(new Error("Could not load the Clerk JavaScript SDK")));
        document.head.appendChild(clerkScript);
    });

    uiScript.addEventListener("error", () =>
        reject(new Error("Could not load the Clerk UI bundle")));
    document.head.appendChild(uiScript);
});

const nativeFetch = window.fetch.bind(window);
window.fetch = async (input, init = {}) => {
    const url = typeof input === "string"
        ? input
        : input instanceof URL
            ? input.href
            : input?.url;
    if (typeof url !== "string" || !url.startsWith(window.API_BASE + "/api")) {
        return nativeFetch(input, init);
    }

    try {
        const Clerk = await window.CLERK_READY;
        const token = await Clerk.session?.getToken();
        if (token) {
            const headers = new Headers(
                typeof Request !== "undefined" && input instanceof Request
                    ? input.headers
                    : undefined
            );
            new Headers(init.headers).forEach((value, name) => headers.set(name, value));
            headers.set("Authorization", `Bearer ${token}`);
            init = { ...init, headers };
        }
    } catch (error) {
        console.error(error);
    }
    return nativeFetch(input, init);
};
