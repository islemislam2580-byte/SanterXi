const fs = require("fs");
const path = require("path");

module.exports.config = {
    name: "adduser",
    version: "2.1.0",
    hasPermssion: 1,
    credits: "Santer",
    description: "Add a user to the group by link or UID",
    commandCategory: "Admin",
    usages: "[link or uid]",
    cooldowns: 5
};

module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID } = event;

    const lockDataPath = path.join(__dirname, "data", "lockData.json");
    try {
        const lockData = JSON.parse(fs.readFileSync(lockDataPath, "utf-8"));
        if (lockData[threadID] === true) return;
    } catch (e) {}

    const link = args.join(" ");
    if (!args[0]) return api.sendMessage("❌ Usage: |adduser [link or uid]\nExample: |adduser 100012345678", threadID, messageID);

    var { participantIDs, approvalMode, adminIDs } = await api.getThreadInfo(threadID);

    if (link.indexOf(".com/") !== -1) {
        try {
            const uidUser = await api.getUID(args[0]);
            if (participantIDs.includes(uidUser)) return api.sendMessage("❌ This user is already in the group.", threadID, messageID);
            api.addUserToGroup(uidUser, threadID, (err) => {
                if (err) return api.sendMessage("❌ Could not add this user.", threadID, messageID);
                if (approvalMode && !adminIDs.some(item => item.id == api.getCurrentUserID())) return api.sendMessage("✅ Added to approval list.", threadID, messageID);
                return api.sendMessage("✅ User added successfully.", threadID, messageID);
            });
        } catch (e) {
            api.sendMessage("❌ Could not get the UID from this link.", threadID, messageID);
        }
    } else {
        const uidUser = args[0];
        if (participantIDs.includes(uidUser)) return api.sendMessage("❌ This user is already in the group.", threadID, messageID);
        api.addUserToGroup(uidUser, threadID, (err) => {
            if (err) return api.sendMessage("❌ Could not add this user.", threadID, messageID);
            if (approvalMode && !adminIDs.some(item => item.id == api.getCurrentUserID())) return api.sendMessage("✅ Added to approval list.", threadID, messageID);
            return api.sendMessage("✅ User added successfully.", threadID, messageID);
        });
    }
};
