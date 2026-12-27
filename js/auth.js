

// Current logged-in user//
let currentUser = null;



// CHECK LOGIN STATUS// 

function isLoggedIn() {
    return currentUser !== null;
}



// GET CURRENT USER// 

function getCurrentUser() {
    return currentUser;
}



// SAVE USER DETAILS//

function setCurrentUser(userData) {

    currentUser = userData;

    localStorage.setItem(
        "collegeProjectUser",
        JSON.stringify(userData)
    );
}



// LOAD SAVED USER// 

function loadCurrentUser() {

    const savedUser = localStorage.getItem(
        "collegeProjectUser"
    );

    if (savedUser) {
        currentUser = JSON.parse(savedUser);
    }
}



// USER LOGOUT// 

function logoutUser() {

    currentUser = null;

    localStorage.removeItem("collegeProjectUser");
}


// USER LOGIN// 

async function loginUser(userName, password) {

    try {

        const response = await CollegeProjectAPI.login(
            userName,
            password
        );

        const userData = checkApiResponse(response);

        // Display login response data for inspection
        console.log("Login User Data:", userData);

        if (!userData) {
            throw new Error("User details not found.");
        }

        setCurrentUser(userData);

        return {
            success: true,
            message: response.message || "Login successful."
        };

    } catch (error) {

        console.error("Login Error:", error);

        return {
            success: false,
            message: getApiErrorMessage(error)
        };
    }
}


// USER REGISTRATION// 

async function registerUser(userData) {

    try {

        const response = await CollegeProjectAPI.addNewUser(userData);

        const data = checkApiResponse(response);

        return {
            success: true,
            message: response.message || "Registration successful.",
            data: data
        };

    } catch (error) {

        console.error("Registration Error:", error);

        return {
            success: false,
            message: getApiErrorMessage(error)
        };
    }
}


// AUTHENTICATION INITIALIZATION// 

function initializeAuth() {

    try {

        loadCurrentUser();

        console.log("Authentication initialized.");

    } catch (error) {

        console.error("Authentication Error:", error);

        logoutUser();
    }
}


// Initialize authentication
initializeAuth();
