document.addEventListener("DOMContentLoaded", function () {

    const API_URL = "http://10.80.77.156:8000/api/borrowing/";
    const USER_ID = 1; // Temporary until Authentication is implemented

    const params = new URLSearchParams(window.location.search);
    const bookId = params.get("id");

    const selectedBook = JSON.parse(
        sessionStorage.getItem("selectedBorrowBook") || "null"
    );

    const image = document.getElementById("borrowBookImage");
    const title = document.getElementById("borrowBookTitle");
    const author = document.getElementById("borrowBookAuthor");
    const category = document.getElementById("borrowBookCategory");
    const status = document.getElementById("borrowBookStatus");

    const borrowDate = document.getElementById("borrowDate");
    const dueDate = document.getElementById("dueDate");

    const confirmButton = document.getElementById("confirmBorrowBtn");
    const message = document.getElementById("borrowMessage");
    const backButton = document.getElementById("backToDetails");

    if (!selectedBook || String(selectedBook.id) !== String(bookId)) {
        message.textContent =
            "Book information could not be found. Please select a book again.";
        message.className = "borrow-message error";
        confirmButton.disabled = true;
        return;
    }

    // Display book information
    image.src = "../../static/assests/images/library.jpeg";
    image.alt = selectedBook.title;

    title.textContent = selectedBook.title;
    author.textContent = "By " + selectedBook.author;
    category.textContent = selectedBook.category;

    const available = Number(selectedBook.available_copies) > 0;

    status.textContent = available
        ? `${selectedBook.available_copies} copies available`
        : "Unavailable";

    status.className = "status " +
        (available ? "available" : "unavailable");

    backButton.href = "bookdetails.html?id=" +
        encodeURIComponent(bookId);

    // Calculate dates
    const today = new Date();
    const due = new Date(today);
    due.setDate(due.getDate() + 14);

    function toISODate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    function formatDate(date) {
        return date.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "long",
            year: "numeric"
        });
    }

    borrowDate.textContent = formatDate(today);
    dueDate.textContent = formatDate(due);

    if (!available) {
        confirmButton.disabled = true;
        message.textContent = "Sorry, this book is currently unavailable.";
        message.className = "borrow-message error";
        return;
    }

    // Send borrowing request to Django
    confirmButton.addEventListener("click", async function () {

        confirmButton.disabled = true;
        confirmButton.textContent = "Processing...";

        message.textContent = "";

        const borrowingData = {
            user: USER_ID,
            book: Number(bookId),
            borrowing_date: toISODate(today),
            due_date: toISODate(due)
        };

        try {
            const response = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(borrowingData)
            });

            const result = await response.json();

            if (!response.ok) {
                const errorMessage =
                    typeof result === "object"
                        ? Object.values(result).flat().join(" ")
                        : "Borrowing request failed.";

                throw new Error(errorMessage);
            }

            message.textContent =
                "Your book has been borrowed successfully!";

            message.className = "borrow-message success";

            confirmButton.textContent = "Borrowed Successfully";

            sessionStorage.removeItem("selectedBorrowBook");

        } catch (error) {

            console.error("Borrowing error:", error);

            message.textContent = error.message;
            message.className = "borrow-message error";

            confirmButton.disabled = false;
            confirmButton.textContent = "Confirm Borrowing";
        }
    });

});