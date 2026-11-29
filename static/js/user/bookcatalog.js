document.addEventListener("DOMContentLoaded", function () {

    const searchInput = document.getElementById("searchInput");
    const searchButton = document.getElementById("searchButton");
    const categoryFilter = document.getElementById("categoryFilter");

    const bookCards = document.querySelectorAll(".book-card");
    const noResults = document.getElementById("noResults");
    const bookCount = document.getElementById("bookCount");

    function filterBooks() {

        const searchValue = searchInput.value.toLowerCase().trim();
        const selectedCategory = categoryFilter.value;

        let visibleBooks = 0;

        bookCards.forEach(function (card) {

            const title = card.querySelector("h3").textContent.toLowerCase();
            const author = card.querySelector(".author").textContent.toLowerCase();
            const category = card.dataset.category;

            const matchesSearch =
                title.includes(searchValue) ||
                author.includes(searchValue);

            const matchesCategory =
                selectedCategory === "all" ||
                category === selectedCategory;

            if (matchesSearch && matchesCategory) {
                card.style.display = "";
                visibleBooks++;
            } else {
                card.style.display = "none";
            }

        });

        if (noResults) {
            noResults.style.display = visibleBooks === 0 ? "block" : "none";
        }

        if (bookCount) {
            bookCount.textContent =
                visibleBooks + (visibleBooks === 1 ? " Book" : " Books");
        }

    }

    searchButton.addEventListener("click", filterBooks);

    searchInput.addEventListener("input", filterBooks);

    searchInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            filterBooks();
        }
    });

    categoryFilter.addEventListener("change", filterBooks);

});