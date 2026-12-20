
/* =====================================
   OPEN SHELF - BOOK MANAGEMENT
   Front-end only (demo data)
   LocalStorage + Reservation Connection
===================================== */


/* 1. STORAGE KEYS */

const BOOKS_STORAGE_KEY = "openShelfAdminBooks";
const RESERVATION_STORAGE_KEY = "openShelfAdminReservations";


/* 2. DEFAULT BOOKS DATA */

const defaultBooks = [
    {
        id: 1,
        title: "Atomic Habits",
        author: "James Clear",
        category: "Self Development",
        description: "A book about building good habits and breaking bad ones.",
        totalCopies: 5,
        availableCopies: 3
    },
    {
        id: 2,
        title: "The Great Gatsby",
        author: "F. Scott Fitzgerald",
        category: "Classic",
        description: "A classic novel about wealth, love and the American Dream.",
        totalCopies: 4,
        availableCopies: 0
    },
    {
        id: 3,
        title: "Clean Code",
        author: "Robert C. Martin",
        category: "Technology",
        description: "A practical guide to writing clean and maintainable code.",
        totalCopies: 6,
        availableCopies: 4
    },
    {
        id: 4,
        title: "The Alchemist",
        author: "Paulo Coelho",
        category: "Fiction",
        description: "A journey about dreams, purpose and discovering yourself.",
        totalCopies: 8,
        availableCopies: 5
    },
    {
        id: 5,
        title: "Deep Work",
        author: "Cal Newport",
        category: "Productivity",
        description: "A guide to focused work and productivity.",
        totalCopies: 3,
        availableCopies: 2
    }
];

let books = [];
let nextBookId = 1;


/* 3. BOOKS LOCAL STORAGE */

function loadBooks() {

    try {
        const savedBooks = localStorage.getItem(BOOKS_STORAGE_KEY);

        if (savedBooks === null) {

            books = JSON.parse(JSON.stringify(defaultBooks));

            saveBooks();
        } else {

            const parsedBooks = JSON.parse(savedBooks);

            books = Array.isArray(parsedBooks)
                ? parsedBooks
                : JSON.parse(JSON.stringify(defaultBooks));
        }

    } catch (error) {

        console.error("Could not load books:", error);

        books = JSON.parse(JSON.stringify(defaultBooks));
    }

    nextBookId = Math.max(0, ...books.map(book => Number(book.id) || 0)) + 1;
}


function saveBooks() {

    try {

        localStorage.setItem(
            BOOKS_STORAGE_KEY,
            JSON.stringify(books)
        );

    } catch (error) {

        console.error("Could not save books:", error);
        showToast("Could not save books. Check browser storage.");
    }
}


/* 4. RESERVATION CONNECTION */

const defaultReservations = [
    {
        id: 1001,
        borrower: "Sarah Ahmed",
        book: "Atomic Habits",
        date: "2026-12-15",
        status: "Pending"
    },
    {
        id: 1002,
        borrower: "Omar Mohamed",
        book: "The Great Gatsby",
        date: "2026-12-14",
        status: "Approved"
    },
    {
        id: 1003,
        borrower: "Mariam Ali",
        book: "Clean Code",
        date: "2026-12-10",
        status: "Completed"
    },
    {
        id: 1004,
        borrower: "Youssef Hassan",
        book: "The Alchemist",
        date: "2026-12-12",
        status: "Cancelled"
    },
    {
        id: 1005,
        borrower: "Nour Khaled",
        book: "Deep Work",
        date: "2026-12-18",
        status: "Pending"
    }
];

let reservations = [];


function loadReservations() {

    try {

        const savedReservations = localStorage.getItem(
            RESERVATION_STORAGE_KEY
        );

        if (savedReservations === null) {
            reservations = [...defaultReservations];
            return;
        }

        const parsedReservations = JSON.parse(savedReservations);

        reservations = Array.isArray(parsedReservations)
            ? parsedReservations
            : [];

    } catch (error) {

        console.error("Could not load reservations:", error);
        reservations = [];
    }
}


function getActiveReservationsForBook(book) {

    return reservations.filter(reservation => {

        const status = String(reservation.status || "")
            .trim()
            .toLowerCase();

        const isActive =
            status === "pending" ||
            status === "approved";

        if (!isActive) return false;

        if (
            reservation.bookId !== undefined &&
            reservation.bookId !== null
        ) {
            return Number(reservation.bookId) === Number(book.id);
        }

        const reservationBook = String(
            reservation.book || reservation.bookTitle || ""
        ).trim().toLowerCase();

        return reservationBook === book.title.trim().toLowerCase();
    });
}


