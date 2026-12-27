

// APPLICATION CONTAINER//

const app = document.getElementById("app");



// START APPLICATION//

function initializeApp() {
    if (isLoggedIn()) {
        showDashboard();
    } else {
        showLoginPage();
    }
}

document.addEventListener("DOMContentLoaded", function () {
    initializeApp();
});



// LOGIN PAGE//

function showLoginPage() {
    app.innerHTML = `
        <div class="container d-flex justify-content-center align-items-center min-vh-100">
            <div class="form-container w-100" style="max-width: 420px;">

                <div class="text-center mb-4">
                    <h2 class="fw-bold text-primary">
                        <i class="bi bi-mortarboard-fill"></i>
                        College Project
                    </h2>

                    <p class="text-muted">
                        Project Management System
                    </p>
                </div>

                <h4 class="mb-3 text-center">Welcome Back</h4>

                <form id="loginForm">

                    <div class="form-group">
                        <label class="form-label">Username / Email</label>

                        <input
                            type="text"
                            id="loginUserName"
                            class="form-control"
                            placeholder="Enter username or email"
                            required
                        >
                    </div>

                    <div class="form-group">
                        <label class="form-label">Password</label>

                        <input
                            type="password"
                            id="loginPassword"
                            class="form-control"
                            placeholder="Enter password"
                            required
                        >
                    </div>

                    <div id="loginMessage"></div>

                    <button type="submit" class="btn btn-primary w-100">
                        Login
                    </button>

                </form>

            </div>
        </div>
    `;
}



// LOGIN FORM SUBMISSION//

document.addEventListener("submit", async function (event) {

    if (event.target.id !== "loginForm") {
        return;
    }

    event.preventDefault();

    const userName = document.getElementById("loginUserName").value.trim();
    const password = document.getElementById("loginPassword").value;

    const messageBox = document.getElementById("loginMessage");

    messageBox.innerHTML = `
        <div class="alert alert-info">
            Please wait...
        </div>
    `;

    const result = await loginUser(userName, password);

    if (result.success) {

        messageBox.innerHTML = `
            <div class="alert alert-success">
                ${escapeHTML(result.message)}
            </div>
        `;

        setTimeout(() => {
            showDashboard();
        }, 1000);

    } else {

        messageBox.innerHTML = `
            <div class="alert alert-danger">
                ${escapeHTML(result.message)}
            </div>
        `;
    }

});



// DASHBOARD PAGE//

function showDashboard() {

    app.innerHTML = `

        <div class="container-fluid p-4">

            <div class="d-flex justify-content-between align-items-center mb-4">

                <h2>Dashboard</h2>

                <div id="dashboardMessage"></div>

                <button class="btn btn-danger" onclick="logout()">
                    <i class="bi bi-box-arrow-right"></i>
                    Logout
                </button>

            </div>

            <!-- Dashboard Statistics -->

            <div class="row mt-4">

                <div class="col-md-4 mb-3">

                    <div class="stat-card">

                        <h5>Total Projects</h5>

                        <h2 id="totalProjects">0</h2>

                    </div>

                </div>

                <div class="col-md-4 mb-3">

                    <div class="stat-card">

                        <h5>Active Projects</h5>

                        <h2 id="activeProjects">0</h2>

                    </div>

                </div>

                <div class="col-md-4 mb-3">

                    <div class="stat-card">

                        <h5>Draft Projects</h5>

                        <h2 id="draftProjects">0</h2>

                    </div>

                </div>

            </div>


            <!-- Dashboard Navigation -->

            <div class="row mt-4">

                <div class="col-md-4 mb-3">

                    <button class="btn btn-primary w-100"
                        onclick="showAllProjects()">

                        All Projects

                    </button>

                </div>

                <div class="col-md-4 mb-3">

                    <button class="btn btn-success w-100"
                        onclick="showSubmitProjectPage()">

                        Submit New Project

                    </button>

                </div>

                <div class="col-md-4 mb-3">

                    <button class="btn btn-info w-100"
                        onclick="openMyProjectsWithUserId()">

                        My Projects

                    </button>

                </div>

            </div>


            <!-- Recent Projects -->

            <div class="mt-4">

                <h4>Recent Projects</h4>

                <div id="recentProjects">

                    <p>Loading recent projects...</p>

                </div>

            </div>

        </div>

    `;

    loadDashboardData();

    loadRecentProjects();

}



