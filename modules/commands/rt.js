const gTTS = require("gtts");
const fs = require("fs");
const path = require("path");

module.exports.config = {
    name: "rt",
    version: "1.0.0",
    hasPermssion: 0,
    credits: "Van",
    description: "Convert text to female voice audio",
    commandCategory: "Media",
    usages: "[text]",
    cooldowns: 5
};

module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID } = event;
    const text = args.join(" ").trim();

    if (!text) return api.sendMessage("❌ اكتب النص بعد الأمر.\nمثال: |rt مرحبا بكم", threadID, messageID);

    const tmpPath = path.join(__dirname, "data", `rt_${Date.now()}.mp3`);

    try {
        const lang = /[\u0600-\u06FF]/.test(text) ? "ar" : "en";
        const gtts = new gTTS(text, lang);

        await new Promise((resolve, reject) => {
            gtts.save(tmpPath, (err) => {
                if (err) reject(err);
                else resolve();
            });
        });

        await api.sendMessage({
            body: `🎙️ ${text}`,
            attachment: [fs.createReadStream(tmpPath)]
        }, threadID, messageID);

    } catch (e) {
        try { api.sendMessage("❌ فشل إنشاء الصوت. حاول مرة أخرى.", threadID, messageID); } catch {}
    } finally {
        setTimeout(() => { try { if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath); } catch {} }, 15000);
    }
};
