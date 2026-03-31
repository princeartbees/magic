let mongoose = require('mongoose');
let mongoosePaginate = require('mongoose-paginate-v2');
let schema = new mongoose.Schema({
    search: {
        type: String,
        require: true
    },
    userid: {
        type: mongoose.Types.ObjectId,
        require: true
    },
    timestamps: {
        type: Number,
        require: true
    }
}, { timestamps: true, strict: false, autoIndex: true });
schema.plugin(mongoosePaginate);
module.exports = schema;