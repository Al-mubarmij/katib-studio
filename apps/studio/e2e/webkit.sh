#!/usr/bin/env bash
# Playwright's own WebKit launcher (KATIB_E2E_WEBKIT, set in playwright.config.ts), started with
# AppKit's automatic window animations off. Why: the webkit project in playwright.config.ts.
exec "$KATIB_E2E_WEBKIT" "$@" -NSAutomaticWindowAnimationsEnabled NO
