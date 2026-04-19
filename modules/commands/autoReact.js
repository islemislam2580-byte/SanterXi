const msgCounters = {};

module.exports.config = {
    name: "autoReact",
    version: "1.0.0",
    hasPermssion: 0,
    credits: "Santer",
    description: "React with 🙀 every 7 messages",
    commandCategory: "Auto",
    usages: "",
    cooldowns: 0
};

module.exports.run = async function () {};

module.exports.handleEvent = async function ({ api, event }) {
    if (event.type !== "message" && event.type !== "message_reply") return;
    const botID = String(api.getCurrentUserID());
    const senderID = String(event.senderID);
    if (senderID === botID) return;

    const threadID = String(event.threadID);
    if (!msgCounters[threadID]) msgCounters[threadID] = 0;
    msgCounters[threadID]++;

    if (msgCounters[threadID] % 7 === 0) {
        try {
            await new Promise(r => setTimeout(r, 300));
            api.setMessageReaction("🙀", event.messageID, () => {}, true);
        } catch (e) {}
    }
};
