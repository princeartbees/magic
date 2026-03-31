let mongoose = require('mongoose');
let mongoosePaginate = require('mongoose-paginate-v2');
let schema = new mongoose.Schema({
    title: {
        type: String,
        require : true
    },
    banner: {
        type: String,
        require: true
    },
    bannertype: {
        type: String,
        enum: ['image', 'video'],
        require: true
    },
    description: {
        type: String,
        default: ''
    },
    variantid: [],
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