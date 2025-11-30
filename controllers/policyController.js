const Policy = require('../models/Policy');
const User = require('../models/User');

const getPoliciesByUsername = async (req, res) => {
  try {
    const { username } = req.params;

    // Find user by firstname
    const user = await User.findOne({ firstname: new RegExp(username, 'i') });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Find policies for this user with populated data
    const policies = await Policy.find({ user: user._id })
      .populate('agent')
      .populate('user')
      .populate('account')
      .populate('lob')
      .populate('carrier')
      .select('-__v');

    res.json({
      user: {
        firstname: user.firstname,
        email: user.email,
        phone: user.phone
      },
      policies: policies
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getAggregatedPoliciesByUser = async (req, res) => {
  try {
    const aggregation = await Policy.aggregate([
      {
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'userInfo'
        }
      },
      {
        $unwind: '$userInfo'
      },
      {
        $group: {
          _id: '$userInfo._id',
          firstname: { $first: '$userInfo.firstname' },
          email: { $first: '$userInfo.email' },
          totalPolicies: { $sum: 1 },
          totalPremium: { $sum: '$premium_amount' },
          policies: {
            $push: {
              policy_number: '$policy_number',
              policy_type: '$policy_type',
              premium_amount: '$premium_amount',
              policy_start_date: '$policy_start_date',
              policy_end_date: '$policy_end_date'
            }
          }
        }
      },
      {
        $project: {
          _id: 0,
          userId: '$_id',
          firstname: 1,
          email: 1,
          totalPolicies: 1,
          totalPremium: 1,
          policies: 1
        }
      },
      {
        $sort: { totalPremium: -1 }
      }
    ]);

    res.json(aggregation);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { getPoliciesByUsername, getAggregatedPoliciesByUser };