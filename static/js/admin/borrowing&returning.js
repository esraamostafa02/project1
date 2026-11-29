
document.addEventListener("DOMContentLoaded", function () {

    // =========================================
    // 1. DEMO DATA
    // =========================================

    const STORAGE_KEY = "openShelfBorrowingRecords";

    const initialData = {
        users: [
            { User_ID: 1, Full_Name: "Ahmed Mohamed" },
            { User_ID: 2, Full_Name: "Sara Ali" },
            { User_ID: 3, Full_Name: "Omar Hassan" },
            { User_ID: 4, Full_Name: "Mariam Ahmed" },
            { User_ID: 5, Full_Name: "Youssef Khaled" }
        ],

        books: [
            { Book_ID: 1, Title: "Atomic Habits", Available_Copies: 4 },
            { Book_ID: 2, Title: "The Alchemist", Available_Copies: 2 },
            { Book_ID: 3, Title: "Rich Dad Poor Dad", Available_Copies: 3 },
            { Book_ID: 4, Title: "Clean Code", Available_Copies: 1 },
            { Book_ID: 5, Title: "The Psychology of Money", Available_Copies: 5 }
        ],

        borrowings: [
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
        ]
    };


    // =========================================
    // 2. ELEMENTS
    // =========================================

    const getElement = (id) => document.getElementById(id);

    const sidebar = getElement("sidebar");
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
    // 3. CHECK REQUIRED ELEMENTS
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
            "Borrowing & Returning: Some HTML elements are missing. Check element IDs."
        );
        return;
    }


    // =========================================
    // 4. LOAD DATA
    // =========================================

    function loadData() {

        try {

            const savedData = localStorage.getItem(STORAGE_KEY);

            if (savedData) {

                const parsedData = JSON.parse(savedData);

                if (
                    parsedData &&
                    Array.isArray(parsedData.users) &&
                    Array.isArray(parsedData.books) &&
                    Array.isArray(parsedData.borrowings)
                ) {
                    return parsedData;
                }
            }

        } catch (error) {

            console.error("Loading data error:", error);

        }

        return JSON.parse(JSON.stringify(initialData));
    }

    let data = loadData();

    let selectedBorrowingId = null;


    // =========================================
    // 5. SAVE DATA
    // =========================================

    function saveData() {

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(data)
            );

            return true;

        } catch (error) {

            console.error("Saving data error:", error);

            showToast(
                "Unable to save changes in this browser.",
                "error"
            );

            return false;
        }
    }


    // =========================================
    // 6. DATE FUNCTIONS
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
    // 7. GET USER AND BOOK
    // =========================================

    function getBorrower(userId) {

        return data.users.find(user => {
            return user.User_ID === userId;
        });
    }


    function getBook(bookId) {

        return data.books.find(book => {
            return book.Book_ID === bookId;
        });
    }


    // =========================================
    // 8. STATISTICS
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

        if (totalRecords) {
            totalRecords.textContent = data.borrowings.length;
        }

        if (activeRecords) {
            activeRecords.textContent = active;
        }

        if (overdueRecords) {
            overdueRecords.textContent = overdue;
        }

        if (returnedRecords) {
            returnedRecords.textContent = returned;
        }
    }


    // =========================================
    // 9. CREATE TABLE CELL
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
    // 10. RENDER TABLE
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


            // Borrowing ID
            row.appendChild(
                createCell(`#${record.Borrowing_ID}`, "borrowing-id")
            );


            // Borrower
            row.appendChild(
                createCell(borrowerName, "borrower-name")
            );


            // Book
            row.appendChild(
                createCell(bookTitle, "book-title")
            );


            // Borrowing Date
            row.appendChild(
                createCell(formatDate(record.Borrowing_Date))
            );


            // Due Date
            row.appendChild(
                createCell(formatDate(record.Due_Date))
            );


            // Return Date
            row.appendChild(
                createCell(formatDate(record.Return_Date))
            );


            // Status
            const statusCell = document.createElement("td");

            const statusBadge = document.createElement("span");

            statusBadge.className = `status ${status.toLowerCase()}`;
            statusBadge.textContent = status;

            statusCell.appendChild(statusBadge);

            row.appendChild(statusCell);


            // Action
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


        if (emptyState) {
            emptyState.hidden = filteredRecords.length !== 0;
        }

        if (recordsCount) {

            recordsCount.textContent =
                `${filteredRecords.length} ${
                    filteredRecords.length === 1 ? "record" : "records"
                }`;

        }

        updateStatistics();
    }


    // =========================================
    // 11. SEARCH
    // =========================================

    searchInput.addEventListener("input", function () {

        renderRecords();

    });


    // =========================================
    // 12. STATUS FILTER
    // =========================================

    statusFilter.addEventListener("change", function () {

        renderRecords();

    });


    // =========================================
    // 13. RETURN MODAL
    // =========================================

    function openReturnModal(borrowingId) {

        const record = data.borrowings.find(item => {
            return item.Borrowing_ID === borrowingId;
        });

        if (!record) return;

        if (getRecordStatus(record) === "Returned") {

            showToast("This book has already been returned.", "error");

            return;
        }

        const book = getBook(record.Book_ID);

        const bookTitle = book
            ? book.Title
            : "this book";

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


    cancelReturn.addEventListener("click", function () {

        closeReturnModal();

    });


    // =========================================
    // 14. CONFIRM RETURN
    // =========================================

    confirmReturn.addEventListener("click", function () {

        if (selectedBorrowingId === null) return;

        const record = data.borrowings.find(item => {
            return item.Borrowing_ID === selectedBorrowingId;
        });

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

            showToast("Book information not found.", "error");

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

        if (!saveData()) {

            record.Return_Date = previousReturnDate;
            record.Status = previousStatus;
            book.Available_Copies = previousCopies;

            closeReturnModal();

            return;
        }

        closeReturnModal();

        renderRecords();

        showToast("Book returned successfully!", "success");

    });


    // =========================================
    // 15. SIDEBAR MOBILE MENU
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
    // 16. NOTIFICATION DROPDOWN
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
    // 17. PROFILE DROPDOWN
    // =========================================

    if (profileBtn && profileDropdown) {

        profileBtn.addEventListener("click", function (event) {

            event.stopPropagation();

            const isOpen =
                profileDropdown.classList.toggle("show");

            notificationDropdown?.classList.remove("show");

            profileBtn.setAttribute(
                "aria-expanded",
                String(isOpen)
            );

            notificationBtn?.setAttribute("aria-expanded", "false");

        });

    }


    // =========================================
    // 18. CLOSE DROPDOWNS OUTSIDE
    // =========================================

    document.addEventListener("click", function (event) {

        if (!event.target.closest(".dropdown-wrapper")) {

            notificationDropdown?.classList.remove("show");

            profileDropdown?.classList.remove("show");

            notificationBtn?.setAttribute("aria-expanded", "false");

            profileBtn?.setAttribute("aria-expanded", "false");

        }

    });


    // =========================================
    // 19. LOGOUT MODAL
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


    // Sidebar Logout
    logoutBtn.addEventListener("click", function (event) {

        event.preventDefault();

        openLogoutModal();

    });


    // Profile Logout
    profileLogout.addEventListener("click", function (event) {

        event.preventDefault();

        openLogoutModal();

    });


    // Cancel Logout
    cancelLogout.addEventListener("click", function () {

        closeLogoutModal();

    });


    // Confirm Logout
    confirmLogout.addEventListener("click", function () {

        window.location.href = "../shared/login.html";

    });


    // =========================================
    // 20. CLICK OUTSIDE MODALS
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
    // 21. ESCAPE KEY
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
    // 22. TOAST MESSAGES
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
    // 23. CURRENT DATE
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
    // 24. INITIAL RENDER
    // =========================================

    renderRecords();

    console.log("Borrowing & Returning JavaScript loaded successfully.");

});
