# Contributing to FDm

If a download stalls or a player button is missing, a report with a repeatable example helps. Include the FDm version, OS, browser, and what happened after you clicked. For network problems, mention whether the adapters use separate internet connections. Use a public file or a small local sample. [FDm issues](https://github.com/fabricnp/FDm/issues) · [Private security reports](SECURITY.md)

## Get a development copy running

Use Git, Node.js 22.13 or newer and npm. CI uses Node 22. Run these commands from a terminal on Windows, macOS or Linux.

```sh
git clone https://github.com/fabricnp/FDm.git
cd FDm
npm ci
npm run dev
```

For a pull request, fork FDm on GitHub and clone your fork instead. The first install downloads Electron and applies the patches in `patches/`. Starting the development app builds the extension and fetches pinned yt-dlp and FFmpeg binaries. The media build script checks their SHA-256 hashes and caches them under `.media-tools/`.

## Find the code

- `src/main/download/` owns the queue, file transfers and media tools. Network discovery and adapter selection live in `src/main/network/`.
- `extension/src/` finds players and hands links to the desktop app. The receiving end is `src/main/browserBridge.ts`. Both sides use the message types in `src/shared/browserBridge.ts`.
- `src/renderer/src/` contains the desktop interface. `src/preload/` exposes the desktop API to it. You will still see `window.plexo` and `PLEXO_E2E_*` in code and tests inherited from Plexo.
- `e2e/` contains Playwright tests, a local download server and test fixtures. `docs/` contains the download site, installation guide and release notes.

## Work on the browser extension

Run `npm run build:extension`. In Chrome, open `chrome://extensions`, enable **Developer mode**, choose **Load unpacked** and select `extension/dist/chrome`. The packaged desktop app has its own copy. Use the development copy when testing changes.

To try the Firefox build, open `about:debugging#/runtime/this-firefox`, choose **Load Temporary Add-on** and select `extension/dist/firefox/manifest.json`. Firefox removes the temporary add-on when it restarts. After changing extension code, rebuild it, reload the extension and refresh your test page.

## Check a change

```sh
npm run lint
npm run typecheck
npm run format:check
npm run test:e2e:smoke
```

For a focused run, pass a file to Playwright, for example `npx playwright test e2e/mediaOverlay.spec.ts`. Run `npm run test:e2e` for the full suite. Tests build the app first. When `out/` already matches your source, setting `PLEXO_E2E_SKIP_BUILD=1` skips that step. On a headless Linux machine, use `xvfb-run -a npm run test:e2e:smoke`.

In the pull request, describe the behavior you changed and how you checked it. For a resume or retry fix, say what happened to the partial file. For a player change, give a public example or a small test page. Crop personal tabs, filenames and account details out of screenshots.

## Build an installer

Run the command on its target operating system. All packages go into `dist/`. Each platform build also writes a public ZIP for each installer or package, with the built `chrome-extension/` folder and `INSTALL.txt` beside it. To recreate the ZIPs from existing installers, run `npm run build:extension`, then `node scripts/bundle-downloads.mjs win` (or `mac` or `linux`).

- `npm run build:win` builds one Windows installer for x64 and ARM64.
- `npm run build:mac` produces separate Intel and Apple silicon DMGs and updater ZIPs.
- `npm run build:linux` produces x86_64 and ARM64 AppImage, DEB, RPM and tar.gz packages. Install `rpmbuild` first (the `rpm` package on Ubuntu).
- `npm run build:unpack` builds an unpacked app for the current platform and architecture.

Developing or packaging FDm requires no maintainer credentials. A Telegram user supplies their own API ID and hash in the app. Keep local environment files, browser data, signing material and build output out of commits.

## Cut a release

1. Set the version in `package.json` and `package-lock.json` together with `npm version <version> --no-git-tag-version`. Write the matching `v<version>` entry in `docs/changelog.js`. The release script uses it as the body of the GitHub Release.
2. Merge the reviewed change. The **Release** workflow can be run manually for a test build. Pushing the matching `v<version>` tag to the FDm repository builds on Windows, macOS and Linux and creates a draft release.
3. Open the draft. Compare its asset names and architectures with the [install guide](docs/INSTALL.md). Extract a ZIP on each target, run its installer and use **Load unpacked** on its `chrome-extension` folder. The download page and release notes link to the public ZIPs. Leave the updater channel files, blockmaps and macOS ZIPs attached. Set the release’s pre-release or Latest status deliberately. The updater follows the Latest channel on supported packages.

The release workflow supports optional Apple signing and notarization through GitHub Actions secrets. With no Developer ID credentials, expect macOS first-launch warnings. Windows currently ships unsigned. Source-map upload for error reporting is optional. The Sentry DSN is a public build setting, while the upload token belongs only in the upload step. The exact secret names and use sites are in the [release workflow](.github/workflows/release.yml).

## Upstream

FDm started from [Plexo](https://github.com/anmolkapil/plexo) by Anmol Kapil and the Plexo contributors. Keep the [MIT notice](LICENSE) with redistributed source. When porting a later upstream fix, link its commit in the pull request so the original work can be traced.

## Language catalogs

FDm supports 56 languages listed in `src/shared/languages.ts`. Desktop catalogs are in `src/shared/locales/`. The Nepali calendar uses Bikram Sambat; Arabic, Persian, Hebrew and Urdu use RTL layouts. Translation catalogs are AI-assisted and welcome native-speaker review.

The extension uses the same language list. Extension-specific phrases live in `extension/phrases.json`; shared text is read from desktop catalogs. Run `npm run build:extension` to validate and generate `extension/src/locales.generated.ts` and the Chrome/Firefox packages. Keep the generated catalog in source control so type checking works before a build. `e2e/extensionLanguage.spec.ts` tests all languages, player overlays, menus and saved preferences with Chromium supporting unpacked extensions.
