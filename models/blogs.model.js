let mongoose = require('mongoose');
let mongoosePaginate = require('mongoose-paginate-v2');
let schema = new mongoose.Schema({
    en_title: {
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
    category: {
        type: mongoose.Types.ObjectId,
        require: true
    },
    en_brief: {
        type: String,
        require: true
    },
    en_content: {
        type: String,
        require: true
    },
    en_auther: {
        type: String,
        require: true
    },
    search_tag: {
        type: String,
        default: ''
    },
    seo_title: {
        type: String,
        require: true
    },
    seo_description: {
        type: String,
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