/* ==============================
   Open Shelf - Borrowers Management
   ============================== */

// Demo borrowers data
// These are temporary frontend records for testing.
// They are not connected to the real database.

const borrowers = [
    {
        id: "BR001",
        name: "Sarah Ahmed",
        email: "sarah.ahmed@example.com",
        registrationDate: "2026-01-15",
        status: "active"
    },
    {
        id: "BR002",
        name: "Mohamed Ali",
        email: "mohamed.ali@example.com",
        registrationDate: "2026-02-03",
        status: "active"
    },
    {
        id: "BR003",
        name: "Nour Hassan",
        email: "nour.hassan@example.com",
        registrationDate: "2026-02-18",
        status: "active"
    },
    {
        id: "BR004",
        name: "Omar Khaled",
        email: "omar.khaled@example.com",
        registrationDate: "2026-03-10",
        status: "inactive"
    },
    {
        id: "BR005",
        name: "Mariam Samir",
        email: "mariam.samir@example.com",
        registrationDate: "2026-04-05",
        status: "active"
    },
    {
        id: "BR006",
        name: "Youssef Ibrahim",
        email: "youssef.ibrahim@example.com",
        registrationDate: "2026-05-12",
        status: "active"
    },
    {
        id: "BR007",
        name: "Salma Mostafa",
        email: "salma.mostafa@example.com",
        registrationDate: "2026-06-20",
        status: "inactive"
    },
    {
        id: "BR008",
        name: "Adam Mahmoud",
        email: "adam.mahmoud@example.com",
        registrationDate: "2026-07-08",
        status: "active"
    }
];


/* ==============================
   Get HTML Elements
   ============================== */

const totalBorrowersElement =
    document.getElementById("totalBorrowers");

const activeBorrowersElement =
    document.getElementById("activeBorrowers");

const inactiveBorrowersElement =
    document.getElementById("inactiveBorrowers");

const borrowerCountElement =
    document.getElementById("borrowerCount");

const tableBody =
    document.getElementById("borrowersTableBody");

const searchInput =
    document.getElementById("borrowerSearch");

const statusFilter =
    document.getElementById("statusFilter");

const emptyState =
    document.getElementById("emptyState");


/* ==============================
   Format Registration Date
   ============================== */

function formatDate(dateString) {
    const date = new Date(dateString + "T00:00:00");

    return date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}


/* ==============================
   Display Current Date
   ============================== */

function displayCurrentDate() {
    const dateElement = document.getElementById("currentDate");

    if (!dateElement) return;

    const today = new Date();

    dateElement.textContent = today.toLocaleDateString("en-GB", {
        weekday: "short",
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}


/* ==============================
   Update Statistics
   ============================== */

function updateStatistics() {
    const total = borrowers.length;

    const active = borrowers.filter(
        borrower => borrower.status === "active"
    ).length;

    const inactive = borrowers.filter(
        borrower => borrower.status === "inactive"
    ).length;

    totalBorrowersElement.textContent = total;
    activeBorrowersElement.textContent = active;
    inactiveBorrowersElement.textContent = inactive;
}


/* ==============================
   Display Borrowers Table
   ============================== */

function displayBorrowers(list) {
    tableBody.innerHTML = "";

    borrowerCountElement.textContent =
        `${list.length} ${list.length === 1 ? "Borrower" : "Borrowers"}`;

    if (list.length === 0) {
        emptyState.hidden = false;
        return;
    }

    emptyState.hidden = true;

    list.forEach(borrower => {
        const row = document.createElement("tr");

        const statusText =
            borrower.status === "active" ? "Active" : "Inactive";

        row.innerHTML = `
            <td class="borrower-id">#${borrower.id}</td>

            <td class="borrower-name">
                ${escapeHTML(borrower.name)}
            </td>

            <td class="borrower-email">
                ${escapeHTML(borrower.email)}
            </td>

            <td>${formatDate(borrower.registrationDate)}</td>

            <td>
                <span class="status-badge ${borrower.status}">
                    ${statusText}
                </span>
            </td>

            <td>
                <button
                    type="button"
                    class="view-button"
                    data-borrower-id="${borrower.id}">
                    View Details
                </button>
            </td>
        `;

        tableBody.appendChild(row);
    });
}


/* ==============================
   Escape HTML Text
   ============================== */

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => {
        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return characters[character];
    });
}


/* ==============================
   Search and Filter
   Search by name or Borrower ID only
   ============================== */

function filterBorrowers() {
    const searchValue = searchInput.value
        .trim()
        .toLowerCase();

    const selectedStatus = statusFilter.value;

    const filteredBorrowers = borrowers.filter(borrower => {

        const matchesSearch =
            borrower.name.toLowerCase().includes(searchValue) ||
            borrower.id.toLowerCase().includes(searchValue);

        const matchesStatus =
            selectedStatus === "all" ||
            borrower.status === selectedStatus;

        return matchesSearch && matchesStatus;
    });

    displayBorrowers(filteredBorrowers);
}

searchInput.addEventListener("input", filterBorrowers);

statusFilter.addEventListener("change", filterBorrowers);


/* ==============================
   Borrower Details Modal
   ============================== */

