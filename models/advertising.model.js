let mongoose = require('mongoose');
let mongoosePaginate = require('mongoose-paginate-v2');
let pageschema = new mongoose.Schema({
    pageid : {
        type : mongoose.Types.ObjectId,
        require : true
    }
}, { _id : false});
let schema = new mongoose.Schema({
    advertisingpage : [pageschema],
    media: {
        type: String,
        require: true
    },
    mediatype: {
        type: String,
        enum: ['image', 'video'],
        require: true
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