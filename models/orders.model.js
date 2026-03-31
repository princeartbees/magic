let mongoose = require('mongoose');
let mongoosePaginate = require('mongoose-paginate-v2');
let variantSchema = new mongoose.Schema({
    variantId: {
        type: mongoose.Types.ObjectId,
        default: null
    },
    quantity: {
        type: Number,
        require: true
    },
    price: {
        type: Number,
        require: true
    },
    // sgst: {
    //     type: Number,
    //     require: true
    // },
    // cgst: {
    //     type: Number,
    //     require: true
    // },
    // gst: {
    //     type: Number,
    //     require: true
    // },
    gross_amount: {
        type: Number,
        require: true
    },
    discount_per: {
        type: Number,
        require: true
    },
    discount_amount: {
        type: Number,
        require: true
    },
    // price_withtax: {
    //     type: Number,
    //     require: true
    // },
    ps_code: {
        type: String,
        default: ''
    },
    ps_coupon_discount: {
        type: Number,
        require: true
    },
    discounted_amount: {
        type: Number,
        require: true
    },
    status: {
        type: Boolean,
        default: true
    },
    shippingdata: {
        type: Array,
        default: []
    }
}, { _id: false });
let schema = new mongoose.Schema({
    orderId: {
        type: String,
        require: true
    },
    currency: {
        type: String,
        enum: ['INR', 'USD'],
        require: true
    },
    variants: [variantSchema],
    addressId: {
        type: mongoose.Types.ObjectId,
        default: null
    },
    fullfill_status: {
        type: String,
        enum: ['pending', 'ready_to_ship', 'shipped', 'delivered', 'rto', 'cancelled', 'in_replace', 'replaceaccept', 'replacerejected'],
        require: true
    },
    financial_status: {
        type: String,
        enum: ['paid', 'cod', 'refund', 'partially_paid'],
        require: true
    },
    paymentId: {
        type: String,
        require: true
    },
    payment_type: {
        type: String,
        require: true
    },
    total_quantity: {
        type: Number,
        require: true
    },
    total_price: {
        type: Number,
        require: true
    },
    // total_sgst: {
    //     type: Number,
    //     require: true
    // },
    // total_cgst: {
    //     type: Number,
    //     require: true
    // },
    // total_gst: {
    //     type: Number,
    //     require: true
    // },
    total_gross_amount: {
        type: Number,
        require: true
    },
    total_discount_amount: {
        type: Number,
        require: true
    },
    total_pscoupon_discount: {
        type: Number,
        require: true
    },
    // total_price_withtax: {
    //     type: Number,
    //     require: true
    // },
    use_coupon_code: {
        type: String,
        default: ''
    },
    coupon_discount: {
        type: Number,
        require: true
    },
    total_gst: {
        type: Number,
        require: true
    },
    total_pay: {
        type: Number,
        require: true
    },
    order_from: {
        type: String,
        enum: ['Web', 'Mobile'],
        require: true
    },
    is_download: {
        type: Boolean,
        default: false
    },
    ready_to_shipBy: {
        type: mongoose.Types.ObjectId,
        default: null
    },
    cancelledBy: {
        type: mongoose.Types.ObjectId,
        default: null
    },
    deliverBy: {
        type: mongoose.Types.ObjectId,
        default: null
    },
    shippedBy: {
        type: mongoose.Types.ObjectId,
        default: null
    },
    rtoBy: {
        type: mongoose.Types.ObjectId,
        default: null
    },
    replaceBy: {
        type: mongoose.Types.ObjectId,
        default: null
    },
    replaceorderid: {
        type: mongoose.Types.ObjectId,
        default: null
    },
    orderAt: {
        type: Date,
        require: true
    },
    orderAtTimestamp: {
        type: Number,
        require: true
    },
    deliverAt: {
        type: Date,
        require: true
    },
    deliverAtTimestamp: {
        type: Number,
        require: true
    },
    delivery_type: {
        type: String,
        enum: ['', 'DTDC', 'Manual', 'Shiprocket'],
        default: ''
    },
    status: {
        type: Boolean,
        default: true
    },
    replaceorder: {
        type: Boolean,
        default: false
    },
    createBy: {
        type: mongoose.Types.ObjectId,
        default: null
    },
    updateBy: {
        type: mongoose.Types.ObjectId,
        default: null
    }
}, { timestamps: true, strict: false, autoIndex: true });
schema.plugin(mongoosePaginate);
module.exports = schema;