const detailsModal = document.getElementById("detailsModal");

function openBorrowerDetails(borrowerId) {
    const borrower = borrowers.find(
        item => item.id === borrowerId
    );

    if (!borrower) return;

    document.getElementById("detailsAvatar").textContent =
        borrower.name.charAt(0).toUpperCase();

    document.getElementById("detailsName").textContent =
        borrower.name;

    document.getElementById("detailsId").textContent =
        borrower.id;

    document.getElementById("detailsEmail").textContent =
        borrower.email;

    document.getElementById("detailsDate").textContent =
        formatDate(borrower.registrationDate);

    const statusText =
        borrower.status === "active" ? "Active" : "Inactive";

    const statusElement =
        document.getElementById("detailsStatus");

    statusElement.textContent = statusText;
    statusElement.className = `status-badge ${borrower.status}`;

    document.getElementById("detailsStatusText").textContent =
        statusText;

    showModal(detailsModal);
}

// Event delegation for View Details buttons
tableBody.addEventListener("click", function(event) {
    const button = event.target.closest(".view-button");

    if (!button) return;

    openBorrowerDetails(button.dataset.borrowerId);
});


/* ==============================
   Modal Controls
   ============================== */

function showModal(modal) {
    if (!modal) return;

    modal.classList.add("show");
    modal.setAttribute("aria-hidden", "false");
}

function closeModal(modal) {
    if (!modal) return;

    modal.classList.remove("show");
    modal.setAttribute("aria-hidden", "true");
}

// Close buttons
document.querySelectorAll("[data-close-modal]").forEach(button => {
    button.addEventListener("click", function() {
        const modalId = this.dataset.closeModal;
        closeModal(document.getElementById(modalId));
    });
});

// Close modal when clicking outside its content
document.querySelectorAll(".modal-overlay").forEach(modal => {
    modal.addEventListener("click", function(event) {
        if (event.target === modal) {
            closeModal(modal);
        }
    });
});

// Close open modal with Escape key
document.addEventListener("keydown", function(event) {
    if (event.key === "Escape") {
        document.querySelectorAll(".modal-overlay.show").forEach(modal => {
            closeModal(modal);
        });
    }
});


/* ==============================
   Admin Dropdown Menus
   Top Admin and Sidebar Admin
   ============================== */

const adminButtons =
    document.querySelectorAll(".admin-menu-trigger");

function closeAdminMenus() {
    document.querySelectorAll(".account-menu").forEach(menu => {
        menu.classList.remove("show");
    });

    adminButtons.forEach(button => {
        button.setAttribute("aria-expanded", "false");
    });
}

adminButtons.forEach(button => {
    button.addEventListener("click", function(event) {
        event.stopPropagation();

        const wrapper = this.closest(".top-admin-wrapper") ||
                        this.closest(".sidebar-bottom");

        if (!wrapper) return;

        const menu = wrapper.querySelector(".account-menu");

        if (!menu) return;

        const willOpen = !menu.classList.contains("show");

        closeAdminMenus();

        if (willOpen) {
            menu.classList.add("show");
            this.setAttribute("aria-expanded", "true");
        }
    });
});


/* ==============================
   Notifications Dropdown
   ============================== */

const notificationButton =
    document.getElementById("notificationButton");

const notificationMenu =
    document.getElementById("notificationMenu");

notificationButton.addEventListener("click", function(event) {
    event.stopPropagation();

    const willOpen =
        !notificationMenu.classList.contains("show");

    closeAdminMenus();

    notificationMenu.classList.toggle("show", willOpen);

    notificationButton.setAttribute(
        "aria-expanded",
        String(willOpen)
    );
});


/* ==============================
   Close Dropdowns on Outside Click
   ============================== */

document.addEventListener("click", function(event) {
    if (!event.target.closest(".top-admin-wrapper") &&
        !event.target.closest(".sidebar-bottom")) {
        closeAdminMenus();
    }

    if (!event.target.closest(".notification-wrapper")) {
        notificationMenu.classList.remove("show");
        notificationButton.setAttribute("aria-expanded", "false");
    }
});


/* ==============================
   Logout Confirmation
   ============================== */

const logoutModal = document.getElementById("logoutModal");

const cancelLogoutButton =
    document.getElementById("cancelLogout");

const confirmLogoutButton =
    document.getElementById("confirmLogout");

const logoutButtons =
    document.querySelectorAll(".logout-trigger");

// Open confirmation modal
logoutButtons.forEach(button => {
    button.addEventListener("click", function() {
        closeAdminMenus();

        notificationMenu.classList.remove("show");

        showModal(logoutModal);
    });
});

// Cancel logout
cancelLogoutButton.addEventListener("click", function() {
    closeModal(logoutModal);
});

// Confirm logout
confirmLogoutButton.addEventListener("click", function() {
    /*
       Frontend demo navigation only.
       Replace this with your real authentication logout
       endpoint when the backend is connected.
    */

    window.location.href = "../shared/login.html";
});


/* ==============================
   Initial Page Setup
   ============================== */

function initializeBorrowersPage() {
    displayCurrentDate();
    updateStatistics();
    displayBorrowers(borrowers);
}

initializeBorrowersPage();