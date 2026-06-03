const User = require('../models/User');

const calculateCompatibility = (user, candidate) => {
  let score = 0;
  const maxScore = 100;

  // Skill overlap: what user wants to learn vs what candidate teaches
  const userWants = user.skillsToLearn.map(s => s.name.toLowerCase());
  const candidateTeaches = candidate.skillsToTeach.map(s => s.name.toLowerCase());
  const matchTeach = userWants.filter(s => candidateTeaches.some(cs => cs.includes(s) || s.includes(cs)));

  // Skill overlap: what candidate wants to learn vs what user teaches
  const candidateWants = candidate.skillsToLearn.map(s => s.name.toLowerCase());
  const userTeaches = user.skillsToTeach.map(s => s.name.toLowerCase());
  const matchLearn = candidateWants.filter(s => userTeaches.some(us => us.includes(s) || s.includes(us)));

  score += (matchTeach.length / Math.max(userWants.length, 1)) * 50;
  score += (matchLearn.length / Math.max(candidateWants.length, 1)) * 50;

  return Math.min(Math.round(score), maxScore);
};

const getMatches = async (userId, limit = 12) => {
  const user = await User.findById(userId);
  if (!user) return [];

  const wantedSkills = user.skillsToLearn.map(s => s.name);
  const teachableSkills = user.skillsToTeach.map(s => s.name);

  const candidates = await User.find({
    _id: { $ne: userId },
    isActive: true,
    isBanned: false,
    $or: [
      { 'skillsToTeach.name': { $in: wantedSkills } },
      { 'skillsToLearn.name': { $in: teachableSkills } },
    ],
  })
    .select('name username avatar bio skillsToTeach skillsToLearn reputationScore xp level location')
    .limit(50)
    .lean();

  const matches = candidates.map(candidate => ({
    ...candidate,
    compatibilityScore: calculateCompatibility(user, candidate),
  }));

  matches.sort((a, b) => b.compatibilityScore - a.compatibilityScore);
  return matches.slice(0, limit);
};

module.exports = { getMatches, calculateCompatibility };
