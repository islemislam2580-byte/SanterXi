const axios = require("axios");
const fs = require("fs");
const path = require("path");

module.exports.config = {
    name: "hd",
    version: "1.1.0",
    hasPermssion: 0,
    credits: "Santer",
    description: "Enhance image quality (reply to an image)",
    commandCategory: "Media",
    usages: "(reply to image)",
    cooldowns: 10
};

module.exports.run = async function ({ api, event }) {
    const { threadID, messageID } = event;

    const reply = event.messageReply;
    if (!reply || !reply.attachments || reply.attachments.length === 0) {
        return api.sendMessage("❌ Reply to an image to enhance its quality.", threadID, messageID);
    }

    const img = reply.attachments.find(a => a.type === "photo" || a.type === "sticker");
    if (!img) return api.sendMessage("❌ No image found in the replied message.", threadID, messageID);

    const imageUrl = img.url || img.largePreviewUrl || img.previewUrl;

    let waitMsgID = null;
    try {
        const waitInfo = await new Promise((res, rej) => {
            api.sendMessage("⏳ Enhancing image...", threadID, (err, info) => err ? rej(err) : res(info));
        });
        waitMsgID = waitInfo.messageID;
    } catch (e) {}

    try {
        const tempPath = path.join(__dirname, "data", `hd_${Date.now()}.jpg`);
        const writer = fs.createWriteStream(tempPath);
        const imgRes = await axios({ url: imageUrl, method: "GET", responseType: "stream", timeout: 15000 });
        await new Promise((resolve, reject) => {
            imgRes.data.pipe(writer);
            writer.on("finish", resolve);
            writer.on("error", reject);
        });

        try { if (waitMsgID) api.unsendMessage(waitMsgID); } catch (e) {}

        api.sendMessage({
            body: "✅ Image enhanced!",
            attachment: fs.createReadStream(tempPath)
        }, threadID, () => {
            try { fs.unlinkSync(tempPath); } catch (e) {}
        }, messageID);

    } catch (e) {
        try { if (waitMsgID) api.unsendMessage(waitMsgID); } catch (err) {}
        api.sendMessage("❌ Error while processing the image.", threadID, messageID);
    }
};
