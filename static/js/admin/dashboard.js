
/* =====================================
   OPEN SHELF - ADMIN DASHBOARD
===================================== */

/* TEMPORARY DEMO DATA */

const db = {
    books: [
        {
            id: 1,
            title: "Atomic Habits",
            author: "James Clear",
            category: "Self Development",
            status: "Available"
        },
        {
            id: 2,
            title: "The Great Gatsby",
            author: "F. Scott Fitzgerald",
            category: "Classic",
            status: "Borrowed"
        },
        {
            id: 3,
            title: "Clean Code",
            author: "Robert C. Martin",
            category: "Technology",
            status: "Available"
        },
        {
            id: 4,
            title: "The Alchemist",
            author: "Paulo Coelho",
            category: "Fiction",
            status: "Borrowed"
        },
        {
            id: 5,
            title: "Deep Work",
            author: "Cal Newport",
            category: "Productivity",
            status: "Available"
        }
    ],

    users: [
        { id: 1, name: "Sarah Ahmed" },
        { id: 2, name: "Omar Mohamed" },
        { id: 3, name: "Mariam Ali" },
        { id: 4, name: "Youssef Hassan" },
        { id: 5, name: "Nour Khaled" }
    ],

    borrowings: [
        {
            id: 1,
            userId: 1,
            bookId: 2,
            borrowDate: "2026-11-25",
            dueDate: "2026-12-05",
            status: "Borrowed"
        },
        {
            id: 2,
            userId: 2,
            bookId: 4,
            borrowDate: "2026-11-10",
            dueDate: "2026-11-20",
            status: "Borrowed"
        },
        {
            id: 3,
            userId: 3,
            bookId: 1,
            borrowDate: "2026-11-20",
            dueDate: "2026-12-01",
            status: "Returned"
        },
        {
            id: 4,
            userId: 4,
            bookId: 3,
            borrowDate: "2026-11-27",
            dueDate: "2026-12-07",
            status: "Borrowed"
        }
    ]
};


/* =====================================
   BOOK STORAGE CONNECTION
===================================== */

const BOOK_STORAGE_KEY = "openShelfAdminBooks";

const defaultDashboardBooks = db.books.map(book => ({
    id: book.id,
    title: book.title,
    author: book.author,
    category: book.category,
    description: "",
    totalCopies: 1,
    availableCopies: book.status === "Available" ? 1 : 0
}));

function loadDashboardBooks() {
    try {
        const savedBooks = localStorage.getItem(BOOK_STORAGE_KEY);

        if (savedBooks !== null) {
            const parsedBooks = JSON.parse(savedBooks);

            if (Array.isArray(parsedBooks)) {
                return parsedBooks.map(book => ({
                    id: Number(book.id),
                    title: book.title || "Untitled Book",
                    author: book.author || "Unknown Author",
                    category: book.category || "Uncategorized",
                    description: book.description || "",
                    totalCopies: Number(book.totalCopies) || 0,
                    availableCopies: Number(book.availableCopies) || 0,
                    status: Number(book.availableCopies) > 0
                        ? "Available"
                        : "Borrowed"
                }));
            }
        }
    } catch (error) {
        console.error("Could not load dashboard books:", error);
    }

    return defaultDashboardBooks.map(book => ({ ...book }));
}

let dashboardBooks = loadDashboardBooks();

function refreshDashboardBooks() {
    dashboardBooks = loadDashboardBooks();
}


/* =====================================
   RESERVATION STORAGE CONNECTION
===================================== */

const RESERVATION_STORAGE_KEY = "openShelfAdminReservations";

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

const VALID_RESERVATION_STATUSES = [
    "Pending",
    "Approved",
    "Completed",
    "Cancelled"
];

function loadDashboardReservations() {
    try {
        const saved = localStorage.getItem(RESERVATION_STORAGE_KEY);

        if (saved !== null) {
            const parsed = JSON.parse(saved);

            if (Array.isArray(parsed)) {
                return parsed.map(item => ({
                    ...item,
                    status: VALID_RESERVATION_STATUSES.includes(item.status)
                        ? item.status
                        : "Pending"
                }));
            }
        }
    } catch (error) {
        console.error("Could not load dashboard reservations:", error);
    }

    return defaultReservations.map(item => ({ ...item }));
}

let dashboardReservations = loadDashboardReservations();

function refreshDashboardReservations() {
    dashboardReservations = loadDashboardReservations();
}

function getReservationName(reservation) {
    return reservation.borrower || "Unknown Member";
}

