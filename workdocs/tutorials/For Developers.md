## **_Initial Setup_**

#### If you use GitHub

create a new project using this one as a template (`decaf-ts/ts-workspace`).

clone it `git clone <project>` and navigate to the root folder `cd <project>`

enroll your access token once via `decaf utils credentials setup` (stored in the OS keychain with env-var fallback - never inside the repository).

run `npm run set-git-auth` to register the OS-native git credential helper (`decaf utils credentials git-helper`).

#### If your project has private dependencies or publishes to private npm registries, create an `.npmrc` containing:

```text
@<scope1>:registry=https://<ADDRESS>.com/api/v4/packages/npm/
@<scope2>:registry=https://<ADDRESS>.<DOMAIN>.com/api/v4/packages/npm/
//<ADDRESS>.<DOMAIN>.com/:_authToken=${TOKEN}
//<ADDRESS>.<DOMAIN>.com/api/v4/groups/<GROUP_ID>/packages/npm/:_authToken=${TOKEN}
//<ADDRESS>.<DOMAIN>.com/api/v4/projects/<PROJECT_ID>/packages/npm/:_authToken=${TOKEN}
```

Changing:

- `<ADDRESS>` to `gitlab` or `github` (or other);
- `<DOMAIN>` to your domain if any (if you are using plain gitlab or GitHub, remove `<DOMAIN>` and the extra dot);
- `<GROUP_ID>` to your project's group id (if any). otherwise remove this line
- `<PROJECT_ID>` to your project's id

### Installation

Run `npm install` (or `npm run do-install` if you have private dependencies - it sets `NPM_TOKEN` from `.npmtoken` and runs `npm install`):

Install with Node.js `>=20` and npm `>=10` (declared in `package.json`). For a brand-new repo created from the template, `npm run on-first-run` runs `npx update-scripts --boot` to pull the latest template tooling. Review the diff it produces.

### Scripts

`package.json` is the source of truth for the runnable scripts; `AGENTS.md` documents every one. The main entry points:

#### Setup and Maintenance

- `do-install` – `NPM_TOKEN=$(cat .npmtoken) npm install`; use when private registries need the token from `.npmtoken`.
- `update-dependencies` – updates installed `@decaf-ts/*` packages to their latest versions only.
- `update-scripts` – downloads the latest GitHub workflows, configs, and templates from the `ts-workspace` template repository (`npx update-scripts`).
- `on-first-run` – bootstraps a new repository from the template via `npx update-scripts --boot`.
- `set-git-auth` – registers the OS-native git credential helper via `decaf utils credentials git-helper`; run once per repository.
- `flash-forward` – bumps every dependency to the latest version via `npm-check-updates` and re-installs.
- `reset` – restores the repository to the default branch (wipes the working tree and re-installs); use with care.
- `release` – runs `tag-release` from `@decaf-ts/utils` (branch check, release preparation, version bump, commit, tag push, optional publish). Release message suffixes select the bump: `-bug`/`-fix` patch, `-breaking` major, `-prerelease` prerelease, otherwise minor.

#### Build and Quality

- `build` – runs `build-scripts --dev` to type-check and emit development builds in `lib` and `dist`.
- `build:prod` – runs `build-scripts --prod` to generate optimized production bundles and typings.
- `lint` – executes ESLint (`eslint.config.js`) across the repository.
- `lint-fix` – runs ESLint with `--fix` to automatically resolve issues when possible.
- `prepare-pr` – `lint-fix && build:prod && coverage && docs`; run before opening a pull request.
- `prepare-release` – `lint-fix && build:prod && coverage && test:dist && docs`; run before a manual release.

#### Tests and Coverage

- `test` – alias for `test:all`.
- `test:unit` – Jest scoped to `tests/unit` (`--passWithNoTests --detectOpenHandles`).
- `test:integration` – Jest scoped to `tests/integration`.
- `test:all` – every Jest suite under `tests`.
- `test:dist` – runs `test:all` twice, once with `TEST_TARGET=lib` and once with `TEST_TARGET=dist` (build first).
- `test:circular` – checks for circular dependencies with `dpdm` from `src/index.ts`.
- `coverage` – removes prior coverage data, runs `test:all --coverage` with `workdocs/reports/jest.coverage.config.cjs` to emit coverage, JUnit, and HTML reports under `workdocs/reports`.
- `prepare-it-tests` – no-op hook called by shared CI workflows before test/coverage runs; override it in repos whose integration tests need backend infrastructure.

