const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

// Each API test file calls these explicitly:
//   beforeAll(connect); afterEach(clear); afterAll(close);
let mongoServer;

async function connect() {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
}

async function clear() {
  const collections = Object.values(mongoose.connection.collections);
  for (const collection of collections) {
    await collection.deleteMany({});
  }
}

async function close() {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
}

module.exports = { connect, clear, close };
