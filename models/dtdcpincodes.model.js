let mongoose = require('mongoose');
let mongoosePaginate = require('mongoose-paginate-v2');
let schema = new mongoose.Schema({
    source_city: {
        type: String,
        require: true
    },
    pincode: {
        type: String,
        require: true
    },
    city: {
        type: String,
        require: true
    },
    state: {
        type: String,
        require: true
    },
    dest_region: {
        type: String,
        require: true
    },
    zone: {
        type: String,
        require: true
    },
    createdBy : {
        type : mongoose.Types.ObjectId,
        require : true
    },
    createdAtTimestamp  : {
        type : Number,
        require : true
    }
}, { timestamps: true, strict: false, autoIndex: true });
schema.plugin(mongoosePaginate);
module.exports = schema;