# Heroku deployment with GitHub Student Developer Pack

Heroku's student offer provides up to $13 in monthly platform credits for 24 months after approval. Heroku requires a credit card for verification. Charges beyond the credit, including third-party add-ons, can be billed to the card. Check the current offer before provisioning resources.

## Activate and configure

1. Apply at https://heroku.com/github-students/signup using your verified student account. Wait for the credit to appear in your personal Heroku account.
2. Create a personal Cedar-generation app. Check current pricing and credit coverage before selecting a dyno and a Heroku Postgres plan. Do not enable paid third-party add-ons. Heroku's Eco plan has a shared monthly hours pool and sleeps when idle.
3. Set these config vars in Heroku Settings. Use a new random secret for `SECRET_KEY`. Heroku Postgres supplies `DATABASE_URL` automatically.

   | Variable | Value |
   | --- | --- |
   | `DJANGO_SETTINGS_MODULE` | `config.production` |
   | `SECRET_KEY` | A new random secret |
   | `DJANGO_ALLOWED_HOSTS` | The app's actual hostname, without `https://` |
   | `DJANGO_CSRF_TRUSTED_ORIGINS` | The app's HTTPS origin |

4. In GitHub Actions secrets, add `HEROKU_API_KEY` using a Heroku credential with deployment access. Keep it out of source control. In repository variables, set `HEROKU_APP_NAME` to the Heroku app name and `ENABLE_HEROKU_DEPLOY` to `true` only after confirming the student credits and resource costs.
5. Merge the deployment changes into `main`. The workflow runs tests and pushes the tested commit to Heroku after they pass. The `production` GitHub environment can be protected with required reviewers.
6. Check Heroku's release logs and open `/healthz/`. Run `python manage.py load_library_books` from `backend` using a Heroku one-off dyno to seed an empty catalog. One-off dynos also consume credits.

The root `manage.py` lets Heroku discover Django's static files during the build. The `Procfile` runs migrations during release and starts Gunicorn from `backend`.
