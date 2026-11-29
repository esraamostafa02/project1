
/* =====================================
   OPEN SHELF - ADMIN DASHBOARD
===================================== */

/* Temporary Demo Data */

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
    ],

    reservations: [
        { id: 1, userId: 5, bookId: 5, status: "Pending" }
    ]
};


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
    const book = db.books.find(item => item.id === bookId);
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
    return status.toLowerCase();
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
    const totalBooks = db.books.length;
    const totalUsers = db.users.length;

    const activeBorrowings = db.borrowings.filter(
        item => item.status === "Borrowed"
    ).length;

    const overdueBooks = db.borrowings.filter(
        item => isOverdue(item)
    ).length;

    getElement("totalBooks").textContent = totalBooks;
    getElement("totalUsers").textContent = totalUsers;
    getElement("activeBorrowings").textContent = activeBorrowings;
    getElement("overdueBooks").textContent = overdueBooks;
}


/* =====================================
   RECENT BOOKS
===================================== */

function renderRecentBooks(searchText = "") {
    const table = getElement("recentBooksTable");
    const emptyMessage = getElement("booksEmpty");

    const filteredBooks = db.books.filter(book => {
        const search = searchText.toLowerCase();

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

        row.innerHTML = `
            <td>${book.title}</td>
            <td>${book.author}</td>
            <td>${book.category}</td>
            <td>
                <span class="status ${getStatusClass(book.status)}">
                    ${book.status}
                </span>
            </td>
        `;

        table.appendChild(row);
    });
}


/* =====================================
   RECENT BORROWING ACTIVITIES
===================================== */

function renderRecentActivities(searchText = "") {
    const table = getElement("recentActivitiesTable");
    const emptyMessage = getElement("activitiesEmpty");

    const filteredActivities = db.borrowings.filter(item => {
        const search = searchText.toLowerCase();

        const member = getUserName(item.userId).toLowerCase();
        const book = getBookTitle(item.bookId).toLowerCase();

        return (
            member.includes(search) ||
            book.includes(search) ||
            item.status.toLowerCase().includes(search)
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

    const overdueItems = db.borrowings.filter(item => isOverdue(item));

    const notifications = [];

    overdueItems.forEach(item => {
        notifications.push({
            title: "Overdue Book",
            message: `${getBookTitle(item.bookId)} borrowed by ${getUserName(item.userId)} is overdue.`
        });
    });

    db.reservations
        .filter(item => item.status === "Pending")
        .forEach(item => {
            notifications.push({
                title: "New Reservation",
                message: `${getUserName(item.userId)} has a pending reservation.`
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

    notificationBtn.addEventListener("click", (event) => {
        event.stopPropagation();

        profileDropdown.classList.remove("show");
        notificationDropdown.classList.toggle("show");
    });

    profileBtn.addEventListener("click", (event) => {
        event.stopPropagation();

        notificationDropdown.classList.remove("show");
        profileDropdown.classList.toggle("show");
    });

    document.addEventListener("click", (event) => {
        if (!event.target.closest(".dropdown-wrapper")) {
            notificationDropdown.classList.remove("show");
            profileDropdown.classList.remove("show");
        }
    });
}


/* =====================================
   SEARCH
===================================== */

function setupSearch() {
    getElement("bookSearch").addEventListener("input", (event) => {
        renderRecentBooks(event.target.value);
    });

    getElement("activitySearch").addEventListener("input", (event) => {
        renderRecentActivities(event.target.value);
    });
}


/* =====================================
   MOBILE SIDEBAR
===================================== */

function setupMobileMenu() {
    const menuToggle = getElement("menuToggle");
    const sidebar = getElement("sidebar");

    menuToggle.addEventListener("click", () => {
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
}


/* =====================================
   LOGOUT
===================================== */

function logout() {
    const confirmed = window.confirm("Are you sure you want to log out?");

    if (confirmed) {
        // Connect this action to the real login page later.
        alert("Logout will be connected to the authentication system.");
    }
}

function setupLogout() {
    getElement("logoutBtn").addEventListener("click", logout);
    getElement("profileLogout").addEventListener("click", logout);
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
}

document.addEventListener("DOMContentLoaded", initializeDashboard);
