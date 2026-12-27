<p align="center">
  <a href="https://github.com/jeremykenedy/hearth-presence#gh-light-mode-only"><picture><source media="(max-width: 600px) and (prefers-reduced-motion: reduce)" srcset="art/banner-mobile-still-light.b4bd1b3cf35b.svg"><source media="(prefers-reduced-motion: reduce)" srcset="art/banner-still-light.d753accda9a8.svg"><source media="(max-width: 600px)" srcset="art/banner-mobile-light.68b32868733b.svg"><img src="art/banner-light.d14414c248de.svg#gh-light-mode-only" alt="Hearth Presence" width="800"></picture></a>
  <a href="https://github.com/jeremykenedy/hearth-presence#gh-dark-mode-only"><picture><source media="(max-width: 600px) and (prefers-reduced-motion: reduce)" srcset="art/banner-mobile-still-dark.3a6e12260e87.svg"><source media="(prefers-reduced-motion: reduce)" srcset="art/banner-still-dark.9ccdf3eddea3.svg"><source media="(max-width: 600px)" srcset="art/banner-mobile-dark.c3438e388145.svg"><img src="art/banner-dark.953f0afb64a3.svg#gh-dark-mode-only" alt="Hearth Presence" width="800"></picture></a>
</p>
<p align="center">A continuous fireplace with configurable flames, firebox walls and material surrounds.</p>

<p align="center"><strong><a href="https://github.com/jeremykenedy/fire-tv-toolkit#desktop-app">Install with Fire TV Toolkit</a></strong><br>Download Toolkit for macOS, Windows or Linux, connect your TV and open <a href="https://github.com/jeremykenedy/fire-tv-toolkit/blob/main/docs/DESKTOP.md#install-all-screensavers">Screensavers</a>.</p>
<p align="center">
  <a href="https://github.com/jeremykenedy/hearth-presence/releases"><img alt="Downloads" src="https://img.shields.io/github/downloads/jeremykenedy/hearth-presence/total"></a>
  <a href="https://github.com/jeremykenedy/hearth-presence/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/jeremykenedy/hearth-presence"></a>
  <a href="https://github.com/jeremykenedy/hearth-presence/actions/workflows/tests.yml"><img alt="Tests" src="https://github.com/jeremykenedy/hearth-presence/actions/workflows/tests.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="Apache-2.0" src="https://img.shields.io/badge/License-Apache--2.0-blue"></a>
</p>
<p align="center">
  <a href="https://github.com/jeremykenedy"><img alt="Follow" src="https://img.shields.io/github/followers/jeremykenedy?label=Follow"></a>
  <a href="https://github.com/jeremykenedy/hearth-presence/stargazers"><img alt="Star repository" src="https://img.shields.io/github/stars/jeremykenedy/hearth-presence"></a>
  <a href="https://github.com/sponsors/jeremykenedy"><img alt="Sponsor" src="https://img.shields.io/badge/Sponsor-GitHub-pink"></a>
</p>

## Table of contents

- [Features](#features)
- [Requirements](#requirements)
- [Installation](#installation)
- [Configuration](#configuration)
- [Fire TV Toolkit](#fire-tv-toolkit)
- [Privacy](#privacy)
- [Testing](#testing)
- [Documentation](#documentation)
- [Screenshots](#screenshots)
- [License](#license)

## Features

| Feature | What you can do | Guide |
| --- | --- | --- |
| Fire | Set height, color, motion, fuel bed and rising sparks. | [Configuration](docs/CONFIGURATION.md) |
| Architecture | Choose a photographed or textured surround, firebox walls, width or None. | [Configuration](docs/CONFIGURATION.md) |
| Modern fireplace | Choose six finishes and three opening shapes for the wide fireplace. | [Configuration](docs/CONFIGURATION.md) |
| Rendering | Adjust flame detail and request 24, 30 or 60 FPS. | [Architecture](docs/ARCHITECTURE.md) |
| TV integration | Preview from the remote or use the protected DreamService for idle mode. | [Integration](docs/INTEGRATION.md) |

## Requirements

Android API 23 or newer and OpenGL ES 2.0. The installer needs Python 3, ADB and an authorized TV connection.

## Installation

Download the [signed APK and checksum](https://github.com/jeremykenedy/hearth-presence/releases/tag/v1.2.0). The standalone installer can also download and verify the latest stable release.

```sh
python3 install.py --serial YOUR_TV_IP:5555
```

Open Hearth Presence, choose your settings and select **Open fireplace**. Back returns to settings. Installation preserves the selected screensaver and sleep timer. Updating an existing copy preserves app preferences. [Installation guide](docs/INSTALLATION.md)

## Configuration

Wood in brick, a standard frame, natural color and warm lighting remain the defaults. Sparks are subtle, sound is off and camera drift is on. The renderer defaults to balanced detail at 30 FPS. [All controls](docs/CONFIGURATION.md)

## Fire TV Toolkit

[Install with Fire TV Toolkit](https://github.com/jeremykenedy/fire-tv-toolkit#desktop-app) or use its CLI screensaver catalog. Fire TV UI can discover the installed DreamService and open its settings. [Integration guide](docs/INTEGRATION.md)

## Privacy

The app requests no runtime or network permissions. It renders the fire offline and keeps preferences on the TV. The standalone installer contacts GitHub to download release files. [Architecture](docs/ARCHITECTURE.md)

## Testing

```sh
bash scripts/test-coverage.sh
bash scripts/test-python-coverage.sh
python3 scripts/check-privacy.py
python3 scripts/check-artifacts.py
bash build.sh
```

Host coverage applies to settings and installer behavior. Visual quality, GPU performance, remote interaction and DreamService lifecycle are checked on Android TV separately. [Verification record](docs/VERIFICATION.md)

## Documentation

- [Configuration](docs/CONFIGURATION.md)
- [Screenshots](docs/SCREENSHOTS.md)
- [Installation](docs/INSTALLATION.md)
- [Integration](docs/INTEGRATION.md)
- [Building](docs/BUILDING.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Media](docs/MEDIA.md)
- [Releasing](docs/RELEASING.md)
- [Verification](docs/VERIFICATION.md)
- [1.2.0 release details](docs/releases/v1.2.0.md)
- [1.1.0 release details](docs/releases/v1.1.0.md)
- [1.0.0 release details](docs/releases/v1.0.0.md)

## Screenshots

[![Hearth Presence 1.2.0 on Google TV](art/screenshots/fire-code8-api34.png)](docs/SCREENSHOTS.md)

## License

This application is open-sourced software licensed under the [Apache License 2.0](LICENSE). See [NOTICE](NOTICE) and [media provenance](docs/MEDIA.md) for retained source credits.
