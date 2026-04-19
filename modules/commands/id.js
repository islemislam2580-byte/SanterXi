module.exports.config = {
    name: "id",
    version: "1.0.0",
    hasPermssion: 0,
    credits: "Santer",
    description: "Show group ID and your user ID",
    commandCategory: "Info",
    usages: "",
    cooldowns: 3
};

module.exports.run = async function ({ api, event }) {
    const { threadID, messageID, senderID } = event;
    api.sendMessage(`🆔 Group ID:\n${threadID}\n\n👤 Your ID:\n${senderID}`, threadID, messageID);
};
