
/* =========================================
   OPEN SHELF - OVERDUE BOOKS MANAGEMENT
   Shared data with Borrowing & Returning
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // STORAGE KEYS
    // =====================================

    const BORROWING_STORAGE_KEY = "openShelfBorrowingRecords";
    const BORROWERS_STORAGE_KEY = "openShelfAdminBorrowers";
    const BOOKS_STORAGE_KEY = "openShelfAdminBooks";

    const UPCOMING_DAYS = 3;

    // =====================================
    // DOM ELEMENTS
    // =====================================

    const overdueTableBody = document.getElementById("overdueTableBody");
    const overdueSearch = document.getElementById("overdueSearch");
    const durationFilter = document.getElementById("durationFilter");
    const dueDateFilter = document.getElementById("dueDateFilter");
    const clearFiltersBtn = document.getElementById("clearFilters");

    const totalOverdueElement = document.getElementById("totalOverdue");
    const overdueWeekElement = document.getElementById("overdueWeek");
    const overdueMonthElement = document.getElementById("overdueMonth");
    const overdueLongElement = document.getElementById("overdueLong");

    const recordsCount = document.getElementById("recordsCount");
    const resultsSummary = document.getElementById("resultsSummary");

    const currentDateElement = document.getElementById("currentDate");

    const detailsModal = document.getElementById("detailsModal");
    const detailsContent = document.getElementById("detailsContent");
    const closeDetailsModal = document.getElementById("closeDetailsModal");
    const closeDetailsBtn = document.getElementById("closeDetailsBtn");

    const notificationBtn = document.getElementById("notificationBtn");
    const notificationDropdown = document.getElementById("notificationDropdown");
    const notificationList = document.getElementById("notificationList");
    const notificationDot = document.getElementById("notificationDot");

    // Optional element: the current HTML does not contain notificationCount.
    const notificationCount = document.getElementById("notificationCount");

    const profileBtn = document.getElementById("profileBtn");
    const profileDropdown = document.getElementById("profileDropdown");

    const menuToggle = document.getElementById("menuToggle");
    const sidebar = document.getElementById("sidebar");

    const logoutBtn = document.getElementById("logoutBtn");
    const profileLogout = document.getElementById("profileLogout");
    const logoutModal = document.getElementById("logoutModal");
    const cancelLogout = document.getElementById("cancelLogout");
    const confirmLogout = document.getElementById("confirmLogout");

    const toastContainer = document.getElementById("toastContainer");

    // =====================================
    // DATA
    // =====================================

    let borrowingRecords = [];
    let borrowers = [];
    let books = [];

    let overdueRecords = [];
    let notificationItems = [];

    let storageError = false;

    // =====================================
    // GENERAL HELPERS
    // =====================================

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, character => {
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

    function readStorage(key) {
        const savedValue = localStorage.getItem(key);

        if (savedValue === null) {
            return null;
        }

        return JSON.parse(savedValue);
    }

    function getTodayString() {
        const today = new Date();

        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const day = String(today.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    function parseDate(dateString) {
        if (!dateString) {
            return null;
        }

        const parts = String(dateString).split("-").map(Number);

        if (parts.length !== 3 || parts.some(Number.isNaN)) {
            return null;
        }

        const [year, month, day] = parts;
        const date = new Date(year, month - 1, day);

        if (
            date.getFullYear() !== year ||
            date.getMonth() !== month - 1 ||
            date.getDate() !== day
        ) {
            return null;
        }

        return date;
    }

    function getDayDifference(startDate, endDate) {
        const start = parseDate(startDate);
        const end = parseDate(endDate);

        if (!start || !end) {
            return 0;
        }

        const startUTC = Date.UTC(
            start.getFullYear(),
            start.getMonth(),
            start.getDate()
        );

        const endUTC = Date.UTC(
            end.getFullYear(),
            end.getMonth(),
            end.getDate()
        );

        return Math.floor((endUTC - startUTC) / 86400000);
    }

    function formatDate(dateString) {
        const date = parseDate(dateString);

        if (!date) {
            return "—";
        }

        return date.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }

    function getCurrentDateLabel() {
        const today = new Date();

        return today.toLocaleDateString("en-US", {
            weekday: "short",
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }

    function showToast(message, type = "success") {
        const toast = document.createElement("div");

        toast.className = `toast ${type}`;
        toast.textContent = message;

        toastContainer.appendChild(toast);

        setTimeout(() => {
            toast.remove();
        }, 3500);
    }

    // =====================================
    // LOAD SHARED DATA
    // =====================================

    function loadSharedData() {
        try {
            storageError = false;

            // Load borrowing records.
            const borrowingData = readStorage(BORROWING_STORAGE_KEY);

            if (Array.isArray(borrowingData)) {
                borrowingRecords = borrowingData;

            } else if (
                borrowingData &&
                Array.isArray(borrowingData.borrowings)
            ) {
                borrowingRecords = borrowingData.borrowings;

            } else if (borrowingData === null) {
                borrowingRecords = [];

            } else {
                throw new Error("Invalid borrowing records format.");
            }

            // Load borrowers and books independently.
            // This also works when no borrowing data exists yet.

            const savedBorrowers = readStorage(BORROWERS_STORAGE_KEY);
            const savedBooks = readStorage(BOOKS_STORAGE_KEY);

            const savedUsersFromBorrowing =
                borrowingData &&
                !Array.isArray(borrowingData) &&
                Array.isArray(borrowingData.users)
                    ? borrowingData.users
                    : [];

            const savedBooksFromBorrowing =
                borrowingData &&
                !Array.isArray(borrowingData) &&
                Array.isArray(borrowingData.books)
                    ? borrowingData.books
                    : [];

            borrowers = Array.isArray(savedBorrowers)
                ? savedBorrowers
                : savedUsersFromBorrowing;

            books = Array.isArray(savedBooks)
                ? savedBooks
                : savedBooksFromBorrowing;

        } catch (error) {
            console.error("Overdue Books: Failed to load data:", error);

            storageError = true;
            borrowingRecords = [];
            borrowers = [];
            books = [];
        }
    }

    // =====================================
    // FIND BORROWER AND BOOK
    // =====================================

    function getBorrowerName(userId) {
        const borrower = borrowers.find(item => {
            const id = item.User_ID ?? item.userId ?? item.id;

            return String(id) === String(userId);
        });

        if (!borrower) {
            return "Unknown Borrower";
        }

        return (
            borrower.Full_Name ||
            borrower.name ||
            borrower.fullName ||
            "Unknown Borrower"
        );
    }

    function getBookTitle(bookId) {
        const book = books.find(item => {
            const id = item.Book_ID ?? item.id ?? item.bookId;

            return String(id) === String(bookId);
        });

        if (!book) {
            return "Unknown Book";
        }

        return book.Title || book.title || "Unknown Book";
    }

    // =====================================
    // RECORD STATUS
    // =====================================

    function isReturned(record) {
        return Boolean(record.Return_Date) ||
            String(record.Status || "").toLowerCase() === "returned";
    }

    function getDaysOverdue(record) {
        if (!record.Due_Date || isReturned(record)) {
            return 0;
        }

        return getDayDifference(record.Due_Date, getTodayString());
    }

    function isOverdue(record) {
        return !isReturned(record) && getDaysOverdue(record) > 0;
    }

    function getRecordStatus(record) {
        if (isReturned(record)) {
            return "Returned";
        }

        if (isOverdue(record)) {
            return "Overdue";
        }

        return "Borrowed";
    }

    // =====================================
    // PREPARE OVERDUE RECORDS
    // =====================================

    function prepareOverdueRecords() {
        overdueRecords = borrowingRecords
            .filter(record => isOverdue(record))
            .map(record => {
                const userId = record.User_ID ?? record.userId;
                const bookId = record.Book_ID ?? record.bookId;

                return {
                    ...record,
                    Borrowing_ID: record.Borrowing_ID ?? record.id,
                    borrowerName: getBorrowerName(userId),
                    bookTitle: getBookTitle(bookId),
                    daysOverdue: getDaysOverdue(record),
                    currentStatus: getRecordStatus(record)
                };
            })
            .sort((a, b) => b.daysOverdue - a.daysOverdue);
    }

    // =====================================
    // STATISTICS
    // =====================================

    function renderStatistics() {
        const total = overdueRecords.length;

        const week = overdueRecords.filter(record =>
            record.daysOverdue >= 1 && record.daysOverdue <= 7
        ).length;

        const month = overdueRecords.filter(record =>
            record.daysOverdue >= 8 && record.daysOverdue <= 30
        ).length;

        const long = overdueRecords.filter(record =>
            record.daysOverdue >= 31
        ).length;

        totalOverdueElement.textContent = total;
        overdueWeekElement.textContent = week;
        overdueMonthElement.textContent = month;
        overdueLongElement.textContent = long;
    }

    // =====================================
    // FILTER RECORDS
    // =====================================

    function getFilteredRecords() {
        const searchValue = overdueSearch.value.trim().toLowerCase();
        const selectedDuration = durationFilter.value;
        const selectedDueDate = dueDateFilter.value;

        return overdueRecords.filter(record => {

            const borrowingId = String(record.Borrowing_ID ?? "").toLowerCase();
            const borrowerName = record.borrowerName.toLowerCase();
            const bookTitle = record.bookTitle.toLowerCase();

            const matchesSearch =
                !searchValue ||
                borrowingId.includes(searchValue) ||
                borrowerName.includes(searchValue) ||
                bookTitle.includes(searchValue);

            let matchesDuration = true;

            if (selectedDuration === "week") {
                matchesDuration =
                    record.daysOverdue >= 1 &&
                    record.daysOverdue <= 7;
            }

            if (selectedDuration === "month") {
                matchesDuration =
                    record.daysOverdue >= 8 &&
                    record.daysOverdue <= 30;
            }

            if (selectedDuration === "long") {
                matchesDuration = record.daysOverdue >= 31;
            }

            const matchesDueDate =
                !selectedDueDate ||
                record.Due_Date === selectedDueDate;

            return matchesSearch && matchesDuration && matchesDueDate;
        });
    }

    // =====================================
    // RENDER TABLE
    // =====================================

    function renderRecords() {
        if (storageError) {
            overdueTableBody.innerHTML = `
                <tr>
                    <td colspan="8" class="table-message error-message">
                        Unable to load borrowing records. Please check your browser storage and refresh the page.
                    </td>
                </tr>
            `;

            recordsCount.textContent = "Error";
            resultsSummary.textContent = "Records could not be loaded.";

            return;
        }

        const filteredRecords = getFilteredRecords();

        recordsCount.textContent =
            `${filteredRecords.length} Record${filteredRecords.length === 1 ? "" : "s"}`;

        resultsSummary.textContent =
            `Showing ${filteredRecords.length} of ${overdueRecords.length} overdue records`;

        if (filteredRecords.length === 0) {
            const message = overdueRecords.length === 0
                ? "No overdue books found. All borrowing records are currently on time."
                : "No records match your search or selected filters.";

            overdueTableBody.innerHTML = `
                <tr>
                    <td colspan="8" class="table-message empty-message">
                        ${message}
                    </td>
                </tr>
            `;

            return;
        }

        overdueTableBody.innerHTML = filteredRecords.map(record => `
            <tr>
                <td>
                    <span class="overdue-id">
                        #${escapeHTML(record.Borrowing_ID)}
                    </span>
                </td>

                <td>
                    <span class="overdue-borrower">
                        ${escapeHTML(record.borrowerName)}
                    </span>
                </td>

                <td>
                    <span class="overdue-book-title">
                        ${escapeHTML(record.bookTitle)}
                    </span>
                </td>

                <td>${escapeHTML(formatDate(record.Borrowing_Date))}</td>

                <td>${escapeHTML(formatDate(record.Due_Date))}</td>

                <td>
                    <span class="overdue-days">
                        ${record.daysOverdue} day${record.daysOverdue === 1 ? "" : "s"}
                    </span>
                </td>

                <td>
                    <span class="overdue-status">
                        ${escapeHTML(record.currentStatus)}
                    </span>
                </td>

                <td>
                    <button
                        type="button"
                        class="view-details-btn"
                        data-record-id="${escapeHTML(record.Borrowing_ID)}"
                    >
                        View Details
                    </button>
                </td>
            </tr>
        `).join("");
    }

    // =====================================
    // DETAILS MODAL
    // =====================================

    function createDetailItem(label, value, options = {}) {
        const classes = [
            "detail-item",
            options.fullWidth ? "full-width" : ""
        ].filter(Boolean).join(" ");

        const valueClass = options.overdue
            ? "detail-overdue-value"
            : "";

        return `
            <div class="${classes}">
                <span>${escapeHTML(label)}</span>
                <strong class="${valueClass}">
                    ${escapeHTML(value)}
                </strong>
            </div>
        `;
    }

    function openDetailsModal(recordId) {
        const record = overdueRecords.find(item =>
            String(item.Borrowing_ID) === String(recordId)
        );

        if (!record) {
            showToast("This borrowing record could not be found.", "error");
            return;
        }

        detailsContent.innerHTML = [
            createDetailItem("Borrowing ID", `#${record.Borrowing_ID}`),
            createDetailItem("Current Status", record.currentStatus),
            createDetailItem("Borrower Name", record.borrowerName, {
                fullWidth: true
            }),
            createDetailItem("Book Title", record.bookTitle, {
                fullWidth: true
            }),
            createDetailItem("Borrowing Date", formatDate(record.Borrowing_Date)),
            createDetailItem("Due Date", formatDate(record.Due_Date)),
            createDetailItem(
                "Days Overdue",
                `${record.daysOverdue} day${record.daysOverdue === 1 ? "" : "s"}`,
                { overdue: true }
            ),
            createDetailItem(
                "Return Date",
                record.Return_Date ? formatDate(record.Return_Date) : "Not returned yet"
            )
        ].join("");

        detailsModal.classList.add("show");
    }

    function closeRecordDetails() {
        detailsModal.classList.remove("show");
    }

    overdueTableBody.addEventListener("click", event => {
        const detailsButton = event.target.closest(".view-details-btn");

        if (!detailsButton) {
            return;
        }

        openDetailsModal(detailsButton.dataset.recordId);
    });

    closeDetailsModal.addEventListener("click", closeRecordDetails);
    closeDetailsBtn.addEventListener("click", closeRecordDetails);

    detailsModal.addEventListener("click", event => {
        if (event.target === detailsModal) {
            closeRecordDetails();
        }
    });

    // =====================================
    // NOTIFICATIONS
    // =====================================

    function prepareNotifications() {
        notificationItems = [];

        const today = getTodayString();

        borrowingRecords.forEach(record => {
            if (isReturned(record) || !record.Due_Date) {
                return;
            }

            const daysUntilDue = getDayDifference(today, record.Due_Date);

            const borrowerName = getBorrowerName(
                record.User_ID ?? record.userId
            );

            const bookTitle = getBookTitle(
                record.Book_ID ?? record.bookId
            );

            const borrowingId = record.Borrowing_ID ?? record.id;

            if (daysUntilDue < 0) {
                const daysLate = Math.abs(daysUntilDue);

                notificationItems.push({
                    type: "overdue",
                    title: "Overdue Book",
                    message: `${bookTitle} borrowed by ${borrowerName} is ${daysLate} day${daysLate === 1 ? "" : "s"} overdue.`,
                    id: borrowingId,
                    days: daysLate
                });

            } else if (daysUntilDue <= UPCOMING_DAYS) {

                notificationItems.push({
                    type: "upcoming",
                    title: "Upcoming Due Date",
                    message: `${bookTitle} borrowed by ${borrowerName} is due ${daysUntilDue === 0 ? "today" : `in ${daysUntilDue} day${daysUntilDue === 1 ? "" : "s"}`}.`,
                    id: borrowingId,
                    days: daysUntilDue
                });
            }
        });

        notificationItems.sort((a, b) => {
            if (a.type === "overdue" && b.type !== "overdue") {
                return -1;
            }

            if (a.type !== "overdue" && b.type === "overdue") {
                return 1;
            }

            return b.days - a.days;
        });
    }

    function renderNotifications() {

        // Fix: notificationCount is optional because it does not
        // currently exist in the Overdue Books HTML.

        if (notificationCount) {
            notificationCount.textContent = notificationItems.length;
        }

        if (notificationDot) {
            notificationDot.style.display =
                notificationItems.length > 0 ? "block" : "none";
        }

        if (notificationItems.length === 0) {
            notificationList.innerHTML = `
                <p class="notification-empty">
                    No overdue or upcoming due-date notifications.
                </p>
            `;

            return;
        }

        notificationList.innerHTML = notificationItems.map(item => `
            <div class="overdue-notification-item">
                <div class="notification-item-indicator ${item.type}"></div>

                <div class="overdue-notification-content">
                    <strong>${escapeHTML(item.title)}</strong>
                    <p>${escapeHTML(item.message)}</p>
                    <small>Borrowing ID: #${escapeHTML(item.id)}</small>
                </div>
            </div>
        `).join("");
    }

    // =====================================
    // REFRESH PAGE DATA
    // =====================================

    function refreshPageData() {
        loadSharedData();

        prepareOverdueRecords();
        renderStatistics();
        renderRecords();

        prepareNotifications();
        renderNotifications();
    }

    // =====================================
    // SEARCH AND FILTER EVENTS
    // =====================================

    overdueSearch.addEventListener("input", renderRecords);
    durationFilter.addEventListener("change", renderRecords);
    dueDateFilter.addEventListener("change", renderRecords);

    clearFiltersBtn.addEventListener("click", () => {
        overdueSearch.value = "";
        durationFilter.value = "all";
        dueDateFilter.value = "";

        renderRecords();

        showToast("Filters cleared successfully.");
    });

    // =====================================
    // NOTIFICATION DROPDOWN
    // =====================================

    notificationBtn.addEventListener("click", event => {
        event.stopPropagation();

        notificationDropdown.classList.toggle("show");
        profileDropdown.classList.remove("show");
    });

    // =====================================
    // PROFILE DROPDOWN
    // =====================================

    profileBtn.addEventListener("click", event => {
        event.stopPropagation();

        profileDropdown.classList.toggle("show");
        notificationDropdown.classList.remove("show");
    });

    document.addEventListener("click", event => {
        if (
            !notificationDropdown.contains(event.target) &&
            !notificationBtn.contains(event.target)
        ) {
            notificationDropdown.classList.remove("show");
        }

        if (
            !profileDropdown.contains(event.target) &&
            !profileBtn.contains(event.target)
        ) {
            profileDropdown.classList.remove("show");
        }
    });

    // =====================================
    // MOBILE SIDEBAR
    // =====================================

    menuToggle.addEventListener("click", () => {
        sidebar.classList.toggle("open");
    });

    document.addEventListener("click", event => {
        if (
            window.innerWidth <= 850 &&
            sidebar.classList.contains("open") &&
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

    // =====================================
    // LOGOUT MODAL
    // =====================================

    function openLogoutModal() {
        logoutModal.classList.add("show");

        profileDropdown.classList.remove("show");
        notificationDropdown.classList.remove("show");
    }

    function closeLogoutModal() {
        logoutModal.classList.remove("show");
    }

    logoutBtn.addEventListener("click", openLogoutModal);
    profileLogout.addEventListener("click", openLogoutModal);

    cancelLogout.addEventListener("click", closeLogoutModal);

    logoutModal.addEventListener("click", event => {
        if (event.target === logoutModal) {
            closeLogoutModal();
        }
    });

    confirmLogout.addEventListener("click", () => {
        window.location.href = "../shared/login.html";
    });

    // =====================================
    // KEYBOARD EVENTS
    // =====================================

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closeRecordDetails();
            closeLogoutModal();

            notificationDropdown.classList.remove("show");
            profileDropdown.classList.remove("show");
            sidebar.classList.remove("open");
        }
    });

    // =====================================
    // CURRENT DATE
    // =====================================

    currentDateElement.textContent = getCurrentDateLabel();

    // =====================================
    // CROSS-PAGE DATA UPDATES
    // =====================================

    window.addEventListener("storage", event => {
        const relevantKeys = [
            BORROWING_STORAGE_KEY,
            BORROWERS_STORAGE_KEY,
            BOOKS_STORAGE_KEY
        ];

        if (relevantKeys.includes(event.key) || event.key === null) {
            refreshPageData();
        }
    });

    window.addEventListener("focus", refreshPageData);

    window.addEventListener("pageshow", refreshPageData);

    document.addEventListener("visibilitychange", () => {
        if (!document.hidden) {
            refreshPageData();
        }
    });

    // =====================================
    // INITIAL PAGE LOAD
    // =====================================

    refreshPageData();

});