// LOAD DASHBOARD DATA//

async function loadDashboardData() {

    const messageBox = document.getElementById("dashboardMessage");

    try {

        const response = await CollegeProjectAPI.getDashboard();

        const dashboardData = checkApiResponse(response);

        document.getElementById("totalProjects").textContent =
            dashboardData.total ?? 0;

        document.getElementById("activeProjects").textContent =
            dashboardData.active ?? 0;

        document.getElementById("draftProjects").textContent =
            dashboardData.drafts ?? 0;

    } catch (error) {

        messageBox.innerHTML = `
            <div class="alert-message alert-error">
                ${escapeHTML(getApiErrorMessage(error))}
            </div>
        `;

    }
}



// ALL PROJECTS PAGE//

async function showAllProjects() {

    app.innerHTML = `
        <div class="dashboard-container">

            <div class="d-flex justify-content-between align-items-center mb-4">

                <div>
                    <h2 class="dashboard-title">All Projects</h2>

                    <p class="dashboard-subtitle">
                        View all submitted student projects
                    </p>
                </div>

                <button class="btn btn-primary" onclick="showSubmitProjectPage()">
                    <i class="bi bi-plus-circle"></i>
                    Submit Project
                </button>

            </div>

            <div class="mb-3">
                <button class="btn btn-secondary" onclick="showDashboard()">
                    <i class="bi bi-arrow-left"></i>
                    Dashboard
                </button>
            </div>

            <div id="projectsMessage"></div>

            <div class="content-card">

                <div class="d-flex justify-content-between align-items-center mb-3">

                    <h5>Project List</h5>

                    <select
                        id="projectStatusFilter"
                        class="form-select"
                        style="max-width:180px;"
                    >
                        <option value="">All Statuses</option>
                        <option value="Draft">Draft</option>
                        <option value="Active">Active</option>
                        <option value="Completed">Completed</option>
                    </select>

                </div>

                <div class="table-container">

                    <table class="project-table">

                        <thead>
                            <tr>
                                <th>Project Title</th>
                                <th>Student Name</th>
                                <th>Department</th>
                                <th>Course</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody id="projectsTableBody">
                            <tr>
                                <td colspan="6" class="text-center">
                                    Loading projects...
                                </td>
                            </tr>
                        </tbody>

                    </table>

                </div>

            </div>

        </div>
    `;

    await loadAllProjects();
}



// LOAD ALL PROJECTS//

