const fs = require("fs");
const path = require("path");

const actionImgPath = path.join(__dirname, "data", "action.jpg");

module.exports.config = {
    name: "add",
    version: "1.0.0",
    hasPermssion: 1,
    credits: "Santer",
    description: "يضيف ادمن البوت كادمن في الكروب",
    commandCategory: "Admin",
    usages: "add",
    cooldowns: 5
};

module.exports.run = async function ({ api, event }) {
    const { threadID, messageID } = event;

    const adminBotList = (global.config.ADMINBOT || []).map(String);
    if (adminBotList.length === 0) {
        return api.sendMessage("❌ لا يوجد ادمن بوت مُعرَّف في الإعدادات.", threadID, messageID);
    }

    let successCount = 0;
    let failCount = 0;

    for (const adminID of adminBotList) {
        try {
            await new Promise((resolve, reject) => {
                api.changeAdminStatus(threadID, adminID, true, (err) => {
                    if (err) { failCount++; resolve(); }
                    else { successCount++; resolve(); }
                });
            });
            await new Promise(r => setTimeout(r, 1000));
        } catch {
            failCount++;
        }
    }

    const msgBody = successCount > 0
        ? `✅ تم تعيين ${successCount} ادمن بوت كادمن في الكروب.`
        : "❌ فشل تعيين الادمن. تأكد أن البوت لديه صلاحية الادمن.";

    try {
        if (fs.existsSync(actionImgPath)) {
            return api.sendMessage({
                body: msgBody,
                attachment: fs.createReadStream(actionImgPath)
            }, threadID, messageID);
        }
    } catch {}

    api.sendMessage(msgBody, threadID, messageID);
};
