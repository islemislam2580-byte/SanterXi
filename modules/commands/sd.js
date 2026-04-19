const fs = require("fs");
const path = require("path");
const axios = require("axios");

const activeTimers = {};

module.exports.config = {
    name: "sd",
    version: "1.0.0",
    hasPermssion: 1,
    credits: "Van",
    description: "Repeat a replied message or image every X seconds",
    commandCategory: "Admin",
    usages: "[seconds] — reply to a message or image | sd off",
    cooldowns: 3
};

module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID } = event;

    if (args[0] === "off") {
        if (activeTimers[threadID]) {
            clearInterval(activeTimers[threadID].timer);
            if (activeTimers[threadID].cleanup) activeTimers[threadID].cleanup();
            delete activeTimers[threadID];
        }
        return api.sendMessage("✅ تم إيقاف التكرار.", threadID, messageID);
    }

    const seconds = parseInt(args[0]);
    if (!seconds || isNaN(seconds) || seconds < 1) {
        return api.sendMessage(
            `❌ الاستخدام: ${global.config.PREFIX || "|"}sd [ثواني] — مع الرد على رسالة أو صورة\nمثال: ${global.config.PREFIX || "|"}sd 5\nللإيقاف: ${global.config.PREFIX || "|"}sd off`,
            threadID, messageID
        );
    }

    if (!event.messageReply) {
        return api.sendMessage("❌ قم بالرد على رسالة أو صورة لتكرارها.", threadID, messageID);
    }

    const replied = event.messageReply;

    if (activeTimers[threadID]) {
        clearInterval(activeTimers[threadID].timer);
        if (activeTimers[threadID].cleanup) activeTimers[threadID].cleanup();
        delete activeTimers[threadID];
    }

    const hasAttachments = replied.attachments && replied.attachments.length > 0;

    if (hasAttachments) {
        const attachment = replied.attachments[0];
        const url = attachment.url || attachment.playableUrl || attachment.previewUrl || null;

        if (!url) {
            return api.sendMessage("❌ لا يمكن تنزيل هذه المرفقات.", threadID, messageID);
        }

        const ext = (attachment.type === "video" || (url && url.includes(".mp4"))) ? "mp4" : "jpg";
        const tmpPath = path.join(__dirname, "data", `sd_${threadID}.${ext}`);

        try {
            const res = await axios.get(url, { responseType: "arraybuffer", timeout: 15000 });
            fs.writeFileSync(tmpPath, Buffer.from(res.data));
        } catch {
            return api.sendMessage("❌ فشل تنزيل الملف.", threadID, messageID);
        }

        const timer = setInterval(() => {
            try {
                if (!fs.existsSync(tmpPath)) {
                    clearInterval(timer);
                    return;
                }
                api.sendMessage({
                    body: replied.body || "",
                    attachment: [fs.createReadStream(tmpPath)]
                }, threadID);
            } catch {}
        }, seconds * 1000);

        activeTimers[threadID] = {
            timer,
            cleanup: () => { try { if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath); } catch {} }
        };

    } else {
        const msgBody = replied.body || "";
        if (!msgBody) return api.sendMessage("❌ الرسالة فارغة.", threadID, messageID);

        const timer = setInterval(() => {
            try { api.sendMessage(msgBody, threadID); } catch {}
        }, seconds * 1000);

        activeTimers[threadID] = { timer, cleanup: null };
    }

    api.sendMessage(
        `✅ سيتم تكرار الرسالة كل ${seconds} ثانية.\nللإيقاف: ${global.config.PREFIX || "|"}sd off`,
        threadID, messageID
    );
};
