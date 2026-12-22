# Internal Chatbot

## First-run administrator

The backend does not create public demo accounts. If `backend/data/users.json`
does not exist, it starts without users unless `CORPAI_INITIAL_ADMIN_PASSWORD`
is set in the backend process environment. Set it to a strong, unique password
before the first startup to create the initial administrator account.

Optional first-run settings:

- `CORPAI_INITIAL_ADMIN_ID` (defaults to `ADMIN01`)
- `CORPAI_INITIAL_ADMIN_NAME` (defaults to `System Administrator`)

These settings are only used when the users file does not already exist. Keep
the password in your deployment's secret configuration; do not commit it.
