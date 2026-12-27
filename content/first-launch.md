### First launch on macOS

Download the DMG or ZIP for Apple silicon from [GitHub Releases](https://github.com/avslyv/artemio/releases).

- **DMG.** Open the disk image and run `Artёmio.pkg`. An administrator must approve the installation. The installer adds Artёmio to Applications and makes [`artemio-cli`](#terminal-controls) available in Terminal.
- **ZIP.** Unzip the archive and move Artёmio to **Applications**. Double-click the app to open it.

The GitHub builds are self-signed and haven’t been notarized by Apple. If macOS can’t verify the app or its developer, continue only if you trust the source and know the file is intact.

1. Dismiss the alert and open **System Settings → Privacy & Security**.
2. Under **Security**, find the message about Artёmio and click **Open Anyway**.
3. Confirm your choice with your password or Touch ID if prompted.

**If macOS says the app is damaged or will harm your Mac, don’t open it.** [Apple’s guide to macOS security alerts](https://support.apple.com/en-us/102445)
