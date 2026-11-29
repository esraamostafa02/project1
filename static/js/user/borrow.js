
document.addEventListener("DOMContentLoaded", function () {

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

    if (!selectedBook || selectedBook.id !== bookId) {
        message.textContent = "Book information could not be found. Please select a book again.";
        message.className = "borrow-message error";
        confirmButton.disabled = true;
        return;
    }

    // Display selected book information
    image.src = selectedBook.image;
    image.alt = selectedBook.title;

    title.textContent = selectedBook.title;
    author.textContent = "By " + selectedBook.author;
    category.textContent = selectedBook.category;

    status.textContent = selectedBook.availability;
    status.className = "status " +
        (selectedBook.availability === "Available"
            ? "available"
            : "unavailable");

    backButton.href = "bookdetails.html?id=" + encodeURIComponent(bookId);

    // Calculate borrowing dates
    const today = new Date();
    const due = new Date(today);
    due.setDate(due.getDate() + 14);

    const formatDate = function (date) {
        return date.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "long",
            year: "numeric"
        });
    };

    borrowDate.textContent = formatDate(today);
    dueDate.textContent = formatDate(due);

    // Prevent borrowing unavailable books
    if (selectedBook.availability !== "Available") {
        confirmButton.disabled = true;
        message.textContent = "Sorry, this book is currently unavailable.";
        message.className = "borrow-message error";
        return;
    }

    // Confirm borrowing (frontend demonstration only)
    confirmButton.addEventListener("click", function () {

        confirmButton.disabled = true;
        confirmButton.textContent = "Request Submitted";

        message.textContent =
            "Your borrowing request has been submitted successfully!";

        message.className = "borrow-message success";

        sessionStorage.removeItem("selectedBorrowBook");
    });

});
