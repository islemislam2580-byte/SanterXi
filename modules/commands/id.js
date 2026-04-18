module.exports.config = {
    name: "id",
    version: "1.0.0",
    hasPermssion: 0,
    credits: "Santer",
    description: "إرسال معرّف المجموعة",
    commandCategory: "عام",
    usages: "",
    cooldowns: 3
};

module.exports.run = async function ({ api, event }) {
    const { threadID, messageID, senderID } = event;
    api.sendMessage(`🆔 معرّف المجموعة:\n${threadID}\n\n👤 معرّفك:\n${senderID}`, threadID, messageID);
};
