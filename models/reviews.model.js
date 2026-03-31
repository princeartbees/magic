let mongoose = require('mongoose');
let mongoosePaginate = require('mongoose-paginate-v2');
let mediaschema = new mongoose.Schema({
    path : {
        type: String,
        default: ''
    },
    type : {
        type: String,
        default: ''
    }
},{_id : false});
let schema = new mongoose.Schema({
    variantid: {
        type: mongoose.Types.ObjectId,
        default: null
    },
    rating: {
        type: Number,
        require: true
    },
    media : [mediaschema],
    title : {
        type: String,
        default: ''
    },
    description: {
        type: String,
        default: ''
    },
    status: {
        type: Boolean,
        default: true
    },
    createBy: {
        type: mongoose.Types.ObjectId,
        require : true
    },
    createAtTimestamp: {
        type: Number,
        require: true
    }
}, { timestamps: true, strict: false, autoIndex: true });
schema.plugin(mongoosePaginate);
module.exports = schema;