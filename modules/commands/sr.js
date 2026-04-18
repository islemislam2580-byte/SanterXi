const fs = require("fs");
const path = require("path");

const dataPath = path.join(__dirname, "data", "srData.json");
const activeTimers = {};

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
    name: "sr",
    version: "1.0.0",
    hasPermssion: 1,
    credits: "Santer",
    description: "تكرار رسالة بشكل دوري",
    commandCategory: "إدارة",
    usages: "[ثواني] [رسالة] | off",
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
        return api.sendMessage("✅ تم إيقاف التكرار", threadID, messageID);
    }

    const seconds = parseInt(args[0]);
    const message = args.slice(1).join(" ");

    if (!seconds || isNaN(seconds) || seconds < 1) return api.sendMessage("❌ الاستخدام: |sr [ثواني] [رسالة]\nمثال: |sr 5 مرحبا\nأو: |sr off", threadID, messageID);
    if (!message) return api.sendMessage("❌ اكتب الرسالة بعد الثواني\nمثال: |sr 10 أهلاً بكم", threadID, messageID);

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

    api.sendMessage(`✅ سيتم إرسال الرسالة كل ${seconds} ثانية\nالرسالة: "${message}"\nلإيقافه: |sr off`, threadID, messageID);
};

module.exports.onLoad = function ({ api }) {
    const data = loadData();
    for (const threadID in data) {
        const { seconds, message } = data[threadID];
        if (seconds && message) {
            activeTimers[threadID] = setInterval(() => {
                api.sendMessage(message, threadID);
            }, seconds * 1000);
        }
    }
};
