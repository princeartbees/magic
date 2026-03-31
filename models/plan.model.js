let mongoose = require('mongoose');
let mongoosePaginate = require('mongoose-paginate-v2');
let schema = new mongoose.Schema({
    orderid: {
        type: String,
        require: true
    },
    paidamount: {
        type: Number,
        require: true
    },
    currency: {
        type: String,
        enum: ['INR', 'USD'],
        require: true
    },
    planid: {
        type: mongoose.Types.ObjectId,
        require: true
    },
    quantity: {
        type: Number,
        require: true
    },
    addressid: {
        type: mongoose.Types.ObjectId,
        require: true
    },
    paymentid: {
        type: String,
        default: ''
    },
    delivery: [],
    status: {
        type: String,
        enum: ['paid', 'cancel'],
        require: true
    },
    is_renew: {
        type: Boolean,
        default: false
    },
    order_from: {
        type: String,
        enum: ['Web', 'Mobile'],
        require: true
    },
    orderAt: {
        type: Date,
        require: true
    },
    orderAtTimestamp: {
        type: Number,
        require: true
    },
    createdBy: {
        type: mongoose.Types.ObjectId,
        require: true
    },
    updatedBy: {
        type: mongoose.Types.ObjectId,
        require: true
    }
}, { timestamps: true, strict: false, autoIndex: true });
schema.plugin(mongoosePaginate);
module.exports = schema;