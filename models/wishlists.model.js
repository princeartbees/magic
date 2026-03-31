let mongoose = require('mongoose');
let mongoosePaginate = require('mongoose-paginate-v2');
let variantSchema = new mongoose.Schema({
    variantId: {
        type: mongoose.Types.ObjectId,
        default: null
    },
    timestamp : {
        type : Number,
        require : true
    }
}, { _id: false });
let schema = new mongoose.Schema({
    variants: [variantSchema],
    status: {
        type: Boolean,
        default: true
    },
    createBy: {
        type: mongoose.Types.ObjectId,
        default: null
    }
}, { timestamps: true, strict: false, autoIndex: true });
schema.plugin(mongoosePaginate);
module.exports = schema;