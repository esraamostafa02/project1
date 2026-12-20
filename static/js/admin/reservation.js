
document.addEventListener("DOMContentLoaded", () => {
    // ==========================================
    // 1. MOCK DATA
    // ==========================================
    // Frontend demo data.
    // Later, this array can be replaced with Backend API data.

    let reservations = [
        {
            Reservation_ID: 1,
            User_ID: 101,
            Borrower_Name: "Ahmed Mohamed",
            Book_ID: 201,
            Book_Title: "Clean Code",
            Reservation_Date: "2026-12-10",
            Status: "Pending"
        },
        {
            Reservation_ID: 2,
            User_ID: 102,
            Borrower_Name: "Sara Ali",
            Book_ID: 202,
            Book_Title: "The Pragmatic Programmer",
            Reservation_Date: "2026-12-11",
            Status: "Approved"
        },
        {
            Reservation_ID: 3,
            User_ID: 103,
            Borrower_Name: "Omar Hassan",
            Book_ID: 203,
            Book_Title: "Atomic Habits",
            Reservation_Date: "2026-12-12",
            Status: "Completed"
        },
        {
            Reservation_ID: 4,
            User_ID: 104,
            Borrower_Name: "Mariam Ahmed",
            Book_ID: 204,
            Book_Title: "Introduction to Algorithms",
            Reservation_Date: "2026-12-13",
            Status: "Cancelled"
        },
        {
            Reservation_ID: 5,
            User_ID: 105,
            Borrower_Name: "Youssef Khaled",
            Book_ID: 205,
            Book_Title: "Database System Concepts",
            Reservation_Date: "2026-12-15",
            Status: "Pending"
        }
    ];

    let selectedReservationId = null;
    let selectedAction = null;

    // ==========================================
    // 2. GET HTML ELEMENTS
    // ==========================================

    const reservationsTableBody =
        document.getElementById("reservationsTableBody");

    const searchInput =
        document.getElementById("reservationSearch");

    const statusFilter =
        document.getElementById("statusFilter");

    const dateFilter =
        document.getElementById("dateFilter");

    const clearFiltersBtn =
        document.getElementById("clearFiltersBtn");

    const emptyState =
        document.getElementById("emptyState");

    const loadingState =
        document.getElementById("loadingState");

    const errorState =
        document.getElementById("errorState");

    const retryBtn =
        document.getElementById("retryBtn");

    const detailsModal =
        document.getElementById("detailsModal");

    const reservationDetails =
        document.getElementById("reservationDetails");

    const actionModal =
        document.getElementById("actionModal");

    const actionModalMessage =
        document.getElementById("actionModalMessage");

    const confirmActionBtn =
        document.getElementById("confirmActionBtn");

    const cancelActionBtn =
        document.getElementById("cancelActionBtn");

    const closeActionModalBtn =
        document.getElementById("closeActionModal");

    const toast =
        document.getElementById("toast");

    // ==========================================
    // 3. GENERAL FUNCTIONS
    // ==========================================

    function formatDate(dateString) {
        if (!dateString) return "-";

        const date = new Date(dateString + "T00:00:00");

        return date.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }

    function showToast(message, type = "success") {
        if (!toast) return;

        toast.textContent = message;
        toast.className = `toast show ${type}`;

        setTimeout(() => {
            toast.className = "toast";
        }, 3000);
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, character => {
            const entities = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            };

            return entities[character];
        });
    }

    function getStatusClass(status) {
        const statusClasses = {
            Pending: "pending",
            Approved: "approved",
            Completed: "completed",
            Cancelled: "cancelled"
        };

        return statusClasses[status] || "";
    }

    // ==========================================
    // 4. FILTER RESERVATIONS
    // ==========================================

    function getFilteredReservations() {
        const searchValue =
            searchInput?.value.trim().toLowerCase() || "";

        const selectedStatus =
            statusFilter?.value || "all";

        const selectedDate =
            dateFilter?.value || "";

        return reservations.filter(reservation => {
            const matchesSearch =
                String(reservation.Reservation_ID)
                    .includes(searchValue) ||
                reservation.Borrower_Name
                    .toLowerCase()
                    .includes(searchValue) ||
                reservation.Book_Title
                    .toLowerCase()
                    .includes(searchValue);

            const matchesStatus =
                selectedStatus === "all" ||
                reservation.Status === selectedStatus;

            const matchesDate =
                !selectedDate ||
                reservation.Reservation_Date === selectedDate;

            return matchesSearch && matchesStatus && matchesDate;
        });
    }

    // ==========================================
    // 5. RENDER RESERVATIONS TABLE
    // ==========================================

    function renderReservations() {
        if (!reservationsTableBody) return;

        const filteredReservations = getFilteredReservations();

        if (loadingState) loadingState.hidden = true;
        if (errorState) errorState.hidden = true;

        reservationsTableBody.innerHTML = "";

        if (filteredReservations.length === 0) {
            if (emptyState) emptyState.hidden = false;
            return;
        }

        if (emptyState) emptyState.hidden = true;

        filteredReservations.forEach(reservation => {
            const row = document.createElement("tr");

            let actionButtons = `
                <button
                    class="action-btn view-btn"
                    data-action="view"
                    data-id="${reservation.Reservation_ID}"
                    type="button">
                    View
                </button>
            `;

            if (reservation.Status === "Pending") {
                actionButtons += `
                    <button
                        class="action-btn approve-btn"
                        data-action="approve"
                        data-id="${reservation.Reservation_ID}"
                        type="button">
                        Approve
                    </button>

                    <button
                        class="action-btn cancel-btn"
                        data-action="cancel"
                        data-id="${reservation.Reservation_ID}"
                        type="button">
                        Cancel
                    </button>
                `;
            }

            row.innerHTML = `
                <td>#${reservation.Reservation_ID}</td>

                <td>${escapeHTML(reservation.Borrower_Name)}</td>

                <td>${escapeHTML(reservation.Book_Title)}</td>

                <td>${formatDate(reservation.Reservation_Date)}</td>

                <td>
                    <span class="status-badge ${getStatusClass(reservation.Status)}">
                        ${escapeHTML(reservation.Status)}
                    </span>
                </td>

                <td class="actions-cell">
                    ${actionButtons}
                </td>
            `;

            reservationsTableBody.appendChild(row);
        });
    }

    // ==========================================
    // 6. SEARCH AND FILTER EVENTS
    // ==========================================

    searchInput?.addEventListener("input", renderReservations);

    statusFilter?.addEventListener("change", renderReservations);

    dateFilter?.addEventListener("change", renderReservations);

    clearFiltersBtn?.addEventListener("click", () => {
        if (searchInput) searchInput.value = "";
        if (statusFilter) statusFilter.value = "all";
        if (dateFilter) dateFilter.value = "";

        renderReservations();
    });

    // ==========================================
    // 7. RESERVATION DETAILS MODAL
    // ==========================================

    function openDetailsModal(reservationId) {
        const reservation = reservations.find(
            item => item.Reservation_ID === reservationId
        );

        if (!reservation || !detailsModal || !reservationDetails) return;

        reservationDetails.innerHTML = `
            <div class="detail-item">
                <strong>Reservation ID</strong>
                <span>#${reservation.Reservation_ID}</span>
            </div>

            <div class="detail-item">
                <strong>Borrower Name</strong>
                <span>${escapeHTML(reservation.Borrower_Name)}</span>
            </div>

            <div class="detail-item">
                <strong>User ID</strong>
                <span>${reservation.User_ID}</span>
            </div>

            <div class="detail-item">
                <strong>Book Title</strong>
                <span>${escapeHTML(reservation.Book_Title)}</span>
            </div>

            <div class="detail-item">
                <strong>Book ID</strong>
                <span>${reservation.Book_ID}</span>
            </div>

            <div class="detail-item">
                <strong>Reservation Date</strong>
                <span>${formatDate(reservation.Reservation_Date)}</span>
            </div>

            <div class="detail-item">
                <strong>Status</strong>
                <span class="status-badge ${getStatusClass(reservation.Status)}">
                    ${escapeHTML(reservation.Status)}
                </span>
            </div>
        `;

        detailsModal.classList.add("active");
    }

    function closeDetailsModal() {
        detailsModal?.classList.remove("active");
    }

    document.querySelectorAll(
        "#closeDetailsModal, #closeDetailsBtn"
    ).forEach(button => {
        button.addEventListener("click", closeDetailsModal);
    });

    detailsModal?.addEventListener("click", event => {
        if (event.target === detailsModal) {
            closeDetailsModal();
        }
    });

    // ==========================================
    // 8. APPROVE AND CANCEL CONFIRMATION
    // ==========================================

    function openActionModal(reservationId, action) {
        const reservation = reservations.find(
            item => item.Reservation_ID === reservationId
        );

        if (!reservation || reservation.Status !== "Pending") return;

        selectedReservationId = reservationId;
        selectedAction = action;

        if (actionModalMessage) {
            actionModalMessage.textContent =
                action === "approve"
                    ? "Are you sure you want to approve this reservation?"
                    : "Are you sure you want to cancel this reservation?";
        }

        if (confirmActionBtn) {
            confirmActionBtn.textContent =
                action === "approve" ? "Approve" : "Cancel Reservation";
        }

        actionModal?.classList.add("active");
    }

    function closeActionModal() {
        actionModal?.classList.remove("active");

        selectedReservationId = null;
        selectedAction = null;
    }

    confirmActionBtn?.addEventListener("click", () => {
        if (selectedReservationId === null || !selectedAction) return;

        const reservation = reservations.find(
            item => item.Reservation_ID === selectedReservationId
        );

        if (!reservation || reservation.Status !== "Pending") {
            closeActionModal();
            showToast("This reservation cannot be updated.", "error");
            return;
        }

        if (selectedAction === "approve") {
            reservation.Status = "Approved";

            showToast(
                "Reservation approved successfully!",
                "success"
            );
        } else if (selectedAction === "cancel") {
            reservation.Status = "Cancelled";

            showToast(
                "Reservation cancelled successfully!",
                "success"
            );
        }

        closeActionModal();
        renderReservations();
    });

    cancelActionBtn?.addEventListener("click", closeActionModal);
    closeActionModalBtn?.addEventListener("click", closeActionModal);

    actionModal?.addEventListener("click", event => {
        if (event.target === actionModal) {
            closeActionModal();
        }
    });

    // ==========================================
    // 9. TABLE ACTION BUTTONS
    // ==========================================

    reservationsTableBody?.addEventListener("click", event => {
        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const reservationId = Number(button.dataset.id);
        const action = button.dataset.action;

        if (action === "view") {
            openDetailsModal(reservationId);
        }

        if (action === "approve" || action === "cancel") {
            openActionModal(reservationId, action);
        }
    });

    // ==========================================
    // 10. LOADING AND RETRY
    // ==========================================

    function loadReservations() {
        if (loadingState) loadingState.hidden = false;
        if (emptyState) emptyState.hidden = true;
        if (errorState) errorState.hidden = true;

        // Mock data is already available.
        // This function can later be replaced with an API request.

        renderReservations();
    }

    retryBtn?.addEventListener("click", loadReservations);

    // ==========================================
    // 11. CURRENT DATE
    // ==========================================

    const currentDate = document.getElementById("currentDate");

    if (currentDate) {
        currentDate.textContent = new Date().toLocaleDateString(
            "en-US",
            {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            }
        );
    }

    // ==========================================
    // 12. SIDEBAR TOGGLE
    // ==========================================

    const sidebar = document.getElementById("sidebar");
    const menuToggle = document.getElementById("menuToggle");

    menuToggle?.addEventListener("click", () => {
        sidebar?.classList.toggle("active");
    });

    document.addEventListener("click", event => {
        if (
            sidebar &&
            menuToggle &&
            window.innerWidth <= 850 &&
            sidebar.classList.contains("active") &&
            !sidebar.contains(event.target) &&
            !menuToggle.contains(event.target)
        ) {
            sidebar.classList.remove("active");
        }
    });

    // ==========================================
    // 13. NOTIFICATIONS DROPDOWN
    // ==========================================

    const notificationButton =
        document.getElementById("notificationButton");

    const notificationMenu =
        document.getElementById("notificationMenu");

    notificationButton?.addEventListener("click", event => {
        event.stopPropagation();

        notificationMenu?.classList.toggle("active");
    });

    // ==========================================
    // 14. ADMIN PROFILE DROPDOWN
    // ==========================================

    const adminMenuTrigger =
        document.querySelector(".admin-menu-trigger");

    const adminDropdown =
        document.querySelector(".admin-dropdown");

    adminMenuTrigger?.addEventListener("click", event => {
        event.stopPropagation();

        adminDropdown?.classList.toggle("active");
    });

    document.addEventListener("click", event => {
        if (
            notificationMenu &&
            !notificationMenu.contains(event.target) &&
            !notificationButton?.contains(event.target)
        ) {
            notificationMenu.classList.remove("active");
        }

        if (
            adminDropdown &&
            !adminDropdown.contains(event.target) &&
            !adminMenuTrigger?.contains(event.target)
        ) {
            adminDropdown.classList.remove("active");
        }
    });

    // ==========================================
    // 15. LOGOUT CONFIRMATION
    // ==========================================

    const logoutModal =
        document.getElementById("logoutModal");

    const cancelLogout =
        document.getElementById("cancelLogout");

    const confirmLogout =
        document.getElementById("confirmLogout");

    const logoutButtons = document.querySelectorAll(
        ".logout-btn, #logoutButton"
    );

    logoutButtons.forEach(button => {
        button.addEventListener("click", event => {
            event.preventDefault();

            logoutModal?.classList.add("active");
        });
    });

    cancelLogout?.addEventListener("click", () => {
        logoutModal?.classList.remove("active");
    });

    confirmLogout?.addEventListener("click", () => {
        window.location.href = "../shared/login.html";
    });

    logoutModal?.addEventListener("click", event => {
        if (event.target === logoutModal) {
            logoutModal.classList.remove("active");
        }
    });

    // ==========================================
    // 16. INITIALIZE PAGE
    // ==========================================

    loadReservations();
});
