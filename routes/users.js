const express = require('express');
const router = express.Router();
const { getAllUsers, searchUsers } = require('../controllers/userController');

router.get('/', getAllUsers);
router.get('/search', searchUsers);

module.exports = router;