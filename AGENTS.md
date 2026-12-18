# Agent Instructions`

Repository guide for AI agents and maintainers. `package.json` is the source of
truth for scripts; this file explains how to operate the repository and what
every script does. If a script is added, removed, or changed, update this file
in the same change.

## Repository Rules (non-negotiable)

- Documentation goes into `./workdocs`. Never edit `./README.md` directly: it is
  generated. Edit the files that generate it (`workdocs/Readme.md`,
  `workdocs/readme-md.json`, and the included `workdocs/*.md` sections), then
  regenerate with `npm run docs`.
- Prefer npm scripts over ad-hoc shell commands, especially for building,
  testing, linting, and documenting.
- Build with `npm run build` (development) or `npm run build:prod` (production,
  minified/optimised). Do not invoke `tsc`, `esbuild`, or bundlers directly for
  a normal build.
- Treat `package.json` and `package-lock.json` as managed files. Do not hand-edit
  dependency versions or the lockfile; use npm scripts/npm itself.
- Never commit generated artefacts: `lib/`, `dist/`, `docs/`,
  `workdocs/resources/`, `workdocs/reports/` (except the tracked placeholders and
  configs), or generated diagrams.
- Never commit or print secrets: `.token`, `.npmtoken`, `.dockertoken`,
  `.confluence-token` (also listed in `.aiignore`). Tokens are resolved through
  `decaf utils credentials` or environment variables.
- Use Node.js `>=20` and npm `>=10` (declared in `package.json`; CI uses Node 20
  and the Docker image defaults to Node 24).

## What this repository is

is the enterprise TypeScript template used by decaf-ts
projects. It provides the source layout, build/test/lint tooling, documentation
pipeline, CI/CD callers, Docker setup, and release automation. The demo code in
`src/` exists to prove the template works and is not a product library.

Published entry points are defined in `package.json`: ESM (`lib/esm`), CJS
(`lib/cjs`), and types (`lib/types`). Bundles live in `dist/`.

## Source, style, and tests

- Keep public exports consolidated in `src/index.ts`; group related code into
  clearly named folders.
- One class/interface per file where practical. Shared types belong in a local
  `types.ts`; constants/enums in `constants.ts`; decorators in `decorators.ts`.
- Use explicit file imports within the project; re-export public API from the
  package entry point.
- ESLint and Prettier enforce the house style (two-space indentation, semicolons,
  ES5 trailing commas). `tsconfig.json` is strict (`strict`, `noImplicitAny`,
  `noImplicitOverride`); resolve errors instead of suppressing them.
- Name classes with PascalCase, functions/variables with camelCase, and shared
  constants with SCREAMING_SNAKE_CASE.
- Tests use Jest with `ts-jest`. Test files must match
  `*.test.ts` / `*.spec.ts` under `tests/` (`jest.config.cjs` test regex).
- Jest's `moduleNameMapper` maps the `@workspace` alias to `src/index.ts` by
  default, or to `lib/cjs/index.cjs` / `dist/ts-workspace.cjs` when `TEST_TARGET`
  is `lib` / `dist`. Run a build before testing `lib` or `dist`.
- Prefer real implementations in unit tests; use `tests/integration` for
  cross-module/workflow behaviour that needs mocks or backing services.

Coverage is collected with `workdocs/reports/jest.coverage.config.cjs`, which
extends `jest.config.cjs` and enforces global thresholds: 60% branches, 81%
functions, 79% lines, 77% statements.

## npm scripts

This list is exhaustive for the scripts currently declared in `package.json`.
`workdocs/tutorials/For Developers.md` narrates the same commands; if the two
diverge, `package.json` and this file win.

### Permission markers

- No marker: safe for an agent to run.
- **(USER_AUTH)**: require explicit user permission for that task before running.
- **(FORBIDDEN)**: do not run; ask the user to run it and report back.
- Not mentioned: do not run; ask the user to run it and report back.

### Setup and maintenance

- **`do-install`** — runs
  `NPM_TOKEN=$(cat .npmtoken) npm install`. Use when private registries need the
  token from `.npmtoken`.
- **`update-dependencies`** — discovers installed `@decaf-ts/*`
  packages and runs `npm update @decaf-ts/<package>` for each. Only updates the
  decaf-ts scope, not all dependencies.
- **`update-scripts`** (FORBIDDEN) — runs `npx update-scripts`, downloading the
  latest workflows, configs, and templates from the `ts-workspace` template
  repository. Review the diff afterwards; it can rewrite tracked tooling.
