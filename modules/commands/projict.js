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

async function saveNicknames(api, threadID) {
    try {
        const info = await api.getThreadInfo(threadID);
        const nicknames = {};
        const customNicknames = info.customNicknames || {};
        for (const uid of (info.participantIDs || [])) {
            nicknames[uid] = customNicknames[uid] || "";
        }
        return nicknames;
    } catch { return {}; }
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

async function restoreNicknames(api, threadID, nicknames) {
    for (const [uid, nick] of Object.entries(nicknames || {})) {
        if (nick) {
            try {
                await api.changeNickname(nick, threadID, uid);
                await new Promise(r => setTimeout(r, 600));
            } catch {}
        }
    }
}

module.exports.config = {
    name: "projict",
    version: "2.0.0",
    hasPermssion: 1,
    credits: "Santer",
    description: "مسح الكنيات تلقائياً | projict off لإيقافها وإعادتها",
    commandCategory: "Admin",
    usages: "projict | projict off",
    cooldowns: 5
};

module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID } = event;
    const sub = (args[0] || "").toLowerCase();

    if (sub === "off") {
        if (activeTimers[threadID]) {
            clearInterval(activeTimers[threadID]);
            delete activeTimers[threadID];
        }
        const data = loadData();
        const savedNicknames = data[threadID]?.nicknames || {};
        delete data[threadID];
        saveData(data);

        if (Object.keys(savedNicknames).length > 0) {
            await api.sendMessage("⏳ جاري إعادة الكنيات...", threadID, messageID);
            await restoreNicknames(api, threadID, savedNicknames);
            return api.sendMessage("✅ تم إيقاف projict وإعادة الكنيات.", threadID, messageID);
        }

        return api.sendMessage("✅ تم إيقاف projict.", threadID, messageID);
    }

    if (activeTimers[threadID]) {
        clearInterval(activeTimers[threadID]);
        delete activeTimers[threadID];
    }

    const nicknames = await saveNicknames(api, threadID);
    await clearAllNicknames(api, threadID);

    activeTimers[threadID] = setInterval(() => {
        clearAllNicknames(api, threadID);
    }, 30 * 1000);

    const data = loadData();
    data[threadID] = { active: true, nicknames };
    saveData(data);

    return api.sendMessage("✅ projict تفعّل — تم مسح الكنيات.\nكل 30 ثانية يتم المسح تلقائياً.\n|projict off للإيقاف وإعادة الكنيات.", threadID, messageID);
};

module.exports.onLoad = function ({ api }) {
    const data = loadData();
    for (const threadID in data) {
        if (data[threadID]?.active === true) {
            if (activeTimers[threadID]) clearInterval(activeTimers[threadID]);
            activeTimers[threadID] = setInterval(() => {
                clearAllNicknames(api, threadID);
            }, 30 * 1000);
        }
    }
};
