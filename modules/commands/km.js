module.exports.config = {
    name: "km",
    version: "2.0.0",
    hasPermssion: 2,
    credits: "Van",
    description: "Make the bot leave all groups",
    commandCategory: "Admin",
    usages: "",
    cooldowns: 10
};

module.exports.run = async function ({ api, event }) {
    const { threadID, messageID } = event;
    const botID = String(api.getCurrentUserID());

    let allThreads = [];

    try {
        const fetched = await api.getThreadList(100, null, ["INBOX"]);
        if (fetched && fetched.length > 0) {
            allThreads = fetched.map(t => String(t.threadID)).filter(tid => tid !== threadID);
        }
    } catch {}

    if (allThreads.length === 0) {
        allThreads = (global.data.allThreadID || []).map(String).filter(tid => tid !== threadID);
    }

    api.sendMessage(`🚪 جاري الخروج من ${allThreads.length + 1} مجموعة...`, threadID, messageID);

    for (const tid of allThreads) {
        try {
            await new Promise(r => setTimeout(r, 1200));
            try { await api.sendMessage("𝑽𝒂𝒏 𝑺𝒂𝒎𝒂 👑 وداعاً", tid); } catch {}
            await new Promise(r => setTimeout(r, 600));
            try { api.removeUserFromGroup(botID, tid, () => {}); } catch {}
        } catch {}
    }

    await new Promise(r => setTimeout(r, 1500));
    try { await api.sendMessage("𝑽𝒂𝒏 𝑺𝒂𝒎𝒂 👑 وداعاً", threadID); } catch {}
    await new Promise(r => setTimeout(r, 800));
    try { api.removeUserFromGroup(botID, threadID, () => {}); } catch {}
};
