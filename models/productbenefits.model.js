let mongoose = require('mongoose');
let mongoosePaginate = require('mongoose-paginate-v2');
let schema = new mongoose.Schema({
    en_title: {
        type: String,
        require: true
    },
    gu_title: {
        type: String,
        require: true
    },
    hi_title: {
        type: String,
        require: true
    },
    mr_title: {
        type: String,
        require: true
    },
    media: {
        type: String,
        require: true
    },
    mediatype: {
        type: String,
        enum: ['image', 'video'],
        require: true
    },
    islanding: {
        type: Boolean,
        require: true
    },
    status: {
        type: Boolean,
        default: true
    },
    createBy: {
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