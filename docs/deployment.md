# Deploy OpenShelf to Render

The workflow in `.github/workflows/tests.yml` runs on pushes and pull requests. It runs the Django tests, checks migrations, and verifies production configuration against a temporary PostgreSQL service.

Deployment is disabled until the repository variable is enabled. A deployment runs only after the test job succeeds on `main`. A manual workflow run on `main` can also trigger it.

## 1. Set up Render

1. Create a PostgreSQL database and a Python Web Service in Render. Choose plans appropriate for the team and review their costs and retention before creating resources.
2. Connect the GitHub repository and select `main` as the service branch. Set Render's automatic deploys to **Off** so GitHub Actions controls deployment.
3. Leave the service root at the repository root. Set the build command to

   ```bash
   python -m pip install -r backend/requirements-production.txt && cd backend && python manage.py collectstatic --noinput
   ```

4. Set the start command to

   ```bash
   cd backend && python manage.py migrate --noinput && gunicorn config.wsgi:application --bind 0.0.0.0:$PORT
   ```

   This runs migrations at startup for a single web instance. For multiple instances, move migrations to a separate pre-deploy step.

5. Set these environment variables in Render

   | Variable | Value |
   | --- | --- |
   | `DJANGO_SETTINGS_MODULE` | `config.production` |
   | `SECRET_KEY` | A new, long random secret |
   | `DATABASE_URL` | The internal PostgreSQL connection URL |

   Render supplies `PORT` and `RENDER_EXTERNAL_HOSTNAME`. For a custom domain, also set `DJANGO_ALLOWED_HOSTS` to its hostname and `DJANGO_CSRF_TRUSTED_ORIGINS` to its HTTPS origin. Both accept comma-separated values.

6. Set the health check path to `/healthz/`. Complete the first deployment after these changes are on `main`.
7. Create an admin account using the service shell if available, with `cd backend && python manage.py createsuperuser`. Supply the email used for login. To populate an empty catalog, run `python manage.py load_library_books` from `backend`.

## 2. Enable the GitHub deployment job

1. In Render service settings, copy the **Deploy Hook** URL.
2. In GitHub, open **Settings → Secrets and variables → Actions**. Create the secret `RENDER_DEPLOY_HOOK_URL` with that URL.
3. In the same area, create the repository variable `ENABLE_RENDER_DEPLOY` with value `true`.
4. Open **Actions → CI and deployment → Run workflow**, select `main`, and run it. Later pushes to `main` trigger it automatically.

The hook URL grants deployment access. Keep it in GitHub Secrets and regenerate it in Render if exposed. The workflow passes the tested commit SHA to Render. A successful deploy job confirms the hook was accepted. Check Render's deploy events and health check for the final deployment status.

## 3. Verify

Open the Render service URL, sign in, and check the book catalog. Inspect the GitHub Actions run and Render logs if the deployment fails. The database and secrets stay in Render.

Reference documentation

- [Render Django deployment](https://render.com/docs/deploy-django)
- [Render deploy hooks](https://render.com/docs/deploy-hooks)
- [Render health checks](https://render.com/docs/health-checks)
