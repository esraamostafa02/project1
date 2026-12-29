(() => {
  const api = window.LibraryAPI;
  const $ = id => document.getElementById(id);
  const page = decodeURIComponent(location.pathname.split("/").pop());
  const bookId = new URLSearchParams(location.search).get("id");
  const cover = "/static/assets/images/library.jpg";
  const put = (id, text) => { if ($(id)) $(id).textContent = text; };
  const fail = error => {
    const message = document.createElement("p");
    message.setAttribute("role", "alert");
    message.textContent = error.message;
    document.querySelector("main")?.prepend(message);
  };
  const validId = /^\d+$/.test(bookId || "");
  const getBook = () => {
    if (!validId) throw new Error("Invalid book ID.");
    return api.request("books/" + bookId + "/");
  };

  async function catalog() {
    const books = await api.request("books/");
    const categories = [...new Set(books.map(book => book.category).filter(Boolean))];
    for (const category of categories) {
      if (![...$("categoryFilter").options].some(option => option.value === category)) {
        $("categoryFilter").add(new Option(category, category));
      }
    }
    function draw() {
      const query = $("searchInput").value.trim().toLowerCase();
      const category = $("categoryFilter").value;
      const filtered = books.filter(book =>
        (book.title + " " + book.author).toLowerCase().includes(query) &&
        (category === "all" || book.category === category));
      put("bookCount", filtered.length + " Books");
      $("noResults").style.display = filtered.length ? "none" : "block";
      $("booksGrid").innerHTML = filtered.map(book => `
        <article class="book-card">
          <div class="book-cover"><img src="${cover}" alt=""></div>
          <div class="book-info"><h3>${api.escape(book.title)}</h3>
          <p class="author">${api.escape(book.author)}</p>
          <p class="description">${api.escape(book.description)}</p>
          <span class="availability ${book.available_copies > 0 ? "available" : "unavailable"}">
          ${book.available_copies > 0 ? "Available (" + book.available_copies + ")" : "Not Available"}</span>
          <a class="details-btn" href="bookdetails.html?id=${book.id}">View Details</a></div>
        </article>`).join("");
    }
    $("searchInput").addEventListener("input", draw);
    $("searchButton").addEventListener("click", draw);
    $("categoryFilter").addEventListener("change", draw);
    draw();
  }

  async function details() {
    const book = await getBook();
    $("bookImage").src = cover;
    put("bookTitle", book.title);
    put("bookAuthor", "By " + book.author);
    put("bookCategory", book.category);
    put("bookDescription", book.description);
    put("bookAvailability", book.available_copies > 0 ? book.available_copies + " copies" : "Unavailable");
    const button = $("borrowBookBtn");
    button.style.display = "";
    if (book.available_copies > 0) {
      button.href = "borrow.html?id=" + book.id;
    } else {
      button.href = "#";
      button.textContent = "Reserve This Book";
      button.addEventListener("click", async event => {
        event.preventDefault();
        if (button.getAttribute("aria-disabled") === "true") return;
        button.setAttribute("aria-disabled", "true");
        try {
          await api.request("reservations/", { method: "POST", body: { book: book.id } });
          button.textContent = "Reservation submitted";
        } catch (error) {
          fail(error);
          button.removeAttribute("aria-disabled");
        }
      });
    }
  }

  async function borrow() {
    const book = await getBook();
    $("borrowBookImage").src = cover;
    put("borrowBookTitle", book.title);
    put("borrowBookAuthor", "By " + book.author);
    put("borrowBookCategory", book.category);
    put("borrowBookStatus", book.available_copies > 0 ? "Available" : "Unavailable");
    $("backToDetails").href = "bookdetails.html?id=" + book.id;
    const today = new Date();
    const due = new Date(today);
    due.setDate(due.getDate() + 14);
    const iso = date => [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0")].join("-");
    put("borrowDate", today.toLocaleDateString());
    put("dueDate", due.toLocaleDateString());
    const button = $("confirmBorrowBtn");
    button.disabled = book.available_copies <= 0;
    button.addEventListener("click", async () => {
      button.disabled = true;
      try {
        await api.request("borrowing/", { method: "POST", body: {
          book: book.id, borrowing_date: iso(today), due_date: iso(due)
        } });
        put("borrowMessage", "Borrowing request submitted.");
        $("borrowMessage").className = "borrow-message success";
      } catch (error) {
        put("borrowMessage", error.message);
        $("borrowMessage").className = "borrow-message error";
        button.disabled = false;
      }
    });
  }

  async function home() {
    $("menuToggle")?.addEventListener("click", () => $("navLinks")?.classList.toggle("show"));
    put("currentYear", new Date().getFullYear());
    const container = document.querySelector(".books-container");
    container.textContent = "Loading books...";
    const books = await api.request("books/");
    container.innerHTML = books.slice(0, 3).map(book => `
      <a class="book-card" href="bookdetails.html?id=${book.id}">
        <img src="${cover}" alt=""><div class="book-info"><h3>${api.escape(book.title)}</h3>
        <p>${api.escape(book.author)}</p><span class="book-category">${api.escape(book.category)}</span></div>
      </a>`).join("") || "No books available.";
  }

  async function history() {
    const borrowed = page === "myborrowedbooks.html";
    const data = await api.request("accounts/my/" + (borrowed ? "borrowings/" : "reservations/"));
    const records = borrowed ? [...(data.current || []), ...(data.history || [])] : data.results;
    put(borrowed ? "requestCount" : "reservationCount", records.length + (borrowed ? " Requests" : " Reservations"));
    const grid = $(borrowed ? "borrowedGrid" : "reservationGrid");
    $(borrowed ? "noRequests" : "noReservations").style.display = records.length ? "none" : "block";
    grid.innerHTML = records.map(r => `
      <article class="${borrowed ? "borrowed-card" : "reservation-card"}">
        <div class="book-cover"><img src="${cover}" alt=""></div>
        <div class="${borrowed ? "book-info" : "reservation-info"}">
          <h3>${api.escape(r.book_title)}</h3>
          <p class="${borrowed ? "request-date" : "reservation-date"}">${api.escape(r.borrowing_date || r.reservation_date)}</p>
          ${r.due_date ? "<p>Due: " + api.escape(r.due_date) + "</p>" : ""}
          <span class="${borrowed ? "request-status" : "reservation-status"} ${api.escape(String(r.status).toLowerCase())}">${api.escape(r.status)}</span>
          ${borrowed && r.status === "Pending" ? `<button class="cancel-btn" data-cancel="${r.id}">Cancel request</button>` : ""}
        </div>
      </article>`).join("");
    grid.addEventListener("click", async event => {
      const button = event.target.closest("[data-cancel]");
      if (!button || !confirm("Cancel this borrowing request?")) return;
      button.disabled = true;
      try {
        await api.request("borrowing/" + button.dataset.cancel + "/cancel/", { method: "POST", body: {} });
        location.reload();
      } catch (error) { fail(error); button.disabled = false; }
    }, { once: false });
  }

  const nav = document.querySelector(".nav-links");
  if (nav) {
    for (const [label, href] of [["My Borrowings", "myborrowedbooks.html"], ["Reservations", "myreservationhistory.html"]]) {
      if (![...nav.querySelectorAll("a")].some(a => a.getAttribute("href") === href)) {
        const link = document.createElement("a");
        link.textContent = label; link.href = href; nav.append(link);
      }
    }
    const logout = document.createElement("a");
    logout.href = "#"; logout.textContent = "Log out"; nav.append(logout);
    logout.addEventListener("click", async event => {
      event.preventDefault();
      try {
        await api.request("accounts/logout/", { method: "POST", body: {} });
        location.assign("/pages/shared/login.html");
      } catch (error) { fail(error); }
    });
  }
  const init = { "bookcatalog.html": catalog, "bookdetails.html": details, "borrow.html": borrow,
    "home.html": home, "myborrowedbooks.html": history, "myreservationhistory.html": history }[page];
  if (init) init().catch(fail);
})();
