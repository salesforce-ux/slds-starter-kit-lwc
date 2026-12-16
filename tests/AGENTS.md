# Tests

- Run `npm run check` before opening or merging a PR. Fix failures first. It runs type checking, lint, Vitest, and the production build.
- Use Vitest unit tests in Node. Skip browser and end-to-end tests. Prefer assertions about outcomes and avoid large snapshots.
- Name the real failure each test would catch. Exercise a flow through public interfaces. Leave what types and lint already guarantee to those checks.
- For a bug, write and run a regression test first. Confirm it fails for the expected reason, then fix the bug and confirm the test passes.
- Keep tests deterministic. Avoid real network requests. Use `vi.useFakeTimers()` for time and fixed seeds for randomness. Mock only dependencies we do not own.
- Fix or delete tests that break on a behavior-preserving refactor. Drop tests that cannot catch a real failure.
