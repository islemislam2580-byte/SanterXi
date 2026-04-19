module.exports.config = {
    name: "admin",
    version: "1.0.0",
    hasPermssion: 1,
    credits: "Santer",
    description: "Make a member a group admin (reply to their message)",
    commandCategory: "Admin",
    usages: "(reply to member)",
    cooldowns: 3
};

module.exports.run = async function ({ api, event }) {
    const { threadID, messageID } = event;

    if (!event.messageReply) return api.sendMessage("❌ Reply to the member's message to promote them.", threadID, messageID);

    const targetID = String(event.messageReply.senderID);

    api.changeAdminStatus(threadID, targetID, true, (err) => {
        if (err) return api.sendMessage("❌ Could not promote this member. Make sure I have admin rights.", threadID, messageID);
        api.sendMessage("✅ Member promoted to group admin.", threadID, messageID);
    });
};