async function loadAllProjects() {

    const tableBody = document.getElementById("projectsTableBody");
    const messageBox = document.getElementById("projectsMessage");

    try {

        const response = await CollegeProjectAPI.getAllProjects();

        const projects = checkApiResponse(response);

        if (!Array.isArray(projects)) {
            throw new Error("Invalid projects data received.");
        }

        if (projects.length === 0) {

            tableBody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center">
                        No projects found.
                    </td>
                </tr>
            `;

            return;
        }

        tableBody.innerHTML = projects.map(project => `

            <tr>

                <td>${escapeHTML(project.projectTitle)}</td>

                <td>${escapeHTML(project.studentName)}</td>

                <td>${escapeHTML(project.department)}</td>

                <td>${escapeHTML(project.course)}</td>

                <td>
                    <span class="status-badge status-${String(project.status || "pending").toLowerCase()}">
                        ${escapeHTML(project.status || "Pending")}
                    </span>
                </td>

                <td>

                    <button
                        class="action-btn edit-btn"
                        title="View Project"
                        onclick="viewProject(${Number(project.id)})"
                    >
                        <i class="bi bi-eye"></i>
                    </button>

                    <button
                        class="action-btn edit-btn"
                        title="Edit Project"
                        onclick="editProject(${Number(project.id)})"
                    >
                        <i class="bi bi-pencil"></i>
                    </button>

                    <button
                        class="btn btn-sm btn-danger"
                        title="Delete Project"
                        onclick="deleteProject(${Number(project.id)})"
                    >
                        <i class="bi bi-trash"></i>
                    </button>

                </td>

            </tr>

        `).join("");

    } catch (error) {

        messageBox.innerHTML = `
            <div class="alert alert-danger">
                ${escapeHTML(getApiErrorMessage(error))}
            </div>
        `;

        tableBody.innerHTML = "";

    }
}



// HTML TEXT SAFETY//

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);

}



// FILTER PROJECTS BY STATUS//

document.addEventListener("change", async function (event) {

    if (event.target.id !== "projectStatusFilter") {
        return;
    }

    const status = event.target.value;

    const tableBody = document.getElementById("projectsTableBody");
    const messageBox = document.getElementById("projectsMessage");

    if (!tableBody || !messageBox) {
        return;
    }

    tableBody.innerHTML = `
        <tr>
            <td colspan="6" class="text-center">
                Loading projects...
            </td>
        </tr>
    `;

    messageBox.innerHTML = "";

    try {

        const response = status
            ? await CollegeProjectAPI.getProjectByStatus(status)
            : await CollegeProjectAPI.getAllProjects();

        const projects = checkApiResponse(response);

        if (!Array.isArray(projects)) {
            throw new Error("Invalid projects data received.");
        }

        if (projects.length === 0) {

            tableBody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center">
                        No projects found.
                    </td>
                </tr>
            `;

            return;
        }

        tableBody.innerHTML = projects.map(project => `

            <tr>

                <td>${escapeHTML(project.projectTitle)}</td>

                <td>${escapeHTML(project.studentName)}</td>

                <td>${escapeHTML(project.department)}</td>

                <td>${escapeHTML(project.course)}</td>

                <td>
                    <span class="status-badge status-${String(project.status || "pending").toLowerCase()}">
                        ${escapeHTML(project.status || "Pending")}
                    </span>
                </td>

                <td>
                    <button
                        class="action-btn edit-btn"
                        title="View Project"
                        onclick="viewProject(${Number(project.id)})"
                    >
                        <i class="bi bi-eye"></i>
                    </button>
                </td>

            </tr>

        `).join("");

    } catch (error) {

        messageBox.innerHTML = `
            <div class="alert alert-danger">
                ${escapeHTML(getApiErrorMessage(error))}
            </div>
        `;

        tableBody.innerHTML = "";

    }

});



// VIEW PROJECT DETAILS//

async function viewProject(projectId) {

    try {

        const response = await CollegeProjectAPI.getProjectById(projectId);

        const project = checkApiResponse(response);

        app.innerHTML = `

            <div class="dashboard-container">

                <h2 class="dashboard-title">
                    Project Details
                </h2>

                <div class="content-card">

                    <h4>${escapeHTML(project.projectTitle)}</h4>

                    <hr>

                    <p>
                        <strong>Student Name:</strong>
                        ${escapeHTML(project.studentName)}
                    </p>

                    <p>
                        <strong>Contact Number:</strong>
                        ${escapeHTML(project.contactNo)}
                    </p>

                    <p>
                        <strong>Email:</strong>
                        ${escapeHTML(project.emailId)}
                    </p>

                    <p>
                        <strong>Department:</strong>
                        ${escapeHTML(project.department)}
                    </p>

                    <p>
                        <strong>Course:</strong>
                        ${escapeHTML(project.course)}
                    </p>

                    <p>
                        <strong>Technologies:</strong>
                        ${escapeHTML(project.technologies)}
                    </p>

                    <p>
                        <strong>Start Date:</strong>
                        ${escapeHTML(project.startDate)}
                    </p>

                    <p>
                        <strong>End Date:</strong>
                        ${escapeHTML(project.endDate)}
                    </p>

                    <p>
                        <strong>Status:</strong>
                        ${escapeHTML(project.status || "Pending")}
                    </p>

                    <p>
                        <strong>Project Description:</strong>
                        ${escapeHTML(project.projectDescription || "Not provided")}
                    </p>

                    <p>
                        <strong>GitHub URL:</strong>
                        ${escapeHTML(project.gitHubUrl || "Not provided")}
                    </p>

                    <p>
                        <strong>Live URL:</strong>
                        ${escapeHTML(project.liveUrl || "Not provided")}
                    </p>

                    <button
                        class="btn btn-primary mt-3"
                        onclick="showAllProjects()"
                    >
                        <i class="bi bi-arrow-left"></i>
                        Back to Projects
                    </button>

                </div>

            </div>

        `;

    } catch (error) {

        alert(getApiErrorMessage(error));

    }

}