function getActiveReservationCount(book) {
    return getActiveReservationsForBook(book).length;
}


function setupReservationUpdates() {

    window.addEventListener("storage", event => {

        if (event.key === RESERVATION_STORAGE_KEY) {
            loadReservations();
            renderBooks();
        }

    });

    window.addEventListener("focus", () => {
        loadReservations();
        renderBooks();
    });

    document.addEventListener("visibilitychange", () => {

        if (!document.hidden) {
            loadReservations();
            renderBooks();
        }

    });

    setInterval(() => {
        loadReservations();
        renderBooks();
    }, 60000);
}


/* 5. HELPER FUNCTIONS */

const getElement = (id) => document.getElementById(id);


function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);

}


function showToast(message) {

    const toast = getElement("toast");

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(showToast.timer);

    showToast.timer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);

}


/* 6. CURRENT DATE */

function renderCurrentDate() {

    const dateElement = getElement("currentDate");

    if (!dateElement) return;

    dateElement.textContent = new Date().toLocaleDateString("en-GB", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric"
    });

}


function setupCurrentDate() {

    renderCurrentDate();

    setInterval(renderCurrentDate, 60 * 1000);

}


/* 7. STATISTICS */

function renderStatistics() {

    const totalBooks = books.length;

    const totalCopies = books.reduce(
        (total, book) => total + Number(book.totalCopies),
        0
    );

    const availableCopies = books.reduce(
        (total, book) => total + Number(book.availableCopies),
        0
    );

    getElement("totalBooks").textContent = totalBooks;
    getElement("totalCopiesStat").textContent = totalCopies;
    getElement("availableCopies").textContent = availableCopies;

}


/* 8. CATEGORY FILTER */

function renderCategoryFilter() {

    const categoryFilter = getElement("categoryFilter");
    const selectedCategory = categoryFilter.value;

    const categories = [...new Set(
        books.map(book => book.category.trim())
    )].sort((a, b) => a.localeCompare(b));

    categoryFilter.innerHTML = `
        <option value="all">All Categories</option>

        ${categories.map(category => `
            <option value="${escapeHTML(category)}">
                ${escapeHTML(category)}
            </option>
        `).join("")}
    `;

    if (categories.includes(selectedCategory)) {
        categoryFilter.value = selectedCategory;
    }

}


/* 9. DISPLAY BOOKS */

function renderBooks() {

    const tableBody = getElement("booksTableBody");
    const emptyState = getElement("emptyState");

    const searchText = getElement("bookSearch")
        .value.trim().toLowerCase();

    const selectedCategory = getElement("categoryFilter").value;
    const selectedAvailability = getElement("availabilityFilter").value;

    const filteredBooks = books.filter(book => {

        const matchesSearch =
            book.title.toLowerCase().includes(searchText) ||
            book.author.toLowerCase().includes(searchText) ||
            String(book.id).includes(searchText);

        const matchesCategory =
            selectedCategory === "all" ||
            book.category === selectedCategory;

        const matchesAvailability =
            selectedAvailability === "all" ||
            (
                selectedAvailability === "available" &&
                book.availableCopies > 0
            ) ||
            (
                selectedAvailability === "unavailable" &&
                book.availableCopies === 0
            );

        return matchesSearch &&
               matchesCategory &&
               matchesAvailability;

    });

    tableBody.innerHTML = "";

    getElement("booksCount").textContent =
        `${filteredBooks.length} ${
            filteredBooks.length === 1 ? "book" : "books"
        }`;

    if (filteredBooks.length === 0) {
        emptyState.hidden = false;
        return;
    }

    emptyState.hidden = true;

    filteredBooks.forEach(book => {

        const row = document.createElement("tr");

        const status = book.availableCopies > 0
            ? "Available"
            : "Unavailable";

        const statusClass = book.availableCopies > 0
            ? "available"
            : "unavailable";

        const reservationCount = getActiveReservationCount(book);

        row.innerHTML = `
            <td class="book-id">#${book.id}</td>

            <td class="book-details">
                <strong>${escapeHTML(book.title)}</strong>
                <span>By ${escapeHTML(book.author)}</span>

                <span class="book-reservation-count">
                    ${reservationCount}
                    ${reservationCount === 1
                        ? "active reservation"
                        : "active reservations"}
                </span>
            </td>

            <td>${escapeHTML(book.category)}</td>

            <td>${book.totalCopies}</td>

            <td>${book.availableCopies}</td>

            <td>
                <span class="status ${statusClass}">
                    ${status}
                </span>
            </td>

            <td>
                <div class="action-buttons">

                    <button
                        class="action-btn edit-btn"
                        data-action="edit"
                        data-id="${book.id}"
                        type="button">
                        Edit
                    </button>

                    <button
                        class="action-btn delete-btn"
                        data-action="delete"
                        data-id="${book.id}"
                        type="button">
                        Delete
                    </button>

                </div>
            </td>
        `;

        tableBody.appendChild(row);

    });

}