function getReservationBook(reservation) {
    return reservation.book || "Unknown Book";
}


/* =====================================
   HELPER FUNCTIONS
===================================== */

const getElement = (id) => document.getElementById(id);

const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date + "T00:00:00").toLocaleDateString(
        "en-GB",
        {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }
    );
};

function getBookTitle(bookId) {
    const book = dashboardBooks.find(
        item => Number(item.id) === Number(bookId)
    );

    return book ? book.title : "Unknown Book";
}

function getUserName(userId) {
    const user = db.users.find(item => item.id === userId);
    return user ? user.name : "Unknown Member";
}

function isOverdue(borrowing) {
    if (borrowing.status !== "Borrowed") return false;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dueDate = new Date(borrowing.dueDate + "T00:00:00");

    return dueDate < today;
}

function getBorrowingStatus(borrowing) {
    if (borrowing.status === "Returned") return "Returned";
    if (isOverdue(borrowing)) return "Overdue";

    return "Borrowed";
}

function getStatusClass(status) {
    return String(status || "").toLowerCase();
}


/* =====================================
   CURRENT DATE
===================================== */

function renderCurrentDate() {
    const dateElement = getElement("currentDate");

    if (!dateElement) return;

    dateElement.textContent = new Date().toLocaleDateString(
        "en-GB",
        {
            weekday: "short",
            day: "numeric",
            month: "short",
            year: "numeric"
        }
    );
}


/* =====================================
   STATISTICS
===================================== */

function renderStats() {
    refreshDashboardBooks();

    const totalBooks = dashboardBooks.length;
    const totalUsers = db.users.length;

    const activeBorrowings = db.borrowings.filter(
        item => item.status === "Borrowed"
    ).length;

    const overdueBooks = db.borrowings.filter(
        item => isOverdue(item)
    ).length;

    refreshDashboardReservations();

    const pendingReservations = dashboardReservations.filter(
        item => item.status === "Pending"
    ).length;

    if (getElement("totalBooks")) {
        getElement("totalBooks").textContent = totalBooks;
    }

    if (getElement("totalUsers")) {
        getElement("totalUsers").textContent = totalUsers;
    }

    if (getElement("activeBorrowings")) {
        getElement("activeBorrowings").textContent = activeBorrowings;
    }

    if (getElement("overdueBooks")) {
        getElement("overdueBooks").textContent = overdueBooks;
    }

    if (getElement("pendingReservations")) {
        getElement("pendingReservations").textContent =
            pendingReservations;
    }
}


/* =====================================
   RECENT BOOKS
===================================== */

function renderRecentBooks(searchText = "") {
    const table = getElement("recentBooksTable");
    const emptyMessage = getElement("booksEmpty");

    if (!table || !emptyMessage) return;

    refreshDashboardBooks();

    const search = searchText.toLowerCase();

    const filteredBooks = dashboardBooks.filter(book => {
        return (
            book.title.toLowerCase().includes(search) ||
            book.author.toLowerCase().includes(search) ||
            book.category.toLowerCase().includes(search)
        );
    });

    table.innerHTML = "";

    if (filteredBooks.length === 0) {
        emptyMessage.hidden = false;
        return;
    }

    emptyMessage.hidden = true;

    filteredBooks.slice(0, 5).forEach(book => {
        const row = document.createElement("tr");

        const titleCell = document.createElement("td");
        titleCell.textContent = book.title;

        const authorCell = document.createElement("td");
        authorCell.textContent = book.author;

        const categoryCell = document.createElement("td");
        categoryCell.textContent = book.category;

        const statusCell = document.createElement("td");
        const statusBadge = document.createElement("span");

        statusBadge.className = `status ${getStatusClass(book.status)}`;
        statusBadge.textContent = book.status;

        statusCell.appendChild(statusBadge);

        row.append(
            titleCell,
            authorCell,
            categoryCell,
            statusCell
        );

        table.appendChild(row);
    });
}


/* =====================================
   RECENT BORROWING ACTIVITIES
===================================== */