// SUBMIT PROJECT PAGE//

function showSubmitProjectPage() {

    app.innerHTML = `

        <div class="dashboard-container">

            <h2 class="dashboard-title">
                Submit New Project
            </h2>

            <p class="dashboard-subtitle">
                Enter your project information below.
            </p>

            <div class="mb-3">
                <button class="btn btn-secondary" onclick="showDashboard()">
                    <i class="bi bi-arrow-left"></i>
                    Dashboard
                </button>
            </div>

            <div id="submitProjectMessage"></div>

            <div class="content-card">

                <form id="submitProjectForm">

                    <div class="row g-3">

                        <div class="col-md-6">
                            <label class="form-label">Student Name</label>
                            <input
                                type="text"
                                id="studentName"
                                class="form-control"
                                maxlength="255"
                                required
                            >
                        </div>

                        <div class="col-md-6">
                            <label class="form-label">Contact Number</label>
                            <input
                                type="tel"
                                id="contactNo"
                                class="form-control"
                                placeholder="0771234567"
                                pattern="[0-9]{10}"
                                maxlength="10"
                                required
                            >
                        </div>

                        <div class="col-md-6">
                            <label class="form-label">Email Address</label>
                            <input
                                type="email"
                                id="emailId"
                                class="form-control"
                                required
                            >
                        </div>

                        <div class="col-md-6">
                            <label class="form-label">Project Title</label>
                            <input
                                type="text"
                                id="projectTitle"
                                class="form-control"
                                maxlength="255"
                                required
                            >
                        </div>

                        <div class="col-md-6">
                            <label class="form-label">Start Date</label>
                            <input
                                type="datetime-local"
                                id="startDate"
                                class="form-control"
                                required
                            >
                        </div>

                        <div class="col-md-6">
                            <label class="form-label">End Date</label>
                            <input
                                type="datetime-local"
                                id="endDate"
                                class="form-control"
                                required
                            >
                        </div>

                        <div class="col-md-6">
                            <label class="form-label">Department</label>
                            <input
                                type="text"
                                id="department"
                                class="form-control"
                                maxlength="100"
                                required
                            >
                        </div>

                        <div class="col-md-6">
                            <label class="form-label">Course</label>
                            <input
                                type="text"
                                id="course"
                                class="form-control"
                                maxlength="100"
                                required
                            >
                        </div>

                        <div class="col-12">
                            <label class="form-label">
                                Technologies Used
                            </label>

                            <input
                                type="text"
                                id="technologies"
                                class="form-control"
                                maxlength="255"
                                placeholder="HTML, CSS, JavaScript"
                                required
                            >

                            <small class="text-muted">
                                Separate technologies using commas.
                            </small>
                        </div>

                        <div class="col-12">
                            <label class="form-label">
                                Project Description
                            </label>

                            <textarea
                                id="projectDescription"
                                class="form-control"
                                rows="4"
                                maxlength="1000"
                                placeholder="Describe your project..."
                            ></textarea>
                        </div>

                        <div class="col-md-6">
                            <label class="form-label">GitHub URL</label>
                            <input
                                type="url"
                                id="gitHubUrl"
                                class="form-control"
                                placeholder="https://github.com/..."
                            >
                        </div>

                        <div class="col-md-6">
                            <label class="form-label">Live Project URL</label>
                            <input
                                type="url"
                                id="liveUrl"
                                class="form-control"
                                placeholder="https://..."
                            >
                        </div>

                        <div class="col-12">

                            <label class="form-label">
                                Project Status
                            </label>

                            <select
                                id="projectStatus"
                                class="form-select"
                                required
                            >
                                <option value="Draft">Draft</option>
                                <option value="Active">Active</option>
                                <option value="Completed">Completed</option>
                            </select>

                        </div>

                        <div class="col-12">

                            <div class="form-check">
                                <input
                                    type="checkbox"
                                    id="isGroupProject"
                                    class="form-check-input"
                                >

                                <label class="form-check-label" for="isGroupProject">
                                    This is a group project
                                </label>
                            </div>

                        </div>

                        <div class="col-12">

                            <label class="form-label">
                                Group Members
                            </label>

                            <textarea
                                id="groupMembers"
                                class="form-control"
                                rows="2"
                                maxlength="500"
                                placeholder="Enter group member names..."
                            ></textarea>

                        </div>

                        <div class="col-12">

                            <div class="form-check">
                                <input
                                    type="checkbox"
                                    id="isSynopsisSubmitted"
                                    class="form-check-input"
                                >

                                <label class="form-check-label" for="isSynopsisSubmitted">
                                    Synopsis has been submitted
                                </label>
                            </div>

                        </div>

                    </div>

                    <div class="mt-4">

                        <button
                            type="submit"
                            class="btn btn-success"
                        >
                            <i class="bi bi-send"></i>
                            Submit Project
                        </button>

                        <button
                            type="reset"
                            class="btn btn-secondary ms-2"
                        >
                            Clear Form
                        </button>

                    </div>

                </form>

            </div>

        </div>

    `;

}