- **`release`** (USER_AUTH) — runs `tag-release` (`tag-release` from
  `@decaf-ts/utils`). It checks the branch, runs release preparation, bumps the
  version, commits, creates/pushes a tag, and optionally publishes to npm/pnpm/
  JSR. Arguments are forwarded after `--`, e.g.
  `npm run release -- patch "DECAF-123 fix login"` or
  `npm run release -- major "DECAF-123 breaking change" --no-ci`. A `-bug`/`-fix`
  suffix bumps patch, `-breaking` bumps major, `-prerelease` bumps prerelease;
  otherwise the default is minor. Requires git and registry credentials (`-no-ci` requires `NPM_TOKEN=$(cat .npmtoken)` and will print a link for me to approve the release and skips the ci.
- **`on-first-run`** (FORBIDDEN) — runs `npx update-scripts --boot` to bootstrap
  a newly created repository from the template.
- **`flash-forward`** (FORBIDDEN) — runs `npx npm-check-updates -u` and then
  `npm run do-install`; upgrades *all* dependencies to their latest versions.
- **`reset`** (FORBIDDEN) — runs `rm -rf * && git checkout . && git pull &&
  npm run do-install`. Restores the working tree to the remote default branch,
  discarding local changes. Highly destructive.

### Build and quality

- **`build`** — runs `build-scripts --dev`. Type-checks and emits development
  builds in `lib/esm`, `lib/cjs`, `lib/types`, and `dist/` (with source maps).
- **`build:prod`** — runs `build-scripts --prod`. Produces optimised,
  minified production bundles and typings.
- **`lint`** — runs `eslint .` using `eslint.config.js`.
- **`lint-fix`** — runs `eslint --fix .` to auto-correct fixable issues.
- **`prepare-pr`** (USER_AUTH) — runs `lint-fix && build:prod && coverage &&
  docs`. Use before opening a pull request; it regenerates reports and
  documentation.
- **`prepare-release`** (USER_AUTH) — runs `lint-fix && build:prod && coverage &&
  test:dist && docs`. Use before a manual release; adds bundle-level tests.

### Tests and coverage

- **`test`** — alias for `test:all`.
- **`test:unit`** — runs Jest against `tests/unit` with `--passWithNoTests
  --detectOpenHandles`.
- **`test:integration`** — runs Jest against `tests/integration` with
  `--passWithNoTests --detectOpenHandles`.
- **`test:all`** — runs every Jest suite under `tests` against the default
  `src` target.
- **`test:dist`** — runs `test:all` twice, first with `TEST_TARGET=lib` and then
  with `TEST_TARGET=dist`. Requires a prior `npm run build`/`build:prod`.
- **`test:circular`** — runs `dpdm -T --no-warning --no-tree ./src/index.ts` to
  detect circular dependencies reachable from the source entry point.
- **`prepare-it-tests`** — meant to boot any necessary infrastructure for integration/e2e testing;
  repositories with integration infrastructure override it to boot that infra.
- **`coverage`** — removes `workdocs/reports/data/*.json`, then runs the full
  suite with `--coverage --config=./workdocs/reports/jest.coverage.config.cjs`.
  Emits coverage under `workdocs/reports/coverage`, JUnit XML under
  `workdocs/reports/junit`, and the HTML test report under
  `workdocs/reports/html`. Fails if coverage falls below the thresholds above.

### Documentation and assets

- **`drawings`** — converts every `workdocs/drawings/*.drawio` file to PNG using
  the `rlespinasse/drawio-export` Docker image and copies the output to
  `workdocs/resources/`. Requires Docker.
- **`uml`** — renders every `workdocs/uml/*.puml` file to PNG with
  `miy4/plantuml` (limit size 8192) and copies the PNGs to
  `workdocs/resources/`. Requires Docker.
- **`docs`** — clears `./docs`, recreates it, and runs `build-scripts --docs`.
  That step installs transient JSDoc tooling (`better-docs`, `taffydb`), compiles
  `README.md` from `workdocs/readme-md.json`, builds the HTML docs with
  `workdocs/jsdocs.json`, copies assets/coverage/test reports/resources/LICENSE
  into `docs/`, and patches README version/size placeholders. Run `coverage`
  first so the report folders exist; run `drawings`/`uml` first if diagram
  sources changed.
- **`publish-docs`** (USER_AUTH) — publishes `workdocs/confluence` Markdown to
  Confluence via the `markdown-confluence` container, resolving the API token
  through `decaf utils credentials`. Requires Docker and Confluence credentials.

### Docker

- **`docker:login`** (USER_AUTH) — logs in to `ghcr.io` with the docker user and
  token resolved through `decaf utils credentials`.
- **`docker:build`** — alias for `docker:build-base`.
- **`docker:build-base`** — builds the base image with BuildKit using the
  `Dockerfile`, passing the npm token as a BuildKit secret. Tags
  `ghcr.io/decaf-ts/ts-workspace:base-<package version>` and `base-latest`.
- **`docker:publish`** (USER_AUTH) — alias for `docker:publish-base`.
- **`docker:publish-base`** (USER_AUTH) — pushes the versioned and `latest` base
  image tags to GHCR.

## Documentation pipeline

1. Put editable prose in `workdocs/` (and tutorials in `workdocs/tutorials/`).
2. Put diagram sources in `workdocs/drawings/` or `workdocs/uml/`.
3. Run `npm run coverage` at least once so report folders exist.
4. Refresh diagrams when needed: `npm run drawings` and/or `npm run uml`
   (Docker required).
5. Run `npm run docs` to regenerate `README.md` and the `docs/` site.
6. Never edit `README.md` or `docs/` by hand; edit the sources and rerun.

Generated reports are written to `workdocs/reports/`:
`coverage/lcov-report/index.html`, `html/test-report.html`, and
`junit/junit-report.xml`.