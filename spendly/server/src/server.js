require('dotenv').config();
console.log("Working directory:", process.cwd());
console.log("ENV file loaded:", !!process.env.MONGODB_URI);
console.log("JWT loaded:", !!process.env.JWT_SECRET);
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

(async () => {
  try {
    console.log("Starting server...");
    if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not set');
    await connectDB();
    app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
})();
