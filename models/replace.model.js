let mongoose = require('mongoose');
let mongoosePaginate = require('mongoose-paginate-v2');
let mediaschema = new mongoose.Schema({
    path: {
        type: String,
        default: ''
    },
    type: {
        type: String,
        default: ''
    }
}, { _id: false });
let schema = new mongoose.Schema({
    orderid: {
        type: mongoose.Types.ObjectId,
        require: true
    },
    media: [mediaschema],
    reason: {
        type: String,
        require: true
    },
    message: {
        type: String,
        default: ''
    },
    replace_status : {
        type : String,
        enum : ['inprocess','accept','rejected'],
        default : 'inprocess'
    },
    createdBy: {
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