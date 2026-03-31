let mongoose = require('mongoose');
let mongoosePaginate = require('mongoose-paginate-v2');
let schema = new mongoose.Schema({
    userid: {
        type : mongoose.Types.ObjectId,
        require: true
    },
    photo: {
        type: String,
        default: ''
    },
    video: {
        type: String,
        default: ''
    },
    timestamp: {
        type: Number,
        default: 0
    }
}, { timestamps: true, strict: false, autoIndex: true });
schema.plugin(mongoosePaginate);
module.exports = schema;