const fs = require("fs");
const path = require("path");

const dataPath = path.join(__dirname, "../commands/data/vxProtection.json");

function loadData() {
    try {
        if (!fs.existsSync(dataPath)) return {};
        return JSON.parse(fs.readFileSync(dataPath, "utf-8"));
    } catch { return {}; }
}

module.exports.config = {
    name: "vxProtect",
    eventType: ["log:thread-name"],
    version: "2.0.0",
    credits: "Santer",
    description: "Protect group name — restore after 2s if changed"
};

module.exports.run = async function ({ api, event }) {
    const { threadID } = event;
    const data = loadData();
    if (!data[threadID]) return;

    const { name } = data[threadID];
    const botID = String(api.getCurrentUserID());
    const authorID = String(event.author);

    if (authorID === botID) return;

    const globalAdmins = (global.config.ADMINBOT || []).map(String);
    if (globalAdmins.includes(authorID)) return;

    try {
        await new Promise(r => setTimeout(r, 2000));
        api.setTitle(name, threadID);
    } catch (e) {}
};
