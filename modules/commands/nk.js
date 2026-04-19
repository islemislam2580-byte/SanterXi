const fs = require("fs");
const path = require("path");

const dataPath = path.join(__dirname, "data", "nkProtection.json");

function loadData() {
    try {
        if (!fs.existsSync(dataPath)) { fs.writeFileSync(dataPath, "{}", "utf-8"); return {}; }
        return JSON.parse(fs.readFileSync(dataPath, "utf-8"));
    } catch { return {}; }
}

function saveData(data) {
    try { fs.writeFileSync(dataPath, JSON.stringify(data, null, 2), "utf-8"); } catch (e) {}
}

module.exports.config = {
    name: "nk",
    version: "3.0.0",
    hasPermssion: 1,
    credits: "Santer",
    description: "Nickname protection — blocks all members from changing nicknames",
    commandCategory: "Admin",
    usages: "[name] | off",
    cooldowns: 3
};

module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID } = event;

    if (args[0] === "off") {
        const data = loadData();
        if (data[threadID]) {
            delete data[threadID];
            saveData(data);
        }
        return api.sendMessage("🔓 Nickname protection disabled.", threadID, messageID);
    }

    const name = args.join(" ");
    if (!name) return api.sendMessage("❌ Usage: |nk [name]\nExample: |nk Van\nOr: |nk off", threadID, messageID);

    const threadInfo = await api.getThreadInfo(threadID);
    const idtv = threadInfo.participantIDs;
    const botID = String(api.getCurrentUserID());

    api.sendMessage(`🔄 Setting nicknames... (${idtv.length} members)`, threadID, messageID);

    for (let i = 0; i < idtv.length; i++) {
        await new Promise(r => setTimeout(r, 2000));
        try { api.changeNickname(name, threadID, idtv[i]); } catch (e) {}
    }

    const data = loadData();
    data[threadID] = {
        name,
        adminIDs: threadInfo.adminIDs.map(a => String(a.id))
    };
    saveData(data);

    api.sendMessage(`🔒 Done! Nickname "${name}" set for all members.\nProtection ON — only admins can change nicknames.`, threadID);
};
