window.CLERK_READY
    .then((Clerk) => {
        const dashboardUrl = new URL("dashboard.html", window.location.href).href;
        const loginUrl = new URL("login.html", window.location.href).href;
        const registerUrl = new URL("register.html", window.location.href).href;

        if (Clerk.user) {
            window.location.href = dashboardUrl;
            return;
        }

        const appearance = {
            options: {
                socialButtonsPlacement: "top",
                socialButtonsVariant: "blockButton"
            },
            variables: {
                colorPrimary: "#5145cd",
                colorBackground: "#ffffff",
                colorText: "#172033",
                colorTextSecondary: "#778096",
                colorInputBackground: "#ffffff",
                colorInputText: "#172033",
                borderRadius: "10px",
                fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
            },
            elements: {
                rootBox: "auth-clerk-root",
                card: "auth-clerk-card",
                headerTitle: "auth-clerk-hidden",
                headerSubtitle: "auth-clerk-hidden",
                formFieldInput: "auth-clerk-input",
                formButtonPrimary: "auth-clerk-button",
                footer: "auth-clerk-footer",
                footerActionLink: "auth-clerk-link",
                socialButtons: "auth-clerk-social-buttons"
            }
        };

        const signIn = document.getElementById("clerk-sign-in");
        if (signIn) {
            Clerk.mountSignIn(signIn, {
                signUpUrl: registerUrl,
                forceRedirectUrl: dashboardUrl,
                signUpForceRedirectUrl: dashboardUrl,
                appearance
            });
        }

        const signUp = document.getElementById("clerk-sign-up");
        if (signUp) {
            Clerk.mountSignUp(signUp, {
                signInUrl: loginUrl,
                forceRedirectUrl: dashboardUrl,
                signInForceRedirectUrl: dashboardUrl,
                appearance
            });
        }
    })
    .catch((error) => {
        alert(error.message);
    });
