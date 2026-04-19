module.exports.config = {
    name: "kopl",
    version: "1.0.0",
    hasPermssion: 1,
    credits: "Santer",
    description: "يُزيل جميع الأعضاء من الكروب إلا ادمن البوت والبوت نفسه",
    commandCategory: "Admin",
    usages: "kopl",
    cooldowns: 10
};

module.exports.run = async function ({ api, event }) {
    const { threadID, messageID } = event;

    let threadInfo;
    try {
        threadInfo = await api.getThreadInfo(threadID);
    } catch (e) {
        return api.sendMessage("❌ فشل جلب معلومات الكروب.", threadID, messageID);
    }

    const botID = String(api.getCurrentUserID());
    const globalAdmins = (global.config.ADMINBOT || []).map(String);

    const members = threadInfo.participantIDs || [];
    const toRemove = members.filter(uid => {
        const id = String(uid);
        return id !== botID && !globalAdmins.includes(id);
    });

    if (toRemove.length === 0) {
        return api.sendMessage("✅ لا يوجد أعضاء لإزالتهم.", threadID, messageID);
    }

    await api.sendMessage(`⏳ جاري إزالة ${toRemove.length} عضو...`, threadID, messageID);

    let removed = 0;
    let failed = 0;

    for (const uid of toRemove) {
        try {
            await new Promise((resolve, reject) => {
                api.removeUserFromGroup(uid, threadID, (err) => {
                    if (err) { failed++; resolve(); }
                    else { removed++; resolve(); }
                });
            });
            await new Promise(r => setTimeout(r, 1500));
        } catch {
            failed++;
        }
    }

    api.sendMessage(
        `✅ تم إزالة ${removed} عضو.\n${failed > 0 ? `❌ فشل إزالة ${failed} عضو.` : ""}`,
        threadID, messageID
    );
};
