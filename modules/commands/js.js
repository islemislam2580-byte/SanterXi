const vm = require("vm");
const fs = require("fs");
const path = require("path");

module.exports.config = {
    name: "js",
    version: "1.0.0",
    hasPermssion: 3,
    credits: "Santer",
    description: "Test a JS command file — checks if it runs without errors",
    commandCategory: "Admin",
    usages: "[command name] or [js code]",
    cooldowns: 5
};

module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID } = event;
    const input = args.join(" ");

    if (!input) return api.sendMessage("❌ Usage:\n|js [command name] — test a command file\n|js eval [code] — run JS code", threadID, messageID);

    if (args[0] === "eval") {
        const code = args.slice(1).join(" ");
        if (!code) return api.sendMessage("❌ No code provided.", threadID, messageID);
        try {
            const result = await Promise.resolve(eval(code));
            const output = result === undefined ? "undefined" : JSON.stringify(result, null, 2);
            api.sendMessage(`✅ Result:\n${output}`, threadID, messageID);
        } catch (e) {
            api.sendMessage(`❌ Error:\n${e.message}`, threadID, messageID);
        }
        return;
    }

    const cmdName = args[0].toLowerCase();
    const cmdPath = path.join(__dirname, `${cmdName}.js`);

    if (!fs.existsSync(cmdPath)) {
        return api.sendMessage(`❌ Command file "${cmdName}.js" not found.\nAvailable commands are in modules/commands/`, threadID, messageID);
    }

    try {
        const code = fs.readFileSync(cmdPath, "utf-8");

        const sandbox = {
            module: { exports: {}, config: {} },
            exports: {},
            require: (m) => {
                try { return require(m); } catch (e) { return null; }
            },
            global,
            console: { log: () => {}, error: () => {}, warn: () => {} },
            process,
            __dirname,
            __filename: cmdPath,
            setTimeout,
            clearTimeout,
            Promise
        };
        sandbox.module.exports = sandbox.exports;

        vm.runInNewContext(code, sandbox, { timeout: 3000 });

        const mod = sandbox.module.exports;
        const issues = [];

        if (!mod.config) issues.push("Missing: module.exports.config");
        if (!mod.run) issues.push("Missing: module.exports.run");
        if (mod.config && !mod.config.name) issues.push("Missing: config.name");
        if (mod.config && !mod.config.version) issues.push("Missing: config.version");
        if (mod.config && typeof mod.config.hasPermssion === "undefined") issues.push("Missing: config.hasPermssion");

        if (issues.length === 0) {
            api.sendMessage(`✅ "${cmdName}.js" is valid!\nName: ${mod.config.name}\nVersion: ${mod.config.version}\nPermission: ${mod.config.hasPermssion}`, threadID, messageID);
        } else {
            api.sendMessage(`⚠️ "${cmdName}.js" has issues:\n${issues.join("\n")}`, threadID, messageID);
        }

    } catch (e) {
        api.sendMessage(`❌ "${cmdName}.js" has a syntax/runtime error:\n${e.message}`, threadID, messageID);
    }
};
