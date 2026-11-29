
document.addEventListener("DOMContentLoaded", function () {

    // Get HTML Elements
    const bookImage = document.getElementById("bookImage");
    const bookTitle = document.getElementById("bookTitle");
    const bookAuthor = document.getElementById("bookAuthor");
    const bookCategory = document.getElementById("bookCategory");
    const bookDescription = document.getElementById("bookDescription");
    const bookAvailability = document.getElementById("bookAvailability");
    const borrowButton = document.getElementById("borrowBookBtn");

    // Books Data
    const books = {

        "silent-patient": {
            title: "The Silent Patient",
            author: "Alex Michaelides",
            category: "Fiction",
            description: "A psychological thriller about a woman who stops speaking after a shocking event. The story follows the mystery behind her silence and the truth waiting to be discovered.",
            image: "https://covers.openlibrary.org/b/isbn/9781250301697-L.jpg",
            availability: "Available"
        },

        "brief-history": {
            title: "A Brief History of Time",
            author: "Stephen Hawking",
            category: "Science",
            description: "An introduction to the universe, space, black holes, and the nature of time. This book explores some of the biggest questions about our universe.",
            image: "https://covers.openlibrary.org/b/isbn/9780553380163-L.jpg",
            availability: "Unavailable"
        },

        "atomic-habits": {
            title: "Atomic Habits",
            author: "James Clear",
            category: "Self Development",
            description: "Learn how small daily habits can create remarkable results. This book explains how tiny changes can help build better routines over time.",
            image: "https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg",
            availability: "Available"
        },

        "sapiens": {
            title: "Sapiens",
            author: "Yuval Noah Harari",
            category: "History",
            description: "A journey through the history of humankind, exploring how humans developed and shaped the world throughout history.",
            image: "https://covers.openlibrary.org/b/isbn/9780062316097-L.jpg",
            availability: "Available"
        },

        "little-women": {
            title: "Little Women",
            author: "Louisa May Alcott",
            category: "Fiction",
            description: "The story of four sisters growing up and discovering their paths. A classic novel about family, friendship, dreams, and growing up.",
            image: "https://covers.openlibrary.org/b/isbn/9780147514011-L.jpg",
            availability: "Available"
        },

        "cosmos": {
            title: "Cosmos",
            author: "Carl Sagan",
            category: "Science",
            description: "Explore the wonders of the universe and scientific discovery. This book introduces fascinating ideas about space, science, and our place in the cosmos.",
            image: "https://covers.openlibrary.org/b/isbn/9780345539434-L.jpg",
            availability: "Unavailable"
        }

    };

    // Get Book ID From URL
    const urlParams = new URLSearchParams(window.location.search);
    const bookId = urlParams.get("id");

    // Get Selected Book
    const selectedBook = books[bookId];

    if (selectedBook) {

        // Display Book Information
        bookImage.src = selectedBook.image;
        bookImage.alt = selectedBook.title + " cover";

        bookTitle.textContent = selectedBook.title;
        bookAuthor.textContent = "By " + selectedBook.author;
        bookCategory.textContent = selectedBook.category;
        bookDescription.textContent = selectedBook.description;

        bookAvailability.textContent = selectedBook.availability;

        if (selectedBook.availability === "Available") {

            bookAvailability.className = "available";

            // Show Borrow Button
            borrowButton.style.display = "inline-block";

        } else {

            bookAvailability.className = "unavailable";

            // Hide Borrow Button
            borrowButton.style.display = "none";

        }

        document.title = selectedBook.title + " | OpenShelf";

        // Borrow Button Click
        borrowButton.addEventListener("click", function (event) {

            event.preventDefault();

            if (selectedBook.availability !== "Available") {
                return;
            }

            // Save Selected Book Information
            const borrowBook = {
                id: bookId,
                title: selectedBook.title,
                author: selectedBook.author,
                category: selectedBook.category,
                image: selectedBook.image,
                availability: selectedBook.availability
            };

            sessionStorage.setItem(
                "selectedBorrowBook",
                JSON.stringify(borrowBook)
            );

            // Navigate to Borrow Page
            window.location.href =
                "borrow.html?id=" + encodeURIComponent(bookId);

        });

    } else {

        // Book Not Found
        bookTitle.textContent = "Book Not Found";
        bookAuthor.textContent = "";
        bookCategory.textContent = "";
        bookDescription.textContent = "Sorry, this book could not be found.";

        bookImage.style.display = "none";
        bookAvailability.style.display = "none";
        borrowButton.style.display = "none";

    }

});