/* 10. OPEN ADD BOOK MODAL */

function openAddBookModal() {

    getElement("bookForm").reset();

    getElement("bookId").value = "";
    getElement("modalTitle").textContent = "Add New Book";
    getElement("saveBookBtn").textContent = "Save Book";

    getElement("totalCopies").value = 1;
    getElement("availableCopiesInput").value = 1;

    getElement("bookModal").classList.add("show");

    getElement("title").focus();

}


/* 11. CLOSE BOOK MODAL */

function closeBookModal() {

    getElement("bookModal").classList.remove("show");
    getElement("bookForm").reset();

}


/* 12. EDIT BOOK */

function openEditBookModal(bookId) {

    const book = books.find(item => item.id === bookId);

    if (!book) {
        showToast("Book not found.");
        return;
    }

    getElement("bookId").value = book.id;
    getElement("title").value = book.title;
    getElement("author").value = book.author;
    getElement("category").value = book.category;
    getElement("description").value = book.description;
    getElement("totalCopies").value = book.totalCopies;
    getElement("availableCopiesInput").value = book.availableCopies;

    getElement("modalTitle").textContent = "Edit Book";
    getElement("saveBookBtn").textContent = "Update Book";

    getElement("bookModal").classList.add("show");

    getElement("title").focus();

}


/* 13. ADD OR UPDATE BOOK */

function saveBook(event) {

    event.preventDefault();

    const bookId = getElement("bookId").value;

    const title = getElement("title").value.trim();
    const author = getElement("author").value.trim();
    const category = getElement("category").value.trim();
    const description = getElement("description").value.trim();

    const totalCopies = Number(getElement("totalCopies").value);

    const availableCopies = Number(
        getElement("availableCopiesInput").value
    );

    if (!title || !author || !category) {
        showToast("Please complete all required fields.");
        return;
    }

    if (
        !Number.isInteger(totalCopies) ||
        !Number.isInteger(availableCopies) ||
        totalCopies < 1 ||
        availableCopies < 0 ||
        availableCopies > totalCopies
    ) {
        showToast("Please enter valid copy numbers.");
        return;
    }

    if (bookId) {

        const book = books.find(
            item => item.id === Number(bookId)
        );

        if (!book) {
            showToast("Book not found.");
            return;
        }

        book.title = title;
        book.author = author;
        book.category = category;
        book.description = description;
        book.totalCopies = totalCopies;
        book.availableCopies = availableCopies;

        showToast("Book updated successfully!");

    } else {

        const newBook = {
            id: nextBookId++,
            title,
            author,
            category,
            description,
            totalCopies,
            availableCopies
        };

        books.push(newBook);

        showToast("New book added successfully!");

    }

    // Save changes permanently in localStorage.
    saveBooks();

    closeBookModal();
    refreshBooksPage();

}


/* 14. DELETE BOOK */

function deleteBook(bookId) {

    const book = books.find(item => item.id === bookId);

    if (!book) {
        showToast("Book not found.");
        return;
    }

    const confirmed = window.confirm(
        `Are you sure you want to delete "${book.title}"?`
    );

    if (!confirmed) return;

    books = books.filter(item => item.id !== bookId);

    // Save deletion in localStorage.
    saveBooks();

    showToast("Book deleted successfully!");

    refreshBooksPage();

}


/* 15. TABLE ACTIONS */

function setupTableActions() {

    getElement("booksTableBody").addEventListener("click", event => {

        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const bookId = Number(button.dataset.id);
        const action = button.dataset.action;

        if (action === "edit") {
            openEditBookModal(bookId);
        }

        if (action === "delete") {
            deleteBook(bookId);
        }

    });

}


/* 16. SEARCH AND FILTERS */

function setupFilters() {

    getElement("bookSearch").addEventListener(
        "input",
        renderBooks
    );

    getElement("categoryFilter").addEventListener(
        "change",
        renderBooks
    );

    getElement("availabilityFilter").addEventListener(
        "change",
        renderBooks
    );

}


/* 17. BOOK MODAL EVENTS */

function setupModal() {

    getElement("addBookBtn").addEventListener(
        "click",
        openAddBookModal
    );

    getElement("closeModalBtn").addEventListener(
        "click",
        closeBookModal
    );

    getElement("cancelBtn").addEventListener(
        "click",
        closeBookModal
    );

    getElement("bookForm").addEventListener(
        "submit",
        saveBook
    );

    getElement("bookModal").addEventListener("click", event => {

        if (event.target === getElement("bookModal")) {
            closeBookModal();
        }

    });

}


