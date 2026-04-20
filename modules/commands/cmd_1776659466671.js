module.exports.config = {
    name: "قوة",
    version: "1.0.0",
    hasPermssion: 0,
    credits: "Santer",
    description: "اكتب كود فائل و أوامر للمحرر",
    commandCategory: "أدوات",
    usages: "[كود_الفائل] [المحتوى]",
    cooldowns: 5
};
module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID } = event;
    if (!args[0] || args.length < 2) {
        api.sendMessage('❌ ضرورة إدخال اسم ملف ومحتوى الكتابة', threadID, messageID);
        return;
    }
    const path = require('path');
    const fs = require('fs');
    const filePath = path.join(__dirname, args[0]);
    const content = args.slice(1).join(' ');
    try {
        fs.writeFileSync(filePath, content, 'utf-8');
        api.sendMessage(`✅ تم حفظ الملف ${args[0]}`, threadID, messageID);
    } catch (e) {
        api.sendMessage(`❌ خطأ أثناء حفظ الملف: ${e.message}`, threadID, messageID);
    }
};