// SUBMIT PROJECT FORM//

document.addEventListener("submit", async function (event) {

    if (event.target.id !== "submitProjectForm") {
        return;
    }

    event.preventDefault();

    const messageBox = document.getElementById("submitProjectMessage");
    const submitButton = event.target.querySelector('button[type="submit"]');

    const user = getCurrentUser();

    if (!user || user.userId == null) {

        messageBox.innerHTML = `
            <div class="alert alert-danger">
                User ID not found. Please check the login response.
            </div>
        `;

        return;
    }

    const startDate = document.getElementById("startDate").value;
    const endDate = document.getElementById("endDate").value;

    if (new Date(endDate) < new Date(startDate)) {

        messageBox.innerHTML = `
            <div class="alert alert-danger">
                End date cannot be before start date.
            </div>
        `;

        return;
    }

    const projectData = {

        studentName: document.getElementById("studentName").value.trim(),

        contactNo: document.getElementById("contactNo").value.trim(),

        emailId: document.getElementById("emailId").value.trim(),

        projectTitle: document.getElementById("projectTitle").value.trim(),

        startDate: new Date(startDate).toISOString(),

        endDate: new Date(endDate).toISOString(),

        department: document.getElementById("department").value.trim(),

        course: document.getElementById("course").value.trim(),

        technologies: document.getElementById("technologies").value.trim(),

        userId: Number(user.userId),

        status: document.getElementById("projectStatus").value,

        isGroupProject: document.getElementById("isGroupProject").checked,

        groupMembers: document.getElementById("groupMembers").value.trim(),

        isSynopsisSubmitted: document.getElementById("isSynopsisSubmitted").checked,

        projectDescription: document.getElementById("projectDescription").value.trim(),

        gitHubUrl: document.getElementById("gitHubUrl").value.trim(),

        liveUrl: document.getElementById("liveUrl").value.trim()

    };

    try {

        submitButton.disabled = true;
        submitButton.textContent = "Submitting...";

        messageBox.innerHTML = `
            <div class="alert alert-info">
                Submitting project. Please wait...
            </div>
        `;

        const response = await CollegeProjectAPI.submitProject(projectData);

        checkApiResponse(response);

        messageBox.innerHTML = `
            <div class="alert alert-success">
                ${escapeHTML(response.message || "Project submitted successfully!")}
            </div>
        `;

        event.target.reset();

    } catch (error) {

        messageBox.innerHTML = `
            <div class="alert alert-danger">
                ${escapeHTML(getApiErrorMessage(error))}
            </div>
        `;

    } finally {

        submitButton.disabled = false;

        submitButton.innerHTML = `
            <i class="bi bi-send"></i>
            Submit Project
        `;

    }

});



// EDIT PROJECT//

