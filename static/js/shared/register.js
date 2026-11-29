const form = document.getElementById("registerForm");
const password = document.getElementById("password");
const confirmPassword = document.getElementById("confirmPassword");
const message = document.getElementById("message");

// Check that the two passwords match
function checkPasswords() {
  const match = password.value === confirmPassword.value;
  confirmPassword.setCustomValidity(match ? "" : "Passwords do not match");
}

password.addEventListener("input", checkPasswords);
confirmPassword.addEventListener("input", checkPasswords);

form.addEventListener("input", () => {
  message.textContent = "";
});

// The browser only fires "submit" when all fields are valid
form.addEventListener("submit", (event) => {
  event.preventDefault();
  form.reset();
  message.textContent = "Registered successfully!";
});