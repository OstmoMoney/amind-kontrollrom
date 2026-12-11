---
name: playwright
description: Run a browser test of a web page or web app with Playwright, started on demand through npx. Use when a change must be verified in a real browser (page loads, a flow works, no console errors, a screenshot as evidence). The user installs nothing beforehand.
---

# Browser testing with Playwright

Use this when you need proof from a real browser, not just from reading the code. Everything starts through `npx`, so nothing is installed in advance. It needs Node.js 20 or newer, and network access on the first run. If the download fails, tell the user instead of retrying blindly.

Pick the route: if your host can register MCP servers, use route A (best for exploring a page step by step). With only a shell, use route B (best for a check that can be re-run).

## Route A: Playwright MCP server

Register a stdio server with command `npx` and args `["@playwright/mcp@latest"]`. Useful flags:

- `--headless` runs without a visible window (the default is a visible one).
- `--isolated` keeps the profile in memory, so nothing is saved and parallel runs do not collide.
- `--browser chrome|msedge|firefox|webkit` picks the browser.
- `--output-dir <path>` decides where screenshots and other output files land.

Work in this order:

1. `browser_navigate` to the URL.
2. `browser_snapshot` to read the page as an accessibility tree. Prefer it to screenshots for finding elements.
3. Act with `browser_click`, `browser_type`, `browser_fill_form` and `browser_press_key`; wait with `browser_wait_for`.
4. Collect evidence: `browser_console_messages`, `browser_network_requests`, `browser_take_screenshot`.
5. `browser_close` when done.

## Route B: Playwright Test from the shell

1. Start the app the way the project does and note the local URL.
2. Write one spec file, for example `tests/smoke.spec.ts`, that opens the URL, performs the flow and asserts on visible text or roles.
3. Run `npx playwright test tests/smoke.spec.ts --reporter=line`. If the project lacks `@playwright/test`, add it as a dev dependency first, and say that you did.
4. If Playwright reports a missing browser, run `npx playwright install chromium` once, then re-run.

## Rules

- Test only the user's own app or URLs the user named. Prefer local URLs.
- Never log in with real accounts or type secrets into a page. Do not submit forms that send messages, payments or orders.
- Report what you actually saw: URL, steps, pass or fail, console errors, and the path to each screenshot. A run that did not happen is reported as not run.
- Remove temporary spec files and output you created unless the user wants to keep them.
