const fs = require("fs-extra");
const path = require("path");
const os = require("os");
const { exec } = require("child_process");

const OUTPUT_DIR = path.join(os.homedir(), "Pictures", "ZenTime");

async function compareScreenshots(image1Path, image2Path) {
  return new Promise((resolve, reject) => {
    // Use ImageMagick compare command to detect differences
    const compareCommand = `compare -metric AE "${image1Path}" "${image2Path}" /dev/null 2>&1`;

    exec(compareCommand, (error, stdout, stderr) => {
      if (error) {
        // ImageMagick compare returns non-zero exit code when images differ
        const difference = parseInt(stderr.trim());
        resolve({
          hasChanged: difference > 0,
          differenceCount: difference,
          message: difference > 0 ? `Images differ by ${difference} pixels` : "Images are identical",
        });
      } else {
        resolve({
          hasChanged: false,
          differenceCount: 0,
          message: "Images are identical",
        });
      }
    });
  });
}

async function getLatestScreenshots(count = 2) {
  try {
    const files = await fs.readdir(OUTPUT_DIR);
    const screenshotFiles = files
      .filter((file) => file.startsWith("zenith-screenshot-") && file.endsWith(".png"))
      .sort()
      .reverse(); // Most recent first

    return screenshotFiles.slice(0, count).map((file) => path.join(OUTPUT_DIR, file));
  } catch (error) {
    console.error("Error reading screenshot directory:", error);
    return [];
  }
}

async function analyzeChanges() {
  console.log("🔍 Analyzing screenshot changes...\n");

  const screenshots = await getLatestScreenshots(2);

  if (screenshots.length < 2) {
    console.log("❌ Need at least 2 screenshots to compare");
    return;
  }

  console.log(`📸 Comparing:`);
  console.log(`  1. ${path.basename(screenshots[0])}`);
  console.log(`  2. ${path.basename(screenshots[1])}\n`);

  const result = await compareScreenshots(screenshots[0], screenshots[1]);

  console.log(`📊 Result: ${result.message}`);
  console.log(`🔄 Changed: ${result.hasChanged ? "YES" : "NO"}`);

  if (result.hasChanged) {
    console.log(`📈 Difference: ${result.differenceCount} pixels`);

    // Calculate file sizes
    const stats1 = await fs.stat(screenshots[0]);
    const stats2 = await fs.stat(screenshots[1]);

    console.log(`📁 File sizes:`);
    console.log(`  ${path.basename(screenshots[0])}: ${(stats1.size / 1024).toFixed(1)}KB`);
    console.log(`  ${path.basename(screenshots[1])}: ${(stats2.size / 1024).toFixed(1)}KB`);
  }
}

// Run the analysis
analyzeChanges().catch(console.error);

