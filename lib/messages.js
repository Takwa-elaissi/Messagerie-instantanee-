const { Message } = require('./models');

const MAX_HISTORY = 200;

// Clean MongoDB fields for client
function cleanMsg(doc) {
  if (!doc) return null;
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  delete obj._id;
  delete obj.__v;
  return obj;
}

function cleanMsgs(docs) {
  return docs.map((d) => {
    const obj = { ...d };
    delete obj._id;
    delete obj.__v;
    return obj;
  });
}

async function addMessage(msg) {
  await Message.create(msg);
  return msg;
}

async function getMessages(roomId) {
  const msgs = await Message.find({ roomId })
    .sort({ timestamp: 1 })
    .limit(MAX_HISTORY)
    .lean();
  return cleanMsgs(msgs);
}

async function updateMessage(roomId, messageId, updates) {
  const msg = await Message.findOneAndUpdate(
    { id: messageId, roomId },
    { $set: updates },
    { new: true }
  );
  return cleanMsg(msg);
}

async function deleteMessage(roomId, messageId) {
  const msg = await Message.findOneAndUpdate(
    { id: messageId, roomId },
    { $set: { deleted: true, text: '' } },
    { new: true }
  );
  return cleanMsg(msg);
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
  return cleanMsg(msg);
}

module.exports = {
  addMessage,
  getMessages,
  updateMessage,
  deleteMessage,
  toggleReaction,
};
