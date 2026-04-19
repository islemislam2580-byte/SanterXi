const msgCounters = {};

const EMOJIS = [
    "❤️", "😂", "😮", "😢", "😡", "👍", "🔥", "🥰", "😍", "🤩",
    "😎", "🤣", "💀", "👏", "🫡", "😭", "🥲", "😅", "🤔", "😴",
    "🤯", "🥳", "😤", "😇", "🙈", "💯", "⚡", "👌", "🫶", "🤙"
];

module.exports.config = {
    name: "autoReact",
    version: "2.0.0",
    hasPermssion: 0,
    credits: "Van",
    description: "React with random emoji every 15 messages",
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

    if (msgCounters[threadID] % 15 === 0) {
        try {
            await new Promise(r => setTimeout(r, Math.floor(Math.random() * 1000) + 200));
            const randomEmoji = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
            api.setMessageReaction(randomEmoji, event.messageID, () => {}, true);
        } catch {}
    }
};
