# OpenShelf – Online Library Management System

## Project Overview

OpenShelf is an online library management system designed to simplify library services for users and administrators.

Users can browse books, search and filter the catalog, view book details, borrow available books, reserve unavailable books, and track their borrowing and reservation history.

Administrators can manage books, borrowers, borrowing requests, reservations, returns, overdue records, and library reports.

## Features

### User Features
- User Registration and Login.
- Browse the Book Catalog.
- Search and Filter Books.
- View Book Details and Availability.
- Borrow Available Books.
- Reserve Unavailable Books.
- View My Borrowed Books.
- Cancel Pending Borrowing Requests.
- View Reservation History.

### Admin Features
- Admin Dashboard.
- Manage Books.
- Manage Borrowers.
- View and Manage Borrowing Requests.
- Approve and Reject Borrowing Requests.
- Manage Book Reservations.
- Approve and Reject Reservations.
- Record Book Returns.
- Track Overdue Books.
- View Dashboard Statistics and Reports.

## Technologies Used

### Frontend
- HTML5
- CSS3
- JavaScript

### Backend
- Python
- Django
- Django REST Framework
- REST APIs

### Database
- SQLite (local development)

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
│   ├── books/
│   ├── borrowing/
│   ├── reservations/
│   ├── accounts/
│   └── reports/
│
├── static/
│   ├── css/
│   ├── js/
│   └── assets/
│
├── templates/
│
├── docs/
│   ├── diagrams/
│   ├── scrum/
│   └── ...
│
├── manage.py
├── requirements.txt
├── Procfile
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites
- Python 3.12 or newer.
- Git.
- Visual Studio Code (recommended).

### 1. Clone the Repository

```bash
git clone https://github.com/esraamostafa02/project1.git
cd project1
```

### 2. Create a Virtual Environment

On Windows PowerShell:

```powershell
python -m venv .venv
```

### 3. Install Dependencies

From the repository root:

```powershell
.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
```

### 4. Apply Database Migrations

```powershell
cd backend
..\.venv\Scripts\python.exe manage.py migrate
```

### 5. Create an Administrator Account

```powershell
..\.venv\Scripts\python.exe manage.py createsuperuser
```

Provide an email address when creating the superuser because the login form uses the account email.

## How to Run the Project

From the `backend` directory:

```powershell
..\.venv\Scripts\python.exe manage.py runserver
```

Open the application at:

http://127.0.0.1:8000/

The Django server serves the frontend pages and backend APIs from the same origin.

Users can register and log in using their accounts. Administrators can log in using the superuser account.

## Load the Book Catalog

After applying migrations, if the books table is empty, run:

```bash
python manage.py load_library_books
```

This command imports the sample book records from the project's library fixture. It stops if books already exist, preserving the existing catalog.

## Connected Features

- Shared pages support registration, login, role-based redirection, and logout.
- Users can browse and search books, view details, submit borrowing requests, reserve unavailable books, and view their borrowing and reservation histories.
- Pending borrowing requests can be cancelled.
- Administrators can manage books, view borrowers, review borrowing requests and reservations, record returns, and view overdue records and dashboard totals.

## Testing

The project includes automated tests and a continuous integration workflow using GitHub Actions.

To run backend tests from the `backend` directory:

```powershell
python manage.py test
python manage.py makemigrations --check --dry-run
```

The integration tests cover page access, session and CSRF handling, role restrictions, borrowing approval and return, and reservation approval.

## CI/CD and Deployment

GitHub Actions runs tests on pushes and pull requests and performs additional production configuration checks.

The repository includes deployment configuration for Heroku. Deployment is opt-in and runs only for a tested commit on the `main` branch.

For deployment instructions, GitHub secrets, and setup details, see:

[Heroku Student Deployment Guide](docs/heroku-students.md)

## Documentation

Project documentation is available in the `docs/` directory, including:

- Software Requirements Specification (SRS).
- Technical Documentation.
- UML Diagrams.
- Scrum Meeting Documentation.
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