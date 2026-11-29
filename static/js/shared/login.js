
// Backend API URL
// Add the real login endpoint when the Backend team provides it.
const API_URL = "";

const form = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const toggleButton = document.getElementById("togglePassword");
const submitButton = document.getElementById("submitButton");
const message = document.getElementById("message");

// Show / Hide Password
toggleButton.addEventListener("click", () => {
  const show = passwordInput.type === "password";

  passwordInput.type = show ? "text" : "password";

  toggleButton.classList.toggle("visible", show);

  toggleButton.setAttribute(
    "aria-label",
    show ? "Hide password" : "Show password"
  );
});

// Display field errors
function setError(input, text) {
  const errorElement = document.getElementById(input.id + "Error");

  errorElement.textContent = text;

  input.parentElement.classList.toggle("invalid", text !== "");
}

// Email validation
function validateEmail() {
  const value = emailInput.value.trim();
  let error = "";

  if (!value) {
    error = "Email is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    error = "Enter a valid email address.";
  }

  setError(emailInput, error);

  return error === "";
}

// Password validation
function validatePassword() {
  const value = passwordInput.value;
  let error = "";

  if (!value) {
    error = "Password is required.";
  }

  setError(passwordInput, error);

  return error === "";
}

// Clear errors while typing
emailInput.addEventListener("input", () => {
  setError(emailInput, "");
  message.textContent = "";
  message.classList.remove("success");
});

passwordInput.addEventListener("input", () => {
  setError(passwordInput, "");
  message.textContent = "";
  message.classList.remove("success");
});

// Login form submission
form.addEventListener("submit", async (event) => {
  event.preventDefault();

  message.textContent = "";
  message.classList.remove("success");

  const emailOk = validateEmail();
  const passwordOk = validatePassword();

  if (!emailOk || !passwordOk) {
    return;
  }

  // Backend is not connected yet
  if (!API_URL) {
    message.textContent =
      "Form is valid. Backend is not connected yet.";

    message.classList.add("success");
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = "Logging in...";

  try {
    const response = await fetch(API_URL, {
      method: "POST",

      headers: {
        "Content-Type": "application/json"
      },

      body: JSON.stringify({
        Email_Address: emailInput.value.trim(),
        Password: passwordInput.value
      })
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        data.message || "Wrong email or password."
      );
    }

    message.textContent =
      data.message || "Logged in successfully!";

    message.classList.add("success");

    form.reset();

    passwordInput.type = "password";
    toggleButton.classList.remove("visible");
    toggleButton.setAttribute("aria-label", "Show password");

  } catch (error) {
    message.textContent =
      error instanceof TypeError
        ? "Cannot reach the server."
        : error.message;

  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Login";
  }
});
