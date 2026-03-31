let mongoose = require('mongoose');
let mongoosePaginate = require('mongoose-paginate-v2');
let schema = new mongoose.Schema({
    en_planname: {
        type: String,
        require: true
    },
    gu_planname: {
        type: String,
        require: true
    },
    hi_planname: {
        type: String,
        require: true
    },
    mr_planname: {
        type: String,
        require: true
    },
    plan_image: {
        type: String,
        require: true
    },
    quantity : {
        type: Number,
        require: true
    },
    delivery_number : {
        type: Number,
        require: true
    },
    duration: {
        type: String,
        enum : ['3months','6months','12months'],
        require: true
    },
    en_description: {
        type: String,
        default: ''
    },
    gu_description: {
        type: String,
        default: ''
    },
    hi_description: {
        type: String,
        default: ''
    },
    mr_description: {
        type: String,
        default: ''
    },
    planbenefits : [],
    stage : {
        type: String,
        enum : ['stage1&2','stage3&4','stage5&6'],
        require : true
    },
    inr_price : {
        type: Number,
        require: true
    },
    usd_price : {
        type: Number,
        require: true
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
    discounted_inr_amount : {
        type : Number,
        require : true
    },
    discounted_usd_amount : {
        type : Number,
        require : true
    },
    dimension_unit : {
        type: String,
        require : true
    },
    productlength : {
        type: String,
        require : true
    },
    width : {
        type: String,
        require : true
    },
    height : {
        type: String,
        require : true
    },
    weight_unit : {
        type: String,
        require : true
    },
    weight : {
        type: String,
        require : true
    },
    tc : {
        type: String,
        default : ''
    },
    status: {
        type: Boolean,
        default: true
    },
    createdBy: {
        type: mongoose.Types.ObjectId,
        require: true
    },
     updatedBy: {
        type: mongoose.Types.ObjectId,
        require: true
    }
}, { timestamps: true, strict: false, autoIndex: true });
schema.plugin(mongoosePaginate);
module.exports = schema;