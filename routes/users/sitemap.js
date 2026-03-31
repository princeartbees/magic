const express = require('express');
const router = express.Router();
const generatesitemapCtrl = require('../../controllers/users/sitemap/generatesitemap');
router.post('/', generatesitemapCtrl.generatesitemap);
module.exports = router;