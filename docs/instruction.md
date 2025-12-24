## Prompt for Cursor

You are an expert Electron developer. Your task is to **create a minimal MVP macOS desktop screenshot scheduler** named **ZenTime**. The app should run in the menu bar, capture screenshots of all monitors at a fixed interval, and save files locally. Do not implement a web server or upload functionality—focus only on a self-contained macOS helper app. Follow these requirements:

1. **Project Setup**

   - Create a new Electron project in `zen-time/`
   - Configure `package.json` with scripts: `start`, `build-mac`
   - Use JavaScript (or TypeScript if preferred)

2. **Menu Bar Integration**

   - Display an icon in the macOS menu bar
   - Provide menu items:
     - **Start**: Begin scheduled screenshots
     - **Stop**: End scheduled screenshots
     - **Quit**: Exit ZenTime

3. **Background Window**

   - Launch a hidden BrowserWindow on app ready
   - Do not display any UI windows—only the tray icon

4. **Scheduling**

   - Use `node-schedule` (cron syntax) to trigger captures every 15 minutes by default
   - Allow interval to be easily adjusted in code

5. **Screenshot Capture**

   - Use Electron’s `desktopCapturer` API to capture all screens
   - Convert each source’s `thumbnail` to a PNG buffer

6. **Local Storage**

   - Save screenshots to `~/Pictures/ZenTime/`
   - Filename format: `zenith-screenshot-<ISO timestamp>-screen<index>.png`

7. **File System Handling**

   - Ensure output directory exists (`fs-extra`)
   - Overwrite or skip duplicates based on timestamp uniqueness

8. **Start/Stop Logic**

   - Implement `start()` and `stop()` functions to control the scheduled job
   - Prevent multiple concurrent jobs

9. **Packaging for macOS**

   - Configure `electron-builder` for macOS (DMG) in `package.json` under `build`
   - Set `appId` to `com.yourcompany.zentime` and category `public.app-category.productivity`
   - Script `build-mac` must produce a signed DMG installer

10. **Development Steps**
    1. Initialize project and install dependencies:
       ```
       npm init -y
       npm install electron node-schedule fs-extra electron-builder
       ```
    2. Create `main.js` to set up the hidden window, tray, and scheduler.
    3. Create `tray.js` to configure the menu bar icon and menu actions.
    4. Create `scheduler.js` to implement `start()`, `stop()`, and `captureAndSave()`.
    5. Add build configuration in `package.json` and implement `build-mac` script.
    6. Test in development: `npx electron .`
    7. Build for macOS: `npm run build-mac`

Use this prompt in Cursor code to generate complete files (`main.js`, `tray.js`, `scheduler.js`, and updated `package.json`) for the MVP ZenTime.
