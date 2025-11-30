const express = require('express');
const router = express.Router();
const { getPoliciesByUsername, getAggregatedPoliciesByUser } = require('../controllers/policyController');

router.get('/user/:username', getPoliciesByUsername);
router.get('/aggregated/user', getAggregatedPoliciesByUser);

module.exports = router;