function renderRecentActivities(searchText = "") {
    const table = getElement("recentActivitiesTable");
    const emptyMessage = getElement("activitiesEmpty");

    if (!table || !emptyMessage) return;

    const search = searchText.toLowerCase();

    const filteredActivities = db.borrowings.filter(item => {
        const member = getUserName(item.userId).toLowerCase();
        const book = getBookTitle(item.bookId).toLowerCase();
        const status = getBorrowingStatus(item).toLowerCase();

        return (
            member.includes(search) ||
            book.includes(search) ||
            status.includes(search)
        );
    });

    table.innerHTML = "";

    if (filteredActivities.length === 0) {
        emptyMessage.hidden = false;
        return;
    }

    emptyMessage.hidden = true;

    filteredActivities.slice(0, 5).forEach(item => {
        const status = getBorrowingStatus(item);

        const row = document.createElement("tr");

        const memberCell = document.createElement("td");
        memberCell.textContent = getUserName(item.userId);

        const bookCell = document.createElement("td");
        bookCell.textContent = getBookTitle(item.bookId);

        const borrowDateCell = document.createElement("td");
        borrowDateCell.textContent = formatDate(item.borrowDate);

        const dueDateCell = document.createElement("td");
        dueDateCell.textContent = formatDate(item.dueDate);

        const statusCell = document.createElement("td");
        const statusBadge = document.createElement("span");

        statusBadge.className = `status ${getStatusClass(status)}`;
        statusBadge.textContent = status;

        statusCell.appendChild(statusBadge);

        row.append(
            memberCell,
            bookCell,
            borrowDateCell,
            dueDateCell,
            statusCell
        );

        table.appendChild(row);
    });
}


/* =====================================
   NOTIFICATIONS
===================================== */

function renderNotifications() {
    const notificationList = getElement("notificationList");
    const notificationDot = getElement("notificationDot");

    if (!notificationList || !notificationDot) return;

    refreshDashboardReservations();

    const overdueItems = db.borrowings.filter(
        item => isOverdue(item)
    );

    const notifications = [];

    overdueItems.forEach(item => {
        notifications.push({
            title: "Overdue Book",
            message: `${getBookTitle(item.bookId)} borrowed by ${getUserName(item.userId)} is overdue.`
        });
    });

    dashboardReservations
        .filter(item => item.status === "Pending")
        .forEach(item => {
            notifications.push({
                title: "New Reservation",
                message: `${getReservationName(item)} has a pending reservation for ${getReservationBook(item)}.`,
                link: "reservation-management.html"
            });
        });

    notificationList.innerHTML = "";

    if (notifications.length === 0) {
        notificationList.textContent = "No new notifications.";
    } else {
        notifications.forEach(notification => {
            const item = document.createElement("div");
            item.className = "notification-item";

            const title = document.createElement("strong");
            title.textContent = notification.title;

            const message = document.createElement("span");
            message.textContent = notification.message;

            item.append(title, message);

            if (notification.link) {
                const link = document.createElement("a");
                link.href = notification.link;
                link.className = "notification-link";
                link.textContent = "View reservation";
                item.appendChild(link);
            }

            notificationList.appendChild(item);
        });
    }

    notificationDot.style.display =
        notifications.length > 0 ? "block" : "none";
}


/* =====================================
   DROPDOWNS
===================================== */

function setupDropdowns() {
    const notificationBtn = getElement("notificationBtn");
    const profileBtn = getElement("profileBtn");

    const notificationDropdown = getElement("notificationDropdown");
    const profileDropdown = getElement("profileDropdown");

    if (
        !notificationBtn ||
        !profileBtn ||
        !notificationDropdown ||
        !profileDropdown
    ) return;

    notificationBtn.addEventListener("click", (event) => {
        event.stopPropagation();

        profileDropdown.classList.remove("show");

        const isOpen = notificationDropdown.classList.toggle("show");

        notificationBtn.setAttribute("aria-expanded", String(isOpen));
        profileBtn.setAttribute("aria-expanded", "false");
    });

    profileBtn.addEventListener("click", (event) => {
        event.stopPropagation();

        notificationDropdown.classList.remove("show");

        const isOpen = profileDropdown.classList.toggle("show");

        profileBtn.setAttribute("aria-expanded", String(isOpen));
        notificationBtn.setAttribute("aria-expanded", "false");
    });

    document.addEventListener("click", (event) => {
        if (!event.target.closest(".dropdown-wrapper")) {
            notificationDropdown.classList.remove("show");
            profileDropdown.classList.remove("show");

            notificationBtn.setAttribute("aria-expanded", "false");
            profileBtn.setAttribute("aria-expanded", "false");
        }
    });
}


/* =====================================
   SEARCH
===================================== */

function setupSearch() {
    const bookSearch = getElement("bookSearch");
    const activitySearch = getElement("activitySearch");

    if (bookSearch) {
        bookSearch.addEventListener("input", (event) => {
            renderRecentBooks(event.target.value);
        });
    }

    if (activitySearch) {
        activitySearch.addEventListener("input", (event) => {
            renderRecentActivities(event.target.value);
        });
    }
}