#### Repository AI Automation (via Codex)

- `repo:init` – launches the Codex repository initialization workflow (`./.codex/prompts/repo-setup.md`).
- `repo:setup` – runs the general setup Codex flow using the prompts in `.codex/prompts`.
- `repo:doc` – refreshes documentation via the Codex documentation prompts.
- `repo:tests` – generates or updates tests through the Codex testing flow.
- `repo:readme` – regenerates the README with the Codex readme prompt.
- `repo:pr` – sequentially executes `repo:doc`, `repo:tests`, and `repo:readme`.

#### Documentation Assets

- `drawings` – converts every Draw.io file under `workdocs/drawings` into PNG assets and copies them into `workdocs/resources` (Docker required).
- `uml` – renders each PlantUML diagram found in `workdocs/uml` to PNG and copies the result to `workdocs/resources` (Docker required).
- `docs` – clears the `docs` folder, then runs `build-scripts --docs` to compile the README from `workdocs/` and build the HTML docs.
- `publish-docs` – publishes the Markdown content under `workdocs/confluence` to Confluence through the official `markdown-confluence` container, resolving `ATLASSIAN_API_TOKEN` via `decaf utils credentials get --name confluence`.

#### Docker

- `docker:login` – authenticates against `ghcr.io` using docker credentials resolved via `decaf utils credentials`.
- `docker:build` – convenience alias that delegates to `docker:build-base`.
- `docker:build-base` – builds the base container image with BuildKit using the version from `package.json` and the npm token as a build secret.
- `docker:publish` – convenience alias that delegates to `docker:publish-base`.
- `docker:publish-base` – pushes the versioned and `latest` Docker images to the GHCR registry.

## Linting

This repo comes with eslint + prettier preconfigured to the default standards.

Please configure your IDE to recognize these files and perform automatic validation and fixes on save:
 - Webstorm:
   - eslint recommended setup preconfigured under `.idea/jsLinters/eslint.xml`
   - prettier recommended setup preconfigured under `.idea/prettier.xml`
 - VSCode(ium):
   - eslint recommended setup preconfigured under `.vscode/settings.json`
   - prettier recommended setup preconfigured under `.vscode/settings.json`

## Testing

Preconfigured Jest + `ts-jest` testing (`jest.config.cjs`):

- `npm run test` – alias for `test:all`.
- `npm run test:unit` – executes unit tests under `tests/unit`.
- `npm run test:integration` – executes integration tests under `tests/integration`.
- `npm run test:dist` – re-runs the suite against the compiled `lib` and `dist` outputs after a build.
- `npm run test:circular` – checks for circular dependencies.
- `npm run coverage` – stores coverage, JUnit, and HTML test reports under `workdocs/reports` using `workdocs/reports/jest.coverage.config.cjs`, which enforces the coverage thresholds.
- `TEST_TARGET` (`src` default, or `lib`/`dist`) selects which entry point `jest.config.cjs` maps `@workspace` to.
- Ignores `cli.ts` from coverage since that is an executable file.
- Test files must match `*.test.ts` / `*.spec.ts` under `tests/`.

## Documentation

The repository proposes a way to generate documentation that while still not ideal, produces very consistent results.

There are 3 steps in generating the documentation (automated in CI):

- `npm run drawings` - generates png files from each drawing in the `workdocs/drawings` folder and moves them to the `workdocs/resources` folder (requires Docker);
- `npm run uml` - generates png files from each PlantUML diagram in the `workdocs/uml` folder and moves them to the `workdocs/resources` folder (requires Docker);
- `npm run docs` - (run after `npm run coverage` to include test results and coverage) clears and rebuilds `./docs`:
  - compiles the Readme file via md compile:
    - enables keeping separate files for sections that are then joined into a single file;
    - Allows keeping specific files in the jsdoc tutorial folder so they show up on their own menu;
  - compiles the documentation from the source code using jsdoc:
    - uses the better docs template with the category and component plugins
    - uses the mermaid jsdoc plugin to imbue uml diagrams in the docs
    - includes a nav link to the test coverage results;
  - copies the compiled jsdoc and markdown to `docs`;
  - copies the `workdocs/{drawings,uml,assets,resources}` to `docs`.

The produced `docs` folder contains the resulting documentation. Never edit `README.md`, `docs/`, `lib/`, or `dist/` by hand; edit `workdocs/` sources and rerun `npm run docs`.

## Continuous Integration/Deployment

