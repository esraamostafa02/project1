
/* =========================================
   OPEN SHELF - RESERVATION MANAGEMENT
========================================= */

/* DEFAULT DEMO DATA */

const defaultReservations = [
    { id: 1001, borrower: "Sarah Ahmed", book: "Atomic Habits", date: "2026-12-15", status: "Pending" },
    { id: 1002, borrower: "Omar Mohamed", book: "The Great Gatsby", date: "2026-12-14", status: "Approved" },
    { id: 1005, borrower: "Nour Khaled", book: "Deep Work", date: "2026-12-18", status: "Pending" }
];

const STORAGE_KEY = "openShelfAdminReservations";

const VALID_STATUSES = ["Pending", "Approved"];

let reservations = loadReservations();
let pendingAction = null;
let activeReservationId = null;
let toastTimeout = null;

const $ = id => document.getElementById(id);


/* =========================================
   STORAGE
========================================= */

function loadReservations() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (saved !== null) {
            const parsed = JSON.parse(saved);

            if (Array.isArray(parsed)) {
                // Keep only reservations with supported statuses.
                // Old Completed and Cancelled records are removed.
                return parsed.filter(item =>
                    item &&
                    typeof item === "object" &&
                    VALID_STATUSES.includes(item.status)
                );
            }
        }
    } catch (error) {
        console.error("Could not load reservations:", error);
    }

    return defaultReservations.map(item => ({ ...item }));
}

function saveReservations() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(reservations));
        return true;
    } catch (error) {
        console.error("Could not save reservations:", error);
        showToast("Unable to save changes. Please try again.");
        return false;
    }
}


/* =========================================
   HELPERS
========================================= */

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function formatDate(date) {
    if (!date) return "-";

    const parsed = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsed.getTime())) return "-";

    return parsed.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

function getInitials(name) {
    return String(name || "")
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map(part => part[0])
        .join("")
        .toUpperCase();
}

function getReservationById(id) {
    return reservations.find(item => Number(item.id) === Number(id));
}

function getStatusClass(status) {
    return String(status || "").toLowerCase();
}


/* =========================================
   DATE
========================================= */

