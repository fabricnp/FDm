/*
 * What's new in each version: the top of its GitHub Release's notes (scripts/release-notes.mjs).
 * A version tag with no entry here doesn't build (.github/workflows/release.yml), so add the
 * entry in the same PR as the version bump, newest first.
 *
 * `kind` is one of new, faster, improved or fixed; `text` may wrap `code` in backticks.
 */
;(function (root) {
  'use strict'

  root.PlexoChangelog = [
    {
      version: 'v1.0.0-rc.24',
      items: [
        {
          kind: 'new',
          title: '56 desktop and extension languages',
          text: 'Choose a display language in Settings. The desktop app includes localized dialogs, menus, errors, numbers, dates and calendars. Browser extension 1.1.8 provides the same 56 choices, browser-language detection, and translated popup, options, launch page, right-click menu and player buttons.'
        },
        {
          kind: 'new',
          title: 'Nepali Bikram Sambat calendar',
          text: 'Nepali uses Bikram Sambat dates and Devanagari numerals while download schedules keep the same underlying date.'
        },
        {
          kind: 'improved',
          title: 'Layouts and saved language choices',
          text: 'Arabic, Persian, Hebrew and Urdu use right-to-left layouts. Language choices persist between launches. Translation catalogs are AI-assisted and welcome native-speaker corrections.'
        }
      ]
    },
    {
      version: 'v1.0.0-rc.23',
      items: [
        {
          kind: 'improved',
          title: 'New FDm icon',
          text: 'The new ribbon-and-arrow mark appears in the desktop app, its installer, and the browser extension.'
        }
      ]
    },
    {
      version: 'v1.0.0-rc.22',
      items: [
        {
          kind: 'fixed',
          title: 'Media probing in installed copies',
          text: 'FDm runs YouTube and player format probes in a writable temporary folder so they work when the app is installed in Program Files.'
        }
      ]
    },
    {
      version: 'v1.0.0-rc.21',
      items: [
        {
          kind: 'fixed',
          title: 'Chrome desktop connection',
          text: 'On Windows, the extension can use the installed native host to complete a download handoff when the browser cannot reach FDm directly.'
        }
      ]
    },
    {
      version: 'v1.0.0-rc.20',
      items: [
        {
          kind: 'new',
          title: 'Start FDm from a regular download',
          text: 'On Windows, the browser extension can start an installed copy of FDm when you click a file download. FDm opens its download dialog after the browser transfer is canceled.'
        }
      ]
    },
    {
      version: 'v1.0.0-rc.19',
      items: [
        {
          kind: 'fixed',
          title: 'Browser handoff',
          text: 'The player and browser toolbar check the desktop connection when you click. If FDm needs to start, the extension offers one launch page and resumes the handoff once it connects. A retried confirmation opens one download dialog.'
        }
      ]
    },
    {
      version: 'v1.0.0-rc.18',
      items: [
        {
          kind: 'fixed',
          title: 'Open FDm from the browser',
          text: 'When FDm is closed, the extension opens a page with a launch button and waits for the desktop app to connect. Windows registers the launch link during installation.'
        },
        {
          kind: 'fixed',
          title: 'Keep the player connected',
          text: 'The updated extension reconnects to open video tabs. An interrupted handoff now tells you whether to check the desktop window, update the app or retry.'
        },
        {
          kind: 'fixed',
          title: 'Start recordings through a proxy',
          text: 'FDm lets the media downloader resolve the recording using the selected connection. A host known only to your proxy can now download.'
        },
        {
          kind: 'improved',
          title: 'Plainer light and dark themes',
          text: 'The queue and details use white or charcoal surfaces, with blue for actions. Network colors still identify each connection in charts.'
        }
      ]
    },
    {
      version: 'v1.0.0-rc.17',
      items: [
        {
          kind: 'new',
          title: 'Download from the toolbar',
          text: 'Open the extension and click Download with FDm to send the visible player to your desktop queue, even after hiding the button on the page.'
        },
        {
          kind: 'fixed',
          title: 'Find the Reel on screen',
          text: 'The extension can use an Instagram Reel or post link when the player uses a browser-local video and several clips are loaded. FDm needs a recording it can access.'
        }
      ]
    },
    {
      version: 'v1.0.0-rc.16',
      items: [
        {
          kind: 'new',
          title: 'Download from a player',
          text: 'Use the bundled Chromium extension to send a video or audio recording to FDm. Click × to hide the button until you refresh the page.'
        },
        {
          kind: 'new',
          title: 'YouTube audio and video choices',
          text: 'Choose an available resolution and frame rate for MKV video, or save just the audio as MP3, M4A or Opus.'
        },
        {
          kind: 'new',
          title: 'Installer and extension in one ZIP',
          text: 'Extract the download for your platform to find the desktop package, the chrome-extension folder and installation instructions.'
        },
        {
          kind: 'new',
          title: 'First FDm builds',
          text: 'Fabric Download Manager builds on Plexo by Anmol Kapil and its contributors. This fork includes its own artwork, extension setup and media tools for Windows, macOS and Linux.'
        }
      ]
    },
    // Earlier entries record Plexo’s history before the fork.
    {
      version: 'v1.0.0-rc.12',
      items: [
        {
          kind: 'new',
          title: 'Torrents',
          text: 'Open magnet links and `.torrent` files. Peers spread across your networks, and you can choose which files to download before it starts or while it runs.'
        },
        {
          kind: 'new',
          title: 'A download queue',
          text: 'Two downloads run at once by default, or set one to eight. The rest wait and start on their own, and finished downloads stay in the list after a restart.'
        },
        {
          kind: 'new',
          title: 'Speed and data limits',
          text: 'Set a total speed limit, a limit per network, and Slow mode for calls. Give a network a daily, weekly or monthly data allowance and Plexo stops using it once it is spent.'
        },
        {
          kind: 'new',
          title: 'Act on many downloads at once',
          text: 'Select downloads to pause, resume, retry, cancel, remove them from the list, or move their files to the Trash.'
        },
        {
          kind: 'new',
          title: 'Fix expired links',
          text: 'Paste a fresh link to the same file and the download carries on from where it stopped.'
        },
        {
          kind: 'improved',
          title: 'A more compact window',
          text: 'Slimmer title bar and header. Speed, the queue, Slow mode, free space and the update button now sit in the bar along the bottom.'
        }
      ]
    },
    {
      version: 'v1.0.0-rc.11',
      items: [
        {
          kind: 'faster',
          title: 'More streams, sooner',
          text: 'Each network starts with 8 streams and doubles once they are all receiving, up to 32. Far-away servers fill your connection much faster.'
        },
        {
          kind: 'new',
          title: 'Pick your stream count',
          text: 'Leave it on Auto, or choose a fixed 4, 8, 16 or 32 streams per network on the start screen.'
        },
        {
          kind: 'improved',
          title: 'Backs off when a server asks',
          text: 'If a server turns some streams away or leaves them unanswered, that network drops to the ones it accepted, then gets one more back each minute.'
        },
        {
          kind: 'faster',
          title: 'Quicker finish',
          text: 'A slow block near the end is raced by a free stream sooner, and raced again if that backup gets stuck too.'
        },
        {
          kind: 'improved',
          title: 'Unticking the last network pauses',
          text: 'Switching off the last network pauses the download, and switching one back on resumes it.'
        }
      ]
    },
    {
      version: 'v1.0.0-rc.10',
      items: [
        {
          kind: 'new',
          title: 'Switch networks mid-download',
          text: 'Networks can join, leave or be ticked on and off while a download runs. Unplug your phone and the download carries on over Wi-Fi; plug it back in and add it again.'
        },
        {
          kind: 'new',
          title: 'Waits instead of failing',
          text: 'With no network available, a download waits for one to come back. An error keeps the partial file, so you can resume from the error screen.'
        },
        {
          kind: 'faster',
          title: 'Picks its own stream count',
          text: 'Each network starts with 4 streams and Plexo adds more only while they actually add speed, so the streams setting is gone.'
        },
        {
          kind: 'faster',
          title: 'Reuses connections',
          text: 'Each stream keeps one connection open instead of reconnecting for every 8 MB block, which saves a handshake per block.'
        },
        {
          kind: 'improved',
          title: 'Writes straight to your folder',
          text: 'Downloads go into a `.plexo` file in the folder you chose and take their real name when they finish, with no copy at the end.'
        },
        {
          kind: 'improved',
          title: 'Rides out busy servers and sleep',
          text: 'Busy servers are waited out, connections recover when your computer wakes up, and the computer stays awake while a download runs. IPv6 now works on every network you select.'
        },
        {
          kind: 'improved',
          title: 'Windows installer options',
          text: 'Choose where Plexo is installed, and whether it adds a desktop shortcut.'
        }
      ]
    },
    {
      version: 'v1.0.0-rc.9',
      items: [
        {
          kind: 'new',
          title: 'Remembers your settings',
          text: 'Parallel streams and your download folder are kept between launches, and the app opens with them already in place.'
        },
        {
          kind: 'new',
          title: 'Same-network warning',
          text: 'Plexo warns you when two selected connections are on the same local network, since Windows only uses one adapter then.'
        },
        {
          kind: 'improved',
          title: 'Explains single-connection downloads',
          text: 'When a server can’t split a download, the app now says why only one connection can be used.'
        },
        {
          kind: 'fixed',
          title: 'Smaller fixes',
          text: 'Downloading to a drive root on Windows (like `D:\\`) works, pause and cancel stay visible on small windows, and a dismissed update prompt stays dismissed.'
        }
      ]
    }
  ]
})(typeof window !== 'undefined' ? window : module.exports)
