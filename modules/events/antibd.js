module.exports.config = {
  name: "antibd",
  eventType: ["log:user-nickname"],
  version: "1.0.0",
  credits: "Santer",
  description: "Protect bot nickname silently"
};

module.exports.run = async function({ api, event, Threads }) {
    const { logMessageData, threadID, author } = event;
    const botID = api.getCurrentUserID();
    const { ADMINBOT } = global.config;

    if (logMessageData.participant_id == botID && author != botID && !ADMINBOT.includes(author)) {
        try {
            await new Promise(r => setTimeout(r, 2000));
            api.changeNickname("𝑽𝑨𝑵/𝑺𝑨𝑴𝑨-❄", threadID, botID);
        } catch (e) {}
    }
};