
document.addEventListener("DOMContentLoaded", function () {

    // =========================================
    // 1. STORAGE KEYS
    // =========================================

    const STORAGE_KEY = "openShelfBorrowingRecords";
    const BORROWERS_KEY = "openShelfAdminBorrowers";
    const BOOKS_KEY = "openShelfAdminBooks";

    // =========================================
    // 2. DEFAULT DATA
    // =========================================

    const initialBorrowings = [
        {
            Borrowing_ID: 1001,
            User_ID: 1,
            Book_ID: 1,
            Borrowing_Date: "2026-11-20",
            Due_Date: "2026-12-04",
            Return_Date: null,
            Status: "Borrowed"
        },
        {
            Borrowing_ID: 1002,
            User_ID: 2,
            Book_ID: 2,
            Borrowing_Date: "2026-11-10",
            Due_Date: "2026-11-24",
            Return_Date: null,
            Status: "Borrowed"
        },
        {
            Borrowing_ID: 1003,
            User_ID: 3,
            Book_ID: 3,
            Borrowing_Date: "2026-11-05",
            Due_Date: "2026-11-19",
            Return_Date: null,
            Status: "Borrowed"
        },
        {
            Borrowing_ID: 1004,
            User_ID: 4,
            Book_ID: 4,
            Borrowing_Date: "2026-11-15",
            Due_Date: "2026-11-29",
            Return_Date: null,
            Status: "Borrowed"
        },
        {
            Borrowing_ID: 1005,
            User_ID: 5,
            Book_ID: 5,
            Borrowing_Date: "2026-11-01",
            Due_Date: "2026-11-15",
            Return_Date: "2026-11-14",
            Status: "Returned"
        }
    ];

    // =========================================
    // 3. ELEMENTS
    // =========================================

    const getElement = id => document.getElementById(id);

    const sidebar = document.querySelector(".sidebar");
    const menuToggle = getElement("menuToggle");

    const currentDate = getElement("currentDate");

    const notificationBtn = getElement("notificationBtn");
    const notificationDropdown = getElement("notificationDropdown");
    const notificationDot = getElement("notificationDot");

    const profileBtn = getElement("profileBtn");
    const profileDropdown = getElement("profileDropdown");

    const logoutBtn = getElement("logoutBtn");
    const profileLogout = getElement("profileLogout");
    const logoutModal = getElement("logoutModal");
    const cancelLogout = getElement("cancelLogout");
    const confirmLogout = getElement("confirmLogout");

    const returnModal = getElement("returnModal");
    const returnMessage = getElement("returnMessage");
    const cancelReturn = getElement("cancelReturn");
    const confirmReturn = getElement("confirmReturn");

    const tableBody = getElement("borrowingTableBody");
    const searchInput = getElement("recordSearch");
    const statusFilter = getElement("statusFilter");
    const emptyState = getElement("emptyState");

    const totalRecords = getElement("totalRecords");
    const activeRecords = getElement("activeRecords");
    const overdueRecords = getElement("overdueRecords");
    const returnedRecords = getElement("returnedRecords");
    const recordsCount = getElement("recordsCount");

    const toastContainer = getElement("toastContainer");

    // =========================================
    // 4. REQUIRED ELEMENTS
    // =========================================

    const requiredElements = [
        sidebar,
        menuToggle,
        logoutBtn,
        profileLogout,
        logoutModal,
        cancelLogout,
        confirmLogout,
        returnModal,
        cancelReturn,
        confirmReturn,
        tableBody,
        searchInput,
        statusFilter
    ];

    if (requiredElements.some(element => !element)) {
        console.error(
            "Borrowing & Returning: Some HTML elements are missing."
        );
        return;
    }

    // =========================================
    // 5. STORAGE HELPERS
    // =========================================

    function readStorage(key, fallback) {
        try {
            const saved = localStorage.getItem(key);
            return saved ? JSON.parse(saved) : fallback;
        } catch (error) {
            console.error(`Error reading ${key}:`, error);
            return fallback;
        }
    }

    function writeStorage(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error(`Error saving ${key}:`, error);
            return false;
        }
    }

    // =========================================
    // 6. LOAD SHARED BORROWERS
    // =========================================

    function loadSharedBorrowers() {
        const borrowers = readStorage(BORROWERS_KEY, []);

        if (!Array.isArray(borrowers)) return [];

        return borrowers.map((borrower, index) => ({
            User_ID: Number(borrower.userId ?? index + 1),
            Full_Name: borrower.name || "Unknown Borrower",
            Email: borrower.email || ""
        }));
    }

    // =========================================
    // 7. LOAD SHARED BOOKS
    // =========================================

    function loadSharedBooks() {
        const books = readStorage(BOOKS_KEY, []);

        if (!Array.isArray(books)) return [];

        return books.map((book, index) => ({
            Book_ID: Number(book.id ?? index + 1),
            Title: book.title || "Unknown Book",
            Available_Copies: Number(book.availableCopies ?? 0),
            Total_Copies: Number(book.totalCopies ?? 0)
        }));
    }

    // =========================================
    // 8. LOAD BORROWING RECORDS
    // =========================================

    function loadBorrowingRecords() {
        const savedData = readStorage(STORAGE_KEY, null);

        if (
            savedData &&
            Array.isArray(savedData.borrowings)
        ) {
            return savedData.borrowings;
        }

        return initialBorrowings.map(record => ({ ...record }));
    }

    let data = {
        users: loadSharedBorrowers(),
        books: loadSharedBooks(),
        borrowings: loadBorrowingRecords()
    };

    let selectedBorrowingId = null;

    // =========================================
    // 9. SAVE BORROWING RECORDS
    // =========================================

    function saveBorrowingRecords() {
        const saved = writeStorage(STORAGE_KEY, {
            users: data.users,
            books: data.books,
            borrowings: data.borrowings
        });

        if (!saved) {
            showToast("Unable to save borrowing records.", "error");
        }

        return saved;
    }

    // Save initial records only when no saved records exist.
    if (!localStorage.getItem(STORAGE_KEY)) {
        saveBorrowingRecords();
    }

    // =========================================
    // 10. SAVE BOOK COPIES TO BOOK MANAGEMENT
    // =========================================

    function saveSharedBookCopies() {
        const sharedBooks = readStorage(BOOKS_KEY, []);

        if (!Array.isArray(sharedBooks)) return false;

        const updatedBooks = sharedBooks.map(book => {
            const borrowingBook = data.books.find(item =>
                Number(item.Book_ID) === Number(book.id)
            );

            if (!borrowingBook) return book;

            return {
                ...book,
                availableCopies: Number(
                    borrowingBook.Available_Copies
                )
            };
        });

        return writeStorage(BOOKS_KEY, updatedBooks);
    }

    // =========================================
    // 11. REFRESH SHARED DATA
    // =========================================

    function refreshSharedData() {

        // Reload borrowers.
        data.users = loadSharedBorrowers();

        // Reload books.
        data.books = loadSharedBooks();

        // IMPORTANT: Reload borrowing records too.
        data.borrowings = loadBorrowingRecords();

        // Refresh the page.
        renderRecords();
    }

    // =========================================
    // 12. DATE FUNCTIONS
    // =========================================

    function getToday() {
        const date = new Date();

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    function formatDate(dateString) {
        if (!dateString) return "—";

        const date = new Date(dateString + "T00:00:00");

        if (isNaN(date.getTime())) return "—";

        return date.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }

    function getRecordStatus(record) {
        if (record.Return_Date || record.Status === "Returned") {
            return "Returned";
        }

        if (record.Due_Date < getToday()) {
            return "Overdue";
        }

        return "Borrowed";
    }

    // =========================================
    // 13. GET USER AND BOOK
    // =========================================

    function getBorrower(userId) {
        return data.users.find(user =>
            Number(user.User_ID) === Number(userId)
        );
    }

    function getBook(bookId) {
        return data.books.find(book =>
            Number(book.Book_ID) === Number(bookId)
        );
    }

    // =========================================
    // 14. STATISTICS
    // =========================================

    function updateStatistics() {
        let active = 0;
        let overdue = 0;
        let returned = 0;

        data.borrowings.forEach(record => {
            const status = getRecordStatus(record);

            if (status === "Borrowed") active++;
            if (status === "Overdue") overdue++;
            if (status === "Returned") returned++;
        });

        totalRecords.textContent = data.borrowings.length;
        activeRecords.textContent = active;
        overdueRecords.textContent = overdue;
        returnedRecords.textContent = returned;
    }

    // =========================================
    // 15. CREATE TABLE CELL
    // =========================================

    function createCell(text, className = "") {
        const cell = document.createElement("td");
        cell.textContent = text;

        if (className) {
            cell.className = className;
        }

        return cell;
    }

    // =========================================
    // 16. RENDER TABLE
    // =========================================

    function renderRecords() {
        const searchValue = searchInput.value.trim().toLowerCase();
        const selectedStatus = statusFilter.value;

        const filteredRecords = data.borrowings.filter(record => {
            const borrower = getBorrower(record.User_ID);
            const book = getBook(record.Book_ID);

            const borrowerName = borrower
                ? borrower.Full_Name
                : "Unknown Borrower";

            const bookTitle = book
                ? book.Title
                : "Unknown Book";

            const status = getRecordStatus(record);

            const matchesSearch =
                borrowerName.toLowerCase().includes(searchValue) ||
                bookTitle.toLowerCase().includes(searchValue) ||
                String(record.Borrowing_ID).includes(searchValue);

            const matchesStatus =
                selectedStatus === "all" ||
                selectedStatus === status;

            return matchesSearch && matchesStatus;
        });

        tableBody.innerHTML = "";

        filteredRecords.forEach(record => {
            const borrower = getBorrower(record.User_ID);
            const book = getBook(record.Book_ID);

            const borrowerName = borrower
                ? borrower.Full_Name
                : "Unknown Borrower";

            const bookTitle = book
                ? book.Title
                : "Unknown Book";

            const status = getRecordStatus(record);
            const row = document.createElement("tr");

            row.appendChild(
                createCell(`#${record.Borrowing_ID}`, "borrowing-id")
            );

            row.appendChild(
                createCell(borrowerName, "borrower-name")
            );

            row.appendChild(
                createCell(bookTitle, "book-title")
            );

            row.appendChild(
                createCell(formatDate(record.Borrowing_Date))
            );

            row.appendChild(
                createCell(formatDate(record.Due_Date))
            );

            row.appendChild(
                createCell(formatDate(record.Return_Date))
            );

            const statusCell = document.createElement("td");
            const statusBadge = document.createElement("span");

            statusBadge.className = `status ${status.toLowerCase()}`;
            statusBadge.textContent = status;

            statusCell.appendChild(statusBadge);
            row.appendChild(statusCell);

            const actionCell = document.createElement("td");

            if (status === "Returned") {
                const completed = document.createElement("span");

                completed.className = "returned-label";
                completed.textContent = "Completed";

                actionCell.appendChild(completed);
            } else {
                const button = document.createElement("button");

                button.type = "button";
                button.className = "return-book-btn";
                button.textContent = "Return Book";

                button.addEventListener("click", function () {
                    openReturnModal(record.Borrowing_ID);
                });

                actionCell.appendChild(button);
            }

            row.appendChild(actionCell);
            tableBody.appendChild(row);
        });

        emptyState.hidden = filteredRecords.length !== 0;

        if (recordsCount) {
            recordsCount.textContent =
                `${filteredRecords.length} ${
                    filteredRecords.length === 1 ? "record" : "records"
                }`;
        }

        updateStatistics();
    }

    // =========================================
    // 17. SEARCH AND FILTER
    // =========================================

    searchInput.addEventListener("input", renderRecords);
    statusFilter.addEventListener("change", renderRecords);

    // =========================================
    // 18. RETURN MODAL
    // =========================================

    function openReturnModal(borrowingId) {
        const record = data.borrowings.find(item =>
            Number(item.Borrowing_ID) === Number(borrowingId)
        );

        if (!record) return;

        if (getRecordStatus(record) === "Returned") {
            showToast("This book has already been returned.", "error");
            return;
        }

        const book = getBook(record.Book_ID);
        const bookTitle = book ? book.Title : "this book";

        selectedBorrowingId = borrowingId;

        returnMessage.textContent =
            `Are you sure you want to return "${bookTitle}"?`;

        returnModal.classList.add("show");
        returnModal.setAttribute("aria-hidden", "false");
    }

    function closeReturnModal() {
        returnModal.classList.remove("show");
        returnModal.setAttribute("aria-hidden", "true");

        selectedBorrowingId = null;
    }

    cancelReturn.addEventListener("click", closeReturnModal);

    // =========================================
    // 19. CONFIRM RETURN
    // =========================================

    confirmReturn.addEventListener("click", function () {
        if (selectedBorrowingId === null) return;

        const record = data.borrowings.find(item =>
            Number(item.Borrowing_ID) === Number(selectedBorrowingId)
        );

        if (!record) {
            showToast("Borrowing record not found.", "error");
            closeReturnModal();
            return;
        }

        if (getRecordStatus(record) === "Returned") {
            showToast("This book has already been returned.", "error");
            closeReturnModal();
            return;
        }

        const book = getBook(record.Book_ID);

        if (!book) {
            showToast(
                "Book information not found. Check the Book ID.",
                "error"
            );
            closeReturnModal();
            return;
        }

        const previousReturnDate = record.Return_Date;
        const previousStatus = record.Status;
        const previousCopies = book.Available_Copies;

        record.Return_Date = getToday();
        record.Status = "Returned";

        book.Available_Copies =
            Number(book.Available_Copies) + 1;

        // Save borrowing records first.
        if (!saveBorrowingRecords()) {
            record.Return_Date = previousReturnDate;
            record.Status = previousStatus;
            book.Available_Copies = previousCopies;

            closeReturnModal();
            return;
        }

        // Update Books Management available copies.
        if (!saveSharedBookCopies()) {

            // Roll back the borrowing change if shared book save fails.
            record.Return_Date = previousReturnDate;
            record.Status = previousStatus;
            book.Available_Copies = previousCopies;

            saveBorrowingRecords();

            closeReturnModal();

            showToast(
                "Could not update the book's available copies.",
                "error"
            );

            return;
        }

        closeReturnModal();
        renderRecords();

        showToast("Book returned successfully!", "success");
    });

    // =========================================
    // 20. MOBILE SIDEBAR
    // =========================================

    menuToggle.addEventListener("click", function (event) {
        event.stopPropagation();
        sidebar.classList.toggle("open");
    });

    document.querySelectorAll(".sidebar .nav-link").forEach(link => {
        link.addEventListener("click", function () {
            sidebar.classList.remove("open");
        });
    });

    // =========================================
    // 21. NOTIFICATION DROPDOWN
    // =========================================

    if (notificationBtn && notificationDropdown) {
        notificationBtn.addEventListener("click", function (event) {
            event.stopPropagation();

            const isOpen =
                notificationDropdown.classList.toggle("show");

            profileDropdown?.classList.remove("show");

            notificationBtn.setAttribute(
                "aria-expanded",
                String(isOpen)
            );

            profileBtn?.setAttribute("aria-expanded", "false");

            if (isOpen && notificationDot) {
                notificationDot.style.display = "none";
            }
        });
    }

    // =========================================
    // 22. PROFILE DROPDOWN
    // =========================================

    if (profileBtn && profileDropdown) {
        profileBtn.addEventListener("click", function (event) {
            event.stopPropagation();

            const isOpen = profileDropdown.classList.toggle("show");

            notificationDropdown?.classList.remove("show");

            profileBtn.setAttribute(
                "aria-expanded",
                String(isOpen)
            );

            notificationBtn?.setAttribute("aria-expanded", "false");
        });
    }

    // =========================================
    // 23. CLOSE DROPDOWNS
    // =========================================

    document.addEventListener("click", function (event) {
        if (
            !event.target.closest("#notificationBtn") &&
            !event.target.closest("#notificationDropdown")
        ) {
            notificationDropdown?.classList.remove("show");
            notificationBtn?.setAttribute("aria-expanded", "false");
        }

        if (
            !event.target.closest("#profileBtn") &&
            !event.target.closest("#profileDropdown")
        ) {
            profileDropdown?.classList.remove("show");
            profileBtn?.setAttribute("aria-expanded", "false");
        }
    });

    // =========================================
    // 24. LOGOUT MODAL
    // =========================================

    function openLogoutModal() {
        profileDropdown?.classList.remove("show");
        notificationDropdown?.classList.remove("show");

        logoutModal.classList.add("show");
        logoutModal.setAttribute("aria-hidden", "false");
    }

    function closeLogoutModal() {
        logoutModal.classList.remove("show");
        logoutModal.setAttribute("aria-hidden", "true");
    }

    logoutBtn.addEventListener("click", function (event) {
        event.preventDefault();
        openLogoutModal();
    });

    profileLogout.addEventListener("click", function (event) {
        event.preventDefault();
        openLogoutModal();
    });

    cancelLogout.addEventListener("click", closeLogoutModal);

    confirmLogout.addEventListener("click", function () {
        window.location.href = "../shared/login.html";
    });

    // =========================================
    // 25. CLICK OUTSIDE MODALS
    // =========================================

    returnModal.addEventListener("click", function (event) {
        if (event.target === returnModal) {
            closeReturnModal();
        }
    });

    logoutModal.addEventListener("click", function (event) {
        if (event.target === logoutModal) {
            closeLogoutModal();
        }
    });

    // =========================================
    // 26. ESCAPE KEY
    // =========================================

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            closeReturnModal();
            closeLogoutModal();

            notificationDropdown?.classList.remove("show");
            profileDropdown?.classList.remove("show");

            notificationBtn?.setAttribute("aria-expanded", "false");
            profileBtn?.setAttribute("aria-expanded", "false");

            sidebar.classList.remove("open");
        }
    });

    // =========================================
    // 27. TOAST MESSAGES
    // =========================================

    function showToast(message, type = "success") {
        if (!toastContainer) return;

        const toast = document.createElement("div");

        toast.className = `toast ${type}`;
        toast.textContent = message;

        toastContainer.appendChild(toast);

        setTimeout(function () {
            toast.remove();
        }, 3500);
    }

    // =========================================
    // 28. CURRENT DATE
    // =========================================

    if (currentDate) {
        currentDate.textContent = new Date().toLocaleDateString(
            "en-GB",
            {
                weekday: "short",
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
        );
    }

    // =========================================
    // 29. LISTEN FOR SHARED DATA CHANGES
    // =========================================

    window.addEventListener("storage", function (event) {

        // Listen for changes in borrowing, borrowers and books.
        const relevantKeys = [
            STORAGE_KEY,
            BORROWERS_KEY,
            BOOKS_KEY
        ];

        // event.key === null means localStorage was cleared.
        if (relevantKeys.includes(event.key) || event.key === null) {
            refreshSharedData();
        }
    });

    // Refresh when returning to this browser tab.
    window.addEventListener("focus", refreshSharedData);

    // Refresh when the page is shown again.
    window.addEventListener("pageshow", refreshSharedData);

    // Refresh when the document becomes visible.
    document.addEventListener("visibilitychange", function () {
        if (!document.hidden) {
            refreshSharedData();
        }
    });

    // =========================================
    // 30. INITIAL RENDER
    // =========================================

    renderRecords();

    console.log(
        "Borrowing & Returning loaded with shared books, borrowers and borrowing records."
    );

});

