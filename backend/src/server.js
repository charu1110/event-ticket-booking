const app = require('./app');
const env = require('./config/env');
const { connectDB } = require('./config/db');

// Entry point for the real app: connect to MongoDB first, then start listening.
async function start() {
  try {
    await connectDB(env.mongoUri);
    app.listen(env.port, () => {
      console.log(`Server listening on port ${env.port}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

start();
