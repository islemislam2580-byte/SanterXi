const fs = require("fs");
const path = require("path");
const axios = require("axios");

const dataPath = path.join(__dirname, "data", "piProtection.json");
const dataDir = path.dirname(dataPath);

function ensureDataDir() {
    try { if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true }); } catch {}
}

function loadData() {
    try {
        ensureDataDir();
        if (!fs.existsSync(dataPath)) { fs.writeFileSync(dataPath, "{}", "utf-8"); return {}; }
        return JSON.parse(fs.readFileSync(dataPath, "utf-8"));
    } catch { return {}; }
}

function saveData(data) {
    ensureDataDir();
    try { fs.writeFileSync(dataPath, JSON.stringify(data, null, 2), "utf-8"); } catch (e) {}
}

async function downloadToFile(url, dest) {
    const res = await axios.get(url, {
        responseType: "arraybuffer",
        timeout: 30000,
        headers: { "User-Agent": "Mozilla/5.0" },
        maxContentLength: 25 * 1024 * 1024
    });
    fs.writeFileSync(dest, Buffer.from(res.data));
}

module.exports.config = {
    name: "pi",
    version: "2.0.0",
    hasPermssion: 1,
    credits: "Santer",
    description: "حماية صورة الغروب — يُعيد الصورة إذا تم تغييرها",
    commandCategory: "Admin",
    usages: "(رد على صورة أو أرسل صورة مع الأمر) | current | off",
    cooldowns: 5
};

module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID } = event;

    if (args[0] === "off") {
        const data = loadData();
        if (data[threadID]) {
            const imgPath = path.join(__dirname, "data", `pi_${threadID}.jpg`);
            try { if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath); } catch {}
            delete data[threadID];
            saveData(data);
        }
        return api.sendMessage("🔓 تم إيقاف حماية صورة الغروب.", threadID, messageID);
    }

    ensureDataDir();

    let imageUrl = null;
    const attachments = [
        ...(event.attachments || []),
        ...((event.messageReply && event.messageReply.attachments) || [])
    ];
    const img = attachments.find(a => ["photo", "animated_image", "sticker"].includes(a.type));
    if (img) imageUrl = img.url || img.largePreviewUrl || img.previewUrl;

    if (!imageUrl && args[0] === "current") {
        try {
            const info = await api.getThreadInfo(threadID);
            imageUrl = info.imageSrc || info.thumbSrc || null;
        } catch {}
    }

    if (!imageUrl) {
        return api.sendMessage("❌ رد على صورة أو أرسل صورة مع الأمر لتفعيل الحماية.\nمثال: |pi current لحماية الصورة الحالية\nأو: |pi off لإيقافها.", threadID, messageID);
    }

    const imgPath = path.join(__dirname, "data", `pi_${threadID}.jpg`);

    api.sendMessage("⏳ جاري تفعيل حماية الصورة...", threadID, messageID);

    try {
        await downloadToFile(imageUrl, imgPath);
    } catch (e) {
        return api.sendMessage("❌ فشل تنزيل الصورة. حاول مرة أخرى.", threadID, messageID);
    }

    try {
        await new Promise((resolve, reject) => {
            api.changeGroupImage(fs.createReadStream(imgPath), threadID, (err) => {
                if (err) { reject(err); } else { resolve(); }
            });
        });
    } catch (e) {
        return api.sendMessage("❌ فشل تغيير صورة الغروب: " + (e.message || e), threadID, messageID);
    }

    const data = loadData();
    data[threadID] = { imagePath: imgPath };
    saveData(data);

    api.sendMessage("🔒 تم تفعيل حماية صورة الغروب.\nسيتم إعادة الصورة تلقائياً إذا تم تغييرها.\nاكتب |pi off لإيقاف الحماية.", threadID, messageID);
};
