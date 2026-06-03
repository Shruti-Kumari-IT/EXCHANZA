const User = require('../models/User');
const Badge = require('../models/Badge');
const { createNotification } = require('./notificationService');

const XP_EVENTS = {
  profile_complete: 100,
  exchange_request_sent: 10,
  exchange_accepted: 20,
  exchange_completed: 150,
  session_completed: 75,
  post_created: 15,
  post_liked: 2,
  daily_login: 5,
};

const awardXP = async (userId, xp, reason, io = null) => {
  try {
    const user = await User.findByIdAndUpdate(
      userId,
      { $inc: { xp } },
      { new: true }
    );
    if (!user) return;

    // Check for badge awards
    await checkBadges(user, io);

    return user;
  } catch (error) {
    console.error('XP award failed:', error.message);
  }
};

const checkBadges = async (user, io) => {
  const badges = await Badge.find({ isActive: true });
  for (const badge of badges) {
    if (user.badges.includes(badge._id)) continue;
    let earned = false;
    switch (badge.requirement?.type) {
      case 'xp': earned = user.xp >= badge.requirement.value; break;
      case 'sessions': earned = user.totalSessionsCompleted >= badge.requirement.value; break;
      case 'streak': earned = user.streak >= badge.requirement.value; break;
    }
    if (earned) {
      await User.findByIdAndUpdate(user._id, {
        $addToSet: { badges: badge._id },
        $inc: { xp: badge.xpReward },
      });
      if (io) {
        await createNotification(io, {
          recipient: user._id,
          type: 'badge_earned',
          title: `Badge Earned: ${badge.name} ${badge.icon}`,
          body: badge.description,
          data: { badge },
        });
      }
    }
  }
};

module.exports = { awardXP, XP_EVENTS };
