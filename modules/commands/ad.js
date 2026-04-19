module.exports.config = {
    name: "ad",
    version: "1.1.0",
    hasPermssion: 1,
    credits: "Santer",
    description: "Add or remove bot admin (reply to member message)",
    commandCategory: "Admin",
    usages: "(reply) | (reply) re",
    cooldowns: 3
};

module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID } = event;

    if (!event.messageReply) return api.sendMessage("❌ Reply to the member's message to add/remove them.", threadID, messageID);

    const targetID = String(event.messageReply.senderID);
    const fs = require("fs");
    const configPath = require("path").join(process.cwd(), "config.json");

    let config;
    try { config = JSON.parse(fs.readFileSync(configPath, "utf-8")); } catch (e) {
        return api.sendMessage("❌ Error reading config.", threadID, messageID);
    }

    if (args[0] === "re") {
        const idx = config.ADMINBOT.indexOf(targetID);
        if (idx === -1) return api.sendMessage("❌ This member is not a bot admin.", threadID, messageID);
        config.ADMINBOT.splice(idx, 1);
        fs.writeFileSync(configPath, JSON.stringify(config, null, 4));
        global.config.ADMINBOT = config.ADMINBOT;
        return api.sendMessage(`✅ Admin privileges removed from (${targetID}).`, threadID, messageID);
    }

    if (config.ADMINBOT.includes(targetID)) return api.sendMessage("❌ This member is already a bot admin.", threadID, messageID);
    config.ADMINBOT.push(targetID);
    fs.writeFileSync(configPath, JSON.stringify(config, null, 4));
    global.config.ADMINBOT = config.ADMINBOT;
    api.sendMessage(`✅ (${targetID}) added as bot admin.`, threadID, messageID);
};
