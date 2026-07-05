# Security Policy

## Supported Version

This repository currently supports the latest `main` branch.

## Reporting A Vulnerability

Do not open public GitHub issues for security problems.

Use one of these channels instead:

1. Open a private GitHub security advisory for this repository.
2. If that is unavailable, contact the maintainer directly and include:
   - a concise description of the issue
   - reproduction steps
   - impact assessment
   - any suggested remediation

## Secrets And Sensitive Data

- Never commit `.env` files or production credentials.
- Treat API keys, Clerk secrets, database URLs, and webhook URLs as sensitive.
- Sanitize logs, screenshots, and bug reports before sharing publicly.
