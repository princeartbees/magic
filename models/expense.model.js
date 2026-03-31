let mongoose = require('mongoose');
let mongoosePaginate = require('mongoose-paginate-v2');
let schema = new mongoose.Schema({
    categoryid : {
        type: mongoose.Types.ObjectId,
        require: true
    },
    paymentid : {
        type: mongoose.Types.ObjectId,
        require: true
    },
    media : {
        type: String,
        default: ''
    },
    mediatype : {
        type: String,
        enum : ['','image','docs'],
        default: ''
    },
    amount: {
        type: Number,
        require : true
    },
    reason : {
        type: String,
        default: ''
    },
    description: {
        type: String,
        default: ''
    },
    timestamp : {
        type: Number,
        require : true
    },
    status: {
        type: Boolean,
        default: true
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