module.exports.config = {
    name: "re",
    version: "1.0.0",
    hasPermssion: 1,
    credits: "Santer",
    description: "Delete a bot message by replying to it",
    commandCategory: "Admin",
    usages: "(reply to bot message)",
    cooldowns: 2
};

module.exports.run = async function ({ api, event }) {
    const { threadID, messageID } = event;
    const botID = String(api.getCurrentUserID());

    if (!event.messageReply) return api.sendMessage("❌ Reply to a bot message to delete it.", threadID, messageID);

    const targetSenderID = String(event.messageReply.senderID);
    if (targetSenderID !== botID) return api.sendMessage("❌ You can only delete bot messages.", threadID, messageID);

    try {
        await api.unsendMessage(event.messageReply.messageID);
        try { await api.unsendMessage(messageID); } catch (e) {}
    } catch (e) {
        api.sendMessage("❌ Could not delete that message.", threadID, messageID);
    }
};
