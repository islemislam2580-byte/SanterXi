const fs = require("fs");
const path = require("path");

const dataPath = path.join(__dirname, "data", "nkProtection.json");

function loadData() {
    try {
        if (!fs.existsSync(dataPath)) return {};
        return JSON.parse(fs.readFileSync(dataPath, "utf-8"));
    } catch { return {}; }
}

function saveData(data) {
    fs.writeFileSync(dataPath, JSON.stringify(data, null, 2), "utf-8");
}

module.exports.config = {
    name: "setall",
    version: "2.0.0",
    hasPermssion: 1,
    credits: "Santer",
    description: "تعيين كنية لجميع الأعضاء وتفعيل الحماية",
    commandCategory: "إدارة",
    usages: "[الاسم]",
    cooldowns: 3
};

module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID } = event;
    const name = args.join(" ");
    if (!name) return api.sendMessage("❌ اكتب الاسم بعد الأمر\nمثال: |setall احمد", threadID, messageID);

    const threadInfo = await api.getThreadInfo(threadID);
    const idtv = threadInfo.participantIDs;

    function delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    for (let uid of idtv) {
        await delay(150);
        try { api.changeNickname(name, threadID, uid); } catch (e) {}
    }

    const data = loadData();
    data[threadID] = { name, delay: 0, adminIDs: threadInfo.adminIDs.map(a => a.id) };
    saveData(data);

    api.sendMessage(`✅ تم تعيين الكنية "${name}" لجميع الأعضاء وتفعيل حماية الكنيات تلقائياً`, threadID, messageID);
};
