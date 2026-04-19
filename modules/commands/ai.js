const axios = require("axios");

module.exports.config = {
    name: "ai",
    version: "1.1.0",
    hasPermssion: 0,
    credits: "Santer",
    description: "AI that answers your questions",
    commandCategory: "AI",
    usages: "[question]",
    cooldowns: 8
};

module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID } = event;
    const question = args.join(" ");

    if (!question) return api.sendMessage("❌ Write your question after the command.\nExample: |ai What is AI?", threadID, messageID);

    let waitMsgID = null;
    try {
        const waitInfo = await new Promise((res, rej) => {
            api.sendMessage("⏳ Thinking...", threadID, (err, info) => err ? rej(err) : res(info));
        });
        waitMsgID = waitInfo.messageID;
    } catch (e) {}

    let answer = null;

    try {
        const r = await axios.get(`https://api.popcat.xyz/chatbot?msg=${encodeURIComponent(question)}&owner=Van&botname=Van`, { timeout: 10000 });
        answer = r.data?.response || null;
    } catch (e) {}

    if (!answer) {
        try {
            const r2 = await axios.get(`https://api.simsimi.vn/v1/simsimiplus?text=${encodeURIComponent(question)}&lc=en`, { timeout: 10000 });
            answer = r2.data?.success || null;
        } catch (e) {}
    }

    if (!answer) answer = "Sorry, I couldn't answer that right now. Please try again later.";

    try { if (waitMsgID) api.unsendMessage(waitMsgID); } catch (e) {}
    api.sendMessage(`🤖 Van AI:\n\n${answer}`, threadID, messageID);
};
