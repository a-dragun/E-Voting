const express = require('express');
const router = express.Router();
const voteController = require('../controllers/voteController');

router.get('/', voteController.getHome);
router.post('/vote', voteController.castVote);
router.post('/get-token', voteController.requestToken);

module.exports = router;
