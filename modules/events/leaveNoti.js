module.exports.config = {
    name: "leaveNoti",
    eventType: ["log:unsubscribe"],
    version: "2.0.0",
    credits: "Van",
    description: "Send message when someone leaves the group"
};

module.exports.run = async function ({ api, event, Users }) {
    const { threadID } = event;
    const botID = api.getCurrentUserID();
    const leftID = event.logMessageData.leftParticipantFbId;

    if (leftID == botID) return;

    let name = "عضو";
    try {
        name = global.data.userName.get(String(leftID)) || await Users.getNameUser(leftID) || "عضو";
    } catch {}

    const msg = `${name}\nقود برا يعطاي 😂👋`;

    try {
        api.sendMessage(msg, threadID);
    } catch {}
};
