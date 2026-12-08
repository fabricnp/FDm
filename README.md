# FDm · Fabric Download Manager

![Fabric Download Manager banner](docs/assets/fdm-banner.png)

FDm is a free desktop download manager for Windows, macOS and Linux. Plug in a phone with USB tethering and FDm can use its mobile data alongside your computer’s Wi-Fi. On servers that accept range requests, the two connections download different pieces of the same file in parallel. You can also queue torrents, save video or audio from supported players, and schedule large transfers for later.

<a href="https://get.microsoft.com/installer/download/9phpddfp5z8h?referrer=appbadge" target="_self">
  <img src="https://get.microsoft.com/images/en-us%20dark.svg" width="200" alt="Get Fabric Download Manager from Microsoft" />
</a>

## What makes FDm different from Plexo?

FDm builds on **Plexo**, created by **Anmol Kapil** and the Plexo contributors. Plexo supplied the multi-network engine, torrent queue and browser download capture. In the version we forked, you could save a video if you had its file link or the browser started downloading it. FDm adds a way to start from the video you’re watching, even when the page offers only a Play button. [Original project](https://github.com/anmolkapil/plexo) · [Plexo version used for this comparison](https://github.com/anmolkapil/plexo/commit/38680b358eae1f4f781811161c4ec4ad6ca2ed65)

- **Pick a player.** On a page with several supported video or audio players, hover over the recording you want and click **Download with FDm**. Click **×** to hide the buttons until you refresh.
- **Choose what to save from YouTube.** Save a public video as MKV at an available resolution and frame rate. If the source offers both 30 and 60 fps at 1080p, you can pick either. For just the audio, choose MP3, M4A (AAC) or Opus.
- **Save recordings from other sites.** Direct media files keep their original format. FDm can also assemble supported public HLS and DASH recordings into a single MKV file. Live streams and DRM-protected media are unsupported.
- **Set up media downloads from the app.** On Windows, macOS and Linux, FDm includes the Chromium extension, yt-dlp and FFmpeg. The welcome dialog and **Settings → General** open the extension folder for you to load in Chrome.
- **New icon and colors.** The desktop app and browser extension share the FDm icon and plain light and dark surfaces with a blue accent for actions.

## Get FDm

On Windows 10 22H2 or Windows 11, [get FDm from the Microsoft Store](https://apps.microsoft.com/detail/9PHPDDFP5Z8H). For standalone installers and builds for other systems, download the FDm ZIP from [GitHub releases](https://github.com/fabricnp/FDm/releases). Choose `-windows.zip` for Windows, `-macos-arm64.zip` or `-macos-x64.zip` for Mac, or the Linux ZIP for your processor and package type. Extract everything. Inside you’ll find the desktop installer or Linux package, a `chrome-extension` folder and a short `INSTALL.txt`. If no release has been published yet, you can run FDm from source.

[Official website](https://fabricplay.me/fdm) · [Installation and browser setup](docs/INSTALL.md) · [Run from source](CONTRIBUTING.md#get-a-development-copy-running)

## Try a first media download

Install and open the FDm desktop app. In Edge, install [Download with FDm from Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/download-with-fdm/lkiejhnfiocmimfckameljodcggjdhan). In Chrome, open `chrome://extensions`, enable **Developer mode**, choose **Load unpacked**, and select the extracted `chrome-extension` folder. Keep the folder on disk for Chrome.

Refresh the tab with your recording and click **Download with FDm** on the player. For YouTube, you can also paste a watch or Shorts link into **New download**. Pick your format and destination, then click **Download**. [Media formats and player troubleshooting](docs/INSTALL.md#choose-a-media-format)

## Files, torrents and queues

- Paste a direct file link or a magnet link, or open a `.torrent` or `.nzb` file. You can select individual files in a torrent.
- Choose which connections FDm can use. For files on servers that accept HTTP range requests, faster connections pick up more chunks. Servers that require one continuous request use one stream.
- Set a speed limit or data allowance for a metered connection. Schedule downloads for hours when you can spare the bandwidth and leave FDm running.
- Pause a resumable file download or replace an expired link. YouTube transfers start over when resumed.

For a second connection that stays idle, start with the [network troubleshooting notes](docs/INSTALL.md#using-two-networks).

## FDm in action

![Wi-Fi and USB tethering working together on one download](docs/assets/promo/fdm-two-connections.png)

[How FDm combines connections](docs/assets/promo/fdm-combined-speed.png) · [Files and torrents in one queue](docs/assets/promo/fdm-files-and-torrents.png) · [Per-network speed and data limits](docs/assets/promo/fdm-speed-and-data-limits.png)

## Privacy and support

The extension talks to FDm on your computer. Downloads that need a browser session can include cookies for the file’s site. The desktop app has a separate error-reporting choice under **Settings → Privacy**. [Privacy](https://fabricplay.me/fdm/privacy/) · [Extension privacy](https://fabricplay.me/fdm/extension/privacy/) · [Terms](https://fabricplay.me/fdm/terms/) · [Desktop reporting and local data](docs/INSTALL.md#privacy-and-local-data)

For a bug, include your FDm version, operating system and a public example if you have one. Keep account links and cookies private. [Issue tracker](https://github.com/fabricnp/FDm/issues) · [Report a security issue](SECURITY.md) · [Contributor guide](CONTRIBUTING.md)

## Credits and license

Plexo’s original MIT copyright notice is preserved in [LICENSE](LICENSE). FDm uses [yt-dlp](https://github.com/yt-dlp/yt-dlp) and [FFmpeg](https://ffmpeg.org/) to read and convert media. Their own licenses travel with the bundled tools. The [media build script](scripts/media-tools.mjs) records the binary sources and pinned hashes.
