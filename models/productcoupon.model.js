let mongoose = require('mongoose');
let mongoosePaginate = require('mongoose-paginate-v2');
let schema = new mongoose.Schema({
    banner: {
        type: String,
        default: ''
    },
    name: {
        type: String,
        require: true
    },
    variant : {
        type : mongoose.Types.ObjectId,
        require : true
    },
    coupon_code: {
        type: String,
        require: true
    },
    brief: {
        type: String,
        require: true
    },
    userlimit: {
        type: String,
        enum: ['single', 'multiple'],
        require: true
    },
    maxlimit: {
        type: Number,
        require: true
    },
    usecouponcount: {
        type: Number,
        default: 0
    },
    currency: {
        type: String,
        enum: ['INR', 'USD'],
        require: true
    },
    discount_type: {
        type: String,
        enum: ['percentage', 'amount'],
        require: true
    },
    discount: {
        type: Number,
        require: true
    },
    starttime: {
        type: Number,
        require: true
    },
    endtime: {
        type: Number,
        require: true
    },
    iswebview: {
        type: Boolean,
        require: true
    },
    ismobileview: {
        type: Boolean,
        require: true
    },
    tc: {
        type: String,
        default: ''
    },
    status: {
        type: Boolean,
        default: true
    },
    createBy: {
        type: mongoose.Types.ObjectId,
        require: true
    },
    updateBy: {
        type: mongoose.Types.ObjectId,
        require: true
    },
    createAtTimestamp: {
        type: Number,
        require: true
    }
}, { timestamps: true, strict: false, autoIndex: true });
schema.plugin(mongoosePaginate);
module.exports = schema;