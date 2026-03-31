let mongoose = require('mongoose');
let mongoosePaginate = require('mongoose-paginate-v2');
let schema = new mongoose.Schema({
    productId : {
        type : mongoose.Types.ObjectId,
        default : null
    },
    sizeId : {
        type : mongoose.Types.ObjectId,
        default : null
    },
    SKUID : {
        type : String,
        require : true
    },
    stock : {
        type : Number,
        require : true
    },
    inr_price : {
        type : Number,
        require : true
    },
    usd_price : {
        type : Number,
        require : true
    },
    perpcs_inr_price : {
        type : Number,
        require : true
    },
    perpcs_usd_price : {
        type : Number,
        require : true
    },
    perpcs_inr_grossamount : {
        type : Number,
        require : true
    },
    perpcs_usd_grossamount : {
        type : Number,
        require : true
    },
    // inr_sgst : {
    //     type : Number,
    //     require : true
    // },
    // usd_sgst : {
    //     type : Number,
    //     require : true
    // },
    // inr_cgst : {
    //     type: Number,
    //     require : true
    // },
    // usd_cgst : {
    //     type: Number,
    //     require : true
    // },
    // total_inr_gst : {
    //     type : Number,
    //     require : true
    // },
    // total_usd_gst : {
    //     type : Number,
    //     require : true
    // },
    inr_gross_amount : {
        type : Number,
        require : true
    },
    usd_gross_amount : {
        type : Number,
        require : true
    },
    discount_type : {
        type : String,
        enum : ['','percentage','amount'],
        default : ''
    },
    discount_inr_per : {
        type : Number,
        require : true
    },
    discount_usd_per : {
        type : Number,
        require : true
    },
    discount_inr_amount : {
        type : Number,
        require : true
    },
    discount_usd_amount : {
        type : Number,
        require : true
    },
    // inr_price_withtax : {
    //     type : Number,
    //     require : true
    // },
    // usd_price_withtax : {
    //     type : Number,
    //     require : true
    // },
    averageRating : {
        type : Number,
        default : 0
    },
    orderCount : {
        type : Number,
        default : 0
    },
    dimension_unit : {
        type : String,
        require : true
    },
    productlength : {
        type : String,
        require : true
    },
    width : {
        type : String,
        require : true
    },
    height : {
        type : String,
        require : true
    },
    weight_unit : {
        type : String,
        require : true
    },
    weight : {
        type : String,
        require : true
    },
    search_tag : {
        type : String,
        require : true
    },
    seo_title : {
        type : String,
        require : true
    },
    seo_description : {
        type : String,
        require : true
    },
    status : {
        type : Boolean,
        require : true
    },
    internationalView : {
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
    }
},{timestamps : true, strict : false, autoIndex : true});
schema.plugin(mongoosePaginate);
module.exports = schema;