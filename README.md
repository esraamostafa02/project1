# OpenShelf

## Project Overview

## Features

## Technologies Used

## Project Structure

## Installation and Setup

## How to Run the Project# OpenShelf

## Project Overview

OpenShelf is an Online Library Management System developed to simplify library operations and improve the experience of both library users and administrators.

The system allows users to browse books, search for specific titles, borrow available books, reserve unavailable books, and track their borrowing and reservation history.

Administrators can manage books, borrowers, borrowing operations, reservations, overdue books, fines, and reports through an administration interface.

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
- Books Management.
- Borrowers Management.
- Borrowing and Returning Management.
- Reservation Management.
- Overdue Books Management.
- Fine Management.
- Reports and Statistics.
- Reports Export.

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
│   ├── requirements.txt
│   └── ...
│
├── static/
│   ├── css/
│   ├── js/
│   └── ...
│
├── templates/
│   └── ...
│
├── .gitignore
└── README.md
```

- `backend/`: Contains the Django backend application.
- `static/`: Contains CSS, JavaScript, and other frontend resources.
- `templates/`: Contains HTML templates.
- `.github/workflows/`: Contains GitHub Actions workflow files.

## Installation and Setup

### Prerequisites
- Python 3.12
- Git
- Visual Studio Code

### 1. Clone the Repository

```bash
git clone https://github.com/esraamostafa02/project1.git
```

### 2. Navigate to the Backend Directory

```bash
cd project1/backend
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Apply Database Migrations

```bash
python manage.py migrate
```

## How to Run the Project

Navigate to the backend directory and run:

```bash
python manage.py runserver
```

The Django development server will be available at:

```text
http://127.0.0.1:8000/
```

The frontend can be accessed through the configured frontend development environment.

## Testing

The project includes testing activities to verify backend functionality and system behavior.

GitHub Actions is used to automate checks when changes are pushed or Pull Requests are created.

## Deployment

The project is currently developed and tested in a local development environment.

Deployment information will be added when a production environment is configured.

## Documentation

Project documentation is maintained in the `docs/` directory and includes:

- Software Requirements Specification (SRS).
- Technical Documentation.
- UML Diagrams.
- Testing Documentation.
- Project Management Documentation.
- Product Backlog.

## Team Members

OpenShelf is developed by a team of six members.

Team member names and responsibilities will be listed here.

## Testing

## Deployment

## Documentation

## Team Members
