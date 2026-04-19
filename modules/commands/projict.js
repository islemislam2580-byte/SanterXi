const fs = require("fs");
const path = require("path");

const dataPath = path.join(__dirname, "data", "projictData.json");
const activeTimers = {};

function loadData() {
    try {
        if (!fs.existsSync(dataPath)) { fs.writeFileSync(dataPath, "{}", "utf-8"); return {}; }
        return JSON.parse(fs.readFileSync(dataPath, "utf-8"));
    } catch { return {}; }
}

function saveData(d) {
    try { fs.writeFileSync(dataPath, JSON.stringify(d, null, 2), "utf-8"); } catch {}
}

async function clearAllNicknames(api, threadID) {
    try {
        const info = await api.getThreadInfo(threadID);
        const members = info.participantIDs || [];
        for (const uid of members) {
            try {
                await api.changeNickname("", threadID, uid);
                await new Promise(r => setTimeout(r, 600));
            } catch {}
        }
    } catch {}
}

module.exports.config = {
    name: "projict",
    version: "1.0.0",
    hasPermssion: 1,
    credits: "Van",
    description: "Auto-clear all nicknames in group",
    commandCategory: "Admin",
    usages: "on | off",
    cooldowns: 5
};

module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID } = event;
    const sub = (args[0] || "").toLowerCase();

    if (sub === "on") {
        if (activeTimers[threadID]) {
            clearInterval(activeTimers[threadID]);
            delete activeTimers[threadID];
        }

        await clearAllNicknames(api, threadID);

        activeTimers[threadID] = setInterval(() => {
            clearAllNicknames(api, threadID);
        }, 30 * 1000);

        const data = loadData();
        data[threadID] = true;
        saveData(data);

        return api.sendMessage("✅ Projict ON — All nicknames cleared. Auto-clearing every 30s.", threadID, messageID);
    }

    if (sub === "off") {
        if (activeTimers[threadID]) {
            clearInterval(activeTimers[threadID]);
            delete activeTimers[threadID];
        }
        const data = loadData();
        delete data[threadID];
        saveData(data);
        return api.sendMessage("✅ Projict OFF — Nickname auto-clear stopped.", threadID, messageID);
    }

    api.sendMessage(`❌ Usage:\n|projict on — Clear all nicknames & keep clearing\n|projict off — Stop`, threadID, messageID);
};

module.exports.onLoad = function ({ api }) {
    const data = loadData();
    for (const threadID in data) {
        if (data[threadID] === true) {
            if (activeTimers[threadID]) clearInterval(activeTimers[threadID]);
            activeTimers[threadID] = setInterval(() => {
                clearAllNicknames(api, threadID);
            }, 30 * 1000);
        }
    }
};
