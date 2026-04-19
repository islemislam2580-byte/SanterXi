module.exports.config = {
    name: "off",
    version: "1.0.0",
    hasPermssion: 2,
    credits: "Van",
    description: "Shut down the bot",
    commandCategory: "Admin",
    usages: "",
    cooldowns: 10
};

module.exports.run = async function ({ api, event }) {
    const { threadID, messageID } = event;
    await api.sendMessage("🔴 Bot is shutting down. Goodbye!", threadID, messageID);
    await new Promise(r => setTimeout(r, 1500));
    process.exit(0);
};
