const fs = require("fs");
const path = require("path");

const dataPath = path.join(__dirname, "data", "lockData.json");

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
    name: "lock",
    version: "1.0.0",
    hasPermssion: 1,
    credits: "Santer",
    description: "Lock bot to admins only or open to everyone",
    commandCategory: "Admin",
    usages: "on | off",
    cooldowns: 3
};

module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID } = event;
    const action = args[0];

    if (action === "on") {
        const data = loadData();
        data[threadID] = true;
        saveData(data);
        return api.sendMessage("🔒 Bot locked — admins only can use commands.", threadID, messageID);
    }

    if (action === "off") {
        const data = loadData();
        delete data[threadID];
        saveData(data);
        return api.sendMessage("🔓 Bot unlocked — everyone can use commands.", threadID, messageID);
    }

    api.sendMessage("❌ Usage:\n|lock on — lock to admins\n|lock off — open to everyone", threadID, messageID);
};
