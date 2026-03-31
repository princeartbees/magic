let mongoose = require('mongoose');
let mongoosePaginate = require('mongoose-paginate-v2');
let imageorvideoSchema = new mongoose.Schema({
    path : {
        type : String,
        require : true
    },
    type : {
        type : String,
        require : true
    }
},{_id : false});
let howtouseschema = new mongoose.Schema({
    en_stepno : {
        type : String,
        require : true
    },
    en_description : {
        type : String,
        require : true
    },
    gu_stepno : {
        type : String,
        require : true
    },
    gu_description : {
        type : String,
        require : true
    },
    hi_stepno : {
        type : String,
        require : true
    },
    hi_description : {
        type : String,
        require : true
    },
    mr_stepno : {
        type : String,
        require : true
    },
    mr_description : {
        type : String,
        require : true
    },
    howToUseImage : {
        type : String,
        require : true
    }
},{_id : false});
let ingredientsSchema = new mongoose.Schema({
    en_title : {
        type : String,
        require : true
    },
    en_description : {
        type : String,
        require : true
    },
    gu_title : {
        type : String,
        require : true
    },
    gu_description : {
        type : String,
        require : true
    },
    hi_title : {
        type : String,
        require : true
    },
    hi_description : {
        type : String,
        require : true
    },
    mr_title : {
        type : String,
        require : true
    },
    mr_description : {
        type : String,
        require : true
    },
    ingerdientsImage : {
        type : String,
        require : true
    }
},{_id : false});
let schema = new mongoose.Schema({
    en_product_name : {
        type : String,
        require : true
    },
    gu_product_name : {
        type : String,
        require : true
    },
    hi_product_name : {
        type : String,
        require : true
    },
    mr_product_name : {
        type : String,
        require : true
    },
    en_description : {
        type : String,
        require : true
    },
    gu_description : {
        type : String,
        require : true
    },
    hi_description : {
        type : String,
        require : true
    },
    mr_description : {
        type : String,
        require : true
    },
    bannerImage : {
        type : String,
        require : true
    },
    mobile_banner : {
        type : String,
        require : true
    },
    otherpath : [imageorvideoSchema],
    mobile_otherpath : [imageorvideoSchema],
    ingredients : [ingredientsSchema],
    howtouse :[howtouseschema],
    combo_quantity : {
        type : Number,
        require : true
    },
    status : {
        type : Boolean,
        default : true
    },
    iswebview : {
        type : Boolean,
        require : true
    },
    ismobileview : {
        type : Boolean,
        require : true
    },
    iscombo : {
        type : Boolean,
        require : true
    },
    cod : {
        type : Boolean,
        require : true
    },
    is_free: {
        type : Boolean,
        require : true
    },
    is_cancellation: {
        type : Boolean,
        require : true
    },
    is_refund: {
        type : Boolean,
        require : true
    },
    isinternationalView : {
        type : Boolean,
        require : true
    },
    createdBy : {
        type : mongoose.Types.ObjectId,
        default : null
    },
    updatedBy : {
        type : mongoose.Types.ObjectId,
        default : null
    },
    createdAtTimestamp : {
        type : Number,
        require : true
    },
    updatedAtTimestamp : {
        type : Number,
        require : true
    },
},{timestamps : true, strict : false, autoIndex : true});
schema.plugin(mongoosePaginate);
module.exports = schema;
