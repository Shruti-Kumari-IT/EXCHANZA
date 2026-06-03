require('dotenv').config();
const Badge = require('./src/models/Badge');
const connectDB = require('./src/config/database');

// Seeds only badges — no fake demo users
const badges = [
  { name: 'First Exchange', description: 'Completed your first skill exchange', icon: '🤝', category: 'milestone', requirement: { type: 'sessions', value: 1 }, xpReward: 50, rarity: 'common' },
  { name: 'Skill Sharer', description: 'Completed 5 sessions', icon: '📚', category: 'milestone', requirement: { type: 'sessions', value: 5 }, xpReward: 100, rarity: 'common' },
  { name: 'Knowledge Master', description: 'Completed 20 sessions', icon: '🎓', category: 'milestone', requirement: { type: 'sessions', value: 20 }, xpReward: 300, rarity: 'rare' },
  { name: 'XP Hunter', description: 'Earned 1000 XP', icon: '⚡', category: 'milestone', requirement: { type: 'xp', value: 1000 }, xpReward: 100, rarity: 'rare' },
  { name: 'Legend', description: 'Earned 10000 XP', icon: '👑', category: 'milestone', requirement: { type: 'xp', value: 10000 }, xpReward: 500, rarity: 'legendary' },
  { name: 'Streak Warrior', description: 'Maintained a 7-day streak', icon: '🔥', category: 'streak', requirement: { type: 'streak', value: 7 }, xpReward: 150, rarity: 'rare' },
];

async function seed() {
  await connectDB();
  console.log('Setting up badges...');
  await Badge.deleteMany({});
  const created = await Badge.insertMany(badges);
  console.log('Created', created.length, 'badges');
  console.log('\nDone! Register at http://localhost:5173/register');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
