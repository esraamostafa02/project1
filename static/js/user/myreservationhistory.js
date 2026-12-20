
document.addEventListener("DOMContentLoaded", function () {

    // Get HTML elements
    const reservationGrid = document.getElementById("reservationGrid");
    const reservationCount = document.getElementById("reservationCount");
    const noReservations = document.getElementById("noReservations");

    // Get reservation requests from localStorage
    const reservations = JSON.parse(
        localStorage.getItem("reservationRequests")
    ) || [];

    // Update reservations count
    reservationCount.textContent =
        reservations.length + " Reservations";

    // Check if there are no reservations
    if (reservations.length === 0) {
        noReservations.style.display = "block";
        return;
    }

    // Display reservation cards
    reservations.forEach(function (reservation) {

        // Create reservation card
        const card = document.createElement("div");
        card.classList.add("reservation-card");

        // Get reservation status
        const status = (reservation.status || "Pending").toLowerCase();

        // Create status class
        let statusClass = "pending";

        if (status === "approved") {
            statusClass = "approved";
        } else if (status === "cancelled") {
            statusClass = "cancelled";
        }

        // Set status message
        let statusMessage = "Your reservation is waiting for approval.";

        if (status === "approved") {
            statusMessage = "Your reservation has been approved.";
        } else if (status === "cancelled") {
            statusMessage = "This reservation has been cancelled.";
        }

        // Create book cover
        const cover = document.createElement("div");
        cover.classList.add("book-cover");

        const image = document.createElement("img");
        image.src = reservation.image ||
            "../../static/assests/images/library.jpeg";
        image.alt = reservation.title || "Book Cover";

        cover.appendChild(image);

        // Create reservation information
        const info = document.createElement("div");
        info.classList.add("reservation-info");

        const title = document.createElement("h3");
        title.textContent = reservation.title || "Unknown Book";

        const author = document.createElement("p");
        author.classList.add("author");
        author.textContent = "By " + (reservation.author || "Unknown Author");

        const category = document.createElement("p");
        category.classList.add("author");
        category.textContent = "Category: " +
            (reservation.category || "Not specified");

        const date = document.createElement("p");
        date.classList.add("reservation-date");
        date.textContent = "Reservation Date: " +
            (reservation.reservationDate || "Not available");

        const statusElement = document.createElement("span");
        statusElement.classList.add("reservation-status", statusClass);
        statusElement.textContent = reservation.status || "Pending";

        const message = document.createElement("p");
        message.classList.add("status-message");
        message.textContent = statusMessage;

        // Add information to card
        info.appendChild(title);
        info.appendChild(author);
        info.appendChild(category);
        info.appendChild(date);
        info.appendChild(statusElement);
        info.appendChild(message);

        // Add card elements to the grid
        card.appendChild(cover);
        card.appendChild(info);

        reservationGrid.appendChild(card);
    });

});
