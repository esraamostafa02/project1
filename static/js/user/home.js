// API Configuration
const API_URL = "http://10.80.77.156:8000/api/books/";

// Mobile Navigation
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

menuToggle.addEventListener("click", function () {
    navLinks.classList.toggle("show");
});

// Close menu after clicking a link
const navigationLinks = document.querySelectorAll(".nav-links a");

navigationLinks.forEach(function (link) {
    link.addEventListener("click", function () {
        navLinks.classList.remove("show");
    });
});

// Active Navigation Link
navigationLinks.forEach(function (link) {
    link.addEventListener("click", function () {
        navigationLinks.forEach(function (item) {
            item.classList.remove("active");
        });

        link.classList.add("active");
    });
});

// Current Year in Footer
document.getElementById("currentYear").textContent =
    new Date().getFullYear();

// Load Featured Books from Django API
async function loadFeaturedBooks() {
    const booksContainer = document.querySelector(".books-container");

    booksContainer.innerHTML = "<p>Loading books...</p>";

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to load books.");
        }

        const data = await response.json();

        const books = Array.isArray(data) ? data : data.results;

        if (!books || books.length === 0) {
            booksContainer.innerHTML = "<p>No books available.</p>";
            return;
        }

        // Display the first 3 books
        const featuredBooks = books.slice(0, 3);

        booksContainer.innerHTML = "";

        featuredBooks.forEach(function (book) {
            const card = document.createElement("div");
            card.className = "book-card";

            const img = document.createElement("img");
            img.src = "../../static/assests/images/library.jpeg";
            img.alt = book.title;

            const info = document.createElement("div");
            info.className = "book-info";

            const title = document.createElement("h3");
            title.textContent = book.title;

            const description = document.createElement("p");
            description.textContent =
                book.description || "Discover this book at OpenShelf.";

            const category = document.createElement("span");
            category.className = "book-category";
            category.textContent = book.category;

            info.appendChild(title);
            info.appendChild(description);
            info.appendChild(category);

            card.appendChild(img);
            card.appendChild(info);

            card.style.cursor = "pointer";

            card.addEventListener("click", function () {
                window.location.href =
                    "bookdetails.html?id=" + book.id;
            });

            booksContainer.appendChild(card);
        });

    } catch (error) {
        console.error("Error loading featured books:", error);
        booksContainer.innerHTML =
            "<p>Unable to load books. Please try again later.</p>";
    }
}

loadFeaturedBooks();