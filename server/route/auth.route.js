const express = require('express');

const { login, logout, me } = require('../controller/auth.controller');
const { authenticateToken } = require('../utils/auth.middleware');

const router = express.Router();

router.post('/login', login);
router.post('/logout', logout);
router.get('/me', authenticateToken, me);

module.exports = router;
