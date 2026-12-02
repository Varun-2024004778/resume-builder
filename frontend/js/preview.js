// =========================
// Preview CV
// =========================

const resumeTemplate =
    localStorage.getItem("resumeTemplate") || "executive";
const previewContainer =
    document.querySelector(".preview-container");
const mobilePrintLayoutQuery =
    window.matchMedia("(max-width: 600px)");
function isMobilePrintDevice() {
    const userAgent = navigator.userAgent || "";
    const isMobileUserAgent =
        /Android|iPhone|iPad|iPod|Mobile/i.test(userAgent) ||
        (/Macintosh/i.test(userAgent) && navigator.maxTouchPoints > 1);
    const screenIsSmall = window.screen &&
        Math.min(window.screen.width, window.screen.height) <= 600;

    return mobilePrintLayoutQuery.matches ||
        isMobileUserAgent ||
        screenIsSmall;
}

let isMobileViewport = isMobilePrintDevice();
let isPrinting = false;

function updatePrintLayout() {
    if (isPrinting || window.matchMedia("print").matches) {
        return;
    }

    isMobileViewport = isMobilePrintDevice();
    document.body.classList.toggle(
        "mobile-print-layout",
        isMobileViewport
    );
}

updatePrintLayout();

if (typeof mobilePrintLayoutQuery.addEventListener === "function") {
    mobilePrintLayoutQuery.addEventListener("change", updatePrintLayout);
} else {
    mobilePrintLayoutQuery.addListener(updatePrintLayout);
}

window.addEventListener("beforeprint", () => {
    isPrinting = true;
    document.body.classList.toggle(
        "mobile-print-layout",
        isMobileViewport
    );
});

window.addEventListener("afterprint", () => {
    isPrinting = false;
    updatePrintLayout();
});

if (previewContainer) {
    previewContainer.classList.add(`template-${resumeTemplate}`);
}

const fullNameElement = document.getElementById("fullName");
const initialsElement = document.getElementById("initials");
const contactDetailsElement = document.getElementById("contactDetails");
const summaryElement = document.getElementById("summary");
const educationContainer = document.getElementById("educationContainer");
const skillsContainer = document.getElementById("skillsContainer");
const experienceSection = document.getElementById("experienceSection");
const experienceContainer =
    document.getElementById("experienceContainer");
const projectsContainer = document.getElementById("projectsContainer");
const certificationsContainer =
    document.getElementById("certificationsContainer");


// =========================
// Get CV Data
// =========================

