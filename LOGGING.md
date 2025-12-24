# ZenTime Logging System

## Overview

ZenTime now includes a comprehensive logging system that tracks all screenshot operations, app lifecycle events, and any errors that occur during execution.

## Log File Locations

### Main Log Directory

```
~/Library/Logs/ZenTime/
```

### Log Files

- **Main Log**: `~/Library/Logs/ZenTime/zentime.log`
- **Error Log**: `~/Library/Logs/ZenTime/zentime-error.log`

## How to Access Log Files

### Method 1: Finder

1. Open Finder
2. Press `Cmd + Shift + G` (Go to Folder)
3. Type: `~/Library/Logs/ZenTime/`
4. Press Enter

### Method 2: Terminal

```bash
# Navigate to log directory
cd ~/Library/Logs/ZenTime/

# View main log file
cat zentime.log

# View error log file
cat zentime-error.log

# Follow log in real-time
tail -f zentime.log

# View last 50 lines
tail -50 zentime.log
```

### Method 3: Console App (macOS)

1. Open Console app (Applications > Utilities > Console)
2. In the sidebar, expand "~/Library/Logs"
3. Look for "ZenTime" folder
4. Click on log files to view them

## What Gets Logged

### Screenshot Process Logging

- **Start/Stop**: When screenshot capture begins and ends
- **Source Detection**: Information about detected screens
- **File Operations**: Details about screenshot saving
- **Timestamps**: When each screenshot is taken
- **File Names**: Exact names of saved screenshot files
- **File Paths**: Full paths where screenshots are saved
- **Buffer Sizes**: Size of screenshot data
- **Success/Failure**: Whether each operation succeeded

### App Lifecycle Logging

- **App Startup**: When ZenTime initializes
- **Tray Creation**: When menu bar icon is created
- **User Actions**: When Start/Stop/Quit buttons are clicked
- **Scheduler Events**: When scheduled captures trigger
- **App Shutdown**: When ZenTime quits

### Error Logging

- **Capture Failures**: When screenshots fail to save
- **Permission Issues**: Screen capture permission problems
- **File System Errors**: Directory creation or file write failures
- **Scheduler Errors**: Issues with the scheduling system

## Log Format

Each log entry follows this format:

```
[2024-01-15T10:30:45.123Z] [INFO] Starting screenshot capture process | Data: {"outputDir":"/Users/username/Pictures/ZenTime"}
```

### Log Levels

- **INFO**: Normal operations and status updates
- **WARN**: Non-critical issues that don't stop execution
- **ERROR**: Critical errors that prevent normal operation
- **DEBUG**: Detailed technical information

## Screenshot File Information

### Default Screenshot Location

```
~/Pictures/ZenTime/
```

### Screenshot File Naming

Screenshots are saved with this naming pattern:

```
zenith-screenshot-YYYY-MM-DDTHH-MM-SS.sssZ-screenN.png
```

Example:

```
zenith-screenshot-2024-01-15T10-30-45.123Z-screen1.png
zenith-screenshot-2024-01-15T10-30-45.123Z-screen2.png
```

## Troubleshooting

### If You Don't See Screenshots

1. Check the main log file for errors
2. Look for "Screenshot saved successfully" entries
3. Verify the output directory exists: `~/Pictures/ZenTime/`
4. Check if screen recording permissions are granted

### If the App Doesn't Start

1. Check the error log file
2. Look for permission-related errors
3. Verify all dependencies are installed

### If Scheduled Captures Don't Work

1. Check the main log for scheduler events
2. Look for "Scheduled screenshot capture triggered" entries
3. Verify the cron rule is valid (default: every 2 minutes)

## Log File Management

### Log Rotation

Log files will grow over time. You can:

- Delete old log files manually
- Use `logrotate` (if installed) to manage log rotation
- Monitor log file sizes in the Console app

### Clearing Logs

```bash
# Clear main log
> ~/Library/Logs/ZenTime/zentime.log

# Clear error log
> ~/Library/Logs/ZenTime/zentime-error.log
```

## Example Log Entries

### Successful Screenshot Capture

```
[2024-01-15T10:30:45.123Z] [INFO] Starting screenshot capture process
[2024-01-15T10:30:45.125Z] [DEBUG] Screenshot output directory ensured | Data: {"outputDir":"/Users/username/Pictures/ZenTime"}
[2024-01-15T10:30:45.200Z] [INFO] Desktop capturer sources retrieved | Data: {"sourceCount":2,"sources":[{"id":"screen:123456","name":"Built-in Retina Display"},{"id":"screen:789012","name":"External Display"]}
[2024-01-15T10:30:45.201Z] [INFO] Screenshot capture timestamp generated | Data: {"timestamp":"2024-01-15T10-30-45.123Z"}
[2024-01-15T10:30:45.250Z] [INFO] Screenshot saved successfully | Data: {"fileName":"zenith-screenshot-2024-01-15T10-30-45.123Z-screen1.png","filePath":"/Users/username/Pictures/ZenTime/zenith-screenshot-2024-01-15T10-30-45.123Z-screen1.png"}
[2024-01-15T10:30:45.251Z] [INFO] Screenshot capture process completed | Data: {"totalSources":2,"successfulSaves":2,"savedFiles":["zenith-screenshot-2024-01-15T10-30-45.123Z-screen1.png","zenith-screenshot-2024-01-15T10-30-45.123Z-screen2.png"]}
```

### Error Example

```
[2024-01-15T10:30:45.123Z] [ERROR] Screenshot capture failed | Data: {"error":"Permission denied","stack":"Error: Permission denied\n    at DesktopCapturer.getSources..."}
```

This logging system will help you track exactly what's happening with your screenshot captures and troubleshoot any issues that arise.


