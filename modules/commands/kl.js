module.exports.config = {
    name: "kl",
    version: "1.0.0",
    hasPermssion: 1,
    credits: "Van",
    description: "Delete/unsend a replied message",
    commandCategory: "Admin",
    usages: "(reply to a message)",
    cooldowns: 3
};

module.exports.run = async function ({ api, event }) {
    const { threadID, messageID } = event;

    if (!event.messageReply) {
        return api.sendMessage("❌ رد على الرسالة التي تريد حذفها.", threadID, messageID);
    }

    const targetMsgID = event.messageReply.messageID;

    try {
        await api.unsendMessage(targetMsgID);
        try { await api.unsendMessage(messageID); } catch {}
    } catch {
        api.sendMessage("❌ لا يمكن حذف هذه الرسالة.", threadID, messageID);
    }
};
