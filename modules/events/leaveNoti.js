const fs   = require("fs");
const path = require("path");

module.exports.config = {
    name: "leaveNoti",
    eventType: ["log:unsubscribe"],
    version: "2.0.0",
    credits: "Van",
    description: "Send GIF and message when someone leaves the group"
};

module.exports.run = async function ({ api, event }) {
    const { threadID, logMessageData } = event;

    try {
        const leftUserID = logMessageData?.leftParticipantFbId;
        if (!leftUserID) return;

        let userName = "عضو";
        try {
            const info = await api.getUserInfo(leftUserID);
            if (info && info[leftUserID]) {
                userName = info[leftUserID].name || "عضو";
            }
        } catch {}

        const gifPath = path.join(process.cwd(), "attached_assets", "mkaraya💌(GIF)_1776709844047.gif");

        if (fs.existsSync(gifPath)) {
            await api.sendMessage(
                {
                    body: `𝗟𝗜𝗙𝗧 ${userName} 💔`,
                    attachment: [fs.createReadStream(gifPath)]
                },
                threadID
            );
        } else {
            await api.sendMessage(`𝗟𝗜𝗙𝗧 ${userName} 💔`, threadID);
        }
    } catch {}
};
