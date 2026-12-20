
document.addEventListener("DOMContentLoaded", function () {
    const BORROWERS_KEY = "openShelfAdminBorrowers";
    const BORROWINGS_KEY = "openShelfBorrowingRecords";
    const RESERVATIONS_KEY = "openShelfAdminReservations";

    const defaultBorrowers = [
        { id: "BR001", userId: 1, name: "Sarah Ahmed", email: "sarah.ahmed@example.com", registrationDate: "2026-01-15", status: "active" },
        { id: "BR002", userId: 2, name: "Mohamed Ali", email: "mohamed.ali@example.com", registrationDate: "2026-02-10", status: "active" },
        { id: "BR003", userId: 3, name: "Nour Hassan", email: "nour.hassan@example.com", registrationDate: "2026-03-05", status: "inactive" },
        { id: "BR004", userId: 4, name: "Omar Khaled", email: "omar.khaled@example.com", registrationDate: "2026-04-12", status: "active" },
        { id: "BR005", userId: 5, name: "Mariam Samir", email: "mariam.samir@example.com", registrationDate: "2026-05-20", status: "active" },
        { id: "BR006", userId: 6, name: "Youssef Ibrahim", email: "youssef.ibrahim@example.com", registrationDate: "2026-06-08", status: "inactive" },
        { id: "BR007", userId: 7, name: "Salma Mostafa", email: "salma.mostafa@example.com", registrationDate: "2026-07-14", status: "active" },
        { id: "BR008", userId: 8, name: "Adam Mahmoud", email: "adam.mahmoud@example.com", registrationDate: "2026-08-22", status: "active" }
    ];

    const elements = {
        totalBorrowers: document.getElementById("totalBorrowers"),
        activeBorrowers: document.getElementById("activeBorrowers"),
        inactiveBorrowers: document.getElementById("inactiveBorrowers"),
        borrowerCount: document.getElementById("borrowerCount"),
        tableBody: document.getElementById("borrowersTableBody"),
        search: document.getElementById("borrowerSearch"),
        filter: document.getElementById("statusFilter"),
        emptyState: document.getElementById("emptyState"),

        detailsModal: document.getElementById("detailsModal"),
        detailsAvatar: document.getElementById("detailsAvatar"),
        detailsName: document.getElementById("detailsName"),
        detailsId: document.getElementById("detailsId"),
        detailsEmail: document.getElementById("detailsEmail"),
        detailsDate: document.getElementById("detailsDate"),
        detailsStatus: document.getElementById("detailsStatus"),
        detailsStatusText: document.getElementById("detailsStatusText"),

        currentDate: document.getElementById("currentDate"),
        notificationButton: document.getElementById("notificationButton"),
        notificationMenu: document.getElementById("notificationMenu"),
        menuToggle: document.getElementById("menuToggle"),
        logoutModal: document.getElementById("logoutModal"),
        cancelLogout: document.getElementById("cancelLogout"),
        confirmLogout: document.getElementById("confirmLogout")
    };

    function readStorage(key, fallback) {
        try {
            const saved = localStorage.getItem(key);
            return saved !== null ? JSON.parse(saved) : fallback;
        } catch (error) {
            console.error(`Could not read ${key}:`, error);
            return fallback;
        }
    }

    function normalizeBorrowers(records) {
        if (!Array.isArray(records)) return [];

        return records.map((borrower, index) => ({
            ...borrower,

            // Support both frontend and database field names.
            userId: Number(
                borrower.userId ??
                borrower.User_ID ??
                borrower.idNumber ??
                index + 1
            ),

            id: borrower.id ||
                borrower.Borrower_ID ||
                `BR${String(index + 1).padStart(3, "0")}`,

            name: borrower.name ||
                borrower.Full_Name ||
                borrower.fullName ||
                "Unknown Borrower",

            email: borrower.email ||
                borrower.Email_Address ||
                borrower.Email_Addres ||
                "",

            registrationDate: borrower.registrationDate ||
                borrower.Registration_Date ||
                "",

            status: borrower.status || "active"
        }));
    }

    function loadBorrowers() {
        const savedBorrowers = readStorage(BORROWERS_KEY, null);

        if (!Array.isArray(savedBorrowers)) {
            borrowers = normalizeBorrowers(defaultBorrowers);
            saveBorrowers();
            return;
        }

        borrowers = normalizeBorrowers(savedBorrowers);
    }

    function saveBorrowers() {
        try {
            localStorage.setItem(
                BORROWERS_KEY,
                JSON.stringify(borrowers)
            );
        } catch (error) {
            console.error("Could not save borrowers:", error);
        }
    }

    let borrowers = [];
    loadBorrowers();
    saveBorrowers();

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]);
    }

    function formatDate(dateString) {
        if (!dateString) return "-";

        const date = new Date(`${dateString}T00:00:00`);

        if (Number.isNaN(date.getTime())) return dateString;

        return date.toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric"
        });
    }

    function getBorrowings() {
        const data = readStorage(BORROWINGS_KEY, {});
        return Array.isArray(data.borrowings) ? data.borrowings : [];
    }

    function getReservations() {
        const data = readStorage(RESERVATIONS_KEY, []);
        return Array.isArray(data) ? data : [];
    }

    function renderStatistics() {
        const total = borrowers.length;
        const active = borrowers.filter(b => b.status === "active").length;
        const inactive = total - active;

        elements.totalBorrowers.textContent = total;
        elements.activeBorrowers.textContent = active;
        elements.inactiveBorrowers.textContent = inactive;
    }

    function renderBorrowers() {
        const searchTerm = elements.search.value.trim().toLowerCase();
        const selectedStatus = elements.filter.value;

        const filteredBorrowers = borrowers.filter(borrower => {
            const matchesSearch =
                borrower.name.toLowerCase().includes(searchTerm) ||
                borrower.id.toLowerCase().includes(searchTerm);

            const matchesStatus =
                selectedStatus === "all" ||
                borrower.status === selectedStatus;

            return matchesSearch && matchesStatus;
        });

        elements.tableBody.innerHTML = "";

        filteredBorrowers.forEach(borrower => {
            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${escapeHTML(borrower.id)}</td>
                <td>${escapeHTML(borrower.name)}</td>
                <td>${escapeHTML(borrower.email)}</td>
                <td>${escapeHTML(formatDate(borrower.registrationDate))}</td>
                <td>
                    <span class="status-badge ${borrower.status}">
                        ${escapeHTML(borrower.status)}
                    </span>
                </td>
                <td>
                    <button
                        type="button"
                        class="view-btn"
                        data-view-borrower="${escapeHTML(borrower.id)}">
                        View Details
                    </button>
                </td>
            `;

            elements.tableBody.appendChild(row);
        });

        elements.emptyState.hidden = filteredBorrowers.length !== 0;
        elements.borrowerCount.textContent =
            `${filteredBorrowers.length} Borrowers`;
    }

    function renderAll() {
        renderStatistics();
        renderBorrowers();
    }

    function openDetails(borrowerId) {
        const borrower = borrowers.find(b => b.id === borrowerId);
        if (!borrower) return;

        elements.detailsAvatar.textContent =
            borrower.name.charAt(0).toUpperCase();

        elements.detailsName.textContent = borrower.name;
        elements.detailsId.textContent = borrower.id;
        elements.detailsEmail.textContent = borrower.email;
        elements.detailsDate.textContent =
            formatDate(borrower.registrationDate);

        const status = borrower.status;

        elements.detailsStatus.textContent =
            status.charAt(0).toUpperCase() + status.slice(1);

        elements.detailsStatus.className = `status-badge ${status}`;
        elements.detailsStatusText.textContent =
            status.charAt(0).toUpperCase() + status.slice(1);

        elements.detailsModal.classList.add("show");
        elements.detailsModal.setAttribute("aria-hidden", "false");
    }

    function closeModal(modal) {
        if (!modal) return;

        modal.classList.remove("show");
        modal.setAttribute("aria-hidden", "true");
    }

    elements.tableBody.addEventListener("click", function (event) {
        const button = event.target.closest("[data-view-borrower]");
        if (!button) return;

        openDetails(button.dataset.viewBorrower);
    });

    elements.search.addEventListener("input", renderBorrowers);
    elements.filter.addEventListener("change", renderBorrowers);

    document.querySelectorAll("[data-close-modal]").forEach(button => {
        button.addEventListener("click", function () {
            const modal = document.getElementById(
                button.dataset.closeModal
            );
            closeModal(modal);
        });
    });

    document.querySelectorAll(".modal-overlay").forEach(modal => {
        modal.addEventListener("click", function (event) {
            if (event.target === modal) closeModal(modal);
        });
    });

    // Current date
    if (elements.currentDate) {
        elements.currentDate.textContent =
            new Date().toLocaleDateString("en-US", {
                weekday: "short",
                day: "numeric",
                month: "short",
                year: "numeric"
            });
    }

    // Admin dropdowns
    document.querySelectorAll(".admin-menu-trigger").forEach(trigger => {
        trigger.addEventListener("click", function (event) {
            event.stopPropagation();

            const wrapper = trigger.closest(
                ".top-admin-wrapper, .sidebar-bottom"
            );

            if (!wrapper) return;

            const menu = wrapper.querySelector(".account-menu");
            if (!menu) return;

            const willOpen = !menu.classList.contains("show");

            document.querySelectorAll(".account-menu.show").forEach(openMenu => {
                openMenu.classList.remove("show");
            });

            menu.classList.toggle("show", willOpen);
            trigger.setAttribute("aria-expanded", String(willOpen));
        });
    });

    // Notifications dropdown
    if (elements.notificationButton && elements.notificationMenu) {
        elements.notificationButton.addEventListener("click", function (event) {
            event.stopPropagation();

            const willOpen =
                !elements.notificationMenu.classList.contains("show");

            elements.notificationMenu.classList.toggle("show", willOpen);
            elements.notificationButton.setAttribute(
                "aria-expanded",
                String(willOpen)
            );
        });
    }

    // Mobile sidebar
    if (elements.menuToggle) {
        elements.menuToggle.addEventListener("click", function () {
            document.querySelector(".sidebar")?.classList.toggle("open");
        });
    }

    // Logout confirmation
    document.querySelectorAll(".logout-trigger").forEach(button => {
        button.addEventListener("click", function () {
            document.querySelectorAll(".account-menu.show").forEach(menu => {
                menu.classList.remove("show");
            });

            if (elements.logoutModal) {
                elements.logoutModal.classList.add("show");
                elements.logoutModal.setAttribute("aria-hidden", "false");
            }
        });
    });

    if (elements.cancelLogout) {
        elements.cancelLogout.addEventListener("click", function () {
            closeModal(elements.logoutModal);
        });
    }

    if (elements.confirmLogout) {
        elements.confirmLogout.addEventListener("click", function () {
            window.location.href = "../shared/login.html";
        });
    }

    if (elements.logoutModal) {
        elements.logoutModal.addEventListener("click", function (event) {
            if (event.target === elements.logoutModal) {
                closeModal(elements.logoutModal);
            }
        });
    }

    // Close open dropdowns when clicking outside
    document.addEventListener("click", function () {
        document.querySelectorAll(".account-menu.show").forEach(menu => {
            menu.classList.remove("show");
        });

        document.querySelectorAll(".admin-menu-trigger").forEach(trigger => {
            trigger.setAttribute("aria-expanded", "false");
        });

        if (elements.notificationMenu) {
            elements.notificationMenu.classList.remove("show");
        }

        if (elements.notificationButton) {
            elements.notificationButton.setAttribute("aria-expanded", "false");
        }
    });

    // Refresh data when another admin page changes localStorage
    window.addEventListener("storage", function (event) {
        if (
            event.key === BORROWERS_KEY ||
            event.key === BORROWINGS_KEY ||
            event.key === RESERVATIONS_KEY
        ) {
            loadBorrowers();
            renderAll();
        }
    });

    // Refresh when returning to this page
    window.addEventListener("focus", function () {
        loadBorrowers();
        renderAll();
    });

    document.addEventListener("visibilitychange", function () {
        if (!document.hidden) {
            loadBorrowers();
            renderAll();
        }
    });

    renderAll();
});
