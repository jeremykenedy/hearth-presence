# Integration

Use the signed 1.2.0/code 8 APK. The package remains com.jeremykenedy.hearthpresence and the certificate remains 91128471b54e0c2cc28cb0400ebb5bd8e2b7f2509ba0b6d5ed0507f59752d5cf. Verify the published APK and checksum before installation.

Read content://com.jeremykenedy.hearthpresence.settings/schema for the supported keys and values. Existing settings remain valid. The new controls extend the schema without changing the provider authority or endpoints. Host apps should use the schema instead of assuming a fixed row count.

Read /settings for current key/value pairs. Update /settings with string key and value columns. Invalid writes are rejected. App updates preserve saved preferences. The app requests no network or runtime permissions and does not change the selected screensaver or system sleep settings.

See [Configuration](CONFIGURATION.md), [installation](INSTALLATION.md) and [release notes](releases/v1.2.0.md).
