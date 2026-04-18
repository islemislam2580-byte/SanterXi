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
    name: "nk",
    version: "1.0.0",
    hasPermssion: 1,
    credits: "Santer",
    description: "حماية الكنيات مع تغييرها وتأخير الإعادة",
    commandCategory: "إدارة",
    usages: "[الاسم] [التأخير بالثواني] | off",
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
        return api.sendMessage("✅ تم إيقاف حماية الكنيات", threadID, messageID);
    }

    const name = args.slice(0, -1).join(" ");
    const delayTime = parseInt(args[args.length - 1]) || 0;

    if (!name) return api.sendMessage("❌ الاستخدام: |nk [الاسم] [التأخير]\nمثال: |nk احمد 5\nأو: |nk off", threadID, messageID);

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
    data[threadID] = { name, delay: delayTime, adminIDs: threadInfo.adminIDs.map(a => a.id) };
    saveData(data);

    api.sendMessage(`✅ تم تعيين الكنية "${name}" وتفعيل الحماية\n⏱ التأخير: ${delayTime} ثانية`, threadID, messageID);
};

module.exports.handleEvent = async function ({ api, event }) {
    if (event.logMessageType !== "log:user-nickname-changed") return;

    const { threadID } = event;
    const data = loadData();
    if (!data[threadID]) return;

    const { name, delay: delayTime, adminIDs } = data[threadID];
    const changedUID = event.logMessageData.participant_id;
    const authorID = String(event.author);

    if (adminIDs && adminIDs.includes(authorID)) {
        const newName = event.logMessageData.nickname || name;
        data[threadID].name = newName;
        saveData(data);
        return;
    }

    setTimeout(() => {
        try { api.changeNickname(name, threadID, changedUID); } catch (e) {}
    }, (delayTime || 0) * 1000);
};
