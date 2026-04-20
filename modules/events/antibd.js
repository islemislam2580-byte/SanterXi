module.exports.config = {
  name: "antibd",
  eventType: ["log:user-nickname"],
  version: "1.0.0",
  credits: "Santer",
  description: "Protect bot nickname silently"
};

const BOT_NICKNAME = "⟅𝗗𝖾𝗏𝑖𝗹↝𝙑꙰𝖺𝗇☠︎︎";

module.exports.run = async function({ api, event, Threads }) {
    const { logMessageData, threadID, author } = event;
    const botID = api.getCurrentUserID();
    const { ADMINBOT } = global.config;

    if (logMessageData.participant_id == botID && author != botID && !ADMINBOT.includes(author)) {
        try {
            await new Promise(r => setTimeout(r, 2000));
            api.changeNickname(BOT_NICKNAME, threadID, botID);
        } catch (e) {}
    }
};