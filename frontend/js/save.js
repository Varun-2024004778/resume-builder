const saveButton = document.createElement("button");
saveButton.type = "button";
saveButton.className = "global-save-btn";
saveButton.textContent = "Save CV";
document.body.appendChild(saveButton);

const style = document.createElement("style");
style.textContent = `
.global-save-btn {
    position: fixed;
    right: 24px;
    bottom: 24px;
    z-index: 1000;
    border: none;
    border-radius: 999px;
    padding: 13px 22px;
    background: #16a34a;
    color: #fff;
    font-size: 15px;
    font-weight: 600;
    box-shadow: 0 8px 24px rgba(22, 163, 74, 0.35);
    cursor: pointer;
}
.global-save-btn:hover { background: #15803d; }
.global-save-btn:disabled { opacity: 0.7; cursor: wait; }
@media (max-width: 600px) {
    .global-save-btn { right: 12px; bottom: 12px; }
}
`;
document.head.appendChild(style);

function getToken() {
    const token = localStorage.getItem("token");
    if (!token) {
        alert("Please login first.");
        window.location.href = "login.html";
        return null;
    }
    return token;
}

function showSaveMessage(message) {
    if (!window.isSessionAutoLogout) {
        alert(message);
    }
}

async function saveSection(path, body) {
    const token = getToken();
    if (!token) return false;

    saveButton.disabled = true;
    saveButton.textContent = "Saving...";

    try {
        const response = await fetch(
            `${API_BASE}/api/resume${path}`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(body)
            }
        );

        const data = await response.json();
        if (!response.ok) {
            showSaveMessage(data.message || "Unable to save your CV.");
            return false;
        }
        showSaveMessage(data.message || "Saved successfully.");
        return true;
    } catch (error) {
        console.error(error);
        showSaveMessage("Unable to connect to the server.");
        return false;
    } finally {
        saveButton.disabled = false;
        saveButton.textContent = "Save CV";
    }
}

function saveContact() {
    const values = {
        firstname: document.getElementById("firstname")?.value.trim(),
        lastname: document.getElementById("lastname")?.value.trim(),
        phone: document.getElementById("phone")?.value.trim(),
        email: document.getElementById("email")?.value.trim(),
        address: document.getElementById("address")?.value.trim(),
        city: document.getElementById("city")?.value.trim(),
        state: document.getElementById("state")?.value.trim(),
        country: document.getElementById("country")?.value.trim(),
        postalcode: document.getElementById("postalcode")?.value.trim()
    };

    if (Object.values(values).some((value) => !value)) {
        showSaveMessage("Please fill all contact fields.");
        return false;
    }

    return saveSection("/contact", values);
}

function saveEducation() {
    const education = collectEducation();
    if (education === null) {
        showSaveMessage("For each education entry, fill in the institution, location, and qualification.");
        return false;
    }
    if (!education.length) {
        showSaveMessage("Please add at least one education entry.");
        return false;
    }

    return saveSection("/education", { education });
}

function saveExperience() {
    const experience = collectExperience();
    if (experience === null) {
        showSaveMessage("For each experience, enter both the company and job title, or remove the incomplete entry.");
        return false;
    }

    return saveSection("/experience", { experience });
}

function saveSkills() {
    const form = document.getElementById("skillsForm");
    const skills = [];

    form?.querySelectorAll('input[type="checkbox"]:checked')
        .forEach((checkbox) => skills.push(checkbox.value));

    const otherSkills =
        document.getElementById("skills")?.value
            .split(",")
            .map((skill) => skill.trim())
            .filter(Boolean) || [];

    skills.push(...otherSkills);

    if (skills.length === 0) {
        showSaveMessage("Please select at least one skill.");
        return false;
    }

    return saveSection("/skills", { skills });
}

function saveProjects() {
    const projects = [];
    let hasIncompleteProject = false;

    document.querySelectorAll(".project-card").forEach((card) => {
        const title = card.querySelector(".project-title")?.value.trim();
        const description =
            card.querySelector(".project-description")?.value.trim();
        const stack = card.querySelector(".project-stack")?.value.trim();
        const github = card.querySelector(".project-github")?.value.trim();

        if (!title && !description && !stack && !github) {
            return;
        }

        if (!title || !description || !stack) {
            hasIncompleteProject = true;
            return;
        }

        if (title && description && stack) {
            projects.push({ title, description, stack, github });
        }
    });

    if (hasIncompleteProject) {
        showSaveMessage("Complete each project or leave its fields blank to skip.");
        return false;
    }

    return saveSection("/projects", { projects });
}

function saveCertifications() {
    const certifications = [];
    let hasIncompleteCertification = false;

    document.querySelectorAll(".certification-card").forEach((card) => {
        const name = card.querySelector(".cert-name")?.value.trim();
        const issuer = card.querySelector(".cert-issuer")?.value.trim();
        const issueDate = card.querySelector(".cert-date")?.value;
        const url = card.querySelector(".cert-url")?.value.trim();

        if (!name && !issuer && !issueDate && !url) {
            return;
        }

        if (!name || !issuer) {
            hasIncompleteCertification = true;
            return;
        }

        if (name && issuer) {
            certifications.push({ name, issuer, issueDate, url });
        }
    });

    if (hasIncompleteCertification) {
        showSaveMessage("Complete each certification or leave its fields blank to skip.");
        return false;
    }

    return saveSection("/certifications", { certifications });
}

function saveSummary() {
    const summary =
        document.getElementById("summary")?.value.trim();

    if (!summary) {
        showSaveMessage("Please enter your professional summary.");
        return false;
    }

    return saveSection("/summary", { summary });
}

async function confirmSavedCV() {
    const token = getToken();
    if (!token) return;

    try {
        const response = await fetch(
            API_BASE + "/api/resume",
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();
        showSaveMessage(response.ok
            ? "Your CV is saved."
            : data.message || "Unable to confirm saved CV.");
        return response.ok;
    } catch (error) {
        console.error(error);
        showSaveMessage("Unable to connect to the server.");
        return false;
    }
}

window.saveCurrentCV = async () => {
    const page = window.location.pathname.split("/").pop();

    if (page === "contact.html") return saveContact();
    if (page === "education.html") return saveEducation();
    if (page === "experience.html") return saveExperience();
    if (page === "skills.html") return saveSkills();
    if (page === "projects.html") return saveProjects();
    if (page === "certifications.html") return saveCertifications();
    if (page === "summary.html") return saveSummary();
    return true;
};

saveButton.addEventListener("click", async () => {
    await window.saveCurrentCV();
});
