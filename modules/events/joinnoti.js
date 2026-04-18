const fs = require("fs");
const path = require("path");

module.exports.config = {
    name: "joinNoti",
    eventType: ["log:subscribe"],
    version: "2.0.0",
    credits: "Santer",
    description: "إشعار دخول البوت أو الأعضاء للمجموعة"
};

module.exports.run = async function ({ api, event, Users }) {
    const { threadID, logMessageData } = event;
    const botID = api.getCurrentUserID();
    const botAdded = logMessageData.addedParticipants.some(p => p.userFbId == botID);

    if (botAdded) {
        const imgPath = path.join(__dirname, "../commands/data/welcome.jpg");
        try {
            if (fs.existsSync(imgPath)) {
                await api.sendMessage({
                    body: `مرحباً بالجميع! أنا ${global.config.BOTNAME || "Van"} 🤖\nالبادئة: ${global.config.PREFIX || "|"}\nاكتب ${global.config.PREFIX || "|"}menu لعرض الأوامر`,
                    attachment: fs.createReadStream(imgPath)
                }, threadID);
            } else {
                await api.sendMessage(`مرحباً بالجميع! أنا ${global.config.BOTNAME || "Van"} 🤖\nالبادئة: ${global.config.PREFIX || "|"}\nاكتب ${global.config.PREFIX || "|"}menu لعرض الأوامر`, threadID);
            }
        } catch (e) {
            await api.sendMessage(`مرحباً! أنا ${global.config.BOTNAME || "Van"} 🤖\nاكتب ${global.config.PREFIX || "|"}menu لعرض الأوامر`, threadID);
        }
        return;
    }

    for (const p of logMessageData.addedParticipants) {
        if (p.userFbId == botID) continue;
        const userName = p.fullName;
        if (!global.data.allUserID.includes(p.userFbId)) {
            await Users.createData(p.userFbId, { name: userName, data: {} });
            global.data.userName.set(p.userFbId, userName);
            global.data.allUserID.push(p.userFbId);
        }
    }
};
