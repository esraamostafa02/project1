(() => {
  const api = window.LibraryAPI;
  const $ = id => document.getElementById(id);
  const page = decodeURIComponent(location.pathname.split("/").pop());
  const put = (id, value) => { if ($(id)) $(id).textContent = value ?? "-"; };
  const esc = api.escape;
  const show = (id, visible = true) => {
    if (!$(id)) return;
    $(id).classList.toggle("show", visible);
    $(id).setAttribute("aria-hidden", String(!visible));
  };
  const alertBox = document.createElement("p");
  alertBox.setAttribute("role", "alert");
  alertBox.style.cssText = "padding:12px;color:#9b2424;background:#fff0ed;display:none";
  document.querySelector(".page-content")?.prepend(alertBox);
  function error(err) {
    alertBox.textContent = err.message;
    alertBox.style.display = "block";
  }
  const run = fn => async (...args) => {
    alertBox.style.display = "none";
    try { await fn(...args); } catch (err) { error(err); }
  };
  const on = (id, event, fn) => $(id)?.addEventListener(event, fn);
  const get = path => api.request(path);
  const post = path => api.request(path, { method: "POST", body: {} });
  const date = value => value ? String(value).slice(0, 10) : "-";
  const cell = value => "<td>" + esc(value ?? "-") + "</td>";
  const action = (name, id, label) => `<button type="button" class="secondary-button" data-action="${name}" data-id="${id}">${label}</button>`;
  const row = cells => "<tr>" + cells.join("") + "</tr>";
  function table(id, rows, empty) {
    if ($(id)) $(id).innerHTML = rows.join("");
    if ($(empty)) $(empty).hidden = rows.length > 0;
  }
  function bindActions(id, fn) {
    on(id, "click", run(async event => {
      const button = event.target.closest("[data-action]");
      if (button) await fn(button.dataset.action, Number(button.dataset.id));
    }));
  }
  function filterEvents(ids, draw) {
    ids.forEach(id => {
      on(id, "input", draw);
      on(id, "change", draw);
    });
  }
  const matches = (value, query) => String(value ?? "").toLowerCase().includes((query || "").trim().toLowerCase());
  const value = id => $(id)?.value || "";
  const statusBadge = status => `<span class="status ${esc(String(status).toLowerCase())}">${esc(status)}</span>`;

  put("currentDate", new Date().toLocaleDateString());
  on("menuToggle", "click", () => document.querySelector(".sidebar")?.classList.toggle("open"));
  [["notificationBtn", "notificationDropdown"], ["notificationButton", "notificationMenu"],
    ["profileBtn", "profileDropdown"]].forEach(([button, menu]) => {
    on(button, "click", () => $(menu)?.classList.toggle("show"));
  });
  document.querySelectorAll(".admin-menu-trigger").forEach(trigger => {
    trigger.addEventListener("click", event => {
      const open = event.currentTarget.parentElement.querySelector(".account-menu")?.classList.toggle("show");
      event.currentTarget.setAttribute("aria-expanded", String(Boolean(open)));
    });
  });
  document.querySelectorAll("#logoutBtn, #profileLogout, .logout-trigger").forEach(button => {
    button.addEventListener("click", () => show("logoutModal"));
  });
  on("cancelLogout", "click", () => show("logoutModal", false));
  on("confirmLogout", "click", run(async () => {
    await post("accounts/logout/");
    location.assign("/pages/shared/login.html");
  }));
  document.querySelectorAll("[data-close-modal]").forEach(button => {
    button.addEventListener("click", () => show(button.dataset.closeModal, false));
  });

  async function notifications() {
    const [borrowings, reservations, overdue] = await Promise.all([
      get("borrowing/"), get("reservations/admin/?status=Pending"), get("borrowing/admin/overdue/")
    ]);
    const items = [
      [borrowings.filter(b => b.status === "Pending").length, "pending borrowings", "borrowing&returning.html"],
      [reservations.length, "pending reservations", "reservation-management.html"],
      [overdue.length, "overdue books", "overdue-books.html"]
    ].filter(([count]) => count > 0);
    const menu = $("notificationList") || $("notificationMenu");
    if (!menu) return;
    const links = items.map(([count, label, href]) =>
      `<p><a href="${href}">${count} ${label}</a></p>`).join("");
    if ($("notificationList")) {
      menu.innerHTML = links || "<p>No new notifications.</p>";
    } else if (items.length) {
      menu.innerHTML = '<div class="dropdown-heading">Notifications</div>' + links;
    }
    document.querySelectorAll(".notification-dot").forEach(dot => { dot.hidden = !items.length; });
  }
  notifications().catch(() => {});

  async function dashboard() {
    const [books, users, borrowing, reservations, overdue] = await Promise.all([
      get("books/"), get("accounts/users/"), get("borrowing/"),
      get("reservations/admin/"), get("borrowing/admin/overdue/")
    ]);
    put("totalBooks", books.length); put("totalUsers", users.length);
    put("activeBorrowings", borrowing.filter(b => b.status === "Borrowed").length);
    put("overdueBooks", overdue.length);
    put("pendingReservations", reservations.filter(r => r.status === "Pending").length);
    const names = new Map(users.map(u => [u.id, u.full_name]));
    function draw() {
      const filtered = books.filter(b => matches(b.title + " " + b.author, value("bookSearch"))).slice(0, 5);
      table("recentBooksTable", filtered.map(b => row([
        cell(b.title), cell(b.author), cell(b.category), cell(b.available_copies > 0 ? "Available" : "Unavailable")
      ])), "booksEmpty");
      const activities = [...borrowing].sort((a, b) => b.id - a.id)
        .filter(b => matches([names.get(b.user), b.book_title, b.status].join(" "), value("activitySearch"))).slice(0, 5);
      table("recentActivitiesTable", activities.map(b => row([
        cell(names.get(b.user) || b.user), cell(b.book_title), cell(date(b.borrowing_date)),
        cell(date(b.due_date)), "<td>" + statusBadge(b.status) + "</td>"
      ])), "activitiesEmpty");
    }
    filterEvents(["bookSearch", "activitySearch"], draw); draw();
  }

  async function booksPage() {
    let books = await get("books/");
    function syncCategories() {
      for (const category of new Set(books.map(b => b.category).filter(Boolean))) {
        if (![...$("categoryFilter").options].some(option => option.value === category)) {
          $("categoryFilter").add(new Option(category, category));
        }
      }
    }
    function draw() {
      syncCategories();
      put("totalBooks", books.length);
      put("totalCopiesStat", books.reduce((sum, b) => sum + b.total_copies, 0));
      put("availableCopies", books.reduce((sum, b) => sum + b.available_copies, 0));
      const filtered = books.filter(b =>
        matches([b.id, b.title, b.author].join(" "), value("bookSearch")) &&
        (!value("categoryFilter") || value("categoryFilter").toLowerCase() === "all" ||
          b.category === value("categoryFilter")) &&
        (!value("availabilityFilter") || value("availabilityFilter").toLowerCase() === "all" ||
          (value("availabilityFilter").toLowerCase().includes("unavailable") ? b.available_copies === 0 : b.available_copies > 0)));
      put("booksCount", filtered.length + " books");
      table("booksTableBody", filtered.map(b => row([
        cell(b.id), cell(b.title + " · " + b.author), cell(b.category), cell(b.total_copies),
        cell(b.available_copies), "<td>" + statusBadge(b.available_copies ? "Available" : "Unavailable") + "</td>",
        "<td>" + action("edit", b.id, "Edit") + " " + action("delete", b.id, "Delete") + "</td>"
      ])), "emptyState");
    }
    function edit(book = {}) {
      put("modalTitle", book.id ? "Edit Book" : "Add New Book");
      for (const [id, field] of Object.entries({
        bookId: "id", title: "title", author: "author", category: "category",
        description: "description", totalCopies: "total_copies", availableCopiesInput: "available_copies"
      })) $(id).value = book[field] ?? (field.endsWith("copies") ? 1 : "");
      show("bookModal");
    }
    on("addBookBtn", "click", () => edit());
    ["closeModalBtn", "cancelBtn"].forEach(id => on(id, "click", () => show("bookModal", false)));
    on("bookForm", "submit", run(async event => {
      event.preventDefault();
      const body = { title: value("title"), author: value("author"), category: value("category"),
        description: value("description"), total_copies: Number(value("totalCopies")),
        available_copies: Number(value("availableCopiesInput")) };
      if (body.available_copies > body.total_copies) throw new Error("Available copies cannot exceed total copies.");
      const id = value("bookId");
      await api.request("books/" + (id ? id + "/" : ""), { method: id ? "PUT" : "POST", body });
      show("bookModal", false); books = await get("books/"); draw();
    }));
    bindActions("booksTableBody", async (name, id) => {
      if (name === "edit") edit(books.find(b => b.id === id));
      if (name === "delete" && confirm("Delete this book and its associated records?")) {
        await api.request("books/" + id + "/", { method: "DELETE" });
        books = await get("books/"); draw();
      }
    });
    filterEvents(["bookSearch", "categoryFilter", "availabilityFilter"], draw); draw();
  }

  async function borrowersPage() {
    const users = await get("accounts/users/");
    put("totalBorrowers", users.length);
    put("activeBorrowers", users.filter(u => u.is_active).length);
    put("inactiveBorrowers", users.filter(u => !u.is_active).length);
    function draw() {
      const filtered = users.filter(u => matches([u.id, u.full_name, u.email].join(" "), value("borrowerSearch")) &&
        (!value("statusFilter") || value("statusFilter").toLowerCase() === "all" ||
          value("statusFilter").toLowerCase() === (u.is_active ? "active" : "inactive")));
      put("borrowerCount", filtered.length + " borrowers");
      table("borrowersTableBody", filtered.map(u => row([
        cell(u.id), cell(u.full_name), cell(u.email), cell(date(u.date_joined)),
        cell(u.is_active ? "Active" : "Inactive"), "<td>" + action("details", u.id, "Details") + "</td>"
      ])), "emptyState");
    }
    bindActions("borrowersTableBody", async (_, id) => {
      const u = await get("accounts/users/" + id + "/");
      put("detailsName", u.full_name); put("detailsAvatar", u.full_name?.[0]);
      put("detailsId", u.id); put("detailsEmail", u.email); put("detailsDate", date(u.date_joined));
      put("detailsStatus", u.is_active ? "Active" : "Inactive");
      put("detailsStatusText", u.is_active ? "Active" : "Inactive");
      let history = $("borrowerHistory");
      if (!history) {
        history = document.createElement("div");
        history.id = "borrowerHistory";
        document.querySelector(".details-content").append(history);
      }
      const borrowings = [...(u.borrowings?.current || []), ...(u.borrowings?.history || [])];
      history.innerHTML = "<h3>Borrowings</h3>" + (borrowings.map(b =>
        "<p>" + esc(b.book_title) + " · " + esc(b.status) + "</p>").join("") || "<p>No borrowings.</p>") +
        "<h3>Reservations</h3>" + ((u.reservations || []).map(r =>
          "<p>" + esc(r.book_title) + " · " + esc(r.status) + "</p>").join("") || "<p>No reservations.</p>");
      show("detailsModal");
    });
    filterEvents(["borrowerSearch", "statusFilter"], draw); draw();
  }

  async function borrowingsPage() {
    const [users, records] = await Promise.all([get("accounts/users/"), get("borrowing/")]);
    const names = new Map(users.map(u => [u.id, u.full_name]));
    let selected;
    function draw() {
      const today = new Date();
      const localDate = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")].join("-");
      const overdue = b => b.status === "Borrowed" && b.due_date < localDate;
      put("totalRecords", records.length); put("activeRecords", records.filter(b => b.status === "Borrowed").length);
      put("overdueRecords", records.filter(overdue).length); put("returnedRecords", records.filter(b => b.status === "Returned").length);
      const filtered = records.filter(b => matches([b.id, names.get(b.user), b.book_title].join(" "), value("recordSearch")) &&
        (!value("statusFilter") || value("statusFilter").toLowerCase() === "all" ||
          (value("statusFilter") === "Overdue" ? overdue(b) : b.status === value("statusFilter"))));
      put("recordsCount", filtered.length + " records");
      table("borrowingTableBody", filtered.map(b => row([
        cell(b.id), cell(names.get(b.user) || b.user), cell(b.book_title), cell(date(b.borrowing_date)),
        cell(date(b.due_date)), cell(date(b.return_date)), "<td>" + statusBadge(overdue(b) ? "Overdue" : b.status) + "</td>",
        "<td>" + (b.status === "Borrowed" ? action("return", b.id, "Return") :
          b.status === "Pending" ? action("approve", b.id, "Approve") : "-") + "</td>"
      ])), "emptyState");
    }
    bindActions("borrowingTableBody", async (name, id) => {
      if (name === "return") {
        selected = id; put("returnMessage", "Mark borrowing #" + id + " as returned?"); show("returnModal");
      } else if (name === "approve" && confirm("Approve this borrowing?")) {
        await post("borrowing/" + id + "/approve/"); location.reload();
      }
    });
    on("cancelReturn", "click", () => show("returnModal", false));
    on("confirmReturn", "click", run(async () => {
      await post("borrowing/" + selected + "/return/"); location.reload();
    }));
    filterEvents(["recordSearch", "statusFilter"], draw); draw();
  }

  async function reservationsPage() {
    const records = await get("reservations/admin/");
    let selected;
    function draw() {
      for (const [id, status] of [["totalReservations", ""], ["pendingReservations", "Pending"],
        ["approvedReservations", "Approved"], ["completedReservations", "Completed"], ["cancelledReservations", "Cancelled"]]) {
        put(id, status ? records.filter(r => r.status === status).length : records.length);
      }
      const filtered = records.filter(r => matches([r.id, r.borrower_name, r.borrower_email, r.book_title].join(" "), value("reservationSearch")) &&
        (!value("statusFilter") || value("statusFilter").toLowerCase() === "all" || r.status === value("statusFilter")) &&
        (!value("dateFilter") || date(r.reservation_date) === value("dateFilter")));
      put("reservationCount", filtered.length + " reservations");
      put("reservationFooterCount", "Showing " + filtered.length + " reservations");
      table("reservationsTable", filtered.map(r => row([
        cell(r.id), cell(r.borrower_name), cell(r.book_title), cell(date(r.reservation_date)),
        "<td>" + statusBadge(r.status) + "</td>", "<td>" + action("details", r.id, "Details") + "</td>"
      ])), "reservationsEmpty");
    }
    bindActions("reservationsTable", async (_, id) => {
      const r = await get("reservations/admin/" + id + "/");
      selected = r;
      put("detailId", r.id); put("detailBorrower", r.borrower_name); put("detailBook", r.book_title);
      put("detailDate", date(r.reservation_date)); put("detailCurrentStatus", r.status);
      $("editReservationStatus").replaceChildren(new Option(r.status === "Pending" ? "Approved" : r.status, r.status === "Pending" ? "Approved" : r.status));
      $("saveReservationStatus").disabled = r.status !== "Pending";
      show("reservationModal");
    });
    ["closeReservationModal", "cancelReservationEdit"].forEach(id => on(id, "click", () => show("reservationModal", false)));
    on("saveReservationStatus", "click", run(async () => {
      await post("reservations/admin/" + selected.id + "/approve/"); location.reload();
    }));
    on("clearFilters", "click", () => { ["reservationSearch", "dateFilter"].forEach(id => { $(id).value = ""; }); $("statusFilter").selectedIndex = 0; draw(); });
    filterEvents(["reservationSearch", "statusFilter", "dateFilter"], draw); draw();
  }

  async function overduePage() {
    const records = await get("borrowing/admin/overdue/");
    put("totalOverdue", records.length);
    put("overdueWeek", records.filter(r => r.days_overdue <= 7).length);
    put("overdueMonth", records.filter(r => r.days_overdue > 7 && r.days_overdue <= 30).length);
    put("overdueLong", records.filter(r => r.days_overdue > 30).length);
    function draw() {
      const duration = value("durationFilter");
      const filtered = records.filter(r => matches([r.id, r.borrower_name, r.book_title].join(" "), value("overdueSearch")) &&
        (!value("dueDateFilter") || date(r.due_date) === value("dueDateFilter")) &&
        (!duration || duration === "all" || (duration === "week" && r.days_overdue <= 7) ||
          (duration === "month" && r.days_overdue > 7 && r.days_overdue <= 30) ||
          (duration === "long" && r.days_overdue > 30)));
      put("recordsCount", filtered.length + " Records"); put("resultsSummary", "Showing " + filtered.length + " records");
      table("overdueTableBody", filtered.map(r => row([
        cell(r.id), cell(r.borrower_name), cell(r.book_title), cell(date(r.borrowing_date)), cell(date(r.due_date)),
        cell(r.days_overdue), cell("Overdue"), "<td>" + action("details", r.id, "Details") + "</td>"
      ])));
    }
    bindActions("overdueTableBody", async (_, id) => {
      const r = records.find(item => item.id === id);
      $("detailsContent").innerHTML = Object.entries({ Borrower: r.borrower_name, Email: r.borrower_email,
        Book: r.book_title, "Due date": r.due_date, "Days overdue": r.days_overdue })
        .map(([key, val]) => "<p><strong>" + esc(key) + "</strong> " + esc(val) + "</p>").join("");
      show("detailsModal");
    });
    ["closeDetailsModal", "closeDetailsBtn"].forEach(id => on(id, "click", () => show("detailsModal", false)));
    on("clearFilters", "click", () => { $("overdueSearch").value = ""; $("dueDateFilter").value = ""; $("durationFilter").selectedIndex = 0; draw(); });
    filterEvents(["overdueSearch", "durationFilter", "dueDateFilter"], draw); draw();
  }

  const init = {
    "dashboard.html": dashboard, "book-management.html": booksPage,
    "borrowers-management.html": borrowersPage, "borrowing&returning.html": borrowingsPage,
    "reservation-management.html": reservationsPage, "overdue-books.html": overduePage
  }[page];
  if (init) run(init)();
})();
