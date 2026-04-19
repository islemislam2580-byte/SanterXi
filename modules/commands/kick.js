module.exports.config = {
    name: "kick",
    version: "1.0.0",
    hasPermssion: 1,
    credits: "Santer",
    description: "Kick a member from the group (reply to their message)",
    commandCategory: "Admin",
    usages: "(reply to member)",
    cooldowns: 3
};

module.exports.run = async function ({ api, event }) {
    const { threadID, messageID } = event;

    if (!event.messageReply) return api.sendMessage("❌ Reply to the member's message to kick them.", threadID, messageID);

    const targetID = String(event.messageReply.senderID);
    const botID = String(api.getCurrentUserID());

    if (targetID === botID) return api.sendMessage("❌ I can't kick myself.", threadID, messageID);

    const globalAdmins = (global.config.ADMINBOT || []).map(String);
    if (globalAdmins.includes(targetID)) return api.sendMessage("❌ Can't kick a bot admin.", threadID, messageID);

    api.removeUserFromGroup(targetID, threadID, (err) => {
        if (err) return api.sendMessage("❌ Could not kick this member. Make sure I have admin rights.", threadID, messageID);
    });
};
