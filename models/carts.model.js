let mongoose = require('mongoose');
let mongoosePaginate = require('mongoose-paginate-v2');
let variantSchema = new mongoose.Schema({
    variantId: {
        type: mongoose.Types.ObjectId,
        default: null
    },
    quantity: {
        type: Number,
        require: true
    },
    timestamp: {
        type: Number,
        require: true
    },
    emailsent: {
        type: Number,
        default: 0
    }
}, { _id: false });
let schema = new mongoose.Schema({
    cartItem: [variantSchema],
    status: {
        type: Boolean,
        default: true
    },
    createBy: {
        type: mongoose.Types.ObjectId,
        default: null
    },
    createAtTimestamp: {
        type: Number,
        require: true
    },
    updateAtTimestamp: {
        type: Number,
        default: 0
        // default : Date.now
    },
}, { timestamps: true, strict: false, autoIndex: true });
schema.plugin(mongoosePaginate);
module.exports = schema;