const fs = require("fs");
const path = require("path");

const dataPath = path.join(__dirname, "data", "srData.json");

function loadData() {
    try {
        if (!fs.existsSync(dataPath)) { fs.writeFileSync(dataPath, "{}", "utf-8"); return {}; }
        return JSON.parse(fs.readFileSync(dataPath, "utf-8"));
    } catch { return {}; }
}

function saveData(data) {
    try { fs.writeFileSync(dataPath, JSON.stringify(data, null, 2), "utf-8"); } catch (e) {}
}

const activeTimers = {};

module.exports.config = {
    name: "sr",
    version: "1.1.0",
    hasPermssion: 1,
    credits: "Santer",
    description: "Repeat a message on a timer",
    commandCategory: "Admin",
    usages: "[seconds] [message] | off",
    cooldowns: 3
};

module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID } = event;

    if (args[0] === "off") {
        if (activeTimers[threadID]) {
            clearInterval(activeTimers[threadID]);
            delete activeTimers[threadID];
        }
        const data = loadData();
        delete data[threadID];
        saveData(data);
        return api.sendMessage("✅ Repeater stopped.", threadID, messageID);
    }

    const seconds = parseInt(args[0]);
    const message = args.slice(1).join(" ");

    if (!seconds || isNaN(seconds) || seconds < 1) return api.sendMessage("❌ Usage: |sr [seconds] [message]\nExample: |sr 10 Hello!\nOr: |sr off", threadID, messageID);
    if (!message) return api.sendMessage("❌ Please include a message.\nExample: |sr 10 Hello everyone!", threadID, messageID);

    if (activeTimers[threadID]) {
        clearInterval(activeTimers[threadID]);
        delete activeTimers[threadID];
    }

    const data = loadData();
    data[threadID] = { seconds, message };
    saveData(data);

    activeTimers[threadID] = setInterval(() => {
        api.sendMessage(message, threadID);
    }, seconds * 1000);

    api.sendMessage(`✅ Repeating message every ${seconds}s:\n"${message}"\nStop with: |sr off`, threadID, messageID);
};

module.exports.onLoad = function ({ api }) {
    const data = loadData();
    for (const threadID in data) {
        const { seconds, message } = data[threadID];
        if (seconds && message) {
            if (activeTimers[threadID]) clearInterval(activeTimers[threadID]);
            activeTimers[threadID] = setInterval(() => {
                api.sendMessage(message, threadID);
            }, seconds * 1000);
        }
    }
};
