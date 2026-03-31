let mongoose = require('mongoose');
let mongoosePaginate = require('mongoose-paginate-v2');
let userSchema = new mongoose.Schema({
    profile_pic : {
        type : String,
        default : ''
    },
    fullname : {
        type : String,
        require : true
    },
    email : {
        type : String,
        require : true
    },
    gender : {
        type : String,
        default : ''
    },
    country_code : {
        type : String,
        default : ''
    },
    country_wise_contact : {
        type : Object,
        default : {}
    },
    mobile : {
        type : String,
         default : ''
    },
    pin : {
        type : String,
        default : ''
    },
    user_from: {
        type: String,
        enum: ['Web', 'Mobile'],
        require: true
    },
    channel_id : {
        type : String,
        default : ''
    },
    fcm_token : {
        type : String,
        default : ''
    },
    lastsentotp : {
        type : String,
        default : ''
    },
    lastsentotptimestamp : {
        type : Number,
        default : 0
    },
    email_verified : {
        type : Boolean,
        default : false
    },
    is_profile_completed : {
        type : Boolean,
        default : false
    },
    status : {
        type : Boolean,
        default : true
    },
    createdAtTimestamps : {
        type : Number,
        require : true
    },
    base_currency : {
        type : String,
        enum : ['INR', 'USD'],
        require : true
    }
},{timestamps : true, strict : false, autoIndex : true});
userSchema.plugin(mongoosePaginate);
module.exports = userSchema;