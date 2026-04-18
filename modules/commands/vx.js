const fs = require("fs");
const path = require("path");

const dataPath = path.join(__dirname, "data", "vxProtection.json");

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
    name: "vx",
    version: "1.0.0",
    hasPermssion: 1,
    credits: "Santer",
    description: "حماية اسم المجموعة مع تأخير الإعادة",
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
        return api.sendMessage("✅ تم إيقاف حماية اسم المجموعة", threadID, messageID);
    }

    const name = args.slice(0, -1).join(" ");
    const delayTime = parseInt(args[args.length - 1]) || 0;

    if (!name) return api.sendMessage("❌ الاستخدام: |vx [اسم المجموعة] [التأخير]\nمثال: |vx مجموعتي 5\nأو: |vx off", threadID, messageID);

    try { await api.setTitle(name, threadID); } catch (e) {}

    const data = loadData();
    data[threadID] = { name, delay: delayTime };
    saveData(data);

    api.sendMessage(`✅ تم تعيين اسم المجموعة "${name}" وتفعيل الحماية\n⏱ التأخير: ${delayTime} ثانية`, threadID, messageID);
};

module.exports.handleEvent = async function ({ api, event }) {
    if (event.logMessageType !== "log:thread-name") return;

    const { threadID } = event;
    const data = loadData();
    if (!data[threadID]) return;

    const { name, delay: delayTime } = data[threadID];

    setTimeout(() => {
        try { api.setTitle(name, threadID); } catch (e) {}
    }, (delayTime || 0) * 1000);
};
