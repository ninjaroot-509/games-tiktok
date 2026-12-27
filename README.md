# TikTok Live overlays

Install the pinned dependency tree with `npm ci` on Node.js 24.
Run `npm test` to exercise the Lucky and Sumo suites under `tests/`.
The tests are separate from the live process. `npm start` starts `server.js`;
`npm run dev` restarts it when source files change.

CI runs the tests without launching a live broadcast. Keep channel credentials
outside the repository and use a local fixture for development.