/* =====================================
   MOBILE SIDEBAR
===================================== */

function setupMobileMenu() {
    const menuToggle = getElement("menuToggle");
    const sidebar = getElement("sidebar");

    if (!menuToggle || !sidebar) return;

    menuToggle.addEventListener("click", (event) => {
        event.stopPropagation();
        sidebar.classList.toggle("open");
    });

    document.addEventListener("click", (event) => {
        if (
            window.innerWidth <= 850 &&
            !sidebar.contains(event.target) &&
            !menuToggle.contains(event.target)
        ) {
            sidebar.classList.remove("open");
        }
    });

    sidebar.querySelectorAll(".nav-link").forEach(link => {
        link.addEventListener("click", () => {
            sidebar.classList.remove("open");
        });
    });
}


/* =====================================
   LOGOUT CONFIRMATION MODAL
===================================== */

function setupLogout() {
    const logoutBtn = getElement("logoutBtn");
    const profileLogout = getElement("profileLogout");

    const logoutModal = getElement("logoutModal");
    const cancelLogout = getElement("cancelLogout");
    const confirmLogout = getElement("confirmLogout");

    if (
        !logoutModal ||
        !cancelLogout ||
        !confirmLogout
    ) return;

    let previousFocus = null;

    function openLogoutModal() {
        previousFocus = document.activeElement;

        getElement("notificationDropdown")?.classList.remove("show");
        getElement("profileDropdown")?.classList.remove("show");

        getElement("notificationBtn")?.setAttribute("aria-expanded", "false");
        getElement("profileBtn")?.setAttribute("aria-expanded", "false");

        logoutModal.classList.add("show");
        logoutModal.setAttribute("aria-hidden", "false");

        cancelLogout.focus();
    }

    function closeLogoutModal() {
        logoutModal.classList.remove("show");
        logoutModal.setAttribute("aria-hidden", "true");

        if (previousFocus) {
            previousFocus.focus();
        }
    }

    function confirmLogoutAction() {
        window.location.href = "../shared/login.html";
    }

    if (logoutBtn) {
        logoutBtn.addEventListener("click", openLogoutModal);
    }

    if (profileLogout) {
        profileLogout.addEventListener("click", openLogoutModal);
    }

    cancelLogout.addEventListener("click", closeLogoutModal);

    confirmLogout.addEventListener("click", confirmLogoutAction);

    logoutModal.addEventListener("click", (event) => {
        if (event.target === logoutModal) {
            closeLogoutModal();
        }
    });

    document.addEventListener("keydown", (event) => {
        if (
            event.key === "Escape" &&
            logoutModal.classList.contains("show")
        ) {
            closeLogoutModal();
        }
    });
}


/* =====================================
   LIVE DATA UPDATES
===================================== */

function setupReservationUpdates() {

    function refreshDashboardData() {
        refreshDashboardBooks();
        refreshDashboardReservations();

        renderStats();

        renderRecentBooks(
            getElement("bookSearch")?.value || ""
        );

        renderRecentActivities(
            getElement("activitySearch")?.value || ""
        );

        renderNotifications();
    }

    // Update when returning to the dashboard tab.
    window.addEventListener("focus", refreshDashboardData);

    // Listen for updates from other admin pages.
    window.addEventListener("storage", (event) => {
        if (
            event.key === BOOK_STORAGE_KEY ||
            event.key === RESERVATION_STORAGE_KEY
        ) {
            refreshDashboardData();
        }
    });

    // Refresh when the dashboard becomes visible again.
    document.addEventListener("visibilitychange", () => {
        if (!document.hidden) {
            refreshDashboardData();
        }
    });
}


/* =====================================
   INITIALIZE DASHBOARD
===================================== */

function initializeDashboard() {
    renderCurrentDate();
    renderStats();
    renderRecentBooks();
    renderRecentActivities();
    renderNotifications();

    setupDropdowns();
    setupSearch();
    setupMobileMenu();
    setupLogout();
    setupReservationUpdates();

    // Refresh date and dashboard information periodically.
    setInterval(() => {
        renderCurrentDate();
        renderStats();
        renderRecentBooks(
            getElement("bookSearch")?.value || ""
        );
        renderRecentActivities(
            getElement("activitySearch")?.value || ""
        );
        renderNotifications();
    }, 60000);
}

document.addEventListener("DOMContentLoaded", initializeDashboard);
