const fs = require("fs");
const path = require("path");
const BOT_NICKNAME = "⟅𝗗𝖾𝗏𝑖𝗹↝𝙑꙰𝖺𝗇☠︎︎";
const welcomeImagePath = path.join(__dirname, "../../attached_assets/Jamilm(GIF)_1776701099582.gif");

module.exports.config = {
    name: "joinNoti",
    eventType: ["log:subscribe"],
    version: "7.0.0",
    credits: "Van",
    description: "Send welcome image when member joins"
};

module.exports.run = async function ({ api, event, Users }) {
    const { threadID, logMessageData } = event;
    const botID = api.getCurrentUserID();
    const botAdded = logMessageData.addedParticipants.some(p => p.userFbId == botID);

    if (botAdded) {
        try { api.changeNickname(BOT_NICKNAME, threadID, botID); } catch {}
        return;
    }

    for (const p of logMessageData.addedParticipants) {
        if (p.userFbId == botID) continue;
        const userName = p.fullName || "Member";
        const memberUID = String(p.userFbId);

        if (!global.data.allUserID.includes(memberUID)) {
            try {
                await Users.createData(memberUID, { name: userName, data: {} });
                global.data.userName.set(memberUID, userName);
                global.data.allUserID.push(memberUID);
            } catch {}
        }

        try {
            const message = {
                body: `𝗩𝗔𝗡 ${userName} ❄`,
                mentions: [{ tag: userName, id: memberUID }]
            };
            if (fs.existsSync(welcomeImagePath)) message.attachment = [fs.createReadStream(welcomeImagePath)];
            await api.sendMessage(message, threadID);
        } catch {}

        await new Promise(r => setTimeout(r, 500));
    }
};
