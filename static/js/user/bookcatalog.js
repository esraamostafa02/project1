const API_URL = "http://10.80.77.156:8000/api/books/";

const booksGrid = document.getElementById("booksGrid");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const bookCount = document.getElementById("bookCount");
const noResults = document.getElementById("noResults");

let allBooks = [];

async function loadBooks() {
    booksGrid.innerHTML = "<p>Loading books...</p>";

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to load books");
        }

        allBooks = await response.json();

        populateCategories();
        displayBooks(allBooks);

    } catch (error) {
        console.error("Error loading books:", error);
        booksGrid.innerHTML =
            "<p>Unable to load books. Please try again later.</p>";
        bookCount.textContent = "0 Books";
    }
}

function populateCategories() {
    const categories = [...new Set(
        allBooks.map(book => book.category).filter(Boolean)
    )];

    categoryFilter.innerHTML = '<option value="all">All Categories</option>';

    categories.forEach(category => {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;
        categoryFilter.appendChild(option);
    });
}

function displayBooks(books) {
    booksGrid.innerHTML = "";

    bookCount.textContent = `${books.length} Books`;

    if (books.length === 0) {
        noResults.style.display = "block";
        return;
    }

    noResults.style.display = "none";

    books.forEach(book => {
        const isAvailable = book.available_copies > 0;

        const bookCard = document.createElement("article");
        bookCard.className = "book-card";
        bookCard.dataset.category = book.category || "";

        bookCard.innerHTML = `
            <div class="book-cover">
                <img
                    src="../../static/assests/images/library.jpeg"
                    alt="${escapeHTML(book.title)}"
                >
            </div>

            <div class="book-info">
                <h3>${escapeHTML(book.title)}</h3>

                <p class="author">
                    ${escapeHTML(book.author)}
                </p>

                <p class="description">
                    ${escapeHTML(book.description || "")}
                </p>

                <span class="availability ${isAvailable ? "available" : "unavailable"}">
                    ${isAvailable
                        ? `Available (${book.available_copies})`
                        : "Not Available"}
                </span>

                <a
                    href="bookdetails.html?id=${encodeURIComponent(book.id)}"
                    class="details-btn"
                >
                    View Details
                </a>
            </div>
        `;

        booksGrid.appendChild(bookCard);
    });
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function filterBooks() {
    const searchValue = searchInput.value.toLowerCase().trim();
    const selectedCategory = categoryFilter.value;

    const filteredBooks = allBooks.filter(book => {
        const matchesSearch =
            book.title.toLowerCase().includes(searchValue) ||
            book.author.toLowerCase().includes(searchValue);

        const matchesCategory =
            selectedCategory === "all" ||
            book.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    displayBooks(filteredBooks);
}

searchInput.addEventListener("input", filterBooks);
categoryFilter.addEventListener("change", filterBooks);

loadBooks();