const fs = require("fs");
const path = require("path");

const actionImgPath = path.join(__dirname, "data", "action.jpg");

module.exports.config = {
    name: "admin",
    version: "2.0.0",
    hasPermssion: 1,
    credits: "Santer",
    description: "تعيين عضو كادمن في الكروب (رد على رسالته)",
    commandCategory: "Admin",
    usages: "(رد على رسالة العضو)",
    cooldowns: 3
};

module.exports.run = async function ({ api, event }) {
    const { threadID, messageID } = event;

    if (!event.messageReply) return api.sendMessage("❌ رد على رسالة العضو لتعيينه ادمن.", threadID, messageID);

    const targetID = String(event.messageReply.senderID);

    api.changeAdminStatus(threadID, targetID, true, async (err) => {
        if (err) return api.sendMessage("❌ فشل تعيين الادمن. تأكد أن البوت لديه صلاحية الادمن.", threadID, messageID);

        let userName = targetID;
        try {
            const info = await api.getUserInfo(targetID);
            if (info && info[targetID]) userName = info[targetID].name;
        } catch {}

        const msgBody = `✅ تم تعيين ${userName} كادمن في الكروب.`;

        try {
            if (fs.existsSync(actionImgPath)) {
                return api.sendMessage({
                    body: msgBody,
                    attachment: fs.createReadStream(actionImgPath)
                }, threadID, messageID);
            }
        } catch {}

        api.sendMessage(msgBody, threadID, messageID);
    });
};
