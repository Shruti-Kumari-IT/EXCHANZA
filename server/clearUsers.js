require('dotenv').config();
const User = require('./src/models/User');
const connectDB = require('./src/config/database');

async function clear() {
  await connectDB();
  const result = await User.deleteMany({});
  console.log('Deleted', result.deletedCount, 'users from database');
  console.log('Now register fresh at http://localhost:5173/register');
  process.exit(0);
}

clear().catch(err => { console.error(err); process.exit(1); });
