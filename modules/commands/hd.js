const axios = require("axios");
const fs = require("fs");
const path = require("path");

module.exports.config = {
    name: "hd",
    version: "1.0.0",
    hasPermssion: 0,
    credits: "Santer",
    description: "تحسين جودة الصورة",
    commandCategory: "وسائط",
    usages: "(رد على صورة)",
    cooldowns: 10
};

module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID } = event;

    const reply = event.messageReply;
    if (!reply || !reply.attachments || reply.attachments.length === 0) {
        return api.sendMessage("❌ يجب الرد على صورة لتحسين جودتها", threadID, messageID);
    }

    const img = reply.attachments.find(a => a.type === "photo" || a.type === "sticker");
    if (!img) return api.sendMessage("❌ لم يتم العثور على صورة في الرسالة المردود عليها", threadID, messageID);

    api.sendMessage("⏳ جاري تحسين الصورة...", threadID, async (err, info) => {
        try {
            const imageUrl = img.url || img.largePreviewUrl || img.previewUrl;

            const enhancedUrl = `https://api.potatovn.repl.co/upscale?url=${encodeURIComponent(imageUrl)}`;

            let finalUrl;
            try {
                const r = await axios.get(enhancedUrl, { timeout: 20000 });
                finalUrl = r.data?.url || r.data?.image || null;
            } catch (e) { finalUrl = null; }

            if (!finalUrl) {
                const tempPath = path.join(__dirname, "data", `hd_${Date.now()}.jpg`);
                const writer = fs.createWriteStream(tempPath);
                const imgRes = await axios({ url: imageUrl, method: "GET", responseType: "stream", timeout: 10000 });
                await new Promise((resolve, reject) => {
                    imgRes.data.pipe(writer);
                    writer.on("finish", resolve);
                    writer.on("error", reject);
                });

                try { api.unsendMessage(info.messageID); } catch (e) {}
                api.sendMessage({
                    body: "⚠️ خدمة التحسين غير متاحة حالياً - إليك الصورة الأصلية",
                    attachment: fs.createReadStream(tempPath)
                }, threadID, () => {
                    try { fs.unlinkSync(tempPath); } catch (e) {}
                }, messageID);
                return;
            }

            const tempPath = path.join(__dirname, "data", `hd_${Date.now()}.jpg`);
            const writer = fs.createWriteStream(tempPath);
            const imgRes = await axios({ url: finalUrl, method: "GET", responseType: "stream", timeout: 15000 });
            await new Promise((resolve, reject) => {
                imgRes.data.pipe(writer);
                writer.on("finish", resolve);
                writer.on("error", reject);
            });

            try { api.unsendMessage(info.messageID); } catch (e) {}
            api.sendMessage({
                body: "✅ تم تحسين جودة الصورة",
                attachment: fs.createReadStream(tempPath)
            }, threadID, () => {
                try { fs.unlinkSync(tempPath); } catch (e) {}
            }, messageID);

        } catch (e) {
            try { api.unsendMessage(info.messageID); } catch (err) {}
            api.sendMessage("❌ حدث خطأ أثناء تحسين الصورة", threadID, messageID);
        }
    });
};