async function loadCV() {

    const token = localStorage.getItem("token");

    if (!token) {
        alert("Please login first.");
        window.location.href = "login.html";
        return;
    }

    try {

        const response = await fetch(
            API_BASE + "/api/resume",
            {
                method: "GET",

                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {

            alert(
                data.message ||
                "Unable to load your CV."
            );

            return;
        }

        displayCV(data.resume);

    } catch (error) {

        console.error(error);

        alert("Unable to connect to the server.");

    }

}


// =========================
// Display CV
// =========================

function displayCV(resume) {

    // -------------------------
    // Contact Information
    // -------------------------

    const contact = resume.contact;

    if (contact) {

        fullNameElement.textContent = [
            contact.firstname,
            contact.lastname
        ].map(formatDisplayText).filter(Boolean).join(" ");

        const names =
            `${contact.firstname || ""} ${contact.lastname || ""}`
                .trim()
                .split(/\s+/)
                .filter(Boolean);

        initialsElement.textContent =
            names
                .slice(0, 2)
                .map((name) => name.charAt(0).toUpperCase())
                .join("");

        const address = [
            contact.address,
            contact.city,
            contact.state,
            contact.country,
            contact.postalcode
        ].map(formatDisplayAddress).filter(Boolean).join(", ");

        contactDetailsElement.textContent = [
            contact.phone,
            contact.email,
            address
        ].filter(Boolean).join(" | ");

    }


    // -------------------------
    // Professional Summary
    // -------------------------

    summaryElement.textContent =
        formatDisplayProse(resume.summary) || "No summary provided.";


    // -------------------------
    // Education
    // -------------------------

    educationContainer.innerHTML = "";
    const educationEntries = Array.isArray(resume.education)
        ? resume.education
        : [];

    if (educationEntries.length > 0) {
        const orderedEducation = educationEntries
            .map((education, index) => ({
                education,
                index,
                rank: educationLevelRank(education.degree)
            }))
            .sort((a, b) => a.rank - b.rank || a.index - b.index)
            .map(({ education }) => education);

        orderedEducation.forEach((education) => {

            const educationItem =
                document.createElement("div");

            educationItem.classList.add(
                "education-item"
            );

            educationItem.innerHTML = `
                <h3>${escapeDisplayHTML(education.degree)}</h3>

                <p>
                    <strong>
                        ${escapeDisplayHTML(education.institution)}
                    </strong>
                </p>

                <p>
                    ${escapeDisplayHTML(education.location)}
                </p>

                ${
                    education.graduationDate
                        ? `<p>Graduation Date: ${escapeDisplayHTML(education.graduationDate)}</p>`
                        : ""
                }

                ${
                    education.enrolled
                        ? `<p>Currently Enrolled</p>`
                        : ""
                }
            `;

            educationContainer.appendChild(
                educationItem
            );

        });

    } else {

        educationContainer.innerHTML =
            "<p>No education information provided.</p>";

    }


    // -------------------------
    // Skills
    // -------------------------

    skillsContainer.innerHTML = "";

    if (
        resume.skills &&
        resume.skills.length > 0
    ) {

        const skillsList =
            document.createElement("div");

        skillsList.classList.add(
            "skills-list"
        );

        resume.skills.forEach((skill) => {

            const skillElement =
                document.createElement("span");

            skillElement.classList.add("skill");

            skillElement.textContent = formatDisplayText(skill);

            skillsList.appendChild(
                skillElement
            );

        });

        skillsContainer.appendChild(
            skillsList
        );

    } else {

        skillsContainer.innerHTML =
            "<p>No skills provided.</p>";

    }


    // -------------------------
    // Work Experience
    // -------------------------

    experienceContainer.innerHTML = "";
    const experience = Array.isArray(resume.experience)
        ? resume.experience
        : [];
    experienceSection.hidden = experience.length === 0;

    experience.forEach((entry) => {
        const experienceItem =
            document.createElement("div");

        experienceItem.classList.add(
            "experience-item"
        );

        const dates = [
            entry.startDate || "",
            entry.current
                ? "Present"
                : (entry.endDate || "")
        ].filter(Boolean).join(" - ");

        experienceItem.innerHTML = `
            <h3>${escapeDisplayHTML(entry.role)}</h3>
            <p><strong>${escapeDisplayHTML(entry.company)}</strong></p>
            ${entry.location ? `<p>${escapeDisplayHTML(entry.location)}</p>` : ""}
            ${dates ? `<p>${escapeDisplayHTML(dates)}</p>` : ""}
            ${entry.description ? `<p>${escapeDisplayProse(entry.description)}</p>` : ""}
        `;

        experienceContainer.appendChild(
            experienceItem
        );
    });


    // -------------------------
    // Projects
    // -------------------------

    projectsContainer.innerHTML = "";

    if (
        resume.projects &&
        resume.projects.length > 0
    ) {

        resume.projects.forEach((project) => {

            const projectItem =
                document.createElement("div");

            projectItem.classList.add(
                "project-item"
            );

            projectItem.innerHTML = `
                <h3>
                    ${escapeDisplayHTML(project.title)}
                </h3>

                <p class="project-description">
                    ${escapeDisplayProse(project.description)}
                </p>

                <p>
                    <strong>Technologies:</strong>
                    ${escapeDisplayHTML(project.stack)}
                </p>

                ${
                    getSafeExternalURL(project.github)
                        ? `
                            <p>
                                <a
                                    class="project-link"
                                    href="${escapeHTML(getSafeExternalURL(project.github))}"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    GitHub Project
                                </a>
                            </p>
                        `
                        : ""
                }
            `;

            projectsContainer.appendChild(
                projectItem
            );

        });

    } else {

        projectsContainer.innerHTML =
            "<p>No projects provided.</p>";

    }


    // -------------------------
    // Certifications
    // -------------------------

    certificationsContainer.innerHTML = "";

    if (
        resume.certifications &&
        resume.certifications.length > 0
    ) {
        resume.certifications.forEach((certification) => {
            const certificationItem =
                document.createElement("div");

            certificationItem.classList.add(
                "certification-item"
            );

            certificationItem.innerHTML = `
                <h3>${escapeDisplayHTML(certification.name)}</h3>
                <p><strong>${escapeDisplayHTML(certification.issuer)}</strong></p>
                ${certification.issueDate
                    ? `<p>Issued ${escapeDisplayHTML(certification.issueDate)}</p>`
                    : ""}
                ${
                    getSafeExternalURL(certification.url)
                        ? `
                            <p>
                                <a
                                    class="project-link"
                                    href="${escapeHTML(getSafeExternalURL(certification.url))}"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    View Credential
                                </a>
                            </p>
                        `
                        : ""
                }
            `;

            certificationsContainer.appendChild(
                certificationItem
            );
        });
    } else {
        certificationsContainer.innerHTML =
            "<p>No certifications provided.</p>";
    }

}


// =========================
// Prevent HTML Injection
// =========================

function escapeHTML(value) {

    if (value === null || value === undefined) {
        return "";
    }

    // Escapes quotes as well, so the result is safe in text AND attribute context
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

}

function formatDisplayText(value) {
    let capitalizeNext = true;
    const text = String(value ?? "").trim();

    return Array.from(text, (character) => {
        if (capitalizeNext && /\p{L}/u.test(character)) {
            capitalizeNext = false;
            return character.toLocaleUpperCase();
        }
        if (/[.!?]/.test(character)) {
            capitalizeNext = true;
        }
        return character;
    }).join("");
}

function formatDisplayProse(value) {
    const text = formatDisplayText(value).replace(/\s+([,.;!?])/g, "$1");
    return text && !/[.!?]$/.test(text) ? `${text}.` : text;
}

function formatDisplayAddress(value) {
    return String(value ?? "")
        .split(/[,\r\n]+/)
        .map((part) => formatDisplayText(part).replace(
            /(^|[\s-])(\p{Ll})/gu,
            (_, separator, letter) => `${separator}${letter.toLocaleUpperCase()}`
        ))
        .filter(Boolean)
        .join(", ");
}

function escapeDisplayHTML(value) {
    return escapeHTML(formatDisplayText(value));
}

function escapeDisplayProse(value) {
    return escapeHTML(formatDisplayProse(value));
}

function educationLevelRank(degree) {
    const value = String(degree ?? "").toLowerCase();

    if (/\b(?:puc|pre[\s-]?university|intermediate|12(?:th)?|class\s*xii|grade\s*12|higher\s*secondary|senior\s*secondary|10\s*\+\s*2)\b/.test(value)) {
        return 1;
    }
    if (/\b(?:schooling|school\s+(?:education|certificate|level)|ssc|sslc|matric(?:ulation)?|10(?:th)?|class\s*(?:x|10)|grade\s*10|high\s*school|secondary)\b/.test(value)) {
        return 0;
    }
    if (/\b(?:ph\.?\s*d|doctorate|doctoral)\b/.test(value)) {
        return 4;
    }
    if (/\b(?:master(?:'s)?|m\.?\s*tech|m\.?\s*sc|m\.?\s*a|m\.?\s*com|mba|post[\s-]?graduate)\b/.test(value)) {
        return 3;
    }
    if (/\b(?:bachelor(?:'s)?|b\.?\s*tech|b\.?\s*e\.?|b\.?\s*sc\.?|b\.?\s*a\.?|bca|bcom|undergraduate|degree)\b/.test(value)) {
        return 2;
    }
    return 5;
}

function getSafeExternalURL(value) {
    if (!value) return "";

    try {
        const url = new URL(value);
        return ["http:", "https:"].includes(url.protocol)
            ? url.toString()
            : "";
    } catch (error) {
        return "";
    }
}


// =========================
// Edit CV
// =========================

document.getElementById("editBtn").addEventListener(
    "click",
    () => {

        window.location.href = "contact.html";

    }
);


// =========================
// Print / Save PDF
// =========================

document.getElementById("printBtn").addEventListener(
    "click",
    () => {

        updatePrintLayout();
        window.print();

    }
);


// =========================
// Load CV when page opens
// =========================

loadCV();


// =========================
// Reload when coming back
// =========================

window.addEventListener("pageshow", (event) => {

    if (event.persisted) {
        loadCV();
    }

});