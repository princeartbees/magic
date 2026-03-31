let mongoose = require('mongoose');
let mongoosePaginate = require('mongoose-paginate-v2');
let schema = new mongoose.Schema({
    from : {
        type : mongoose.Types.ObjectId,
        require : true
    },
    to : {
        type : mongoose.Types.ObjectId,
        require : true
    },
    title : {
        type : String,
        require : true
    },
    body : {
        type : String,
        require : true
    },
    banner : {
        type : String,
        default : ''
    },
    fromusername : {
        type : String,
        default : ''
    },
    timestamp : {
        type : Number,
        require : true
    },
    type : {
        type : String,
        require : true
    },
    couponid : {
        type : mongoose.Types.ObjectId,
        default : null
    },
    offerid : {
        type : mongoose.Types.ObjectId,
        default : null
    },
    productid : {
        type : mongoose.Types.ObjectId,
        default : null
    },
    productcouponid : {
        type : mongoose.Types.ObjectId,
        default : null
    }
},{timestamps : true, strict : false, autoIndex : true});
schema.plugin(mongoosePaginate);
module.exports = schema;