async function editProject(projectId) {

    try {

        const response = await CollegeProjectAPI.getProjectById(projectId);

        const project = checkApiResponse(response);

        if (!project) {
            throw new Error("Project details not found.");
        }

        const formatDate = (value) => {

            if (!value) return "";

            const date = new Date(value);

            if (Number.isNaN(date.getTime())) return "";

            const offset = date.getTimezoneOffset() * 60000;

            return new Date(date.getTime() - offset)
                .toISOString()
                .slice(0, 16);
        };

        app.innerHTML = `

            <div class="dashboard-container">

                <h2 class="dashboard-title">Edit Project</h2>

                <p class="dashboard-subtitle">
                    Update your project information
                </p>

                <div id="editProjectMessage"></div>

                <div class="content-card">

                    <form id="editProjectForm">

                        <input type="hidden" id="editProjectId"
                            value="${Number(projectId)}">

                        <div class="row g-3">

                            <div class="col-md-6">
                                <label class="form-label">Student Name</label>
                                <input type="text" id="editStudentName"
                                    class="form-control"
                                    value="${escapeHTML(project.studentName)}"
                                    maxlength="255" required>
                            </div>

                            <div class="col-md-6">
                                <label class="form-label">Contact Number</label>
                                <input type="tel" id="editContactNo"
                                    class="form-control"
                                    value="${escapeHTML(project.contactNo)}"
                                    pattern="[0-9]{10}"
                                    maxlength="10" required>
                            </div>

                            <div class="col-md-6">
                                <label class="form-label">Email Address</label>
                                <input type="email" id="editEmailId"
                                    class="form-control"
                                    value="${escapeHTML(project.emailId)}"
                                    required>
                            </div>

                            <div class="col-md-6">
                                <label class="form-label">Project Title</label>
                                <input type="text" id="editProjectTitle"
                                    class="form-control"
                                    value="${escapeHTML(project.projectTitle)}"
                                    maxlength="255" required>
                            </div>

                            <div class="col-md-6">
                                <label class="form-label">Start Date</label>
                                <input type="datetime-local" id="editStartDate"
                                    class="form-control"
                                    value="${formatDate(project.startDate)}"
                                    required>
                            </div>

                            <div class="col-md-6">
                                <label class="form-label">End Date</label>
                                <input type="datetime-local" id="editEndDate"
                                    class="form-control"
                                    value="${formatDate(project.endDate)}"
                                    required>
                            </div>

                            <div class="col-md-6">
                                <label class="form-label">Department</label>
                                <input type="text" id="editDepartment"
                                    class="form-control"
                                    value="${escapeHTML(project.department)}"
                                    maxlength="100" required>
                            </div>

                            <div class="col-md-6">
                                <label class="form-label">Course</label>
                                <input type="text" id="editCourse"
                                    class="form-control"
                                    value="${escapeHTML(project.course)}"
                                    maxlength="100" required>
                            </div>

                            <div class="col-12">
                                <label class="form-label">Technologies</label>
                                <input type="text" id="editTechnologies"
                                    class="form-control"
                                    value="${escapeHTML(project.technologies)}"
                                    maxlength="255" required>
                            </div>

                            <div class="col-12">
                                <label class="form-label">
                                    Project Description
                                </label>

                                <textarea id="editDescription"
                                    class="form-control"
                                    rows="4"
                                    maxlength="1000">${escapeHTML(project.projectDescription || "")}</textarea>
                            </div>

                            <div class="col-md-6">
                                <label class="form-label">GitHub URL</label>
                                <input type="url" id="editGitHubUrl"
                                    class="form-control"
                                    value="${escapeHTML(project.gitHubUrl || "")}">
                            </div>

                            <div class="col-md-6">
                                <label class="form-label">Live Project URL</label>
                                <input type="url" id="editLiveUrl"
                                    class="form-control"
                                    value="${escapeHTML(project.liveUrl || "")}">
                            </div>

                            <div class="col-md-6">
                                <label class="form-label">Project Status</label>

                                <select id="editStatus" class="form-select">

                                    <option value="Draft"
                                        ${project.status === "Draft" ? "selected" : ""}>
                                        Draft
                                    </option>

                                    <option value="Active"
                                        ${project.status === "Active" ? "selected" : ""}>
                                        Active
                                    </option>

                                    <option value="Completed"
                                        ${project.status === "Completed" ? "selected" : ""}>
                                        Completed
                                    </option>

                                </select>
                            </div>

                            <div class="col-md-6">
                                <label class="form-label">Group Members</label>
                                <textarea id="editGroupMembers"
                                    class="form-control"
                                    maxlength="500">${escapeHTML(project.groupMembers || "")}</textarea>
                            </div>

                            <div class="col-12">

                                <div class="form-check">
                                    <input type="checkbox"
                                        id="editIsGroupProject"
                                        class="form-check-input"
                                        ${project.isGroupProject ? "checked" : ""}>

                                    <label class="form-check-label"
                                        for="editIsGroupProject">
                                        Group Project
                                    </label>
                                </div>

                                <div class="form-check mt-2">
                                    <input type="checkbox"
                                        id="editIsSynopsisSubmitted"
                                        class="form-check-input"
                                        ${project.isSynopsisSubmitted ? "checked" : ""}>

                                    <label class="form-check-label"
                                        for="editIsSynopsisSubmitted">
                                        Synopsis Submitted
                                    </label>
                                </div>

                            </div>

                        </div>

                        <div class="mt-4">

                            <button type="submit" class="btn btn-success">
                                <i class="bi bi-save"></i>
                                Update Project
                            </button>

                            <button type="button"
                                class="btn btn-secondary"
                                onclick="showAllProjects()">
                                Cancel
                            </button>

                        </div>

                    </form>

                </div>

            </div>
        `;

    } catch (error) {

        alert(getApiErrorMessage(error));

    }

}