/* 18. MOBILE SIDEBAR */

function setupMobileMenu() {

    const menuToggle = getElement("menuToggle");
    const sidebar = getElement("sidebar");

    menuToggle.addEventListener("click", () => {
        sidebar.classList.toggle("open");
    });

    document.addEventListener("click", event => {

        if (
            window.innerWidth <= 850 &&
            !sidebar.contains(event.target) &&
            !menuToggle.contains(event.target)
        ) {
            sidebar.classList.remove("open");
        }

    });

}


/* 19. ADMIN DROPDOWN MENUS */

function closeAllDropdowns() {

    document.querySelectorAll(".account-menu, .notification-menu")
        .forEach(menu => {
            menu.classList.remove("show");
        });

    document.querySelectorAll(".admin-menu-trigger")
        .forEach(button => {
            button.setAttribute("aria-expanded", "false");
        });

    const notificationButton = getElement("notificationButton");

    if (notificationButton) {
        notificationButton.setAttribute("aria-expanded", "false");
    }

}


function setupAdminDropdowns() {

    const adminButtons = document.querySelectorAll(".admin-menu-trigger");

    adminButtons.forEach(button => {

        button.addEventListener("click", event => {

            event.stopPropagation();

            const parent = button.parentElement;
            const menu = parent.querySelector(".account-menu");

            if (!menu) return;

            const wasOpen = menu.classList.contains("show");

            closeAllDropdowns();

            if (!wasOpen) {
                menu.classList.add("show");
                button.setAttribute("aria-expanded", "true");
            }

        });

    });

    document.addEventListener("click", event => {

        if (
            !event.target.closest(".top-admin-wrapper") &&
            !event.target.closest(".sidebar-bottom")
        ) {
            closeAllDropdowns();
        }

    });

}


/* 20. NOTIFICATIONS */

function setupNotifications() {

    const notificationButton = getElement("notificationButton");
    const notificationMenu = getElement("notificationMenu");

    notificationButton.addEventListener("click", event => {

        event.stopPropagation();

        const wasOpen = notificationMenu.classList.contains("show");

        closeAllDropdowns();

        if (!wasOpen) {
            notificationMenu.classList.add("show");
            notificationButton.setAttribute("aria-expanded", "true");
        }

    });

    document.addEventListener("click", event => {

        if (!event.target.closest(".notification-wrapper")) {
            notificationMenu.classList.remove("show");
            notificationButton.setAttribute("aria-expanded", "false");
        }

    });

}


/* 21. LOGOUT CONFIRMATION MODAL */

function openLogoutModal() {

    closeAllDropdowns();

    const logoutModal = getElement("logoutModal");

    logoutModal.classList.add("show");
    logoutModal.setAttribute("aria-hidden", "false");

    getElement("cancelLogout").focus();

}


function closeLogoutModal() {

    const logoutModal = getElement("logoutModal");

    logoutModal.classList.remove("show");
    logoutModal.setAttribute("aria-hidden", "true");

}


function confirmLogout() {

    window.location.href = "../shared/login.html";

}


function setupLogout() {

    const logoutButtons = document.querySelectorAll(".logout-trigger");

    logoutButtons.forEach(button => {
        button.addEventListener("click", openLogoutModal);
    });

    getElement("cancelLogout").addEventListener(
        "click",
        closeLogoutModal
    );

    getElement("confirmLogout").addEventListener(
        "click",
        confirmLogout
    );

    getElement("logoutModal").addEventListener("click", event => {

        if (event.target === getElement("logoutModal")) {
            closeLogoutModal();
        }

    });

}


/* 22. KEYBOARD EVENTS */

function setupKeyboardEvents() {

    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {

            closeBookModal();
            closeLogoutModal();
            closeAllDropdowns();

        }

    });

}


/* 23. REFRESH PAGE */

function refreshBooksPage() {

    renderStatistics();
    renderCategoryFilter();
    renderBooks();

}


/* 24. INITIALIZE */

function initializeBooksPage() {

    // Load saved books first.
    loadBooks();

    // Load reservations.
    loadReservations();

    setupCurrentDate();

    refreshBooksPage();

    setupTableActions();
    setupFilters();
    setupModal();

    setupMobileMenu();

    setupAdminDropdowns();
    setupNotifications();

    setupLogout();
    setupKeyboardEvents();

    setupReservationUpdates();

}


document.addEventListener(
    "DOMContentLoaded",
    initializeBooksPage
);
