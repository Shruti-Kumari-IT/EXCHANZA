const ApiResponse = require('../utils/apiResponse');
const User = require('../models/User');

const SKILL_CATEGORIES = [
  'Programming', 'Web Development', 'Mobile Development', 'Data Science', 'AI/ML',
  'Design', 'UI/UX', 'Video Editing', 'Photography', 'Music',
  'Languages', 'Communication', 'Leadership', 'Marketing', 'Finance',
  'Writing', 'Teaching', 'Fitness', 'Cooking', 'Other',
];

const POPULAR_SKILLS = [
  'JavaScript', 'Python', 'React', 'Node.js', 'Machine Learning', 'Data Analysis',
  'UI/UX Design', 'Figma', 'DSA', 'System Design', 'Flutter', 'Android Development',
  'iOS Development', 'GraphQL', 'DevOps', 'Docker', 'AWS', 'SQL', 'MongoDB',
  'Graphic Design', 'Video Editing', 'Content Writing', 'SEO', 'Digital Marketing',
  'Communication Skills', 'Public Speaking', 'Leadership', 'Project Management',
  'Excel', 'Tableau', 'Power BI', 'Blockchain', 'Web3', 'Cybersecurity',
];

exports.getCategories = async (req, res) => {
  return ApiResponse.success(res, 200, 'Categories', SKILL_CATEGORIES);
};

exports.getPopularSkills = async (req, res, next) => {
  try {
    const skillStats = await User.aggregate([
      { $unwind: '$skillsToTeach' },
      { $group: { _id: '$skillsToTeach.name', teachers: { $sum: 1 }, avgLevel: { $first: '$skillsToTeach.level' } } },
      { $sort: { teachers: -1 } },
      { $limit: 30 },
    ]);
    return ApiResponse.success(res, 200, 'Popular skills', { predefined: POPULAR_SKILLS, stats: skillStats });
  } catch (error) {
    next(error);
  }
};

exports.searchSkills = async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q) return ApiResponse.success(res, 200, 'Skills', POPULAR_SKILLS.slice(0, 10));
    const matches = POPULAR_SKILLS.filter(s => s.toLowerCase().includes(q.toLowerCase()));
    return ApiResponse.success(res, 200, 'Skills', matches);
  } catch (error) {
    next(error);
  }
};
