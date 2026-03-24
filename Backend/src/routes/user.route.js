const express = require('express');

const router = express.Router();
const userController = require('../controllers/user.controller');
const {authMiddleware} = require('../middlewares/auth.middleware');


router.get('/me', authMiddleware, userController.getMyProfile);
router.put('/update', authMiddleware, userController.updateProfile);
router.get("/explore", authMiddleware, userController.exploreUsers);

module.exports = router;