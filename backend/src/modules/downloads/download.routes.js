const express = require('express');

const { authenticate } = require('../../common/middlewares/auth.middleware');
const validate = require('../../common/middlewares/validate.middleware');
const downloadController = require('./download.controller');
const { downloadIdParamValidator, createDownloadValidator } = require('./download.validator');

const router = express.Router();

router.get('/', authenticate, downloadController.getDownloads);
router.post('/', authenticate, validate(createDownloadValidator), downloadController.createDownload);
router.delete('/:id', authenticate, validate(downloadIdParamValidator), downloadController.deleteDownload);

module.exports = router;

