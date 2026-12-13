# Prompts

`claude-code-session-2026-12.jsonl` is the Claude Code session log for this project (one JSON object per line):
every prompt, answer and tool call while building the app.

Before committing, it was copied and redacted with a script:

- Exact values from `backend/.env` (MongoDB URI, JWT secret, admin password, admin e-mail) → `[REDACTED]`.
  None of the first three ever appeared; the admin e-mail did.
- Anything shaped like a MongoDB URI with a password, a JWT, a GitHub token, an API key, a Bearer token,
  a Vercel deploy-hook URL or a personal e-mail address → `[REDACTED]`.
- Embedded screenshots → `[screenshot removed]` (to keep the file small).

Left as they are, because they are not real secrets: the public demo password from the README, test-only values
used in the test files (such as `test-secret`), and a throwaway admin that only existed in a local in-memory database.
