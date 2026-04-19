const { ReadReceipt, Message } = require('./models');

async function updateReadReceipt(roomId, username, timestamp) {
  await ReadReceipt.updateOne(
    { roomId, username },
    { $set: { lastReadTimestamp: timestamp } },
    { upsert: true }
  );
}

async function markDelivered(roomId, username, timestamp) {
  await ReadReceipt.updateOne(
    { roomId, username },
    { $set: { lastDeliveredTimestamp: timestamp } },
    { upsert: true }
  );
}

async function getUnreadCount(roomId, username) {
  const receipt = await ReadReceipt.findOne({ roomId, username }).lean();
  const lastRead = receipt?.lastReadTimestamp || 0;
  return Message.countDocuments({
    roomId,
    timestamp: { $gt: lastRead },
    sender: { $ne: username },
    deleted: { $ne: true },
  });
}

async function getUnreadCounts(username, roomIds) {
  const receipts = await ReadReceipt.find({ username, roomId: { $in: roomIds } }).lean();
  const receiptMap = {};
  for (const r of receipts) receiptMap[r.roomId] = r.lastReadTimestamp || 0;

  const counts = {};
  for (const roomId of roomIds) {
    const lastRead = receiptMap[roomId] || 0;
    counts[roomId] = await Message.countDocuments({
      roomId,
      timestamp: { $gt: lastRead },
      sender: { $ne: username },
      deleted: { $ne: true },
    });
  }
  return counts;
}

async function getUnseenSenders(roomId, afterTimestamp) {
  const msgs = await Message.find({
    roomId,
    timestamp: { $gt: afterTimestamp },
    deleted: { $ne: true },
  }).distinct('sender');
  return msgs;
}

module.exports = { updateReadReceipt, markDelivered, getUnreadCount, getUnreadCounts, getUnseenSenders };
