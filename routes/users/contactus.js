const express = require('express');
const router = express.Router();
const contactsaveCtrl = require('../../controllers/users/contacts/save');
router.post('/', contactsaveCtrl.save);
module.exports = router;