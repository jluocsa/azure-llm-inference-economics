# Security Policy

## Reporting a Security or Confidentiality Issue

This repository contains sanitized reference architecture documentation, 100% client-side browser calculators (zero telemetry, zero backend calls; no workload inputs or prompts leave your browser), and MIT-licensed static analysis and telemetry kits.

- **Do not** open a public issue containing proprietary customer details, credentials, subscription GUIDs, or internal URLs.
- Report security issues, accidental confidential strings, or broken sanitization rules through GitHub's private Security Advisory tab for this repository.

## Automated Sanitization Gate

Every pull request and release runs `npm run check:sanitized` (`scripts/check-sanitized.mjs`), verifying that no corporate email addresses, raw tenant/subscription GUIDs, confidentiality banners, or internal package feeds enter source files or lockfiles. Local contributors may additionally maintain a gitignored `.sanitize-local.txt` file for organization-specific denylist screening.
