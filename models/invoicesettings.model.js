let mongoose = require('mongoose');
let schema = new mongoose.Schema({
    company_name: {
        type: String,
        require: true
    },
    company_email: {
        type: String,
        require: true
    },
    company_address : {
        type: String,
        require: true
    },
    bank_name: {
        type: String,
        require: true
    },
    bank_ifsc: {
        type: String,
        require: true
    },
    bank_account_no: {
        type: Number,
        require: true
    },
    pancard_no: {
        type: String,
        require: true
    },
    gst_no: {
        type: String,
        require: true
    },
    support_mobile: {
        type: String,
        require: true
    },
    support_email: {
        type: String,
        require: true
    },
    tc: {
        type: String,
        require: true
    },
    createBy: {
        type: mongoose.Types.ObjectId,
        default: null
    }
}, { timestamps: true, strict: false, autoIndex: true });
module.exports = schema;