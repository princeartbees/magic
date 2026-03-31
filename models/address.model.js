let mongoose = require('mongoose');
let mongoosePaginate = require('mongoose-paginate-v2');
let schema = new mongoose.Schema({
    addresstype: {
        type: String,
        enum: ['Home', 'Office', 'Other'],
        require: true
    },
    fullname: {
        type: String,
        require: true
    },
    country_code: {
        type: String,
        require: true
    },
    mobile: {
        type: String,
        require: true
    },
    country_wise_contact: {
        type: Object,
        default: {}
    },
    alternate_country_code: {
        type: String,
        require: true
    },
    alternate_phone: {
        type: String,
        require: true
    },
    alternate_country_wise_contact: {
        type: Object,
        default: {}
    },
    building: {
        type: String,
        require: true
    },
    sector: {
        type: String,
        default: ''
    },
    land_mark: {
        type: String,
        default: ''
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
    country: {
        type: String,
        require: true
    },
    status: {
        type: Boolean,
        default: true
    },
    select: {
        type: Boolean,
        require: true
    },
    createBy: {
        type: mongoose.Types.ObjectId,
        default: null
    }
}, { timestamps: true, strict: false, autoIndex: true });
schema.plugin(mongoosePaginate);
module.exports = schema;