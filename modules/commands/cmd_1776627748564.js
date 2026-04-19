module.exports.config = {
    name: "تفاعل",
    version: "1.0.0",
    hasPermssion: 0,
    credits: "SAIKO Maker",
    description: "تفاعل يتفاعل بقلب فرسالة العضو اللي أشير عليه",
    commandCategory: "عام",
    usages: "",
    cooldowns: 3
};

module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID, senderID } = event;

    try {
        const custom = args.join(" ").trim();
        const response = custom || "تم تنفيذ الأمر بنجاح";

        return api.sendMessage(
            `╔═━━━𓆩 💬 𓆪━━━═╗\n𝑩𝑶𝑻 𝑹𝑬𝑷𝑳𝒀\n╚═━━━𓆩 ✅ 𓆪━━━═╝\n\n${response}`,
            threadID,
            messageID
        );
    } catch (error) {
        return api.sendMessage(
            "❌ حدث خطأ أثناء تنفيذ الأمر:\n" + (error.message || error),
            threadID,
            messageID
        );
    }
};
