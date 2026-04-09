const { OfflineQueue } = require('./models');

async function enqueue(username, message) {
  await OfflineQueue.create({ username, message });
}

async function flush(username) {
  const entries = await OfflineQueue.find({ username }).sort({ createdAt: 1 }).lean();
  if (entries.length > 0) {
    await OfflineQueue.deleteMany({ username });
  }
  return entries.map((e) => e.message);
}

module.exports = { enqueue, flush };
