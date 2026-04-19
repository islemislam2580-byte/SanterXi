const fs = require("fs");
const path = require("path");
const axios = require("axios");

const dataPath = path.join(__dirname, "data", "piProtection.json");

function loadData() {
    try {
        if (!fs.existsSync(dataPath)) { fs.writeFileSync(dataPath, "{}", "utf-8"); return {}; }
        return JSON.parse(fs.readFileSync(dataPath, "utf-8"));
    } catch { return {}; }
}

function saveData(data) {
    try { fs.writeFileSync(dataPath, JSON.stringify(data, null, 2), "utf-8"); } catch (e) {}
}

module.exports.config = {
    name: "pi",
    version: "2.0.0",
    hasPermssion: 1,
    credits: "Santer",
    description: "حماية صورة الغروب — يُعيد الصورة إذا تم تغييرها",
    commandCategory: "Admin",
    usages: "(رد على صورة) | off",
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

    const reply = event.messageReply;
    if (!reply || !reply.attachments || reply.attachments.length === 0) {
        return api.sendMessage("❌ رد على صورة لتفعيل الحماية.\nمثال: رد على صورة ثم اكتب |pi\nأو: |pi off لإيقافها.", threadID, messageID);
    }

    const img = reply.attachments.find(a => a.type === "photo" || a.type === "sticker");
    if (!img) return api.sendMessage("❌ لم يتم العثور على صورة في الرسالة.", threadID, messageID);

    const imageUrl = img.url || img.largePreviewUrl || img.previewUrl;
    const imgPath = path.join(__dirname, "data", `pi_${threadID}.jpg`);

    api.sendMessage("⏳ جاري تفعيل حماية الصورة...", threadID, messageID);

    let imgBuffer;
    try {
        const res = await axios.get(imageUrl, { responseType: "arraybuffer", timeout: 15000 });
        imgBuffer = Buffer.from(res.data);
        fs.writeFileSync(imgPath, imgBuffer);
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
