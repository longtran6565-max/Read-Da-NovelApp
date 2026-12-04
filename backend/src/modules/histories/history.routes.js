const express = require('express');

const { authenticate } = require('../../common/middlewares/auth.middleware');
const validate = require('../../common/middlewares/validate.middleware');
const historyController = require('./history.controller');
const { historyIdParamValidator, saveHistoryValidator } = require('./history.validator');

const router = express.Router();

router.get('/', authenticate, historyController.getHistories);
router.post('/', authenticate, validate(saveHistoryValidator), historyController.saveHistory);
router.delete('/', authenticate, historyController.clearHistories);
router.delete('/:id', authenticate, validate(historyIdParamValidator), historyController.deleteHistory);

module.exports = router;
