module.exports.config = {
    name: "res",
    version: "1.0.0",
    hasPermssion: 2,
    credits: "Van",
    description: "Restart the bot",
    commandCategory: "Admin",
    usages: "",
    cooldowns: 10
};

module.exports.run = async function ({ api, event }) {
    const { threadID, messageID } = event;
    await api.sendMessage("🔄 Restarting bot... Please wait.", threadID, messageID);
    await new Promise(r => setTimeout(r, 1500));
    process.exit(1);
};
