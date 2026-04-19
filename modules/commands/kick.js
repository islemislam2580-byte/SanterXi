const fs = require("fs");
const path = require("path");

const actionImgPath = path.join(__dirname, "data", "action.jpg");

module.exports.config = {
    name: "kick",
    version: "2.0.0",
    hasPermssion: 1,
    credits: "Santer",
    description: "طرد عضو من الكروب (رد على رسالته)",
    commandCategory: "Admin",
    usages: "(رد على رسالة العضو)",
    cooldowns: 3
};

module.exports.run = async function ({ api, event }) {
    const { threadID, messageID } = event;

    if (!event.messageReply) return api.sendMessage("❌ رد على رسالة العضو لطرده.", threadID, messageID);

    const targetID = String(event.messageReply.senderID);
    const botID = String(api.getCurrentUserID());

    if (targetID === botID) return api.sendMessage("❌ لا أستطيع طرد نفسي.", threadID, messageID);

    const globalAdmins = (global.config.ADMINBOT || []).map(String);
    if (globalAdmins.includes(targetID)) return api.sendMessage("❌ لا يمكن طرد ادمن البوت.", threadID, messageID);

    let userName = targetID;
    try {
        const info = await api.getUserInfo(targetID);
        if (info && info[targetID]) userName = info[targetID].name;
    } catch {}

    api.removeUserFromGroup(targetID, threadID, async (err) => {
        if (err) return api.sendMessage("❌ فشل الطرد. تأكد أن البوت لديه صلاحية الادمن.", threadID, messageID);

        const msgBody = `✅ تم طرد ${userName} من الكروب.`;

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