// UPDATE PROJECT//

document.addEventListener("submit", async function (event) {

    if (event.target.id !== "editProjectForm") {
        return;
    }

    event.preventDefault();

    const form = event.target;

    const messageBox = document.getElementById("editProjectMessage");

    const submitButton = form.querySelector('button[type="submit"]');

    const startDate = document.getElementById("editStartDate").value;

    const endDate = document.getElementById("editEndDate").value;

    if (new Date(endDate) < new Date(startDate)) {

        messageBox.innerHTML = `
            <div class="alert alert-danger">
                End date cannot be before start date.
            </div>
        `;

        return;
    }

    const projectData = {

        studentName: document.getElementById("editStudentName").value.trim(),

        contactNo: document.getElementById("editContactNo").value.trim(),

        emailId: document.getElementById("editEmailId").value.trim(),

        projectTitle: document.getElementById("editProjectTitle").value.trim(),

        startDate: new Date(startDate).toISOString(),

        endDate: new Date(endDate).toISOString(),

        department: document.getElementById("editDepartment").value.trim(),

        course: document.getElementById("editCourse").value.trim(),

        technologies: document.getElementById("editTechnologies").value.trim(),

        projectDescription: document.getElementById("editDescription").value.trim(),

        gitHubUrl: document.getElementById("editGitHubUrl").value.trim(),

        liveUrl: document.getElementById("editLiveUrl").value.trim(),

        status: document.getElementById("editStatus").value,

        isGroupProject: document.getElementById("editIsGroupProject").checked,

        groupMembers: document.getElementById("editGroupMembers").value.trim(),

        isSynopsisSubmitted: document.getElementById("editIsSynopsisSubmitted").checked

    };

    try {

        submitButton.disabled = true;
        submitButton.textContent = "Updating...";

        messageBox.innerHTML = `
            <div class="alert alert-info">
                Updating project. Please wait...
            </div>
        `;

        const projectId = document.getElementById("editProjectId").value;

        const response = await CollegeProjectAPI.updateProject(
            projectId,
            projectData
        );

        checkApiResponse(response);

        messageBox.innerHTML = `
            <div class="alert alert-success">
                ${escapeHTML(response.message || "Project updated successfully!")}
            </div>
        `;

        setTimeout(() => {
            showAllProjects();
        }, 1000);

    } catch (error) {

        messageBox.innerHTML = `
            <div class="alert alert-danger">
                ${escapeHTML(getApiErrorMessage(error))}
            </div>
        `;

    } finally {

        if (submitButton) {

            submitButton.disabled = false;

            submitButton.innerHTML = `
                <i class="bi bi-save"></i>
                Update Project
            `;

        }

    }

});


// DELETE PROJECT FUNCTION//

async function deleteProject(projectId) {

    const confirmed = confirm(
        "Are you sure you want to delete this project?"
    );

    if (!confirmed) {
        return;
    }

    try {

        const response =
            await CollegeProjectAPI.deleteProject(projectId);

        checkApiResponse(response);

        alert(response.message || "Project deleted successfully!");

        await loadAllProjects();

    } catch (error) {

        console.error("Delete Project Error:", error);

        alert(getApiErrorMessage(error));

    }
}



