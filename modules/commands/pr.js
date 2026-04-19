const axios = require("axios");
const fs = require("fs");
const path = require("path");

module.exports.config = {
    name: "pr",
    version: "1.0.0",
    hasPermssion: 0,
    credits: "Van",
    description: "Send profile picture of a user in high quality",
    commandCategory: "Utility",
    usages: "(reply to a message)",
    cooldowns: 3
};

module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID } = event;

    let targetID;

    if (event.messageReply) {
        targetID = String(event.messageReply.senderID);
    } else if (args[0] && !isNaN(args[0])) {
        targetID = args[0];
    } else {
        targetID = String(event.senderID);
    }

    const stopTyping = api.sendTypingIndicator(threadID, () => {});
    await new Promise(r => setTimeout(r, 1500));
    try { if (stopTyping) stopTyping(); } catch {}

    try {
        let userName = "المستخدم";
        try {
            const info = await api.getUserInfo(targetID);
            if (info && info[targetID]) userName = info[targetID].name;
        } catch {}

        const avatarURL = `https://graph.facebook.com/${targetID}/picture?width=1000&height=1000&access_token=6628568379%7Cc1e620fa708a1d5696fb991c1bde5662`;
        const res = await axios.get(avatarURL, { responseType: "arraybuffer", timeout: 10000 });
        const tmpPath = path.join(__dirname, "data", `pr_${targetID}.jpg`);
        fs.writeFileSync(tmpPath, Buffer.from(res.data));

        await api.sendMessage({
            body: `📸 صورة البروفايل لـ ${userName}`,
            attachment: [fs.createReadStream(tmpPath)]
        }, threadID, messageID);

        setTimeout(() => { try { fs.unlinkSync(tmpPath); } catch {} }, 15000);
    } catch (e) {
        api.sendMessage("❌ تعذر جلب صورة البروفايل.", threadID, messageID);
    }
};
