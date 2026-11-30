document.addEventListener("DOMContentLoaded", function () {

    const API_URL = "http://10.80.77.156:8000/api/books/";

    const bookImage = document.getElementById("bookImage");
    const bookTitle = document.getElementById("bookTitle");
    const bookAuthor = document.getElementById("bookAuthor");
    const bookCategory = document.getElementById("bookCategory");
    const bookDescription = document.getElementById("bookDescription");
    const bookAvailability = document.getElementById("bookAvailability");
    const borrowButton = document.getElementById("borrowBookBtn");

    const urlParams = new URLSearchParams(window.location.search);
    const bookId = urlParams.get("id");

    async function loadBookDetails() {

        if (!bookId) {
            showBookNotFound();
            return;
        }

        try {
            const response = await fetch(API_URL);

            if (!response.ok) {
                throw new Error("Failed to fetch books");
            }

            const books = await response.json();

            const selectedBook = books.find(
                book => String(book.id) === String(bookId)
            );

            if (!selectedBook) {
                showBookNotFound();
                return;
            }

            displayBook(selectedBook);

        } catch (error) {
            console.error("Error loading book:", error);
            bookTitle.textContent = "Unable to load book";
            bookDescription.textContent =
                "Please check your connection and try again.";
        }
    }

    function displayBook(book) {

        bookImage.src = "../../static/assests/images/library.jpeg";
        bookImage.alt = book.title;

        bookTitle.textContent = book.title;
        bookAuthor.textContent = "By " + book.author;
        bookCategory.textContent = book.category;
        bookDescription.textContent = book.description;

        const available = book.available_copies > 0;

        bookAvailability.textContent = available
            ? `${book.available_copies} copies available`
            : "Not Available";

        bookAvailability.className = available
            ? "available"
            : "unavailable";

        borrowButton.style.display = available
            ? "inline-block"
            : "none";

        document.title = book.title + " | OpenShelf";

        borrowButton.onclick = function (event) {

            event.preventDefault();

            const borrowBook = {
                id: book.id,
                title: book.title,
                author: book.author,
                category: book.category,
                description: book.description,
                available_copies: book.available_copies,
                total_copies: book.total_copies
            };

            sessionStorage.setItem(
                "selectedBorrowBook",
                JSON.stringify(borrowBook)
            );

            window.location.href =
                "borrow.html?id=" + encodeURIComponent(book.id);
        };
    }

    function showBookNotFound() {

        bookTitle.textContent = "Book Not Found";
        bookAuthor.textContent = "";
        bookCategory.textContent = "";
        bookDescription.textContent =
            "Sorry, this book could not be found.";

        bookImage.style.display = "none";
        bookAvailability.style.display = "none";
        borrowButton.style.display = "none";
    }

    loadBookDetails();

});