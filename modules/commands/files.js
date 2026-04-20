const fs   = require("fs");
const path = require("path");

const ROOT = process.cwd();

const EXCLUDE = [
    "node_modules", ".git", ".pythonlibs", ".cache", ".upm",
    "nodemodules", ".local", "attached_assets"
];

function buildFileList() {
    const result = [];

    function scan(dir, prefix) {
        let entries;
        try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
        for (const entry of entries) {
            if (EXCLUDE.includes(entry.name)) continue;
            const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
            if (entry.isDirectory()) {
                scan(path.join(dir, entry.name), rel);
            } else {
                result.push(rel);
            }
        }
    }

    scan(ROOT, "");
    return result;
}

module.exports.config = {
    name: "files",
    version: "1.0.0",
    hasPermssion: 3,
    credits: "Van",
    description: "عرض ملفات البوت وفتح أي ملف برقمه",
    commandCategory: "أدوات",
    usages: "",
    cooldowns: 5
};

module.exports.run = async function ({ api, event }) {
    const { threadID, messageID } = event;

    const files = buildFileList();
    if (files.length === 0) return api.sendMessage("❌ لا توجد ملفات.", threadID, messageID);

    let text = `📁 ملفات البوت (${files.length} ملف):\n`;
    text += `━━━━━━━━━━━━━━━━━━━━\n`;
    files.forEach((f, i) => { text += `${i + 1}. ${f}\n`; });
    text += `━━━━━━━━━━━━━━━━━━━━\n`;
    text += `رد على هذه الرسالة برقم الملف لعرضه أو تحميله.`;

    return api.sendMessage(text, threadID, (err, info) => {
        if (!err && info) {
            global.client.handleReply.push({
                name: module.exports.config.name,
                messageID: info.messageID,
                author: event.senderID,
                files
            });
        }
    }, messageID);
};

module.exports.handleReply = async function ({ api, event, handleReply }) {
    const { threadID, messageID, senderID, body } = event;
    if (String(senderID) !== String(handleReply.author)) return;

    const num = parseInt((body || "").trim(), 10);
    if (isNaN(num) || num < 1 || num > handleReply.files.length) {
        return api.sendMessage("❌ رقم غير صحيح.", threadID, messageID);
    }

    const relPath = handleReply.files[num - 1];
    const fullPath = path.join(ROOT, relPath);

    if (!fs.existsSync(fullPath)) {
        return api.sendMessage("❌ الملف غير موجود.", threadID, messageID);
    }

    const stat = fs.statSync(fullPath);
    if (stat.size > 5 * 1024 * 1024) {
        return api.sendMessage("❌ الملف كبير جداً للإرسال.", threadID, messageID);
    }

    return api.sendMessage({
        body: `📄 ${relPath}`,
        attachment: [fs.createReadStream(fullPath)]
    }, threadID, messageID);
};
