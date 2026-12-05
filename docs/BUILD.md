# HealthMate — Release Android APK Build Guide

## 1. Build Environment

- **Node.js**: `v22.17.1`
- **Expo SDK**: `58` (`expo ~58.1.1`)
- **React Native**: `0.88.1`
- **EAS CLI**: `eas-cli@latest` (run via `npx eas-cli@latest` or global `npm install -g eas-cli`)
- **Android Package**: `com.healthmate.app` (`versionCode: 1`, `version: 1.0.0`)
- **EAS Profile**: `preview` (`android.buildType: "apk"`, `distribution: "internal"`)
- **APK File Size**: _[Fill in exact MB after downloading from EAS build page, e.g., ~28.4 MB]_

## 2. EAS Build Commands (Cloud APK)

Run these commands in order from the project root:

1. **Install or use EAS CLI**:
   ```bash
   npm install -g eas-cli
   # or run without global install via: npx eas-cli@latest <command>
   ```
   _Expected output_: Installs `eas-cli` globally (or downloads on first `npx` run).

2. **Sign in to Expo**:
   ```bash
   eas login
   ```
   _Expected output_: Prompts for Expo username/email and password (or browser auth), then prints `Logged in`.

3. **Link / configure EAS project** (first time only):
   ```bash
   eas init
   ```
   _Expected output_: Creates/links the project on `expo.dev` and writes `extra.eas.projectId` into `app.json`.

4. **Build the release Android APK (`preview` profile)**:
   ```bash
   eas build -p android --profile preview
   ```
   _Expected output_: Prompts to generate a new Android Keystore (accept default **Yes**), uploads the project archive, queues the Gradle build in the cloud, and prints a live build URL (`https://expo.dev/accounts/.../builds/...`).

5. **Download the `.apk`**:
   Open the printed build URL (or scan the QR code shown when the build finishes) and click **Download** to save `healthmate-<hash>.apk`.

## 3. Local Build Fallback (Without EAS Cloud)

If EAS queue limits or account quotas block cloud builds, build a release APK locally:

- **Prerequisites**: Android Studio / Android SDK (API 35+), **JDK 17** (`JAVA_HOME` set), and `ANDROID_HOME` configured.
- **Commands**:
  ```bash
  npx expo prebuild --platform android
  cd android
  ./gradlew assembleRelease
  ```
- **Output APK path**: `android/app/build/outputs/apk/release/app-release.apk`
- **Signing note**: For a non-Play-Store coursework APK, Gradle's default debug signing config (or a local keystore) is acceptable. **Never commit any `.keystore`, `.jks`, `keystore.properties`, or signing passwords to Git.** (`.gitignore` already excludes `*.jks`, `*.key`, `/android`, and `.env.*`.)

## 4. Install & Smoke-Test Checklist

- **Install via USB (ADB)**:
  ```bash
  adb install -r app-release.apk
  ```
- **Install manually**: Copy the `.apk` to the Android device (or download via Google Drive), tap it in the Files app, and allow **Install from unknown sources** when prompted.

### Release Smoke-Test Checklist

- [ ] Cold start displays splash screen (`#F6F8FB`) and opens **Today** dashboard without crashes.
- [ ] First launch seeds 10 relative-date records; no duplicates after force-closing and reopening.
- [ ] Add a record via native date picker + quick-add chips; verify toast and updated Today totals.
- [ ] Edit a record and delete a record with 4-second **Undo**; verify original record restores.
- [ ] Search by date (including a date with no records) and clear search.
- [ ] **Insights** tab switches `Week` / `Month`, renders the green bar chart + dashed goal line, and persists updated goals after force-close.
- [ ] App works offline / in Airplane Mode (100% local SQLite + AsyncStorage).
- [ ] Large system font size and screen rotation show no clipped text or red/yellow error screens.
