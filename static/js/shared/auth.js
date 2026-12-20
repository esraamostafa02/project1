(() => {
  const api = window.LibraryAPI;
  const byId = id => document.getElementById(id);
  const login = byId("loginForm");
  const register = byId("registerForm");
  const message = byId("message");

  byId("togglePassword")?.addEventListener("click", event => {
    const input = byId("password");
    input.type = input.type === "password" ? "text" : "password";
    event.currentTarget.setAttribute("aria-label", input.type === "password" ? "Show password" : "Hide password");
  });

  async function submit(event) {
    event.preventDefault();
    const button = byId(login ? "submitButton" : "registerButton");
    const payload = { email: byId("email").value.trim(), password: byId("password").value };
    if (register) {
      payload.full_name = byId("fullName").value.trim();
      payload.confirm_password = byId("confirmPassword").value;
    }
    message.textContent = "";
    button.disabled = true;
    try {
      const result = await api.request("accounts/" + (login ? "login/" : "register/"), {
        method: "POST", body: payload
      });
      if (login) location.assign(result.redirect_to);
      else {
        message.textContent = "Account created. You can now log in.";
        register.reset();
      }
    } catch (error) {
      message.textContent = error.message;
    } finally {
      button.disabled = false;
    }
  }
  (login || register)?.addEventListener("submit", submit);
})();