// MY PROJECTS PAGE//

function openMyProjectsWithUserId() {

    const user = getCurrentUser();

    if (!user) {
        alert("Please login first.");
        showLoginPage();
        return;
    }

    showMyProjectsPage();
}


// Display My Projects Page

function showMyProjectsPage() {

    app.innerHTML = `
        <div class="container-fluid p-4">

            <div class="d-flex justify-content-between align-items-center mb-4">

                <h2>My Projects</h2>

                <button class="btn btn-primary"
                    onclick="showDashboard()">
                    Back to Dashboard
                </button>

            </div>

            <div id="myProjectsContainer">

                <p>Loading your projects...</p>

            </div>

        </div>
    `;

    loadMyProjects();
}



// LOAD PROJECTS OF LOGGED-IN USER//

async function loadMyProjects() {

    const user = getCurrentUser();

    try {

        const response =
            await CollegeProjectAPI.getProjectByUser(user.userId);

        const projects = checkApiResponse(response);

        const container =
            document.getElementById("myProjectsContainer");

        if (!Array.isArray(projects) || projects.length === 0) {

            container.innerHTML = `
                <div class="empty-state">
                    <h4>No Projects Found</h4>
                    <p>You have not submitted any projects yet.</p>
                </div>
            `;

            return;
        }

        container.innerHTML = projects.map(project => `

            <div class="content-card mb-3">

                <h5>${escapeHTML(project.projectTitle)}</h5>

                <p>
                    Department:
                    ${escapeHTML(project.department)}
                </p>

                <p>
                    Course:
                    ${escapeHTML(project.course)}
                </p>

                <p>
                    Status:
                    ${escapeHTML(project.status)}
                </p>

                <button class="btn btn-primary btn-sm"
                    onclick="viewProject(${Number(project.id)})">
                    View Project
                </button>

            </div>

        `).join("");

    } catch (error) {

        console.error("My Projects Error:", error);

        document.getElementById("myProjectsContainer").innerHTML =
            `<p class="text-danger">${escapeHTML(getApiErrorMessage(error))}</p>`;

    }
}



// RECENT PROJECTS//

async function loadRecentProjects() {

    const container =
        document.getElementById("recentProjects");

    if (!container) {
        return;
    }

    try {

        const response =
            await CollegeProjectAPI.getAllProjects();

        const projects = checkApiResponse(response);

        if (!Array.isArray(projects) || projects.length === 0) {

            container.innerHTML = `
                <p>No recent projects found.</p>
            `;

            return;
        }

        container.innerHTML = projects.slice(0, 5).map(project => `

            <div class="content-card mb-3">

                <h6>${escapeHTML(project.projectTitle)}</h6>

                <p>${escapeHTML(project.studentName)}</p>

                <span>${escapeHTML(project.status)}</span>

            </div>

        `).join("");

    } catch (error) {

        console.error("Recent Projects Error:", error);

        container.innerHTML = `
            <p class="text-danger">
                ${escapeHTML(getApiErrorMessage(error))}
            </p>
        `;
    }
}



// GET ALL USERS//

async function loadAllUsers() {

    try {

        const response = await CollegeProjectAPI.getAllUsers();

        const users = checkApiResponse(response);

        if (!Array.isArray(users)) {
            throw new Error("Invalid users data received.");
        }

        console.log("All Users:", users);

        return users;

    } catch (error) {

        console.error("Get All Users Error:", error);

        alert(getApiErrorMessage(error));

        return [];

    }
}



// CHANGE PROJECT STATUS//

async function changeProjectStatus(projectId, status) {

    try {

        const response =
            await CollegeProjectAPI.changeProjectStatus(
                projectId,
                status
            );

        checkApiResponse(response);

        alert(
            response.message ||
            "Project status updated successfully!"
        );

        await loadAllProjects();

    } catch (error) {

        console.error("Change Project Status Error:", error);

        alert(getApiErrorMessage(error));

    }
}



// LOGOUT FUNCTION//


function logout() {

    const confirmed = confirm(
        "Are you sure you want to logout?"
    );

    if (!confirmed) {
        return;
    }

    logoutUser();

    alert("You have logged out successfully!");

    showLoginPage();
}
