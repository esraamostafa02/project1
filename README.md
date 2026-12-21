

# OpenShelf

## Project Overview

OpenShelf is an online library management system designed to make library services easier for users and administrators.

Users can browse books, search and filter the catalog, view book details, borrow available books, reserve unavailable books, and track their borrowing and reservation history.

Administrators can manage books, borrowers, borrowing and returning operations, reservations, overdue books, fines, and library reports.

## Features

### User Features
- User Registration and Login.
- Browse the Book Catalog.
- Search and Filter Books.
- View Book Details.
- Borrow Available Books.
- Reserve Unavailable Books.
- View My Borrowed Books.
- Cancel Borrowing Requests.
- View Reservation History.

### Admin Features
- Admin Dashboard.
- Manage Books.
- Manage Borrowers.
- Manage Borrowing and Returning Operations.
- Manage Book Reservations.
- Track Overdue Books.
- Manage Fines.
- View Reports and Statistics.
- Export Reports.

## Technologies Used

### Frontend
- HTML5
- CSS3
- JavaScript

### Backend
- Python
- Django
- REST APIs

### Tools
- Git and GitHub
- GitHub Actions
- GitHub Projects
- Visual Studio Code

## Project Structure

```text
OpenShelf/
│
├── .github/
│   └── workflows/
│
├── backend/
│   ├── manage.py
│   └── requirements.txt
│
├── static/
│   ├── css/
│   └── js/
│
├── templates/
│
├── docs/
│
├── .gitignore
└── README.md
```

## Installation and Setup

1. Clone the repository:

```bash
git clone https://github.com/esraamostafa02/project1.git
```

2. Navigate to the backend directory:

```bash
cd project1/backend
```

3. Install the required dependencies:

```bash
pip install -r requirements.txt
```

4. Apply database migrations:

```bash
python manage.py migrate
```

## How to Run the Project

### Run the Backend

From the `backend` directory, execute:

```bash
python manage.py runserver
```

The backend will be available at:

```text
http://127.0.0.1:8000/
```

### Run the Frontend

Open the project in Visual Studio Code and use the Live Server extension to run the frontend pages locally.

## Testing

The project includes a testing and continuous integration workflow using GitHub Actions.

The workflow is used to check the Django backend during development.

## Deployment

OpenShelf is currently running in a local development environment and has not yet been deployed to a production server.

## Documentation

Project documentation is available in the `docs/` directory, including:

- Software Requirements Specification (SRS).
- Technical Documentation.
- UML Diagrams.
- Project Management Documentation.
- Product Backlog.

## Team Members

| Member | Name | Role |
|---|---|---|
| Member 1 | Mayar Ahmed | Admin Frontend Developer |
| Member 2 | Esraa Mostafa | User Frontend Developer |
| Member 3 | Mahmoud Emad | Database Developer |
| Member 4 | Youssef Mohamed | Core Backend Developer |
| Member 5 | Abdallah Ebrahem | Authentication & User Backend Developer |

## Repository

[OpenShelf – GitHub Repository](https://github.com/esraamostafa02/project1)

