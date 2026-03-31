let mongoose = require('mongoose');
let mongoosePaginate = require('mongoose-paginate-v2');
let schema = new mongoose.Schema({
    storyid: {
        type: mongoose.Types.ObjectId,
        require: true
    },
    userid: {
        type: mongoose.Types.ObjectId,
        require: true
    },
    status: {
        type: Boolean,
        default: true
    },
    timestamp: {
        type: Number,
        require: true
    }
}, { timestamps: true, strict: false, autoIndex: true });
schema.plugin(mongoosePaginate);
module.exports = schema;