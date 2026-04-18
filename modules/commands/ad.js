module.exports.config = {
    name: "ad",
    version: "1.0.0",
    hasPermssion: 1,
    credits: "Santer",
    description: "إضافة أو إزالة أدمن البوت",
    commandCategory: "إدارة",
    usages: "(رد على رسالة) | (رد على رسالة) re",
    cooldowns: 3
};

module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID } = event;

    if (!event.messageReply) return api.sendMessage("❌ يجب الرد على رسالة العضو المراد إضافته/إزالته", threadID, messageID);

    const targetID = String(event.messageReply.senderID);
    const config = require("../../config.json");
    const fs = require("fs");
    const configPath = require("path").join(process.cwd(), "config.json");

    if (args[0] === "re") {
        const idx = config.ADMINBOT.indexOf(targetID);
        if (idx === -1) return api.sendMessage("❌ هذا العضو ليس أدمناً في البوت", threadID, messageID);
        config.ADMINBOT.splice(idx, 1);
        fs.writeFileSync(configPath, JSON.stringify(config, null, 4));
        global.config.ADMINBOT = config.ADMINBOT;
        return api.sendMessage("✅ تم سحب صلاحيات الأدمن من العضو", threadID, messageID);
    }

    if (config.ADMINBOT.includes(targetID)) return api.sendMessage("❌ هذا العضو أدمن بالفعل", threadID, messageID);
    config.ADMINBOT.push(targetID);
    fs.writeFileSync(configPath, JSON.stringify(config, null, 4));
    global.config.ADMINBOT = config.ADMINBOT;
    api.sendMessage(`✅ تم إضافة العضو (${targetID}) كأدمن للبوت`, threadID, messageID);
};
