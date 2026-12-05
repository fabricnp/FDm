# Install FDm and connect your browser

For a standalone Windows installer or a build for macOS or Linux, open [FDm releases](https://github.com/fabricnp/FDm/releases) and expand **Assets** under the version you want. Choose the FDm ZIP named for your platform below. GitHub’s **Source code (zip)** contains the project’s source. If no FDm release is available yet, follow the [source setup](../CONTRIBUTING.md#get-a-development-copy-running).

Extract the whole ZIP to a folder you can keep. It contains your installer or Linux package, a ready-to-load `chrome-extension` folder and `INSTALL.txt`. Install the app first, then connect [Microsoft Edge](#connect-microsoft-edge) or [Chrome](#connect-chrome-or-a-chromium-browser).

## Windows

[Install Fabric Download Manager from the Microsoft Store](https://apps.microsoft.com/detail/9PHPDDFP5Z8H) on Windows 10 22H2 or Windows 11. Open FDm from Start, then follow the browser setup below. The app can open its extension folder from **Settings → General → Set up Chrome extension**.

For the standalone installer, download the file ending in `-windows.zip`. The same ZIP works on x64 and ARM64. Right-click the ZIP, select **Extract All**, then open the extracted file ending in `-setup.exe`, choose an installation folder and launch **FDm** from Start.

The first FDm installer is unsigned. Windows may show **Windows protected your PC**. If you have verified that the file came from the FDm release you selected and you want to install it, choose **More info → Run anyway**.

## macOS

1. Open **Apple menu → About This Mac**. If it lists an Apple M-series chip, download the ZIP ending in `-macos-arm64.zip`. If it lists an Intel processor, choose `-macos-x64.zip`.
2. Double-click the ZIP to extract it. Open the `.dmg` inside, drag **FDm** into **Applications** and eject the image. Start FDm from Applications.
3. The initial Mac builds use ad-hoc signatures and lack Apple notarization. If macOS blocks the first launch, check the file against the release you selected. For a build you trust, open **System Settings → Privacy & Security** after the blocked attempt and choose **Open Anyway** if offered. Managed Macs may require an administrator.

## Linux

Run `uname -m` in a terminal. For `x86_64`, choose a ZIP with `-linux-x64-` in the name. For `aarch64`, choose `-linux-arm64-`. The last part of the name is the package type: `deb`, `rpm`, `appimage` or `tar`. Extract the ZIP, open a terminal in the extracted folder and use the matching command below.

- **Debian, Ubuntu or Mint** — `sudo apt install ./fdm_*.deb`
- **Fedora or a compatible RPM distribution** — `sudo dnf install ./fdm-*.rpm`
- **AppImage** — `chmod +x ./fdm-*.AppImage`, then `./fdm-*.AppImage`. If FUSE is unavailable, try `./fdm-*.AppImage --appimage-extract-and-run`.
- **Portable archive** — extract it with `tar -xzf fdm-*.tar.gz`. Open the extracted folder in a terminal and run `./fdm`.

The installed packages appear in your applications menu. Using more than one network on Linux requires kernel 5.7 or newer.

## Connect Microsoft Edge

In Edge, open [Download with FDm on Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/download-with-fdm/lkiejhnfiocmimfckameljodcggjdhan) and select **Get**. Edge installs and updates the official add-on. Refresh any open media tabs after installing it.

## Connect Chrome or a Chromium browser

1. Open the folder you extracted. Decide where to keep `chrome-extension` and move it there before loading it. Chrome records the path you select.
2. In Chrome, open `chrome://extensions`, turn on **Developer mode**, and choose **Load unpacked**.
3. Select `chrome-extension` itself. You should see `manifest.json` directly inside it. The browser’s extension list should now show **Download with FDm**.
4. Click a regular file download to check that it opens in FDm. On Windows, the installer enables the extension to start FDm when needed. For videos, refresh tabs that were already open, then play or hover over a video and click **Download with FDm**.

Click **×** to hide the download buttons for the rest of that page visit. Refreshing brings them back. You can also open the FDm toolbar icon and click **Download with FDm** for the visible player. For a video inside an embedded player, use the button inside the player. On Instagram, open the Reel itself if FDm cannot identify the clip in your feed. **Connected** means the extension can reach the desktop app. Some recordings require a login or use protected playback.

The extension’s options let you change automatic file capture, exclude sites and skip small files. To remove the extension, choose **Remove** on the browser’s extensions page.

When updating a ZIP installation, replace the contents of the extension folder you loaded with the new release’s `chrome-extension` contents. Click **Reload** on the browser’s extensions page and refresh your media tabs. If the update adds a new copy of **Download with FDm**, disable the older copy.

If you prefer FDm to manage the extension files, choose **Set up Chrome extension** in the welcome dialog or **Settings → General**, then load the folder the app opens. Use one copy per browser. With the app-managed copy, reopen FDm after updating and reload the extension in your browser. For Firefox, see the [temporary development extension](../CONTRIBUTING.md#work-on-the-browser-extension).

### When the player cannot open FDm

Install the desktop package on the same computer as the browser. If the extension shows a launch page, choose **Open Fabric Download Manager** there and accept the browser prompt. You can also start FDm from Start on Windows, Applications on macOS, or your Linux applications menu. Keep the launch page open while the app starts. For a portable Linux build, launch the extracted executable directly if the system has no link handler.

If the toolbar still shows a disconnected status, check for an Edge Add-ons update or [reload the unpacked Chrome extension](#connect-chrome-or-a-chromium-browser), then refresh your video tab. If a request timed out after FDm received it, check the desktop window before sending it again.

## Choose a media format

For a public YouTube recording, paste a watch or Shorts link into FDm or use the player button. **Video + audio (MKV)** offers the resolutions and frame rates the video supplies. A video with both 30 and 60 fps at the same resolution can show both. In the same **Format** menu, choose **Audio only (MP3)**, **Audio only (M4A / AAC)** or **Audio only (Opus)**. Pausing and resuming a YouTube transfer starts it again.

On other sites, direct audio and video files retain their original format. FDm can also assemble supported public HLS or DASH recordings into an MKV. A site may hide its media URL, require a session that the media tools cannot use, or use DRM. Live streams and protected players are unsupported. If a button is missing, check that the extension is enabled for that site, refresh the tab and start playback.

## Other download sources

For a direct file, paste its link into **New download**, choose a destination and start the transfer. For a torrent, use a magnet link or open a `.torrent` file. Once the metadata arrives, you can choose which files to keep.

An NZB contains an index of articles on Usenet. To retrieve them, add your news provider’s server address, port and login when FDm asks. Choose **SSL** for a TLS connection when your provider offers it. Keep your account details out of screenshots.

FDm can also download media you have sent to your own **Telegram → Saved Messages**. On first sign-in, use your own API ID and hash from [Telegram’s developer portal](https://my.telegram.org/), then follow Telegram’s sign-in prompts in FDm. This creates a Telegram client session with access to your account. Select the items you want from the list. You can end the session from Telegram’s **Settings → Devices**.

## Using two networks

Try home Wi-Fi and a phone using mobile data over USB. Wi-Fi and Ethernet on the same router usually share the same internet connection. In FDm, enable both adapters and start a large file from a server that supports range requests. The network panel shows whether each adapter is moving data.

- **The phone is missing.** Check the operating system’s network settings first. On an iPhone connected to a Mac, open **System Settings → Network → iPhone USB** and turn off **Disable unless needed**, if present. On Windows, check the phone maker’s USB driver.
- **Android tethering on a Mac.** For phones that use RNDIS, Plexo recommends [TetherKit by XiaoMiku01](https://github.com/XiaoMiku01/TetherKit). Connect the phone over USB, enable USB tethering on the phone, then select the phone in TetherKit and apply its network settings.
- **Windows drops Wi-Fi when Ethernet connects.** On editions with Group Policy Editor, check **Computer Configuration → Administrative Templates → Network → Windows Connection Manager → Minimize the number of simultaneous connections to the Internet or a Windows domain**. Disabling that policy can let both adapters stay connected. On a managed PC, ask your administrator.
- **An adapter stays idle after reconnecting.** Pause and resume a direct file download. If the disk is the bottleneck, leave **Streams** on **Auto** so FDm can reduce concurrent writes.

## Privacy and local data

FDm keeps its queue, settings and download history on your computer. A download URL can itself contain a temporary password or access token. Keep queue files, browser profiles and Telegram sessions out of public bug reports.

The desktop app asks about error reporting on first use. The switch starts on and **Continue** saves your choice. Change it in **Settings → Privacy**, or start the app with `DO_NOT_TRACK=1`. In a release configured with Sentry, reports can include the application version, operating system, architecture, operation, error category and application stack positions. FDm filters out download URLs, file paths and cookies before sending reports. The browser extension handles downloads locally and has its own [privacy policy](extension/privacy/index.html).

## Display language

Choose one of 56 languages in the desktop app under **Settings → Language**. Nepali includes a Bikram Sambat calendar. In the browser extension, open **Options → Language** to choose the same languages or follow the browser with **system default**. The extension saves its choice independently and updates its popup, options, launch page, right-click menu and player buttons immediately.
