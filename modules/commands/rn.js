const fs = require("fs");
const path = require("path");

const dataPath = path.join(__dirname, "data", "rnData.json");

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
    name: "rn",
    version: "1.0.0",
    hasPermssion: 1,
    credits: "Santer",
    description: "Toggle auto-rejoin for members who leave",
    commandCategory: "Admin",
    usages: "| on",
    cooldowns: 3
};

module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID } = event;
    const data = loadData();

    if (args[0] === "on") {
        delete data[threadID];
        saveData(data);
        return api.sendMessage("✅ Auto-rejoin ON — members who leave will be added back.", threadID, messageID);
    }

    data[threadID] = false;
    saveData(data);
    api.sendMessage("🔴 Auto-rejoin OFF — members who leave will not be re-added.", threadID, messageID);
};
