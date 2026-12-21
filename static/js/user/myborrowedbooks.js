
document.addEventListener("DOMContentLoaded", function () {

    // Get HTML elements
    const borrowedGrid = document.getElementById("borrowedGrid");
    const requestCount = document.getElementById("requestCount");
    const noRequestsMessage = document.getElementById("noRequests");

    // Load borrowing requests from localStorage
    function getBorrowingRequests() {

        return JSON.parse(
            localStorage.getItem("borrowingRequests") || "[]"
        );

    }

    // Display all borrowing requests
    function displayBorrowingRequests() {

        const borrowingRequests = getBorrowingRequests();

        // Clear old cards
        borrowedGrid.innerHTML = "";

        // Update request count
        requestCount.textContent =
            borrowingRequests.length +
            (borrowingRequests.length === 1 ? " Request" : " Requests");

        // Show empty message if there are no requests
        if (borrowingRequests.length === 0) {

            noRequestsMessage.style.display = "block";
            return;

        }

        noRequestsMessage.style.display = "none";

        // Create a card for each request
        borrowingRequests.forEach(function (request) {

            const card = document.createElement("article");
            card.className = "borrowed-card";
            card.dataset.status = request.status.toLowerCase();

            // Book cover
            const cover = document.createElement("div");
            cover.className = "book-cover";

            const image = document.createElement("img");
            image.src = request.image ||
                "../../static/assests/images/library.jpeg";
            image.alt = request.title + " cover";

            cover.appendChild(image);

            // Book information
            const info = document.createElement("div");
            info.className = "book-info";

            const title = document.createElement("h3");
            title.textContent = request.title;

            const author = document.createElement("p");
            author.className = "author";
            author.textContent = "By " + request.author;

            const requestDate = document.createElement("p");
            requestDate.className = "request-date";
            requestDate.textContent =
                "Request Date: " + formatDate(request.borrowingDate);

            // Request status
            const status = document.createElement("span");
            status.className =
                "request-status " + request.status.toLowerCase();
            status.textContent = request.status;

            info.appendChild(title);
            info.appendChild(author);
            info.appendChild(requestDate);
            info.appendChild(status);

            // Add cancel button only for pending requests
            if (request.status === "Pending") {

                const cancelButton = document.createElement("button");
                cancelButton.className = "cancel-btn";
                cancelButton.textContent = "Cancel Request";

                cancelButton.addEventListener("click", function () {

                    const confirmCancel = confirm(
                        "Are you sure you want to cancel this borrowing request?"
                    );

                    if (!confirmCancel) {
                        return;
                    }

                    cancelRequest(request.requestId);

                });

                info.appendChild(cancelButton);

            } else {

                const statusMessage = document.createElement("p");
                statusMessage.className = "status-message";

                if (request.status === "Approved") {
                    statusMessage.textContent =
                        "Your borrowing request has been approved.";
                } else {
                    statusMessage.textContent =
                        "This borrowing request was cancelled.";
                }

                info.appendChild(statusMessage);

            }

            card.appendChild(cover);
            card.appendChild(info);

            borrowedGrid.appendChild(card);

        });

    }

    // Cancel a borrowing request
    function cancelRequest(requestId) {

        const borrowingRequests = getBorrowingRequests();

        const updatedRequests = borrowingRequests.map(function (request) {

            if (request.requestId === requestId) {
                request.status = "Cancelled";
            }

            return request;

        });

        localStorage.setItem(
            "borrowingRequests",
            JSON.stringify(updatedRequests)
        );

        // Refresh the displayed requests
        displayBorrowingRequests();

    }

    // Format date
    function formatDate(dateValue) {

        if (!dateValue) {
            return "Not available";
        }

        const date = new Date(dateValue + "T00:00:00");

        return date.toLocaleDateString("en-US", {
            day: "2-digit",
            month: "long",
            year: "numeric"
        });

    }

    // Load requests when the page opens
    displayBorrowingRequests();

});
