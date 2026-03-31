const express = require('express');
const router = express.Router();
const helper = require('../../utilities/helper');
const saveInvoiceSettingCtrl = require('../../controllers/admin/invoicesettings/save');
const getoneInvoicesettingCtrl = require('../../controllers/admin/invoicesettings/getone');
router.get('/',helper.authenticateToken,getoneInvoicesettingCtrl.getoneInvoicesetting);
router.post('/save',helper.authenticateToken,saveInvoiceSettingCtrl.saveInvoice);
module.exports = router;