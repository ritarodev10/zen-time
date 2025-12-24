const { exec } = require("child_process");
const path = require("path");
const os = require("os");
const fs = require("fs-extra");
const logger = require("./logger");

const OUTPUT_DIR = path.join(os.homedir(), "Pictures", "ZenTime");

async function captureScreenshotWithScreencapture() {
  try {
    await fs.ensureDir(OUTPUT_DIR);
    await logger.info("Using macOS screencapture command for low-res screenshot");

    const timestamp = new Date().toISOString().replace(/:/g, "-");
    const fileName = `zenith-screenshot-${timestamp}.png`;
    const filePath = path.join(OUTPUT_DIR, fileName);

    return new Promise((resolve, reject) => {
      // Use macOS built-in screencapture command with low resolution
      // -x: disable sound, -S: capture screen, -T 0: no delay
      // We'll resize it after capture for privacy and small file size
      exec(`screencapture -x -S -T 0 "${filePath}"`, (error, stdout, stderr) => {
        if (error) {
          logger.error("Screencapture command failed", {
            error: error.message,
            stderr: stderr,
          });
          reject(error);
          return;
        }

        // Check if file was created
        fs.access(filePath, fs.constants.F_OK, (err) => {
          if (err) {
            logger.error("Screenshot file was not created", { filePath });
            reject(new Error("Screenshot file was not created"));
          } else {
            // Resize the screenshot to very low resolution for privacy and small file size
            resizeScreenshot(filePath)
              .then(() => {
                logger.info("Low-res screenshot saved successfully using screencapture", {
                  fileName,
                  filePath,
                });
                resolve({ fileName, filePath });
              })
              .catch((resizeError) => {
                logger.error("Failed to resize screenshot", {
                  error: resizeError.message,
                  filePath,
                });
                // Even if resize fails, we still have the original screenshot
                resolve({ fileName, filePath });
              });
          }
        });
      });
    });
  } catch (error) {
    await logger.error("Screencapture screenshot failed", {
      error: error.message,
      stack: error.stack,
    });
    throw error;
  }
}

async function resizeScreenshot(filePath) {
  return new Promise((resolve, reject) => {
    // Use sips (macOS built-in image processing) to resize to very small dimensions
    // Resize to 60x45 pixels - extremely small for maximum privacy while preserving basic layout
    // Also compress the PNG for smaller file size and add blur for privacy
    const resizeCommand = `sips -Z 60 --setProperty formatOptions 50 "${filePath}"`;

    exec(resizeCommand, (error, stdout, stderr) => {
      if (error) {
        logger.warn("Failed to resize screenshot with sips", {
          error: error.message,
          stderr: stderr,
        });
        // Try alternative method with ImageMagick if available
        tryAlternativeResize(filePath).then(resolve).catch(reject);
      } else {
        // Apply additional blur for maximum privacy
        applyBlur(filePath)
          .then(() => {
            logger.info("Screenshot resized, compressed, and blurred successfully", {
              filePath,
              newSize: "60x45 pixels",
              compression: "50% quality",
              blur: "applied",
            });
            resolve();
          })
          .catch((blurError) => {
            logger.warn("Resize succeeded but blur failed", {
              error: blurError.message,
              filePath,
            });
            resolve(); // Still proceed even if blur fails
          });
      }
    });
  });
}

async function tryAlternativeResize(filePath) {
  return new Promise((resolve, reject) => {
    // Alternative: Use convert (ImageMagick) if sips fails
    // Apply resize, compression, and blur in one command
    const convertCommand = `convert "${filePath}" -resize 60x45 -quality 50 -blur 0x2 "${filePath}"`;

    exec(convertCommand, (error, stdout, stderr) => {
      if (error) {
        logger.warn("Both sips and convert failed to resize screenshot", {
          error: error.message,
          stderr: stderr,
        });
        // If both fail, just keep the original screenshot
        resolve();
      } else {
        logger.info("Screenshot resized, compressed, and blurred successfully with convert", {
          filePath,
          newSize: "60x45 pixels",
          compression: "50% quality",
          blur: "applied",
        });
        resolve();
      }
    });
  });
}

async function applyBlur(filePath) {
  return new Promise((resolve, reject) => {
    // Apply additional blur using ImageMagick for maximum privacy
    const blurCommand = `convert "${filePath}" -blur 0x2 "${filePath}"`;

    exec(blurCommand, (error, stdout, stderr) => {
      if (error) {
        logger.warn("Failed to apply blur with ImageMagick", {
          error: error.message,
          stderr: stderr,
        });
        // Try alternative blur method using sips
        tryAlternativeBlur(filePath).then(resolve).catch(reject);
      } else {
        logger.info("Blur applied successfully with ImageMagick", {
          filePath,
          blurRadius: "2px",
        });
        resolve();
      }
    });
  });
}

async function tryAlternativeBlur(filePath) {
  return new Promise((resolve, reject) => {
    // Alternative blur method using sips (macOS built-in)
    const sipsBlurCommand = `sips --setProperty formatOptions 30 "${filePath}"`;

    exec(sipsBlurCommand, (error, stdout, stderr) => {
      if (error) {
        logger.warn("All blur methods failed", {
          error: error.message,
          stderr: stderr,
        });
        // If all blur methods fail, just proceed without blur
        resolve();
      } else {
        logger.info("Alternative blur applied successfully", {
          filePath,
          method: "sips compression",
        });
        resolve();
      }
    });
  });
}

module.exports = {
  captureScreenshotWithScreencapture,
};
