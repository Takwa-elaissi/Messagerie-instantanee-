const { Message } = require('./models');

const MAX_HISTORY = 200;

async function addMessage(msg) {
  await Message.create(msg);
  return msg;
}

async function getMessages(roomId) {
  const msgs = await Message.find({ roomId })
    .sort({ timestamp: 1 })
    .limit(MAX_HISTORY)
    .lean();
  return msgs;
}

async function updateMessage(roomId, messageId, updates) {
  const msg = await Message.findOneAndUpdate(
    { id: messageId, roomId },
    { $set: updates },
    { new: true }
  ).lean();
  return msg;
}

async function deleteMessage(roomId, messageId) {
  const msg = await Message.findOneAndUpdate(
    { id: messageId, roomId },
    { $set: { deleted: true, text: '' } },
    { new: true }
  ).lean();
  return msg;
}

async function toggleReaction(roomId, messageId, emoji, username) {
  const msg = await Message.findOne({ id: messageId, roomId });
  if (!msg) return null;

  if (!msg.reactions) msg.reactions = {};
  if (!msg.reactions[emoji]) msg.reactions[emoji] = [];

  const idx = msg.reactions[emoji].indexOf(username);
  if (idx === -1) {
    msg.reactions[emoji].push(username);
  } else {
    msg.reactions[emoji].splice(idx, 1);
    if (msg.reactions[emoji].length === 0) delete msg.reactions[emoji];
  }

  msg.markModified('reactions');
  await msg.save();
  return msg.toObject();
}

module.exports = {
  addMessage,
  getMessages,
  updateMessage,
  deleteMessage,
  toggleReaction,
};