While the implementation for gitlab and GitHub are not perfectly matched, they are perfectly usable.

The template comes with CI/CD callers for:

- GitLab (`.gitlab-ci.yml`, with caching for performance):
  - stages:
    - dependencies: installs dependencies (on `package-lock.json` changes, caches node modules);
    - build: builds the code (on `src/*` changes, caches `lib` and `dist`);
    - test: tests the code (on `src/*`, `test/*` changes, caches `workdocs/{resources,badges,coverage}`);
    - deploy: deploys to package registry on a tag (public|private), deploys docker image to docker registry (private), deploys documentation to repository pages.
- GitHub (`.github/workflows/`): most files are thin callers of reusable workflows in `decaf-ts/reusable-actions` pinned at `@master`:
  - `jest-coverage.yaml` (`CI`) – the single PR check: `npm ci` → `build:prod` → `coverage` → coverage report;
  - `release-on-merge-pr.yml` – on merged PR: bumps version, commits, pushes the tag;
  - `release-on-tag.yaml` – on tag push: Trivy + Snyk release gates, then build/test/coverage/docs and the GitHub Release;
  - `publish-on-release.yaml` – on `release: published`: restores cached artifacts, deploys docs, and runs `npm publish --provenance` with OIDC trusted publishing. Keep this caller filename unchanged (npm trusted publishing validates the calling workflow name);
  - `codeql-analysis.yml`, `snyk-analysis.yaml`, `trivy-scan.yml`, `docker-publish.yml`, `renovate.yml`, `auto-merge-renovate.yml` – security, Docker, and dependency automation;
  - `bug-in-progress-workflow.yml`, `bug-pull-request-workflow.yml` – Jira bug lifecycle automation.
  - Requires Variables/Secrets used by the reusable workflows (`NPM_TOKEN`, `GH_PAT`/`GH_TOKEN`, `CONSECUTIVE_ACTION_TRIGGER`, `SNYK_TOKEN`).
  - CI Pages Setup:
    - Enable Pages via a GitHub action: ![pages-via-action](../assets/gh-pages-by-action.png)
    - Secure Workflows via GitHub action: ![secure-workflows](../assets/gh-allow-workflows.png)
    - Allow GitHub pages via GitHub action for tags: ![environment-rules](../assets/gh-environment-rules.png)

### Releases

This repository automates releases in the following manner:

- run `npm run release -- <tag> "<message>"` (wraps `tag-release` from `@decaf-ts/utils`; arguments are optional):
  - if arguments are missing, you will be prompted for them;
  - it runs `prepare-release` to ensure documentation, tests, coverage, and dist tests are up to date;
  - it commits all changes if needed and creates and pushes the new tag;
- `-no-ci` in the message skips CI-triggered publishing and prints a release approval link; otherwise CI handles publishing via `release-on-tag.yaml` + `publish-on-release.yaml`.

If publishing to a private repo's npm registry, make sure you add to your `package.json`:

```json
{
  "publishConfig": {
    "<SCOPE>:registry": " https://<REGISTRY>/api/v4/projects/<PROJECT_ID>/packages/npm/"
  }
}
```

### Publishing

Publishing is handled automatically by GitHub/GitLab when a tag is pushed (see the reusable workflows above). npm publishing runs in `publish-on-release.yaml` with OIDC trusted publishing via the repository's own caller workflow; keep the caller filename `publish-on-release.yaml`.

When `-no-ci` was used, you can publish manually with `npm publish` after configuring `npmrc`/`package.json` and resolving any special tokens via `decaf utils credentials`.

### AI / Codex

This repository is intended to be driven by Codex using prompts under `./.codex/prompts` (referenced by the `repo:*` npm scripts: `repo-setup.md`, `doc.md`, `bulk-docs.md`, `bulk-tests.md`, `update-readme.md`).

> **Known issue:** this template checkout does not currently include a `.codex/` directory (or a `sync-codex` npm script); the `repo:*` scripts will fail until `.codex/prompts` is restored/added. Templated prompt source material exists under `workdocs/prompts/` and `workdocs/ai/` in the umbrella repo. Tracked for CTO.

### Repository Structure

