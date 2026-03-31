let mongoose = require('mongoose');
let mongoosePaginate = require('mongoose-paginate-v2');
let schema = new mongoose.Schema({
    question: {
        type: String,
        require: true
    },
    answer: {
        type: String,
        require: true
    },
    status: {
        type: Boolean,
        default: true
    },
    timestamp : {
        type : Number,
        require : true
    },
    createdBy: {
        type: mongoose.Types.ObjectId,
        default : null
    },
    updatedBy: {
        type: mongoose.Types.ObjectId,
        default : null
    }
}, { timestamps: true, strict: false, autoIndex: true });
schema.plugin(mongoosePaginate);
module.exports = schema;