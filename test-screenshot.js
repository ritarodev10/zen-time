const { desktopCapturer } = require("electron");
const fs = require("fs-extra");
const path = require("path");
const os = require("os");

async function testScreenshot() {
  console.log("Testing screenshot capture...");

  try {
    // Test 1: Try different thumbnail sizes
    console.log("\n=== Test 1: Different thumbnail sizes ===");
    const sizes = [
      { width: 0, height: 0 },
      { width: 1920, height: 1080 },
      { width: 800, height: 600 },
      { width: 1024, height: 768 },
    ];

    for (const size of sizes) {
      console.log(`\nTrying size: ${size.width}x${size.height}`);
      const sources = await desktopCapturer.getSources({
        types: ["screen"],
        thumbnailSize: size,
      });

      console.log(`Found ${sources.length} sources`);
      sources.forEach((source, index) => {
        console.log(`  Source ${index}: ${source.name} (${source.id})`);
        console.log(`    Has thumbnail: ${!!source.thumbnail}`);
        if (source.thumbnail) {
          console.log(`    Is empty: ${source.thumbnail.isEmpty()}`);
          console.log(`    Size: ${JSON.stringify(source.thumbnail.getSize())}`);
        }
      });
    }

    // Test 2: Try different source types
    console.log("\n=== Test 2: Different source types ===");
    const types = [["screen"], ["window"], ["screen", "window"]];

    for (const type of types) {
      console.log(`\nTrying types: ${type.join(", ")}`);
      const sources = await desktopCapturer.getSources({
        types: type,
        thumbnailSize: { width: 1920, height: 1080 },
      });

      console.log(`Found ${sources.length} sources`);
      sources.forEach((source, index) => {
        console.log(`  Source ${index}: ${source.name} (${source.id})`);
        console.log(`    Has thumbnail: ${!!source.thumbnail}`);
        if (source.thumbnail) {
          console.log(`    Is empty: ${source.thumbnail.isEmpty()}`);
          console.log(`    Size: ${JSON.stringify(source.thumbnail.getSize())}`);
        }
      });
    }

    // Test 3: Try to save a screenshot if we find a valid one
    console.log("\n=== Test 3: Attempting to save screenshot ===");
    const sources = await desktopCapturer.getSources({
      types: ["screen"],
      thumbnailSize: { width: 1920, height: 1080 },
    });

    const validSource = sources.find((s) => s.thumbnail && !s.thumbnail.isEmpty());
    if (validSource) {
      console.log("Found valid source, attempting to save...");
      const outputDir = path.join(os.homedir(), "Pictures", "ZenTime");
      await fs.ensureDir(outputDir);

      const timestamp = new Date().toISOString().replace(/:/g, "-");
      const fileName = `test-screenshot-${timestamp}.png`;
      const filePath = path.join(outputDir, fileName);

      const buffer = validSource.thumbnail.toPNG();
      await fs.writeFile(filePath, buffer);

      console.log(`Screenshot saved: ${filePath}`);
      console.log(`Buffer size: ${buffer.length} bytes`);
    } else {
      console.log("No valid source found for screenshot");
    }
  } catch (error) {
    console.error("Error during screenshot test:", error);
  }
}

// Run the test
testScreenshot()
  .then(() => {
    console.log("\nScreenshot test completed");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Test failed:", error);
    process.exit(1);
  });