```
repository-root
│   .dockerignore / .gitignore / .npmignore        <-- ignore rules
│   .gitlab-ci.yml                                 <-- GitLab CI
│   .npmrc                                         <-- registry configuration
│   .prettierrc                                    <-- formatting style
│   .snyk                                          <-- Snyk config
│   .token / .npmtoken / .confluence-token         <-- credential files, gitignored
│   AGENTS.md                                      <-- exhaustive script/agent guide
│   Dockerfile                                     <-- container build
│   eslint.config.js                               <-- lint configuration
│   jest.config.cjs                                <-- Jest configuration (TEST_TARGET aware)
│   jsr.json                                       <-- JSR publish config
│   package.json / package-lock.json
│   README.md                                      <-- generated from workdocs/ (via npm run docs)
│   tsconfig.json                                  <-- TypeScript config
│
├── .github/                                       <-- reusable workflow callers and templates
├── .idea/ .vscode/                                <-- IDE run configs
├── dist/  docs/  lib/                             <-- generated outputs, never hand-edited
├── src/                                           <-- source (public exports in src/index.ts)
├── tests/{unit,integration,...}                   <-- Jest tests (*.test.ts / *.spec.ts)
└── workdocs/                                      <-- documentation source of truth
    ├── assets/                                    <-- doc images/assets
    ├── confluence/                                <-- content synced to Confluence
    ├── drawings/                                  <-- .drawio sources (rendered to resources/)
    ├── licenses/                                  <-- license templates
    ├── prompts/                                   <-- AI prompt source material
    ├── reports/                                   <-- generated coverage/test output
    │   ├── jest.coverage.config.cjs               <-- coverage thresholds config
    │   └── data/ html/ junit/ images/             <-- generated report folders
    ├── resources/                                 <-- generated images
    ├── tutorials/                                 <-- tutorial pages (For Developers.md lives here)
    ├── uml/                                       <-- .puml diagram sources
    ├── Readme.md / readme-md.json / jsdocs.json   <-- README/docs generation config
    └── 1-Header.md, 4-Description.md, 5-HowToUse.md, ... <-- included README sections
```

## IDE Integrations

### Visual Studio Code (VSCode)

For an optimal development experience in **VSCode**, we recommend installing the following extensions:

- [ESLint](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint) – Linting made easy and integrated.
- [Prettier](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode) – Code formatting with style.
- [Jest](https://marketplace.visualstudio.com/items?itemName=Orta.vscode-jest) – Smooth integration for running and debugging tests.

We've included a pre-configured `settings.json` that ensures:

- **Linting and formatting** are automatically applied on file save.
- **Jest** works seamlessly with your test suite out of the box.

#### Tasks & Launchers

Common tasks like `build`, `test`, and others are pre-configured as **VSCode Tasks** and **Launch Configurations**.

To access and run them:

- Open the Command Palette (`Cmd/Ctrl + Shift + P`) and select `Tasks: Run Task`.
- Or go to the **Run and Debug** panel, choose a configuration from the dropdown, and press ▶️.

---

### WebStorm

For **WebStorm** users, everything comes integrated right out of the box 🎉  
Common commands for builds, tests, and documentation generation are available in the **Run/Debug configurations** dropdown for quick access and execution via:

 - Jest integration:
   - `tests/Unit Tests` - Runs all unit tests (analog to `test:unit`)
   - `tests/Integration Tests` - Runs all integration tests (analog to `test:integration`)
   - `All Tests` - Runs all tests (analog to `test:all`)

 - Node integration:
   - `repo/docs` - Builds documentation (analog to `docs`)
   - `repo/coverage` - runs `test:all`, collects coverage (csv, HTML), generates test reports (junit, HTML) (analog to `coverage`)
   - `repo/uml` - builds uml into png files (analog to `uml`)
   - `repo/test:circular` - test code for circular dependencies (analog to `test:circular`)
   - `repo/lint-fix` - tries to fix linting issues (analog to `lint-fix`)
   - `repo/drawings` - compiles draw.io files to png (one per page) (analog to `drawings`)
   - `repo/flash-forward` - updates all dependencies to latest versions (analog to `flash-forward`)
  - `repo/update-scripts` - runs cli to update repo's configs (CI, Doc boilerplate, Linting, Style, etc.) via its template repository (analog to `update-scripts`)
   - `build:prod` - `build`s code in production mode (minify, uglify, doc extraction, and no source-map for bundled production)
   - `build` - `build`s code in development mode

## Considerations

- Setup for Node.js `>=20` and npm `>=10` (see `package.json` `engines`);
- Requires Docker to build documentation drawings and PlantUML diagrams;
- Generated `README.md` is built from `workdocs/` — edit the `workdocs/` sources, never the generated output.
