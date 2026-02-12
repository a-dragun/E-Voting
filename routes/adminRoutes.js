const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const isAuthenticated = require('../middleware/auth');

router.get('/login', adminController.getLogin);
router.post('/login', adminController.postLogin);
router.get('/dashboard', isAuthenticated, adminController.getDashboard);
router.post('/toggle-voting', isAuthenticated, adminController.toggleVoting);
router.get('/logout', adminController.logout);
router.get('/', (req, res) => res.redirect('/admin/login'));

module.exports = router;