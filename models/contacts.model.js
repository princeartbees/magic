let mongoose = require('mongoose');
let mongoosePaginate = require('mongoose-paginate-v2');
let schema = new mongoose.Schema({
    name: {
        type: String,
        require: true
    },
    country_code: {
        type: String,
        require: true
    },
    mobile: {
        type: String,
        require: true
    },
    country_wise_contact: {},
    email: {
        type: String,
        require: true
    },
    subject: {
        type: String,
        require: true
    },
    message: {
        type: String,
        require: true
    },
    timestamp: {
        type: Number,
        default: 0
    }
}, { timestamps: true, strict: false, autoIndex: true });
schema.plugin(mongoosePaginate);
module.exports = schema;