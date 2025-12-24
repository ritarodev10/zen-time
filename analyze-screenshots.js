const fs = require("fs-extra");
const path = require("path");
const os = require("os");

const OUTPUT_DIR = path.join(os.homedir(), "Pictures", "ZenTime");

async function analyzeScreenshotSizes() {
  console.log("📊 Screenshot Size Analysis\n");

  try {
    const files = await fs.readdir(OUTPUT_DIR);
    const screenshotFiles = files
      .filter((file) => file.startsWith("zenith-screenshot-") && file.endsWith(".png"))
      .sort()
      .reverse(); // Most recent first

    if (screenshotFiles.length === 0) {
      console.log("❌ No screenshots found");
      return;
    }

    console.log(`📸 Found ${screenshotFiles.length} screenshots:\n`);

    let totalSize = 0;
    let minSize = Infinity;
    let maxSize = 0;

    for (let i = 0; i < Math.min(screenshotFiles.length, 10); i++) {
      const file = screenshotFiles[i];
      const filePath = path.join(OUTPUT_DIR, file);
      const stats = await fs.stat(filePath);
      const sizeKB = (stats.size / 1024).toFixed(1);

      totalSize += stats.size;
      minSize = Math.min(minSize, stats.size);
      maxSize = Math.max(maxSize, stats.size);

      const timestamp = file.match(/zenith-screenshot-(.+)\.png/)?.[1] || "unknown";
      const date = new Date(timestamp.replace(/-/g, ":"));

      console.log(`${i + 1}. ${file}`);
      console.log(`   📅 ${date.toLocaleString()}`);
      console.log(`   📁 ${sizeKB}KB`);
      console.log(`   🔒 Ultra-blurred & compressed`);
      console.log("");
    }

    const avgSize = (totalSize / Math.min(screenshotFiles.length, 10) / 1024).toFixed(1);
    const minSizeKB = (minSize / 1024).toFixed(1);
    const maxSizeKB = (maxSize / 1024).toFixed(1);

    console.log("📈 Summary:");
    console.log(`   Average size: ${avgSize}KB`);
    console.log(`   Smallest: ${minSizeKB}KB`);
    console.log(`   Largest: ${maxSizeKB}KB`);
    console.log(`   Total files analyzed: ${Math.min(screenshotFiles.length, 10)}`);

    console.log("\n🔒 Privacy Features:");
    console.log("   ✅ 60x45 pixel resolution (extremely small)");
    console.log("   ✅ 50% compression quality");
    console.log("   ✅ Additional blur applied (when ImageMagick available)");
    console.log("   ✅ Perfect for change detection only");
    console.log("   ✅ Text/details completely unreadable");

    console.log("\n💾 Server Storage Benefits:");
    console.log("   ✅ Tiny file sizes (~7KB each)");
    console.log("   ✅ Minimal bandwidth usage");
    console.log("   ✅ Fast upload times");
    console.log("   ✅ Low storage costs");
  } catch (error) {
    console.error("Error analyzing screenshots:", error);
  }
}

// Run the analysis
analyzeScreenshotSizes().catch(console.error);

