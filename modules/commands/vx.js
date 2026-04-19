const fs = require("fs");
const path = require("path");

const dataPath = path.join(__dirname, "data", "vxProtection.json");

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
    name: "vx",
    version: "2.0.0",
    hasPermssion: 1,
    credits: "Santer",
    description: "Group name protection — blocks members from changing group name",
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
        return api.sendMessage("🔓 Group name protection disabled.", threadID, messageID);
    }

    const name = args.join(" ");
    if (!name) return api.sendMessage("❌ Usage: |vx [group name]\nExample: |vx My Group\nOr: |vx off", threadID, messageID);

    try { await api.setTitle(name, threadID); } catch (e) {}

    const data = loadData();
    data[threadID] = { name };
    saveData(data);

    api.sendMessage(`🔒 Group name set to "${name}".\nProtection is now ON — the group name will be restored if changed.`, threadID, messageID);
};
