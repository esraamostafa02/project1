(() => {
  function cookie(name) {
    const entry = document.cookie.split("; ").find(item => item.startsWith(name + "="));
    return entry ? decodeURIComponent(entry.slice(name.length + 1)) : "";
  }

  function errorText(value) {
    if (typeof value === "string") return value;
    if (Array.isArray(value)) return value.map(errorText).join(" ");
    if (value && typeof value === "object") {
      return Object.entries(value).map(([key, val]) => {
        const text = errorText(val);
        return ["detail", "error", "non_field_errors"].includes(key) ? text : key + ": " + text;
      }).join(" ");
    }
    return "Request failed.";
  }

  async function request(path, options = {}) {
    const headers = { Accept: "application/json", ...options.headers };
    if (options.body !== undefined) headers["Content-Type"] = "application/json";
    if (options.method && !["GET", "HEAD"].includes(options.method.toUpperCase())) {
      headers["X-CSRFToken"] = cookie("csrftoken");
    }
    const response = await fetch("/api/" + path, {
      ...options, headers, credentials: "same-origin",
      body: options.body === undefined ? undefined : JSON.stringify(options.body)
    });
    const data = response.status === 204 ? null : await response.json().catch(() => null);
    if (!response.ok) {
      if ((response.status === 401 || response.status === 403) &&
          location.pathname.startsWith("/pages/") && !location.pathname.includes("/shared/")) {
        const me = await fetch("/api/accounts/me/", { credentials: "same-origin" });
        if (me.status === 401 || me.status === 403) location.assign("/pages/shared/login.html");
      }
      throw new Error(data ? errorText(data) : "Request failed (" + response.status + ").");
    }
    return data;
  }

  function escape(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
  }

  window.LibraryAPI = { request, escape };
})();
