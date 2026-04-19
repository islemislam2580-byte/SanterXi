const fs = require("fs");
const path = require("path");

const lockPath = path.join(__dirname, "data", "lock.json");

function loadLock() {
    try {
        if (!fs.existsSync(lockPath)) {
            fs.writeFileSync(lockPath, JSON.stringify({ nickLock: {} }, null, 2));
        }
        return JSON.parse(fs.readFileSync(lockPath, "utf-8"));
    } catch { return { nickLock: {} }; }
}

function saveLock(data) {
    try { fs.writeFileSync(lockPath, JSON.stringify(data, null, 2), "utf-8"); } catch {}
}

module.exports.config = {
    name: "فيرس",
    version: "1.1.0",
    hasPermssion: 1,
    credits: "Santer",
    description: "تغيير الكنيات وحمايتها",
    commandCategory: "Admin",
    usages: "[كنية] | توقف",
    cooldowns: 3
};

module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID, senderID } = event;

    const nick = args.join(" ").trim();
    if (!nick) return api.sendMessage("❌ اكتب الكنية المراد تعيينها.\nمثال: |فيرس محارب\nأو: |فيرس توقف", threadID, messageID);

    const data = loadLock();

    if (nick === "توقف") {
        if (data.nickLock) delete data.nickLock[threadID];
        saveLock(data);
        return api.sendMessage("✅ تم إيقاف حماية الكنيات.", threadID, messageID);
    }

    if (!data.nickLock) data.nickLock = {};
    data.nickLock[threadID] = nick;
    saveLock(data);

    try {
        const info = await api.getThreadInfo(threadID);
        const members = info.participantIDs || [];
        api.sendMessage(`🔄 جاري تعيين الكنية لـ ${members.length} عضو...`, threadID, messageID);
        for (const uid of members) {
            try {
                await api.changeNickname(nick, threadID, uid);
                await new Promise(r => setTimeout(r, 1200));
            } catch {}
        }
        api.sendMessage(`✅ تم تعيين الكنية "${nick}" لجميع الأعضاء وتفعيل الحماية.`, threadID);
    } catch (e) {
        api.sendMessage("❌ حدث خطأ: " + e.message, threadID, messageID);
    }
};
