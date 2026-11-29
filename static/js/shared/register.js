
// Backend API URL
// Add the registration endpoint when the Backend team provides it.
const API_URL = "";

const form = document.getElementById("registerForm");

const fullNameInput = document.getElementById("fullName");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const confirmPasswordInput = document.getElementById("confirmPassword");

const registerButton = document.getElementById("registerButton");
const message = document.getElementById("message");

// Show / Hide Password
document.querySelectorAll(".toggle-password").forEach((button) => {
  button.addEventListener("click", () => {
    const target = document.getElementById(button.dataset.target);

    const show = target.type === "password";

    target.type = show ? "text" : "password";
    button.textContent = show ? "Hide" : "Show";

    button.setAttribute(
      "aria-label",
      show ? "Hide password" : "Show password"
    );
  });
});

// Display field errors
function setError(input, text) {
  const errorElement = document.getElementById(input.id + "Error");

  errorElement.textContent = text;

  input.parentElement.classList.toggle("invalid", text !== "");
}

// Full Name Validation
function validateFullName() {
  const value = fullNameInput.value.trim();
  let error = "";

  if (!value) {
    error = "Full name is required.";
  } else if (value.length < 3) {
    error = "Full name must contain at least 3 characters.";
  } else if (value.split(/\s+/).length < 2) {
    error = "Please enter your first and last name.";
  }

  setError(fullNameInput, error);

  return error === "";
}

// Email Validation
function validateEmail() {
  const value = emailInput.value.trim();
  let error = "";

  if (!value) {
    error = "Email address is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    error = "Please enter a valid email address.";
  }

  setError(emailInput, error);

  return error === "";
}

// Password Validation
function validatePassword() {
  const value = passwordInput.value;
  let error = "";

  if (!value) {
    error = "Password is required.";
  } else if (value.length < 8) {
    error = "Password must be at least 8 characters.";
  }

  setError(passwordInput, error);

  return error === "";
}

// Confirm Password Validation
function validateConfirmPassword() {
  const value = confirmPasswordInput.value;
  let error = "";

  if (!value) {
    error = "Please confirm your password.";
  } else if (value !== passwordInput.value) {
    error = "Passwords do not match.";
  }

  setError(confirmPasswordInput, error);

  return error === "";
}

// Validate all fields
function validateForm() {
  const fullNameOk = validateFullName();
  const emailOk = validateEmail();
  const passwordOk = validatePassword();
  const confirmPasswordOk = validateConfirmPassword();

  return (
    fullNameOk &&
    emailOk &&
    passwordOk &&
    confirmPasswordOk
  );
}

// Clear errors while typing
fullNameInput.addEventListener("input", () => {
  setError(fullNameInput, "");
  message.textContent = "";
});

emailInput.addEventListener("input", () => {
  setError(emailInput, "");
  message.textContent = "";
});

passwordInput.addEventListener("input", () => {
  setError(passwordInput, "");
  validateConfirmPassword();
  message.textContent = "";
});

confirmPasswordInput.addEventListener("input", () => {
  validateConfirmPassword();
  message.textContent = "";
});

// Register Form Submission
form.addEventListener("submit", async (event) => {
  event.preventDefault();

  message.textContent = "";
  message.classList.remove("success");

  if (!validateForm()) {
    const firstInvalid = form.querySelector(".field.invalid input");

    if (firstInvalid) {
      firstInvalid.focus();
    }

    return;
  }

  // Backend is not connected yet
  if (!API_URL) {
    message.textContent =
      "Form is valid, but the registration service is not connected yet.";

    message.classList.add("success");
    return;
  }

  registerButton.disabled = true;
  registerButton.textContent = "Registering...";

  try {
    const response = await fetch(API_URL, {
      method: "POST",

      headers: {
        "Content-Type": "application/json"
      },

      body: JSON.stringify({
        Full_Name: fullNameInput.value.trim(),
        Email_Addres: emailInput.value.trim(),
        Password: passwordInput.value
      })
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        data.message || "Registration failed. Please try again."
      );
    }

    message.textContent =
      data.message || "Account created successfully!";

    message.classList.add("success");

    form.reset();

    document.querySelectorAll(".toggle-password").forEach((button) => {
      button.textContent = "Show";
    });

    passwordInput.type = "password";
    confirmPasswordInput.type = "password";

  } catch (error) {
    message.textContent =
      error instanceof TypeError
        ? "Cannot reach the server."
        : error.message;

  } finally {
    registerButton.disabled = false;
    registerButton.textContent = "Register";
  }
});
