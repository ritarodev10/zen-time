const path = require("path");
const os = require("os");
const fs = require("fs-extra");
const { desktopCapturer } = require("electron");
const { EventEmitter } = require("events");
const logger = require("./logger");
const { captureScreenshotWithScreencapture } = require("./screencapture");

const DEFAULT_INTERVAL_SECONDS = 10;
const DEFAULT_MAX_RUNS = 3;
const OUTPUT_DIR = path.join(os.homedir(), "Pictures", "ZenTime");

let intervalId = null;
let isCapturing = false;
let runCount = 0;
let maxRuns = DEFAULT_MAX_RUNS;
const events = new EventEmitter();

async function captureAndSave() {
  if (isCapturing) {
    await logger.warn("Screenshot capture already in progress, skipping this attempt");
    return;
  }

  isCapturing = true;
  await logger.info("Starting screenshot capture process");

  try {
    await fs.ensureDir(OUTPUT_DIR);
    await logger.debug("Screenshot output directory ensured", { outputDir: OUTPUT_DIR });

    const sources = await desktopCapturer.getSources({
      types: ["screen"],
      thumbnailSize: { width: 60, height: 45 },
    });

    await logger.info("Desktop capturer sources retrieved", {
      sourceCount: sources.length,
      sources: sources.map((s) => ({ id: s.id, name: s.name })),
    });

    if (!sources.length) {
      await logger.warn("No screen sources found for capture");
      return;
    }

    const timestamp = new Date().toISOString().replace(/:/g, "-");
    await logger.info("Screenshot capture timestamp generated", { timestamp });

    const writes = sources
      .map((source, index) => {
        // Add detailed debugging for thumbnail
        logger.info("Analyzing source thumbnail", {
          sourceId: source.id,
          sourceName: source.name,
          index,
          hasThumbnail: !!source.thumbnail,
          thumbnailIsEmpty: source.thumbnail ? source.thumbnail.isEmpty() : "no thumbnail",
          thumbnailSize: source.thumbnail ? source.thumbnail.getSize() : "no thumbnail",
        });

        if (!source.thumbnail || source.thumbnail.isEmpty()) {
          logger.warn("Source thumbnail is empty or missing", {
            sourceId: source.id,
            sourceName: source.name,
            index,
            hasThumbnail: !!source.thumbnail,
            thumbnailIsEmpty: source.thumbnail ? source.thumbnail.isEmpty() : "no thumbnail",
          });
          return null;
        }

        const fileName = `zenith-screenshot-${timestamp}-screen${index + 1}.png`;
        const filePath = path.join(OUTPUT_DIR, fileName);
        const buffer = source.thumbnail.toPNG();

        logger.info("Preparing to save screenshot", {
          fileName,
          filePath,
          bufferSize: buffer.length,
          sourceId: source.id,
          sourceName: source.name,
        });

        return fs.writeFile(filePath, buffer).then(() => {
          logger.info("Screenshot saved successfully", { fileName, filePath });
          return { fileName, filePath };
        });
      })
      .filter(Boolean);

    const results = await Promise.all(writes);
    const successfulSaves = results.filter((r) => r !== null);

    // If Electron method failed, try screencapture as fallback
    if (successfulSaves.length === 0) {
      await logger.warn("Electron screenshot method failed, trying screencapture fallback");
      try {
        const screencaptureResult = await captureScreenshotWithScreencapture();
        await logger.info("Screenshot capture completed using screencapture fallback", {
          fileName: screencaptureResult.fileName,
          filePath: screencaptureResult.filePath,
        });
      } catch (screencaptureError) {
        await logger.error("Both Electron and screencapture methods failed", {
          electronError: "No successful saves",
          screencaptureError: screencaptureError.message,
        });
      }
    } else {
      await logger.info("Screenshot capture process completed", {
        totalSources: sources.length,
        successfulSaves: successfulSaves.length,
        savedFiles: successfulSaves.map((r) => r.fileName),
      });
    }
  } catch (error) {
    await logger.error("Screenshot capture failed", {
      error: error.message,
      stack: error.stack,
    });
    console.error("ZenTime capture error:", error);
  } finally {
    isCapturing = false;
    await logger.debug("Screenshot capture process finished, isCapturing set to false");
  }
}

async function start(options = {}) {
  if (intervalId) {
    await logger.warn("Scheduler is already running, cannot start again");
    return false;
  }

  const intervalSeconds = options.intervalSeconds || DEFAULT_INTERVAL_SECONDS;
  maxRuns = options.maxRuns || DEFAULT_MAX_RUNS;
  runCount = 0;

  await logger.info("Starting ZenTime scheduler", {
    intervalSeconds,
    maxRuns,
    outputDir: OUTPUT_DIR,
  });

  await fs.ensureDir(OUTPUT_DIR);

  intervalId = setInterval(() => {
    logger.info("Scheduled screenshot capture triggered", {
      runCount: runCount + 1,
      maxRuns,
      timestamp: new Date().toISOString(),
    });

    captureAndSave()
      .then(() => {
        runCount += 1;
        logger.info("Scheduled capture completed", {
          runCount,
          maxRuns,
          remainingRuns: maxRuns - runCount,
        });

        if (runCount >= maxRuns) {
          logger.info("Maximum runs reached, stopping scheduler automatically", {
            runCount,
            maxRuns,
          });
          console.log(`ZenTime captured ${runCount} times. Stopping scheduler.`);
          stop("completed");
        }
      })
      .catch((error) => {
        logger.error("Scheduled capture failed", {
          error: error.message,
          stack: error.stack,
          runCount,
        });
        console.error("ZenTime scheduled capture error:", error);
      });
  }, intervalSeconds * 1000);

  await logger.info("Scheduler interval created and started successfully");
  return true;
}

function stop(reason = "manual") {
  if (!intervalId) {
    logger.warn("Stop called but no scheduler interval is running");
    return false;
  }

  logger.info("Stopping ZenTime scheduler", {
    reason,
    runCount,
    maxRuns,
    wasRunning: Boolean(intervalId),
  });

  clearInterval(intervalId);
  intervalId = null;

  events.emit("stopped", { reason });

  logger.info("Scheduler stopped successfully", { reason });
  return true;
}

function isRunning() {
  return Boolean(intervalId);
}

module.exports = {
  start,
  stop,
  isRunning,
  captureAndSave,
  DEFAULT_INTERVAL_SECONDS,
  DEFAULT_MAX_RUNS,
  OUTPUT_DIR,
  events,
};
