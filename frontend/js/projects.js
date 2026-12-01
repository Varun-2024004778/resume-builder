const projectsContainer = document.getElementById("projectsContainer");
const addProjectBtn = document.getElementById("addProjectBtn");
const nextBtn = document.getElementById("nextBtn");

let projectCount = 0;

// =========================
// Create Project Card
// =========================

function createProjectCard(project = {}) {

    projectCount++;

    const projectCard = document.createElement("div");

    projectCard.classList.add("project-card");

    projectCard.innerHTML = `
        <h3>Project ${projectCount}</h3>

        <label for="title-${projectCount}">
            Project Title
        </label>
        <br>

        <input
            type="text"
            id="title-${projectCount}"
            class="project-title"
            placeholder="Name of the project"
        >

        <br><br>

        <label for="description-${projectCount}">
            Project Description
        </label>
        <br>

        <textarea
            id="description-${projectCount}"
            class="project-description"
            rows="5"
            cols="30"
            placeholder="Tell about the project"
        ></textarea>

        <br><br>

        <label for="stack-${projectCount}">
            Technologies Used
        </label>
        <br>

        <input
            type="text"
            id="stack-${projectCount}"
            class="project-stack"
            placeholder="Example: HTML, CSS, JavaScript"
        >

        <br><br>

        <label for="github-${projectCount}">
            GitHub URL
        </label>
        <br>

        <input
            type="url"
            id="github-${projectCount}"
            class="project-github"
            placeholder="https://github.com/username/project"
        >

        <br><br>

        <button
            type="button"
            class="removeProjectBtn"
        >
            Remove Project
        </button>

        <br><br>
    `;

    // Values are assigned through the DOM, never interpolated into markup,
    // so user data can never break out of an attribute or inject HTML.
    projectCard.querySelector(".project-title").value = project.title ?? "";
    projectCard.querySelector(".project-description").value = project.description ?? "";
    projectCard.querySelector(".project-stack").value = project.stack ?? "";
    projectCard.querySelector(".project-github").value = project.github ?? "";

    projectsContainer.appendChild(projectCard);


    // Remove project

    const removeBtn =
        projectCard.querySelector(".removeProjectBtn");

    removeBtn.addEventListener("click", () => {

        projectCard.remove();

    });

}


// =========================
// Load Existing Projects
// =========================

async function loadProjects() {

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
                    "Authorization":
                        `Bearer ${token}`
                }
            }
        );


        const data = await response.json();


        if (!response.ok) {

            return;

        }


        const savedProjects =
            data.resume?.projects || [];


        if (savedProjects.length > 0) {

            // Load existing projects

            savedProjects.forEach((project) => {

                createProjectCard(project);

            });

        } else {

            // No projects yet

            createProjectCard();

        }


    } catch (error) {

        console.error(
            "Error loading projects:",
            error
        );

        // Create an empty project if loading fails

        if (
            projectsContainer.children.length === 0
        ) {

            createProjectCard();

        }

    }

}


// =========================
// Add New Project
// =========================

addProjectBtn.addEventListener("click", () => {

    createProjectCard();

});


// =========================
// Save / Update Projects
// =========================

nextBtn.addEventListener("click", async () => {
    if (await window.saveCurrentCV()) {
        window.location.href = "certifications.html";
    }
});


// =========================
// Load projects when page opens
// =========================

loadProjects();