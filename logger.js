const fs = require("fs-extra");
const path = require("path");
const os = require("os");

class Logger {
  constructor() {
    this.logDir = path.join(os.homedir(), "Library", "Logs", "ZenTime");
    this.logFile = path.join(this.logDir, "zentime.log");
    this.errorLogFile = path.join(this.logDir, "zentime-error.log");
    this.initializeLogDirectory();
  }

  async initializeLogDirectory() {
    try {
      await fs.ensureDir(this.logDir);
    } catch (error) {
      console.error("Failed to create log directory:", error);
    }
  }

  formatMessage(level, message, data = null) {
    const timestamp = new Date().toISOString();
    const dataStr = data ? ` | Data: ${JSON.stringify(data)}` : "";
    return `[${timestamp}] [${level.toUpperCase()}] ${message}${dataStr}`;
  }

  async writeToFile(filePath, message) {
    try {
      await fs.appendFile(filePath, message + "\n");
    } catch (error) {
      console.error("Failed to write to log file:", error);
    }
  }

  async log(level, message, data = null) {
    const formattedMessage = this.formatMessage(level, message, data);

    // Always log to console
    console.log(formattedMessage);

    // Write to appropriate log file
    const logFile = level === "error" ? this.errorLogFile : this.logFile;
    await this.writeToFile(logFile, formattedMessage);
  }

  async info(message, data = null) {
    await this.log("info", message, data);
  }

  async warn(message, data = null) {
    await this.log("warn", message, data);
  }

  async error(message, data = null) {
    await this.log("error", message, data);
  }

  async debug(message, data = null) {
    await this.log("debug", message, data);
  }

  getLogDirectory() {
    return this.logDir;
  }

  getLogFile() {
    return this.logFile;
  }

  getErrorLogFile() {
    return this.errorLogFile;
  }

  async getLogContents(maxLines = 100) {
    try {
      const content = await fs.readFile(this.logFile, "utf8");
      const lines = content.split("\n").filter((line) => line.trim());
      return lines.slice(-maxLines).join("\n");
    } catch (error) {
      return `Error reading log file: ${error.message}`;
    }
  }

  async getErrorLogContents(maxLines = 50) {
    try {
      const content = await fs.readFile(this.errorLogFile, "utf8");
      const lines = content.split("\n").filter((line) => line.trim());
      return lines.slice(-maxLines).join("\n");
    } catch (error) {
      return `Error reading error log file: ${error.message}`;
    }
  }
}

module.exports = new Logger();


