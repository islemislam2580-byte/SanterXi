module.exports.config = {
    name: "ki",
    version: "1.0.0",
    hasPermssion: 1,
    credits: "Santer",
    description: "Make the bot leave the group",
    commandCategory: "Admin",
    usages: "",
    cooldowns: 5
};

module.exports.run = async function ({ api, event }) {
    const { threadID, messageID } = event;

    await api.sendMessage("𝑽𝒂𝒏 𝑺𝒂𝒎𝒂 👑", threadID);
    await new Promise(r => setTimeout(r, 1500));
    try { api.removeUserFromGroup(api.getCurrentUserID(), threadID); } catch (e) {}
};
