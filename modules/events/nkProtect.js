const fs = require("fs");
const path = require("path");

const dataPath = path.join(__dirname, "../commands/data/nkProtection.json");

function loadData() {
    try {
        if (!fs.existsSync(dataPath)) return {};
        return JSON.parse(fs.readFileSync(dataPath, "utf-8"));
    } catch { return {}; }
}

function saveData(data) {
    try { fs.writeFileSync(dataPath, JSON.stringify(data, null, 2), "utf-8"); } catch (e) {}
}

module.exports.config = {
    name: "nkProtect",
    eventType: ["log:user-nickname-changed"],
    version: "2.0.0",
    credits: "Santer",
    description: "Protect nicknames — reset immediately if changed by non-admin"
};

module.exports.run = async function ({ api, event }) {
    const { threadID } = event;
    const data = loadData();
    if (!data[threadID]) return;

    const { name, adminIDs } = data[threadID];
    const authorID = String(event.author);
    const botID = String(api.getCurrentUserID());
    const changedUID = String(event.logMessageData.participant_id);

    if (authorID === botID) return;

    const globalAdmins = (global.config.ADMINBOT || []).map(String);

    if (globalAdmins.includes(authorID)) {
        const newName = event.logMessageData.nickname || name;
        data[threadID].name = newName;
        saveData(data);
        return;
    }

    if (adminIDs && adminIDs.includes(authorID)) {
        const newName = event.logMessageData.nickname || name;
        data[threadID].name = newName;
        saveData(data);
        return;
    }

    try {
        await new Promise(r => setTimeout(r, 2000));
        api.changeNickname(name, threadID, changedUID);
    } catch (e) {}
};
