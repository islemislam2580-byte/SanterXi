const fs = require('fs');

module.exports.config = {
    name: "kp",
    version: "1.0.0",
    hasPermssion: 0,
    credits: "Santer",
    description: "عرض جميع ملفات البوت وأسماؤها",
    commandCategory: "أدوات",
    usages: "[لاستخدام]",
    cooldowns: 5
};
module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID } = event;
    try {
        const files = fs.readdirSync(__dirname);
        if (files.length === 0) {
            return api.sendMessage("لا توجد ملفات في الدليل الحالي.", threadID, messageID);
        }
        const fileList = files.join("\n");
        return api.sendMessage(`الملفات الموجودة في الدليل:\n${fileList}`, threadID, messageID);
    } catch (err) {
        return api.sendMessage(`خطأ: ${err.message}`, threadID, messageID);
    }
};