document.addEventListener("DOMContentLoaded", function () {

    // =========================================
    // 1. STORAGE KEYS
    // =========================================

    const STORAGE_KEY = "openShelfBorrowingRecords";
    const BORROWERS_KEY = "openShelfAdminBorrowers";
    const BOOKS_KEY = "openShelfAdminBooks";

    // =========================================
    // 2. DEFAULT DATA
    // =========================================

    const initialBorrowings = [
        {
            Borrowing_ID: 1001,
            User_ID: 1,
            Book_ID: 1,
            Borrowing_Date: "2026-11-20",
            Due_Date: "2026-12-04",
            Return_Date: null,
            Status: "Borrowed"
        },
        {
            Borrowing_ID: 1002,
            User_ID: 2,
            Book_ID: 2,
            Borrowing_Date: "2026-11-10",
            Due_Date: "2026-11-24",
            Return_Date: null,
            Status: "Borrowed"
        },
        {
            Borrowing_ID: 1003,
            User_ID: 3,
            Book_ID: 3,
            Borrowing_Date: "2026-11-05",
            Due_Date: "2026-11-19",
            Return_Date: null,
            Status: "Borrowed"
        },
        {
            Borrowing_ID: 1004,
            User_ID: 4,
            Book_ID: 4,
            Borrowing_Date: "2026-11-15",
            Due_Date: "2026-11-29",
            Return_Date: null,
            Status: "Borrowed"
        },
        {
            Borrowing_ID: 1005,
            User_ID: 5,
            Book_ID: 5,
            Borrowing_Date: "2026-11-01",
            Due_Date: "2026-11-15",
            Return_Date: "2026-11-14",
            Status: "Returned"
        }
    ];

    // =========================================
    // 3. ELEMENTS
    // =========================================

    const getElement = id => document.getElementById(id);

    const sidebar = document.querySelector(".sidebar");
    const menuToggle = getElement("menuToggle");

    const currentDate = getElement("currentDate");

    const notificationBtn = getElement("notificationBtn");
    const notificationDropdown = getElement("notificationDropdown");
    const notificationDot = getElement("notificationDot");

    const profileBtn = getElement("profileBtn");
    const profileDropdown = getElement("profileDropdown");

    const logoutBtn = getElement("logoutBtn");
    const profileLogout = getElement("profileLogout");
    const logoutModal = getElement("logoutModal");
    const cancelLogout = getElement("cancelLogout");
    const confirmLogout = getElement("confirmLogout");

    const returnModal = getElement("returnModal");
    const returnMessage = getElement("returnMessage");
    const cancelReturn = getElement("cancelReturn");
    const confirmReturn = getElement("confirmReturn");

    const tableBody = getElement("borrowingTableBody");
    const searchInput = getElement("recordSearch");
    const statusFilter = getElement("statusFilter");
    const emptyState = getElement("emptyState");

    const totalRecords = getElement("totalRecords");
    const activeRecords = getElement("activeRecords");
    const overdueRecords = getElement("overdueRecords");
    const returnedRecords = getElement("returnedRecords");
    const recordsCount = getElement("recordsCount");

    const toastContainer = getElement("toastContainer");

    // =========================================
    // 4. REQUIRED ELEMENTS
    // =========================================

    const requiredElements = [
        sidebar,
        menuToggle,
        logoutBtn,
        profileLogout,
        logoutModal,
        cancelLogout,
        confirmLogout,
        returnModal,
        cancelReturn,
        confirmReturn,
        tableBody,
        searchInput,
        statusFilter
    ];

    if (requiredElements.some(element => !element)) {
        console.error(
            "Borrowing & Returning: Some HTML elements are missing."
        );
        return;
    }

    // =========================================
    // 5. STORAGE HELPERS
    // =========================================

    function readStorage(key, fallback) {
        try {
            const saved = localStorage.getItem(key);

            return saved !== null
                ? JSON.parse(saved)
                : fallback;

        } catch (error) {
            console.error(`Error reading ${key}:`, error);
            return fallback;
        }
    }

    function writeStorage(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;

        } catch (error) {
            console.error(`Error saving ${key}:`, error);
            return false;
        }
    }

    // =========================================
    // 6. LOAD SHARED BORROWERS
    // =========================================

    function loadSharedBorrowers() {
        const borrowers = readStorage(BORROWERS_KEY, []);

        if (!Array.isArray(borrowers)) return [];

        return borrowers.map((borrower, index) => ({
            User_ID: Number(
                borrower.userId ??
                borrower.User_ID ??
                borrower.idNumber ??
                index + 1
            ),

            Full_Name:
                borrower.name ||
                borrower.Full_Name ||
                borrower.fullName ||
                "Unknown Borrower",

            Email:
                borrower.email ||
                borrower.Email ||
                borrower.Email_Address ||
                borrower.Email_Addres ||
                ""
        }));
    }

    // =========================================
    // 7. LOAD SHARED BOOKS
    // =========================================

    function loadSharedBooks() {
        const books = readStorage(BOOKS_KEY, []);

        if (!Array.isArray(books)) return [];

        return books.map((book, index) => ({
            Book_ID: Number(
                book.id ??
                book.Book_ID ??
                book.bookId ??
                index + 1
            ),

            Title:
                book.title ||
                book.Title ||
                book.bookTitle ||
                "Unknown Book",

            Available_Copies: Number(
                book.availableCopies ??
                book.Available_Copies ??
                0
            ),

            Total_Copies: Number(
                book.totalCopies ??
                book.Total_Copies ??
                book.Total_copies ??
                0
            )
        }));
    }

    // =========================================
    // 8. LOAD BORROWING RECORDS
    // =========================================

    function loadBorrowingRecords() {
        const savedData = readStorage(STORAGE_KEY, null);

        // Support the shared object format.
        if (
            savedData &&
            !Array.isArray(savedData) &&
            Array.isArray(savedData.borrowings)
        ) {
            return savedData.borrowings;
        }

        // Also support a direct array of records.
        if (Array.isArray(savedData)) {
            return savedData;
        }

        return initialBorrowings.map(record => ({ ...record }));
    }

    let data = {
        users: loadSharedBorrowers(),
        books: loadSharedBooks(),
        borrowings: loadBorrowingRecords()
    };

    let selectedBorrowingId = null;

    // =========================================
    // 9. SAVE BORROWING RECORDS
    // =========================================

    function saveBorrowingRecords() {
        const saved = writeStorage(STORAGE_KEY, {
            users: data.users,
            books: data.books,
            borrowings: data.borrowings
        });

        if (!saved) {
            showToast("Unable to save borrowing records.", "error");
        }

        return saved;
    }

    // Save initial records only when no saved records exist.
    if (localStorage.getItem(STORAGE_KEY) === null) {
        saveBorrowingRecords();
    }

    // =========================================
    // 10. SAVE BOOK COPIES TO BOOK MANAGEMENT
    // =========================================

    function saveSharedBookCopies() {
        const sharedBooks = readStorage(BOOKS_KEY, []);

        if (!Array.isArray(sharedBooks)) return false;

        const updatedBooks = sharedBooks.map(book => {

            const sharedBookId =
                book.id ??
                book.Book_ID ??
                book.bookId;

            const borrowingBook = data.books.find(item =>
                Number(item.Book_ID) === Number(sharedBookId)
            );

            if (!borrowingBook) return book;

            const updatedBook = {
                ...book,

                // Keep the field used by Book Management.
                availableCopies: Number(
                    borrowingBook.Available_Copies
                )
            };

            // Also update the database-style field if it exists.
            if (
                Object.prototype.hasOwnProperty.call(
                    book,
                    "Available_Copies"
                )
            ) {
                updatedBook.Available_Copies = Number(
                    borrowingBook.Available_Copies
                );
            }

            return updatedBook;
        });

        return writeStorage(BOOKS_KEY, updatedBooks);
    }

    // =========================================
    // 11. REFRESH SHARED DATA
    // =========================================

    function refreshSharedData() {

        // Reload borrowers.
        data.users = loadSharedBorrowers();

        // Reload books.
        data.books = loadSharedBooks();

        // Reload borrowing records.
        data.borrowings = loadBorrowingRecords();

        // Refresh the page.
        renderRecords();
    }

    // =========================================
    // 12. DATE FUNCTIONS
    // =========================================

    function getToday() {
        const date = new Date();

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    function formatDate(dateString) {
        if (!dateString) return "—";

        const date = new Date(dateString + "T00:00:00");

        if (isNaN(date.getTime())) return "—";

        return date.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }

    function getRecordStatus(record) {
        if (
            record.Return_Date ||
            String(record.Status).toLowerCase() === "returned"
        ) {
            return "Returned";
        }

        if (record.Due_Date < getToday()) {
            return "Overdue";
        }

        return "Borrowed";
    }

    // =========================================
    // 13. GET USER AND BOOK
    // =========================================

    function getBorrower(userId) {
        return data.users.find(user =>
            Number(user.User_ID) === Number(userId)
        );
    }

    function getBook(bookId) {
        return data.books.find(book =>
            Number(book.Book_ID) === Number(bookId)
        );
    }

    // =========================================
    // 14. STATISTICS
    // =========================================

    function updateStatistics() {
        let active = 0;
        let overdue = 0;
        let returned = 0;

        data.borrowings.forEach(record => {
            const status = getRecordStatus(record);

            if (status === "Borrowed") active++;
            if (status === "Overdue") overdue++;
            if (status === "Returned") returned++;
        });

        totalRecords.textContent = data.borrowings.length;
        activeRecords.textContent = active;
        overdueRecords.textContent = overdue;
        returnedRecords.textContent = returned;
    }

    // =========================================
    // 15. CREATE TABLE CELL
    // =========================================

    function createCell(text, className = "") {
        const cell = document.createElement("td");
        cell.textContent = text;

        if (className) {
            cell.className = className;
        }

        return cell;
    }

    // =========================================
    // 16. RENDER TABLE
    // =========================================

    function renderRecords() {
        const searchValue = searchInput.value.trim().toLowerCase();
        const selectedStatus = statusFilter.value;

        const filteredRecords = data.borrowings.filter(record => {
            const borrower = getBorrower(record.User_ID);
            const book = getBook(record.Book_ID);

            const borrowerName = borrower
                ? borrower.Full_Name
                : "Unknown Borrower";

            const bookTitle = book
                ? book.Title
                : "Unknown Book";

            const status = getRecordStatus(record);

            const matchesSearch =
                borrowerName.toLowerCase().includes(searchValue) ||
                bookTitle.toLowerCase().includes(searchValue) ||
                String(record.Borrowing_ID).includes(searchValue);

            const matchesStatus =
                selectedStatus === "all" ||
                selectedStatus === status;

            return matchesSearch && matchesStatus;
        });

        tableBody.innerHTML = "";

        filteredRecords.forEach(record => {
            const borrower = getBorrower(record.User_ID);
            const book = getBook(record.Book_ID);

            const borrowerName = borrower
                ? borrower.Full_Name
                : "Unknown Borrower";

            const bookTitle = book
                ? book.Title
                : "Unknown Book";

            const status = getRecordStatus(record);
            const row = document.createElement("tr");

            row.appendChild(
                createCell(`#${record.Borrowing_ID}`, "borrowing-id")
            );

            row.appendChild(
                createCell(borrowerName, "borrower-name")
            );

            row.appendChild(
                createCell(bookTitle, "book-title")
            );

            row.appendChild(
                createCell(formatDate(record.Borrowing_Date))
            );

            row.appendChild(
                createCell(formatDate(record.Due_Date))
            );

            row.appendChild(
                createCell(formatDate(record.Return_Date))
            );

            const statusCell = document.createElement("td");
            const statusBadge = document.createElement("span");

            statusBadge.className = `status ${status.toLowerCase()}`;
            statusBadge.textContent = status;

            statusCell.appendChild(statusBadge);
            row.appendChild(statusCell);

            const actionCell = document.createElement("td");

            if (status === "Returned") {
                const completed = document.createElement("span");

                completed.className = "returned-label";
                completed.textContent = "Completed";

                actionCell.appendChild(completed);

            } else {
                const button = document.createElement("button");

                button.type = "button";
                button.className = "return-book-btn";
                button.textContent = "Return Book";

                button.addEventListener("click", function () {
                    openReturnModal(record.Borrowing_ID);
                });

                actionCell.appendChild(button);
            }

            row.appendChild(actionCell);
            tableBody.appendChild(row);
        });

        emptyState.hidden = filteredRecords.length !== 0;

        if (recordsCount) {
            recordsCount.textContent =
                `${filteredRecords.length} ${
                    filteredRecords.length === 1 ? "record" : "records"
                }`;
        }

        updateStatistics();
    }

    // =========================================
    // 17. SEARCH AND FILTER
    // =========================================

    searchInput.addEventListener("input", renderRecords);
    statusFilter.addEventListener("change", renderRecords);

    // =========================================
    // 18. RETURN MODAL
    // =========================================

    function openReturnModal(borrowingId) {
        const record = data.borrowings.find(item =>
            Number(item.Borrowing_ID) === Number(borrowingId)
        );

        if (!record) return;

        if (getRecordStatus(record) === "Returned") {
            showToast("This book has already been returned.", "error");
            return;
        }

        const book = getBook(record.Book_ID);
        const bookTitle = book ? book.Title : "this book";

        selectedBorrowingId = borrowingId;

        returnMessage.textContent =
            `Are you sure you want to return "${bookTitle}"?`;

        returnModal.classList.add("show");
        returnModal.setAttribute("aria-hidden", "false");
    }

    function closeReturnModal() {
        returnModal.classList.remove("show");
        returnModal.setAttribute("aria-hidden", "true");

        selectedBorrowingId = null;
    }

    cancelReturn.addEventListener("click", closeReturnModal);

    // =========================================
    // 19. CONFIRM RETURN
    // =========================================

    confirmReturn.addEventListener("click", function () {
        if (selectedBorrowingId === null) return;

        const record = data.borrowings.find(item =>
            Number(item.Borrowing_ID) === Number(selectedBorrowingId)
        );

        if (!record) {
            showToast("Borrowing record not found.", "error");
            closeReturnModal();
            return;
        }

        if (getRecordStatus(record) === "Returned") {
            showToast("This book has already been returned.", "error");
            closeReturnModal();
            return;
        }

        const book = getBook(record.Book_ID);

        if (!book) {
            showToast(
                "Book information not found. Check the Book ID.",
                "error"
            );
            closeReturnModal();
            return;
        }

        const previousReturnDate = record.Return_Date;
        const previousStatus = record.Status;
        const previousCopies = book.Available_Copies;

        record.Return_Date = getToday();
        record.Status = "Returned";

        book.Available_Copies =
            Number(book.Available_Copies) + 1;

        // Save borrowing records first.
        if (!saveBorrowingRecords()) {
            record.Return_Date = previousReturnDate;
            record.Status = previousStatus;
            book.Available_Copies = previousCopies;

            closeReturnModal();
            return;
        }

        // Update Books Management available copies.
        if (!saveSharedBookCopies()) {

            // Roll back the borrowing change if shared book save fails.
            record.Return_Date = previousReturnDate;
            record.Status = previousStatus;
            book.Available_Copies = previousCopies;

            saveBorrowingRecords();

            closeReturnModal();

            showToast(
                "Could not update the book's available copies.",
                "error"
            );

            return;
        }

        closeReturnModal();
        renderRecords();

        showToast("Book returned successfully!", "success");
    });

    // =========================================
    // 20. MOBILE SIDEBAR
    // =========================================

    menuToggle.addEventListener("click", function (event) {
        event.stopPropagation();
        sidebar.classList.toggle("open");
    });

    document.querySelectorAll(".sidebar .nav-link").forEach(link => {
        link.addEventListener("click", function () {
            sidebar.classList.remove("open");
        });
    });

    // =========================================
    // 21. NOTIFICATION DROPDOWN
    // =========================================

    if (notificationBtn && notificationDropdown) {
        notificationBtn.addEventListener("click", function (event) {
            event.stopPropagation();

            const isOpen =
                notificationDropdown.classList.toggle("show");

            profileDropdown?.classList.remove("show");

            notificationBtn.setAttribute(
                "aria-expanded",
                String(isOpen)
            );

            profileBtn?.setAttribute("aria-expanded", "false");

            if (isOpen && notificationDot) {
                notificationDot.style.display = "none";
            }
        });
    }

    // =========================================
    // 22. PROFILE DROPDOWN
    // =========================================

    if (profileBtn && profileDropdown) {
        profileBtn.addEventListener("click", function (event) {
            event.stopPropagation();

            const isOpen = profileDropdown.classList.toggle("show");

            notificationDropdown?.classList.remove("show");

            profileBtn.setAttribute(
                "aria-expanded",
                String(isOpen)
            );

            notificationBtn?.setAttribute("aria-expanded", "false");
        });
    }

    // =========================================
    // 23. CLOSE DROPDOWNS
    // =========================================

    document.addEventListener("click", function (event) {
        if (
            !event.target.closest("#notificationBtn") &&
            !event.target.closest("#notificationDropdown")
        ) {
            notificationDropdown?.classList.remove("show");
            notificationBtn?.setAttribute("aria-expanded", "false");
        }

        if (
            !event.target.closest("#profileBtn") &&
            !event.target.closest("#profileDropdown")
        ) {
            profileDropdown?.classList.remove("show");
            profileBtn?.setAttribute("aria-expanded", "false");
        }
    });

    // =========================================
    // 24. LOGOUT MODAL
    // =========================================

    function openLogoutModal() {
        profileDropdown?.classList.remove("show");
        notificationDropdown?.classList.remove("show");

        logoutModal.classList.add("show");
        logoutModal.setAttribute("aria-hidden", "false");
    }

    function closeLogoutModal() {
        logoutModal.classList.remove("show");
        logoutModal.setAttribute("aria-hidden", "true");
    }

    logoutBtn.addEventListener("click", function (event) {
        event.preventDefault();
        openLogoutModal();
    });

    profileLogout.addEventListener("click", function (event) {
        event.preventDefault();
        openLogoutModal();
    });

    cancelLogout.addEventListener("click", closeLogoutModal);

    confirmLogout.addEventListener("click", function () {
        window.location.href = "../shared/login.html";
    });

    // =========================================
    // 25. CLICK OUTSIDE MODALS
    // =========================================

    returnModal.addEventListener("click", function (event) {
        if (event.target === returnModal) {
            closeReturnModal();
        }
    });

    logoutModal.addEventListener("click", function (event) {
        if (event.target === logoutModal) {
            closeLogoutModal();
        }
    });

    // =========================================
    // 26. ESCAPE KEY
    // =========================================

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            closeReturnModal();
            closeLogoutModal();

            notificationDropdown?.classList.remove("show");
            profileDropdown?.classList.remove("show");

            notificationBtn?.setAttribute("aria-expanded", "false");
            profileBtn?.setAttribute("aria-expanded", "false");

            sidebar.classList.remove("open");
        }
    });

    // =========================================
    // 27. TOAST MESSAGES
    // =========================================

    function showToast(message, type = "success") {
        if (!toastContainer) return;

        const toast = document.createElement("div");

        toast.className = `toast ${type}`;
        toast.textContent = message;

        toastContainer.appendChild(toast);

        setTimeout(function () {
            toast.remove();
        }, 3500);
    }

    // =========================================
    // 28. CURRENT DATE
    // =========================================

    if (currentDate) {
        currentDate.textContent = new Date().toLocaleDateString(
            "en-GB",
            {
                weekday: "short",
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
        );
    }

    // =========================================
    // 29. LISTEN FOR SHARED DATA CHANGES
    // =========================================

    window.addEventListener("storage", function (event) {

        const relevantKeys = [
            STORAGE_KEY,
            BORROWERS_KEY,
            BOOKS_KEY
        ];

        // event.key === null means localStorage was cleared.
        if (relevantKeys.includes(event.key) || event.key === null) {
            refreshSharedData();
        }
    });

    // Refresh when returning to this browser tab.
    window.addEventListener("focus", refreshSharedData);

    // Refresh when the page is shown again.
    window.addEventListener("pageshow", refreshSharedData);

    // Refresh when the document becomes visible.
    document.addEventListener("visibilitychange", function () {
        if (!document.hidden) {
            refreshSharedData();
        }
    });

    // =========================================
    // 30. INITIAL RENDER
    // =========================================

    renderRecords();

    console.log(
        "Borrowing & Returning loaded with shared books, borrowers and borrowing records."
    );

});
