const fs = require("fs");
const path = require("path");

module.exports.config = {
    name: "joinNoti",
    eventType: ["log:subscribe"],
    version: "4.0.0",
    credits: "Santer",
    description: "Send image when bot or members join the group"
};

module.exports.run = async function ({ api, event, Users }) {
    const { threadID, logMessageData } = event;
    const botID = api.getCurrentUserID();
    const botAdded = logMessageData.addedParticipants.some(p => p.userFbId == botID);

    if (botAdded) {
        const imgPath = path.join(__dirname, "../commands/data/welcome.jpg");
        try {
            await new Promise(r => setTimeout(r, 1000));
            api.changeNickname("𝑽𝑨𝑵/𝑺𝑨𝑴𝑨-❄", threadID, botID);
        } catch (e) {}

        try {
            const attachment = fs.existsSync(imgPath) ? [fs.createReadStream(imgPath)] : [];
            api.sendMessage({
                body: `Hello everyone! I'm ${global.config.BOTNAME || "Van"} 🤖\nPrefix: ${global.config.PREFIX || "|"}\nType ${global.config.PREFIX || "|"}menu to see all commands`,
                attachment
            }, threadID);
        } catch (e) {
            api.sendMessage(`Hello! I'm ${global.config.BOTNAME || "Van"} 🤖\nType ${global.config.PREFIX || "|"}menu for commands`, threadID);
        }
        return;
    }

    const lockDataPath = path.join(__dirname, "../commands/data/lockData.json");
    try {
        const lockData = JSON.parse(fs.readFileSync(lockDataPath, "utf-8"));
        if (lockData[threadID] === true) return;
    } catch (e) {}

    const memberImgPath = path.join(__dirname, "../commands/data/joinmember.jpg");

    for (const p of logMessageData.addedParticipants) {
        if (p.userFbId == botID) continue;
        const userName = p.fullName;

        if (!global.data.allUserID.includes(p.userFbId)) {
            try {
                await Users.createData(p.userFbId, { name: userName, data: {} });
                global.data.userName.set(p.userFbId, userName);
                global.data.allUserID.push(p.userFbId);
            } catch (e) {}
        }

        try {
            const attachment = fs.existsSync(memberImgPath) ? [fs.createReadStream(memberImgPath)] : [];
            api.sendMessage({
                body: `👋 Welcome ${userName}!`,
                attachment,
                mentions: [{ tag: userName, id: p.userFbId }]
            }, threadID);
        } catch (e) {}

        await new Promise(r => setTimeout(r, 500));
    }
};
