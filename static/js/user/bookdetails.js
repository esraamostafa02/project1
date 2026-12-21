
document.addEventListener("DOMContentLoaded", function () {

    const API_URL = "http://10.80.77.156:8000/api/books/";

    // Get HTML elements
    const bookImage = document.getElementById("bookImage");
    const bookTitle = document.getElementById("bookTitle");
    const bookAuthor = document.getElementById("bookAuthor");
    const bookCategory = document.getElementById("bookCategory");
    const bookDescription = document.getElementById("bookDescription");
    const bookAvailability = document.getElementById("bookAvailability");

    const borrowButton = document.getElementById("borrowBookBtn");
    const reserveButton = document.getElementById("reserveBookBtn");

    // Get book ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    const bookId = urlParams.get("id");

    // Load book details
    async function loadBookDetails() {

        if (!bookId) {
            showBookNotFound();
            return;
        }

        let books = [];

        try {
            const response = await fetch(API_URL);

            if (!response.ok) {
                throw new Error("Failed to fetch books");
            }

            const data = await response.json();

            books = Array.isArray(data) ? data : data.results;

            console.log("Loaded books from Backend");

        } catch (error) {

            console.warn("Backend is unavailable. Using demo books.");

            books = demoBooks;
        }

        const selectedBook = books.find(
            book => String(book.id) === String(bookId)
        );

        if (!selectedBook) {
            showBookNotFound();
            return;
        }

        displayBook(selectedBook);
    }

    // Display book information
    function displayBook(book) {

        bookImage.src = "../../static/assests/images/library.jpeg";
        bookImage.alt = book.title;
        bookImage.style.display = "block";

        bookTitle.textContent = book.title;
        bookAuthor.textContent = "By " + book.author;
        bookCategory.textContent = book.category;
        bookDescription.textContent = book.description || "";

        const available = Number(book.available_copies) > 0;

        // Display availability
        bookAvailability.textContent = available
            ? `${book.available_copies} copies available`
            : "Not Available";

        bookAvailability.className = available
            ? "available"
            : "unavailable";

        bookAvailability.style.display = "inline";

        // Show the correct button
        borrowButton.style.display = available
            ? "inline-block"
            : "none";

        reserveButton.style.display = available
            ? "none"
            : "inline-block";
        borrowButton.style.display = available
            ? "inline-block"
            : "none";

        reserveButton.style.display = available
            ? "none"
            : "inline-block";

        document.title = book.title + " | OpenShelf";

        // Borrow button functionality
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

        // Reservation button functionality
        reserveButton.onclick = function () {

            const reservationRequests = JSON.parse(
                localStorage.getItem("reservationRequests") || "[]"
            );

            // Check for an existing pending reservation
            const existingRequest = reservationRequests.find(
                request =>
                    String(request.bookId) === String(book.id) &&
                    request.status === "Pending"
            );

            if (existingRequest) {
                alert("You already have a pending reservation for this book.");
                return;
            }

            // Create a new reservation request
            const reservationRequest = {

                reservationId: Date.now(),
                bookId: book.id,
                title: book.title,
                author: book.author,
                category: book.category,

                image: "../../static/assests/images/library.jpeg",

                reservationDate: new Date().toISOString().split("T")[0],

                status: "Pending"
            };

            // Save the reservation request
            reservationRequests.push(reservationRequest);

            localStorage.setItem(
                "reservationRequests",
                JSON.stringify(reservationRequests)
            );

            alert("Your reservation request has been submitted successfully!");

            reserveButton.textContent = "Reservation Submitted";
            reserveButton.disabled = true;
        };
    }

    // Display message if book is not found
    function showBookNotFound() {

        bookTitle.textContent = "Book Not Found";
        bookAuthor.textContent = "";
        bookCategory.textContent = "";
        bookDescription.textContent =
            "Sorry, this book could not be found.";

        bookImage.style.display = "none";
        bookAvailability.style.display = "none";

        borrowButton.style.display = "none";
        reserveButton.style.display = "none";
    }

    // Start loading book details
    loadBookDetails();

});
