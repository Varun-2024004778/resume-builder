const educationContainer = document.getElementById("educationContainer");
const addEducationBtn = document.getElementById("addEducationBtn");
const nextBtn = document.getElementById("nextBtn");
let educationCount = 0;

function escapeAttribute(value) {
    if (!value) return "";
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}

function createEducationCard(education = {}) {
    educationCount++;
    const card = document.createElement("div");
    card.className = "project-card education-card";
    card.innerHTML = `
        <h3>Education ${educationCount}</h3>
        <div class="form-group">
            <label for="institution-${educationCount}">Institution Name</label>
            <input type="text" id="institution-${educationCount}" class="education-institution"
                value="${escapeAttribute(education.institution)}" placeholder="School, college, or university">
        </div>
        <div class="form-group">
            <label for="location-${educationCount}">Institution Location</label>
            <input type="text" id="location-${educationCount}" class="education-location"
                value="${escapeAttribute(education.location)}" placeholder="City, Country">
        </div>
        <div class="form-group">
            <label for="degree-${educationCount}">Qualification / Degree</label>
            <input type="text" id="degree-${educationCount}" class="education-degree"
                value="${escapeAttribute(education.degree)}"
                placeholder="e.g. 10th Standard, PUC / Intermediate, B.Tech">
        </div>
        <div class="form-group">
            <label for="graduation-${educationCount}">Graduation Month and Year</label>
            <input type="month" id="graduation-${educationCount}" class="education-graduation"
                value="${escapeAttribute((education.graduationDate || "").slice(0, 7))}">
        </div>
        <div class="form-group checkbox-form-group">
            <input type="checkbox" id="enrolled-${educationCount}" class="education-enrolled"
                ${education.enrolled ? "checked" : ""}>
            <label for="enrolled-${educationCount}">I'm still enrolled</label>
        </div>
        <button type="button" class="primary-btn remove-education-btn">Remove Education</button>
        <br><br>
    `;

    educationContainer.appendChild(card);
    card.querySelector(".remove-education-btn").addEventListener("click", () => {
        card.remove();
    });
}

function collectEducation() {
    const education = [];
    let hasIncompleteEducation = false;

    document.querySelectorAll(".education-card").forEach((card) => {
        const institution = card.querySelector(".education-institution").value.trim();
        const location = card.querySelector(".education-location").value.trim();
        const degree = card.querySelector(".education-degree").value.trim();
        const graduationDate = card.querySelector(".education-graduation").value;
        const enrolled = card.querySelector(".education-enrolled").checked;

        if (!(institution || location || degree || graduationDate || enrolled)) {
            return;
        }

        if (!institution || !location || !degree) {
            hasIncompleteEducation = true;
            return;
        }

        education.push({ institution, location, degree, graduationDate, enrolled });
    });

    return hasIncompleteEducation ? null : education;
}


// =========================
// Load Existing Education
// =========================

async function loadEducationData() {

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
            return;
        }

        const saved = response.ok ? data.resume?.education || [] : [];
        if (saved.length) {
            saved.forEach(createEducationCard);
        } else {
            createEducationCard();
        }

    } catch (error) {

        console.error("Error loading education data:", error);
        createEducationCard();
    }
}

addEducationBtn.addEventListener("click", () => createEducationCard());

// =========================
// Save / Update Education
// =========================

nextBtn.addEventListener("click", async () => {
    const education = collectEducation();

    if (education === null) {
        alert("For each education entry, fill in the institution, location, and qualification.");
        return;
    }

    if (!education.length) {
        alert("Please add at least one education entry.");
        return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
        alert("Please login first.");
        window.location.href = "login.html";
        return;
    }

    try {
        const response = await fetch(
            API_BASE + "/api/resume/education",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ education })
            }
        );
        const data = await response.json();
        if (response.ok) {
            alert("Education information saved successfully!");
            window.location.href = "experience.html";
        } else {
            alert(data.message || "Failed to save education information.");
        }
    } catch (error) {
        console.error(error);
        alert("Unable to connect to the server.");
    }
});

loadEducationData();