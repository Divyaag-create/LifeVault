
const form = document.getElementById("loginForm");

const email = document.getElementById("email");
const password = document.getElementById("password");

const themeBtn = document.getElementById("themeBtn");

// Login Validation

form.addEventListener("submit", function(event) {

    event.preventDefault();

    const emailValue = email.value.trim();
    const passwordValue = password.value.trim();

    if (emailValue === "" || passwordValue === "") {

        alert("Please fill in all fields!");

    } 
    else if (passwordValue.length < 6) {

        alert("Password must contain at least 6 characters!");

    } 
    else {

        alert("Welcome! Login form submitted successfully.");

        form.reset();

    }

});

// Dark Mode Toggle

themeBtn.addEventListener("click", function() {

    document.body.classList.toggle("dark");

    if (document.body.classList.contains("dark")) {

        themeBtn.textContent = "☀";

    } 
    else {

        themeBtn.textContent = "☾";

    }

});

// Forgot Password

document.getElementById("forgotLink").addEventListener("click", function(event) {

    event.preventDefault();

    alert("Password recovery feature will be available soon!");

});

// Sign Up

document.getElementById("signupLink").addEventListener("click", function(event) {

    event.preventDefault();

    alert("Sign Up page will be available soon!");

});
