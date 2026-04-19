module.exports.config = {
    name: "menu",
    version: "6.0.0",
    hasPermssion: 0,
    credits: "Van",
    description: "Show commands",
    commandCategory: "Info",
    usages: "",
    cooldowns: 5
};

module.exports.run = async function ({ api, event }) {
    const { threadID, messageID } = event;
    const p = global.config.PREFIX || "|";

    const cmds = global.client.commands;
    const categories = {};

    for (const [, cmd] of cmds) {
        const cat = cmd.config.commandCategory || "Other";
        if (!categories[cat]) categories[cat] = [];
        categories[cat].push(p + cmd.config.name);
    }

    let text = `╔══════════════════════╗\n║   🤖  Van Sama 👑   ║\n╚══════════════════════╝\n\n`;

    for (const cat of Object.keys(categories).sort()) {
        text += `【 ${cat} 】\n`;
        text += categories[cat].join("  |  ") + "\n\n";
    }

    text += `━━━━━━━━━━━━━━━━━━━━━━\nPrefix: ${p}`;

    api.sendMessage(text, threadID, messageID);
};