function renderCurrentDate() {
    const element = $("currentDate");
    if (!element) return;

    element.textContent = new Date().toLocaleDateString("en-GB", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}


/* =========================================
   STATISTICS
========================================= */

function renderStats() {
    const stats = {
        totalReservations: reservations.length,

        pendingReservations: reservations.filter(
            item => item.status === "Pending"
        ).length,

        approvedReservations: reservations.filter(
            item => item.status === "Approved"
        ).length
    };

    Object.entries(stats).forEach(([id, value]) => {
        const element = $(id);
        if (element) element.textContent = value;
    });
}


/* =========================================
   TABLE
========================================= */

function renderReservations() {
    const table = $("reservationsTable");
    const emptyMessage = $("reservationsEmpty");

    if (!table) return;

    const search = $("reservationSearch")?.value.trim().toLowerCase() || "";
    const selectedStatus = $("statusFilter")?.value || "all";
    const selectedDate = $("dateFilter")?.value || "";

    const filtered = reservations.filter(item => {
        const borrower = String(item.borrower || "").toLowerCase();
        const book = String(item.book || "").toLowerCase();
        const id = String(item.id || "");

        const matchesSearch =
            id.toLowerCase().includes(search) ||
            borrower.includes(search) ||
            book.includes(search);

        const matchesStatus =
            selectedStatus === "all" || item.status === selectedStatus;

        const matchesDate =
            !selectedDate || item.date === selectedDate;

        return matchesSearch && matchesStatus && matchesDate;
    });

    table.innerHTML = "";

    filtered.forEach(item => {
        let actionButtons = `
            <button class="table-action view-action"
                    type="button"
                    data-action="view"
                    data-id="${escapeHTML(item.id)}">
                View
            </button>
        `;

        // Only Pending reservations can be approved.
        if (item.status === "Pending") {
            actionButtons += `
                <button class="table-action approve-action"
                        type="button"
                        data-action="approve"
                        data-id="${escapeHTML(item.id)}">
                    Approve
                </button>
            `;
        }

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>
                <span class="reservation-id">#${escapeHTML(item.id)}</span>
            </td>

            <td>
                <div class="reservation-borrower">
                    <div class="borrower-avatar">
                        ${escapeHTML(getInitials(item.borrower))}
                    </div>
                    <div class="borrower-info">
                        <strong>${escapeHTML(item.borrower)}</strong>
                        <span>Library member</span>
                    </div>
                </div>
            </td>

            <td>
                <div class="book-info">
                    <strong>${escapeHTML(item.book)}</strong>
                    <span>Reserved book</span>
                </div>
            </td>

            <td>
                <span class="reservation-date">${formatDate(item.date)}</span>
            </td>

            <td>
                <span class="status ${getStatusClass(item.status)}">
                    ${escapeHTML(item.status)}
                </span>
            </td>

            <td>
                <div class="reservation-actions">
                    ${actionButtons}
                </div>
            </td>
        `;

        table.appendChild(row);
    });

    if (emptyMessage) {
        emptyMessage.hidden = filtered.length > 0;
    }

    const countText =
        `Showing ${filtered.length} of ${reservations.length} reservations`;

    if ($("reservationCount")) {
        $("reservationCount").textContent =
            `${filtered.length} reservations`;
    }

    if ($("reservationFooterCount")) {
        $("reservationFooterCount").textContent = countText;
    }
}


/* =========================================
   DETAILS AND EDIT MODAL
========================================= */

function openReservationModal(id) {
    const reservation = getReservationById(id);
    if (!reservation) return;

    activeReservationId = reservation.id;

    $("detailId").textContent = `#${reservation.id}`;
    $("detailBorrower").textContent = reservation.borrower || "-";
    $("detailBook").textContent = reservation.book || "-";
    $("detailDate").textContent = formatDate(reservation.date);

    const statusElement = $("detailCurrentStatus");

    if (statusElement) {
        statusElement.textContent = reservation.status;
        statusElement.className =
            `status ${getStatusClass(reservation.status)}`;
    }

    const statusSelect = $("editReservationStatus");

    if (statusSelect) {
        statusSelect.value = reservation.status;
    }

    openModal("reservationModal");
}

function saveReservationStatus() {
    if (activeReservationId === null) return;

    const reservation = getReservationById(activeReservationId);
    const statusSelect = $("editReservationStatus");

    if (!reservation || !statusSelect) return;

    const newStatus = statusSelect.value;

    if (!VALID_STATUSES.includes(newStatus)) {
        showToast("Please select a valid reservation status.");
        return;
    }

    const oldStatus = reservation.status;

    if (oldStatus === newStatus) {
        closeModal("reservationModal");
        activeReservationId = null;
        showToast("No changes were made.");
        return;
    }

    reservation.status = newStatus;

    if (!saveReservations()) {
        reservation.status = oldStatus;
        return;
    }

    closeModal("reservationModal");
    activeReservationId = null;

    renderAll();

    const messages = {
        Pending: "Reservation status changed to Pending successfully.",
        Approved: "Reservation approved successfully."
    };

    showToast(messages[newStatus]);
}


/* =========================================
   APPROVE CONFIRMATION
========================================= */

function openActionConfirmation(id) {
    const reservation = getReservationById(id);

    if (!reservation || reservation.status !== "Pending") return;

    pendingAction = {
        id: reservation.id,
        action: "approve"
    };

    const title = $("actionConfirmTitle");
    const message = $("actionConfirmMessage");
    const button = $("confirmAction");
    const icon = $("confirmationIcon");

    title.textContent = "Approve Reservation?";

    message.textContent =
        `Are you sure you want to approve reservation #${reservation.id} for ${reservation.borrower}?`;

    button.textContent = "Approve Reservation";
    button.className = "primary-button";

    icon.textContent = "✓";

    openModal("actionConfirmModal");
}

function executeConfirmedAction() {
    if (!pendingAction) return;

    const reservation = getReservationById(pendingAction.id);

    if (!reservation || reservation.status !== "Pending") {
        closeModal("actionConfirmModal");
        pendingAction = null;
        return;
    }

    const oldStatus = reservation.status;

    reservation.status = "Approved";

    if (!saveReservations()) {
        reservation.status = oldStatus;
        return;
    }

    pendingAction = null;

    closeModal("actionConfirmModal");

    renderAll();

    showToast("Reservation approved successfully.");
}


/* =========================================
   MODALS
========================================= */

function openModal(id) {
    const modal = $(id);
    if (!modal) return;

    modal.classList.add("show");
    modal.setAttribute("aria-hidden", "false");
}

function closeModal(id) {
    const modal = $(id);
    if (!modal) return;

    modal.classList.remove("show");
    modal.setAttribute("aria-hidden", "true");
}


/* =========================================
   TOAST
========================================= */

function showToast(message) {
    const toast = $("reservationToast");
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimeout);

    toastTimeout = setTimeout(() => {
        toast.classList.remove("show");
    }, 2800);
}


/* =========================================
   TABLE ACTION EVENTS
========================================= */

function setupTableActions() {
    const table = $("reservationsTable");
    if (!table) return;

    table.addEventListener("click", event => {
        const button = event.target.closest("button[data-action]");
        if (!button) return;

        const { id, action } = button.dataset;

        if (action === "view") {
            openReservationModal(id);
        } else if (action === "approve") {
            openActionConfirmation(id);
        }
    });
}


/* =========================================
   FILTERS
========================================= */

function setupFilters() {
    $("reservationSearch")?.addEventListener("input", renderReservations);
    $("statusFilter")?.addEventListener("change", renderReservations);
    $("dateFilter")?.addEventListener("change", renderReservations);

    $("clearFilters")?.addEventListener("click", () => {
        if ($("reservationSearch")) {
            $("reservationSearch").value = "";
        }

        if ($("statusFilter")) {
            $("statusFilter").value = "all";
        }

        if ($("dateFilter")) {
            $("dateFilter").value = "";
        }

        renderReservations();
    });
}


/* =========================================
   NOTIFICATIONS
========================================= */

function renderNotifications() {
    const list = $("notificationList");
    const dot = $("notificationDot");

    if (!list || !dot) return;

    const pending = reservations.filter(
        item => item.status === "Pending"
    );

    list.innerHTML = "";

    if (pending.length === 0) {
        list.textContent = "No new notifications.";
    } else {
        pending.forEach(reservation => {
            const item = document.createElement("div");
            item.className = "notification-item";

            const title = document.createElement("strong");
            title.textContent = "Pending Reservation";

            const message = document.createElement("span");
            message.textContent =
                `${reservation.borrower} has a pending reservation for ${reservation.book}.`;

            item.append(title, message);
            list.appendChild(item);
        });
    }

    dot.style.display = pending.length ? "block" : "none";
}


/* =========================================
   DROPDOWNS
========================================= */

function setupDropdowns() {
    const notificationBtn = $("notificationBtn");
    const profileBtn = $("profileBtn");
    const notificationDropdown = $("notificationDropdown");
    const profileDropdown = $("profileDropdown");

    if (!notificationBtn || !profileBtn ||
        !notificationDropdown || !profileDropdown) return;

    notificationBtn.addEventListener("click", event => {
        event.stopPropagation();

        profileDropdown.classList.remove("show");

        const opened = notificationDropdown.classList.toggle("show");

        notificationBtn.setAttribute("aria-expanded", String(opened));
        profileBtn.setAttribute("aria-expanded", "false");
    });

    profileBtn.addEventListener("click", event => {
        event.stopPropagation();

        notificationDropdown.classList.remove("show");

        const opened = profileDropdown.classList.toggle("show");

        profileBtn.setAttribute("aria-expanded", String(opened));
        notificationBtn.setAttribute("aria-expanded", "false");
    });

    document.addEventListener("click", event => {
        if (!event.target.closest(".dropdown-wrapper")) {
            notificationDropdown.classList.remove("show");
            profileDropdown.classList.remove("show");

            notificationBtn.setAttribute("aria-expanded", "false");
            profileBtn.setAttribute("aria-expanded", "false");
        }
    });
}


/* =========================================
   MOBILE SIDEBAR
========================================= */

function setupMobileMenu() {
    const menuToggle = $("menuToggle");
    const sidebar = $("sidebar");

    if (!menuToggle || !sidebar) return;

    menuToggle.addEventListener("click", event => {
        event.stopPropagation();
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


/* =========================================
   LOGOUT
========================================= */

function setupLogout() {
    const logoutModal = $("logoutModal");
    if (!logoutModal) return;

    const openLogout = () => {
        $("profileDropdown")?.classList.remove("show");
        $("notificationDropdown")?.classList.remove("show");

        $("profileBtn")?.setAttribute("aria-expanded", "false");
        $("notificationBtn")?.setAttribute("aria-expanded", "false");

        openModal("logoutModal");
    };

    $("logoutBtn")?.addEventListener("click", openLogout);
    $("profileLogout")?.addEventListener("click", openLogout);

    $("cancelLogout")?.addEventListener("click", () => {
        closeModal("logoutModal");
    });

    $("confirmLogout")?.addEventListener("click", () => {
        window.location.href = "../shared/login.html";
    });

    logoutModal.addEventListener("click", event => {
        if (event.target === logoutModal) {
            closeModal("logoutModal");
        }
    });
}


/* =========================================
   MODAL EVENTS
========================================= */

function setupModalEvents() {
    $("closeReservationModal")?.addEventListener("click", () => {
        closeModal("reservationModal");
        activeReservationId = null;
    });

    $("cancelReservationEdit")?.addEventListener("click", () => {
        closeModal("reservationModal");
        activeReservationId = null;
    });

    $("saveReservationStatus")?.addEventListener(
        "click",
        saveReservationStatus
    );

    $("cancelAction")?.addEventListener("click", () => {
        closeModal("actionConfirmModal");
        pendingAction = null;
    });

    $("confirmAction")?.addEventListener(
        "click",
        executeConfirmedAction
    );

    ["reservationModal", "actionConfirmModal"].forEach(id => {
        $(id)?.addEventListener("click", event => {
            if (event.target === $(id)) {
                closeModal(id);

                if (id === "actionConfirmModal") {
                    pendingAction = null;
                }

                if (id === "reservationModal") {
                    activeReservationId = null;
                }
            }
        });
    });

    document.addEventListener("keydown", event => {
        if (event.key !== "Escape") return;

        ["reservationModal", "actionConfirmModal", "logoutModal"].forEach(id => {
            if ($(id)?.classList.contains("show")) {
                closeModal(id);
            }
        });

        pendingAction = null;
        activeReservationId = null;
    });
}


/* =========================================
   RENDER ALL
========================================= */

function renderAll() {
    renderStats();
    renderReservations();
    renderNotifications();
}


/* =========================================
   INITIALIZE
========================================= */

document.addEventListener("DOMContentLoaded", () => {
    renderCurrentDate();
    renderAll();

    setupTableActions();
    setupFilters();
    setupDropdowns();
    setupMobileMenu();
    setupLogout();
    setupModalEvents();

    setInterval(renderCurrentDate, 60000);
});
