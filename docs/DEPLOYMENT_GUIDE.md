# TechGuild Mobile — Production Deployment Guide (Android & iOS)

## 1. Environment Configuration

Copy `.env.example` to `.env` and populate environment values before building:

```env
API_BASE_URL=https://api-qa.techguild.in
RAZORPAY_KEY_ID=<public_razorpay_key_id>
ENABLE_RAZORPAY_API=true
ENABLE_NOTIFICATIONS_API=true
OAUTH_REDIRECT_SCHEME=techguild
APP_LINK_DOMAIN=techguild.in
```

> **Environment Discrepancy Notice**:
> - Existing website `.env` points to `https://api-preprod.techguild.in`.
> - Existing website `vite.config.js` proxy and `apiClient.js` fallback point to `https://api-qa.techguild.in`.
> - Confirm the exact target environment (`api-qa`, `api-preprod`, or production URL) before generating release artifacts.
> - **Never commit `.env` or secret Razorpay keys** (`key_secret`). Only the public `RAZORPAY_KEY_ID` may be placed in the mobile environment file.

## 2. Deep Linking Setup

### Custom Scheme
Already configured: `techguild://`
- Android: `android/app/src/main/AndroidManifest.xml`
- iOS: `ios/TechGuild/Info.plist` (`CFBundleURLSchemes`)

Supported routes:
- `techguild://login`
- `techguild://signup`
- `techguild://forgot-password`
- `techguild://reset-password/:token`
- `techguild://verify-email`
- `techguild://emailverify/:token`
- `techguild://oauth/google/callback?code=...&state=...`
- `techguild://oauth/github/callback?code=...&state=...`
- `techguild://quest-board`
- `techguild://quests/:questId`
- `techguild://party-formation/join/:partyId`
- `techguild://guild-hall`

### Universal Links (iOS) & App Links (Android)
- Host `https://techguild.in/.well-known/assetlinks.json` (Android SHA-256 fingerprint of your release keystore).
- Host `https://techguild.in/.well-known/apple-app-site-association` (iOS Team ID + Bundle ID `com.techguild`).
- Enable the **Associated Domains** capability in Xcode with `applinks:techguild.in` and `applinks:www.techguild.in`.

## 3. Android Build & Signing

### Prerequisites
- Node.js `>= 22.11.0`
- JDK 17 (`JAVA_HOME`)
- Android Studio / Android SDK (`ANDROID_HOME`)

### Debug Build & Run
```powershell
cd "d:\BachatGat app\TechGuild\TechGuild"
npx react-native run-android
```

Or build APK directly:
```powershell
cd android
.\gradlew.bat assembleDebug
```

### Release Keystore & Signing
1. Generate an upload keystore (store safely outside Git):
   ```powershell
   keytool -genkeypair -v -storetype PKCS12 -keystore techguild-upload-key.keystore -alias techguild-upload -keyalg RSA -keysize 2048 -validity 10000
   ```
2. Add credentials to `~/.gradle/gradle.properties` (never commit):
   ```properties
   TECHGUILD_UPLOAD_STORE_FILE=techguild-upload-key.keystore
   TECHGUILD_UPLOAD_KEY_ALIAS=techguild-upload
   TECHGUILD_UPLOAD_STORE_PASSWORD=***
   TECHGUILD_UPLOAD_KEY_PASSWORD=***
   ```
3. Wire `signingConfigs.release` in `android/app/build.gradle`.
4. Build AAB for Google Play Console:
   ```powershell
   cd android
   .\gradlew.bat bundleRelease
   ```
   Output: `android/app/build/outputs/bundle/release/app-release.aab`

## 4. iOS Build & Archive (macOS Required)

> **Platform Status**: This project was built and verified on Windows. iOS CocoaPods installation, simulator runs, and Xcode archives **must** be executed on macOS with Xcode installed.

### Steps on macOS
```bash
cd TechGuild
npm install
bundle install
cd ios
bundle exec pod install
cd ..
npx react-native run-ios
```

### App Store Archive
1. Open `ios/TechGuild.xcworkspace` in Xcode.
2. Select your Apple Developer Team and verify Bundle Identifier (`com.techguild`).
3. Verify capabilities: Associated Domains (`applinks:techguild.in`).
4. Verify `Info.plist` usage descriptions:
   - `NSCameraUsageDescription` (already configured)
   - `NSPhotoLibraryUsageDescription` (already configured)
   - `CFBundleURLTypes` with `techguild` (already configured)
5. Select **Any iOS Device (arm64)** → **Product → Archive** → **Distribute App**.

## 5. Branding Assets & Fonts Checklist
- Brand assets copied into `src/assets/images/` (`logo.png`, `brand-mark.png`, `techguild-icon.png`, `hero.png`, `party-hero.jpg`, `dashboard-bg.jpg`, `guild-card-front.png`, `guild-card-back.png`, `tick.png`, `mail.png`, `mail-comment.png`).
- **Inter font TTF files**: Add `Inter-Regular.ttf`, `Inter-Medium.ttf`, `Inter-SemiBold.ttf`, and `Inter-Bold.ttf` into `src/assets/fonts/` and run `npx react-native-asset` to embed them in Android & iOS (current theme falls back cleanly to system font until TTFs are added).
- **BootSplash & App Icons**: Run `npx react-native-bootsplash generate src/assets/images/logo.png --platforms=android,ios --background=103CA4` after finalizing icon padding to replace default template splash/launcher icons.

## 6. Known Backend Dependencies & Substitutions
1. **`react-native-inappbrowser-reborn`**: Substituted for prompt typo `react-native-inappbrowser-rebrowser` (404 on npm).
2. **Subscription screen**: Local preview only — backend checkout endpoints do not exist.
3. **Agency & Admin stubs**: All 7 Agency web pages and 10/11 Admin web pages are placeholder stubs on the website. Admin Escrow Ledger uses the website's preview dataset and invokes live `releaseMilestone` / `requestMilestoneRefund` endpoints without faking success.
4. **Party gaps**: User search for invites, join request submit, invitee inbox, and leadership transfer endpoints do not exist on backend yet.
5. **Notifications feed**: `/v1/notifications` gracefully latches to AsyncStorage fallback on HTTP 404/405/501.
