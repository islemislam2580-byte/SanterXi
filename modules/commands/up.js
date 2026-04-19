const os = require("os");
const fs = require("fs");
const path = require("path");

module.exports.config = {
    name: "up",
    version: "1.0.0",
    hasPermssion: 0,
    credits: "Santer",
    description: "Show bot uptime, storage and info",
    commandCategory: "Info",
    usages: "",
    cooldowns: 5
};

function formatUptime(seconds) {
    const d = Math.floor(seconds / 86400);
    const h = Math.floor((seconds % 86400) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    let parts = [];
    if (d) parts.push(`${d}d`);
    if (h) parts.push(`${h}h`);
    if (m) parts.push(`${m}m`);
    parts.push(`${s}s`);
    return parts.join(" ");
}

function getFolderSize(dirPath) {
    let totalBytes = 0;
    try {
        const items = fs.readdirSync(dirPath, { withFileTypes: true });
        for (const item of items) {
            if (item.name === "node_modules" || item.name === ".git") continue;
            const full = path.join(dirPath, item.name);
            try {
                if (item.isDirectory()) totalBytes += getFolderSize(full);
                else totalBytes += fs.statSync(full).size;
            } catch (e) {}
        }
    } catch (e) {}
    return totalBytes;
}

function formatBytes(bytes) {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    if (bytes < 1024 * 1024 * 1024) return (bytes / 1024 / 1024).toFixed(1) + " MB";
    return (bytes / 1024 / 1024 / 1024).toFixed(2) + " GB";
}

module.exports.run = async function ({ api, event }) {
    const { threadID, messageID } = event;
    const uptime = process.uptime();
    const used = process.memoryUsage();
    const totalMem = os.totalmem();
    const freeMem = os.freemem();
    const usedMem = totalMem - freeMem;

    const projectSize = formatBytes(getFolderSize(process.cwd()));

    const msg = `╔══════════════════╗
║   🤖 Bot Status  ║
╚══════════════════╝

🏷 Name: ${global.config.BOTNAME || "Van"}
👤 Developer: ${global.config.AMDIN_NAME || "Santer"}
🔑 Prefix: ${global.config.PREFIX || "|"}

⏱ Uptime: ${formatUptime(uptime)}
💾 RAM Used: ${formatBytes(usedMem)} / ${formatBytes(totalMem)}
📦 Project Size: ${projectSize}
🧠 Heap Used: ${formatBytes(used.heapUsed)}

━━━━━━━━━━━━━━━━━━━━
Van Sama 👑`;

    api.sendMessage(msg, threadID, messageID);
};
