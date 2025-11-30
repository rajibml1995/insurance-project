const User = require('../models/User');

const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select('firstname email phone city state userType')
      .sort({ firstname: 1 });

    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const searchUsers = async (req, res) => {
  try {
    const { query } = req.query;
    
    if (!query) {
      return res.status(400).json({ error: 'Query parameter is required' });
    }

    const users = await User.find({
      $or: [
        { firstname: new RegExp(query, 'i') },
        { email: new RegExp(query, 'i') },
        { phone: new RegExp(query, 'i') }
      ]
    }).select('firstname email phone city state userType');

    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { getAllUsers, searchUsers };