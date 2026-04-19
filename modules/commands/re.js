module.exports.config = {
    name: "re",
    version: "2.0.0",
    hasPermssion: 1,
    credits: "Santer",
    description: "Remove group admin role from a member (reply to their message)",
    commandCategory: "Admin",
    usages: "(reply to member)",
    cooldowns: 3
};

module.exports.run = async function ({ api, event }) {
    const { threadID, messageID } = event;

    if (!event.messageReply) return api.sendMessage("❌ Reply to the member's message to demote them.", threadID, messageID);

    const targetID = String(event.messageReply.senderID);
    const botID = String(api.getCurrentUserID());

    if (targetID === botID) return api.sendMessage("❌ I can't demote myself.", threadID, messageID);

    const globalAdmins = (global.config.ADMINBOT || []).map(String);
    if (globalAdmins.includes(targetID)) return api.sendMessage("❌ Can't demote a bot admin.", threadID, messageID);

    api.changeAdminStatus(threadID, targetID, false, (err) => {
        if (err) return api.sendMessage("❌ Could not demote this member. Make sure I have admin rights.", threadID, messageID);
        api.sendMessage("✅ Admin role removed from member.", threadID, messageID);
    });
};
