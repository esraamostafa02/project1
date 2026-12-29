# OpenShelf

Django and Django REST Framework provide the API and serve the shared, user and admin pages from one origin.

## Run locally

Use Python 3.12 or newer. From the repository root in PowerShell

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
Set-Location backend
..\.venv\Scripts\python.exe manage.py migrate
..\.venv\Scripts\python.exe manage.py createsuperuser
..\.venv\Scripts\python.exe manage.py runserver
```

Open [http://127.0.0.1:8000/](http://127.0.0.1:8000/). Register a reader account or log in with the superuser account for the admin dashboard. The login form uses the account email, so supply an email when creating the superuser.

The pages use session authentication and CSRF protection. Open them through Django so the browser receives the session and CSRF cookies. Book data is stored in the local SQLite database.

## Load the shared book catalog

After migrating, run the following from `backend` if the books table is empty

```bash
python manage.py load_library_books
```

The command imports `books/fixtures/library_books.json`, containing 50 book records and their original copy counts. It stops if any books already exist, preserving the existing catalog. The fixture contains no user accounts or borrowing and reservation records.

If you use the portable Python provided in the local workspace, replace `python` with its executable path.

## Connected features

- Shared pages register, log in and redirect by role, and log out.
- Readers browse and search books, view details, request borrowing or reserve unavailable books, and view their borrowing and reservation histories. Pending borrowing requests can be cancelled.
- Admins manage books, view borrowers and their details, review and approve borrowing requests and reservations, record returns, and view overdue records and dashboard totals.

The existing reservation API supports pending and approved statuses. Other reservation status changes are unavailable in this integration.

## Tests

From `backend` with the virtual environment activated, run

```powershell
python manage.py test
python manage.py makemigrations --check --dry-run
```

The integration tests cover page access, session and CSRF handling, role restrictions, borrowing approval and return, and reservation approval.

## CI/CD and deployment

GitHub Actions runs tests on pushes and pull requests, then checks production settings, migrations and static files against PostgreSQL. Heroku deployment is opt-in and runs only for the tested `main` commit.

See [the Heroku student deployment guide](docs/heroku-students.md) for setup, GitHub secrets and the first deployment.
