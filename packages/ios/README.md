# PRX Code iOS Remote (SwiftUI)

Native iOS companion wrapper for PRX Code Remote Control (`https://app.vibeprx.com/remote`), matching `packages/android` 1:1.

- Bundle ID: `com.vibeprx.prxcode`
- URL Scheme: `prxcode://remote`
- Allowed production hosts: `app.vibeprx.com`, `vibeprx.com` (`/remote*` only)
- Localization: Vietnamese (`vi.lproj`) + English (`en.lproj`)
- Minimum iOS: `16.0`

## Building an unsigned IPA

iOS binaries require Xcode on macOS. Trigger `.github/workflows/prx-ios-ipa.yml` (runs on `macos-15` using XcodeGen) or build locally on a Mac:

```bash
brew install xcodegen
cd packages/ios
xcodegen generate
xcodebuild -project PRXCodeRemote.xcodeproj -scheme PRXCodeRemote -configuration Release -sdk iphoneos -derivedDataPath build CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO CODE_SIGN_IDENTITY="" clean build
mkdir -p out/Payload
cp -R "build/Build/Products/Release-iphoneos/PRX Code.app" out/Payload/
(cd out && zip -qry PRX-Code-4.1.0-unsigned.ipa Payload)
```

Install the unsigned `.ipa` using AltStore, Sideloadly, or TrollStore. For zero-sideload usage today, open `https://app.vibeprx.com/remote` in Safari and tap **Share → Add to Home Screen** (PWA).
