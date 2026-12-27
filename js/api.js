
// API CONFIGURATION// 


const API_BASE_URL = "https://your-api-domain.com/api";


const API_HEADERS = {
    "Content-Type": "application/json"
};


// COMMON API REQUEST FUNCTION// 

async function apiRequest(endpoint, options = {}) {

    try {

        const response = await fetch(
            `${API_BASE_URL}${endpoint}`,
            {
                ...options,
                headers: {
                    ...API_HEADERS,
                    ...(options.headers || {})
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || `HTTP Error: ${response.status}`
            );
        }

        return data;

    } catch (error) {

        console.error("API Error:", error);

        throw error;
    }
}


// HTTP METHODS// 

// GET Request//
async function apiGet(endpoint) {

    return await apiRequest(endpoint, {
        method: "GET"
    });
}


// POST Request//
async function apiPost(endpoint, body) {

    return await apiRequest(endpoint, {
        method: "POST",
        body: JSON.stringify(body)
    });
}


// PUT Request//
async function apiPut(endpoint, body) {

    return await apiRequest(endpoint, {
        method: "PUT",
        body: JSON.stringify(body)
    });
}


// DELETE Request//
async function apiDelete(endpoint) {

    return await apiRequest(endpoint, {
        method: "DELETE"
    });
}

// =====================================
// COLLEGE PROJECT API ENDPOINTS
// =====================================

const CollegeProjectAPI = {

    // Get All Users
    getAllUsers: function () {
        return apiGet("/CollegeProject/GetAllUsers");
    },

    // User Login
    login: function (userName, password) {
        return apiPost("/CollegeProject/login", {
            userName: userName,
            password: password
        });
    },

    // Register New User
    addNewUser: function (userData) {
        return apiPost("/CollegeProject/AddNewUser", userData);
    },

    // Get All Projects
    getAllProjects: function () {
        return apiGet("/CollegeProject/getAllProjects");
    },

    // Get Projects By Status
    getProjectByStatus: function (status) {
        return apiGet(
            `/CollegeProject/getProjectByStatus?status=${encodeURIComponent(status)}`
        );
    },

    // Get Projects By User
    getProjectByUser: function (userId) {
        return apiGet(
            `/CollegeProject/getProjectByUser?userid=${encodeURIComponent(userId)}`
        );
    },

    // Get Dashboard Details
    getDashboard: function () {
        return apiGet("/CollegeProject/getDashboard");
    },

    // Get Project By ID
    getProjectById: function (id) {
        return apiGet(`/CollegeProject/${encodeURIComponent(id)}`);
    },

    // Update Project
    updateProject: function (id, projectData) {
        return apiPut(
            `/CollegeProject/${encodeURIComponent(id)}`,
            projectData
        );
    },

    // Delete Project
    deleteProject: function (id) {
        return apiDelete(`/CollegeProject/${encodeURIComponent(id)}`);
    },

    // Submit New Project
    submitProject: function (projectData) {
        return apiPost("/CollegeProject/SubmitProject", projectData);
    },

    // Change Project Status
    changeProjectStatus: function (projectId, status) {
        return apiGet(
            `/CollegeProject/changeProjectStatus?projectId=${encodeURIComponent(projectId)}&status=${encodeURIComponent(status)}`
        );
    }

};


// API RESPONSE HANDLING// 

function checkApiResponse(response) {

    if (!response || response.result !== true) {
        throw new Error(
            response?.message || "Request failed."
        );
    }

    return response.data;
}



// ERROR MESSAGE HANDLING//

function getApiErrorMessage(error) {

    if (!navigator.onLine) {
        return "No internet connection. Please check your network.";
    }

    return error.message || "Something went wrong.";
}