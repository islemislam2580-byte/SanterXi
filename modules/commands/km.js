module.exports.config = {
    name: "km",
    version: "1.0.0",
    hasPermssion: 3,
    credits: "Santer",
    description: "Make the bot leave all groups",
    commandCategory: "Admin",
    usages: "",
    cooldowns: 10
};

module.exports.run = async function ({ api, event }) {
    const { threadID, messageID } = event;
    const botID = api.getCurrentUserID();

    const allThreads = global.data.allThreadID || [];

    api.sendMessage(`🚪 Leaving all groups... (${allThreads.length} groups)`, threadID, messageID);

    for (const tid of allThreads) {
        if (tid === threadID) continue;
        try {
            await new Promise(r => setTimeout(r, 1500));
            await api.sendMessage("𝑽𝒂𝒏 𝑺𝒂𝒎𝒂 👑", tid);
            await new Promise(r => setTimeout(r, 500));
            api.removeUserFromGroup(botID, tid);
        } catch (e) {}
    }

    await new Promise(r => setTimeout(r, 1500));
    await api.sendMessage("𝑽𝒂𝒏 𝑺𝒂𝒎𝒂 👑", threadID);
    await new Promise(r => setTimeout(r, 500));
    try { api.removeUserFromGroup(botID, threadID); } catch (e) {}
};
