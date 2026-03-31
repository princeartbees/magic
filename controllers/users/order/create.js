const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const helper = require('../../../utilities/helper');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const variantModel = require('../../../models/variants.model');
const orderModel = require('../../../models/orders.model');
const planModel = require('../../../models/plan.model');
const addressModel = require('../../../models/address.model');
const productcouponModel = require('../../../models/productcoupon.model');
const cartModel = require('../../../models/carts.model');
const couponModel = require('../../../models/coupons.model');
const productModel = require('../../../models/products.model');
const async = require('async');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
function addWorkingDays(orderAt_timestamp) {
   let deliverAt = new Date(orderAt_timestamp);
   let count = 1;
   while (count < 7) {
      if ((deliverAt.getDay() == 0 || deliverAt.getDay() == 6)) {
         deliverAt.setDate(deliverAt.getDate() + 1);
         continue;
      }
      deliverAt.setDate(deliverAt.getDate() + 1);
      count++;
   }
   let deliver_timestamp = deliverAt.getTime();
   return { deliverAt, deliver_timestamp };
}
exports.createorderwithoutlogin = async (req, res) => {
   res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
   res.setHeader('Access-Control-Allow-Origin', '*');
   let { userdetails, addressdetails, code, payment_type, razorpay_orderid, razorpay_signature, paymentid, variants, order_from } = req.body;
   if (userdetails && Object.keys(userdetails).length > 0) {
      if (addressdetails && Object.keys(addressdetails).length > 0) {
         if (payment_type && payment_type.trim() != '') {
            let x = 0;
            if (payment_type != 'cod') {
               if (paymentid && paymentid.trim() != '' && paymentid != null) {
                  if (razorpay_orderid && razorpay_orderid.trim() != '' && razorpay_orderid != null && razorpay_orderid != undefined) {
                     if (razorpay_signature && razorpay_signature.trim() != '' && razorpay_signature != null && razorpay_signature != undefined) {
                        let checkpaymentidExistinplan = await primary.model(constants.MODELS.plans, planModel).findOne({ paymentid: paymentid }).lean();
                        let checkpaymentidExistinorder = await primary.model(constants.MODELS.order, orderModel).findOne({ paymentId: paymentid }).lean();
                        if (checkpaymentidExistinplan == null && checkpaymentidExistinorder == null) {
                           const shasum = crypto.createHmac('sha256', process.env.LIVE_RAZORPAY_KEYSECRET);
                           shasum.update(razorpay_orderid + '|' + paymentid);
                           const generated_signature = shasum.digest('hex');
                           if (generated_signature == razorpay_signature) {
                              x = 1;
                           }
                        }
                     }
                  }
               }
            } else {
               x = 1;
            }
            if (x == 1) {
               if (userdetails.fullname && userdetails.fullname.trim() != '' && userdetails.fullname != null) {
                  if (order_from && order_from.trim() != '' && order_from != null && order_from != undefined && (order_from == 'Web' || order_from == 'Mobile')) {
                     if (userdetails.email && userdetails.email.trim() != '' && userdetails.email != null && /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(userdetails.email)) {
                        if (userdetails.gender && userdetails.gender.trim() != '' && userdetails.gender != null) {
                           if (userdetails.country_code && userdetails.country_code.trim() != '' && userdetails.country_code != null) {
                              if (userdetails.mobile && userdetails.mobile.trim() != '' && userdetails.mobile != null) {
                                 // if (userdetails.pin && userdetails.pin.trim() != '' && userdetails.pin != null && userdetails.pin.length == 4) {
                                    if (addressdetails.addresstype && addressdetails.addresstype.trim() != '' && addressdetails.addresstype != null) {
                                       if (addressdetails.fullname && addressdetails.fullname.trim() != '' && addressdetails.fullname != null && addressdetails.fullname != undefined && addressdetails.fullname.length > 3) {
                                          if (addressdetails.country_code && addressdetails.country_code.trim() != '' && addressdetails.country_code != null) {
                                             if (addressdetails.mobile && addressdetails.mobile.trim() != '' && addressdetails.mobile != null) {
                                                if (addressdetails.alternate_country_code && addressdetails.alternate_country_code.trim() != '') {
                                                   // if (addressdetails.alternate_phone && addressdetails.alternate_phone.trim() != '' && addressdetails.alternate_phone != null) {
                                                      if (addressdetails.building && addressdetails.building.trim() != '' && addressdetails.building != null) {
                                                         if (addressdetails.pincode && addressdetails.pincode.toString().trim() != '' && addressdetails.pincode != null) {
                                                            if (addressdetails.city && addressdetails.city.trim() != '' && addressdetails.city != null) {
                                                               if (addressdetails.state && addressdetails.state.trim() != '' && addressdetails.state != null) {
                                                                  if (addressdetails.country && addressdetails.country.trim() != '' && addressdetails.country != null) {
                                                                     let primary = mongoConnection.useDb(constants.DEFAULT_DB);
                                                                     if (req.country && req.country == 'IN') {
                                                                        let checkExist = await primary.model(constants.MODELS.users, userModel).findOne(
                                                                           {
                                                                              $or: [
                                                                                 { email: userdetails.email },
                                                                                 { mobile: userdetails.mobile }
                                                                              ],
                                                                              fake: { $ne: true }
                                                                           }
                                                                        ).lean();
                                                                        if (checkExist == null) {
                                                                           // let enpin = await helper.PasswordEncryptor(userdetails.pin);
                                                                           let userObj = {
                                                                              fullname: userdetails.fullname,
                                                                              email: userdetails.email,
                                                                              gender: userdetails.gender,
                                                                              country_code: userdetails.country_code,
                                                                              country_wise_contact: (userdetails.country_wise_contact) ? userdetails.country_wise_contact : {},
                                                                              mobile: userdetails.mobile,
                                                                              // pin: enpin,
                                                                              user_from: order_from,
                                                                              email_verified: true,
                                                                              createdAtTimestamps: Date.now(),
                                                                              base_currency: 'INR'
                                                                           };
                                                                           let newUser = await primary.model(constants.MODELS.users, userModel).create(userObj);
                                                                           let channelId = newUser._id.toString() + '_' + newUser.mobile.toString();
                                                                           await primary.model(constants.MODELS.users, userModel).findByIdAndUpdate(newUser._id, { channel_id: channelId });
                                                                           let addressObj = {
                                                                              addresstype: addressdetails.addresstype,
                                                                              fullname: addressdetails.fullname,
                                                                              country_code: addressdetails.country_code,
                                                                              mobile: addressdetails.mobile,
                                                                              country_wise_contact: (addressdetails.country_wise_contact) ? addressdetails.country_wise_contact : {},
                                                                              alternate_country_code: addressdetails.alternate_country_code,
                                                                              alternate_phone: (addressdetails.alternate_phone && addressdetails.alternate_phone.trim() != '' && addressdetails.alternate_phone != null) ? addressdetails.alternate_phone : '',
                                                                              alternate_country_wise_contact: (addressdetails.alternate_country_wise_contact && Object.keys(addressdetails.alternate_country_wise_contact).length > 0) ? addressdetails.alternate_country_wise_contact : {},
                                                                              building: addressdetails.building,
                                                                              sector: (addressdetails.sector) ? addressdetails.sector : '',
                                                                              land_mark: (addressdetails.land_mark) ? addressdetails.land_mark : '',
                                                                              pincode: addressdetails.pincode.toString(),
                                                                              city: addressdetails.city,
                                                                              state: addressdetails.state,
                                                                              country: addressdetails.country,
                                                                              select: true,
                                                                              createBy: new mongoose.Types.ObjectId(newUser._id)
                                                                           };
                                                                           let newAddress = await primary.model(constants.MODELS.address, addressModel).create(addressObj);
                                                                           let finalvariantDetails = [];
                                                                           let stockDetails = [];
                                                                           let total_quantity = 0;
                                                                           let total_price = 0.0;
                                                                           let total_gross_amount = 0.0;
                                                                           let total_discount_amount = 0.0;
                                                                           let total_pscoupon_discount = 0.0;
                                                                           let productName = "";
                                                                           let shippingfee = 0;
                                                                           async.forEachSeries(variants, (variant, next_variant) => {
                                                                              (async () => {
                                                                                 let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(variant._id).populate({ path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: 'en_product_name is_free' }).lean();
                                                                                 if (variantData && variantData != null) {
                                                                                    if (shippingfee == 0 && payment_type == 'cod' && variantData.productId.is_free == false) {
                                                                                       shippingfee = process.env.Shipping_Price;
                                                                                    }
                                                                                    productName += variantData.productId.en_product_name;
                                                                                    let quantity = parseInt(variant.quantity);
                                                                                    let psdiscount = parseFloat(variant.coupondiscount);
                                                                                    let totalPrice = parseFloat(parseFloat(parseFloat(variantData.inr_price) * parseFloat(quantity)).toFixed(2));
                                                                                    let discount_per = 0;
                                                                                    let discount_amount = 0.0;
                                                                                    if (variantData.discount_type === 'percentage') {
                                                                                       discount_per = parseFloat(variantData.discount_inr_per);
                                                                                       discount_amount = parseFloat(parseFloat(parseFloat(parseFloat(totalPrice) * parseFloat(discount_per)) / 100).toFixed(2));
                                                                                    } else if (variantData.discount_type === 'amount') {
                                                                                       discount_amount = parseFloat(parseFloat(variantData.discount_inr_amount * quantity).toFixed(2));
                                                                                       let discountPer = parseFloat(parseFloat(parseFloat(parseFloat(parseFloat(parseFloat(discount_amount).toFixed(2)) / parseFloat(parseFloat(totalPrice).toFixed(2))).toFixed(2)) * 100).toFixed(2));
                                                                                       discount_per = parseFloat(discountPer);
                                                                                    }
                                                                                    let gross_amount = parseFloat(parseFloat(parseFloat(totalPrice) - parseFloat(discount_amount)).toFixed(2));
                                                                                    let discounted_amount = parseFloat(parseFloat(parseFloat(gross_amount) - parseFloat(psdiscount)).toFixed(2));
                                                                                    // let sgst = parseFloat(parseFloat(parseFloat(gross_amount * 9) / 100).toFixed(2));
                                                                                    // let cgst = parseFloat(parseFloat(parseFloat(gross_amount * 9) / 100).toFixed(2));
                                                                                    // let gst = parseFloat(parseFloat(parseFloat(sgst) + parseFloat(cgst)).toFixed(2));
                                                                                    // let price_withtax = parseFloat(parseFloat(parseFloat(gross_amount) + parseFloat(gst)).toFixed(2));
                                                                                    total_quantity += quantity;
                                                                                    total_price += totalPrice;
                                                                                    // total_sgst += sgst;
                                                                                    // total_cgst += cgst;
                                                                                    // total_gst += gst;
                                                                                    total_gross_amount += gross_amount;
                                                                                    total_discount_amount += discount_amount;
                                                                                    total_pscoupon_discount += psdiscount;
                                                                                    // total_price_withtax += price_withtax;
                                                                                    let obj = {
                                                                                       variantId: new mongoose.Types.ObjectId(variantData._id),
                                                                                       quantity: quantity,
                                                                                       price: totalPrice,
                                                                                       // sgst: sgst,
                                                                                       // cgst: cgst,
                                                                                       // gst: gst,
                                                                                       gross_amount: gross_amount,
                                                                                       discount_per: discount_per,
                                                                                       discount_amount: discount_amount,
                                                                                       ps_code: (variant.code && variant.code.trim() != '') ? variant.code : '',
                                                                                       ps_coupon_discount: (variant.coupondiscount) ? variant.coupondiscount : 0,
                                                                                       discounted_amount: discounted_amount
                                                                                       // price_withtax: price_withtax
                                                                                    };
                                                                                    finalvariantDetails.push(obj);
                                                                                    if (variant.code && variant.code.trim() != '') {
                                                                                       let pscouponData = await primary.model(constants.MODELS.productcoupons, productcouponModel).findOne({ coupon_code: variant.code }).lean();
                                                                                       await primary.model(constants.MODELS.productcoupons, productcouponModel).findByIdAndUpdate(pscouponData._id, { usecouponcount: parseInt(parseInt(pscouponData.usecouponcount) + 1) });
                                                                                    }
                                                                                    let stockUpdateObj = {
                                                                                       _id: new mongoose.Types.ObjectId(variantData._id),
                                                                                       quantity: quantity
                                                                                    };
                                                                                    stockDetails.push(stockUpdateObj);
                                                                                    next_variant();
                                                                                 } else {
                                                                                    return responseManager.badrequest({ message: 'Invalid variant id...!' }, res);
                                                                                 }
                                                                              })().catch((error) => {
                                                                                 return responseManager.onError(error, res);
                                                                              });
                                                                           }, () => {
                                                                              (async () => {
                                                                                 // coupon change start....
                                                                                 let coupon_discount = 0.0;
                                                                                 let total_pay = parseFloat(parseFloat(parseFloat(total_gross_amount) - parseFloat(total_pscoupon_discount)).toFixed(2));
                                                                                 if (code && code != null && code != '') {
                                                                                    let couponData = await primary.model(constants.MODELS.coupon, couponModel).findOne({ coupon_code: code }).lean();
                                                                                    if (couponData.discount_type === 'amount') {
                                                                                       coupon_discount = couponData.discount;
                                                                                       total_pay = parseFloat(parseFloat(parseFloat(total_pay) - parseFloat(coupon_discount)).toFixed(2));
                                                                                    } else if (couponData.discount_type === 'percentage') {
                                                                                       coupon_discount = parseFloat(parseFloat(parseFloat(parseFloat(total_pay) * parseFloat(couponData.discount)) / 100).toFixed(2));
                                                                                       total_pay = parseFloat(parseFloat(parseFloat(total_pay) - parseFloat(coupon_discount)).toFixed(2));
                                                                                    }
                                                                                    await primary.model(constants.MODELS.coupon, couponModel).findByIdAndUpdate(couponData._id, { usecouponcount: parseInt(parseInt(couponData.usecouponcount) + 1) });
                                                                                 }
                                                                                 total_pay = parseFloat(parseFloat(total_pay) + parseFloat(shippingfee));
                                                                                 let total_gst = parseFloat(parseFloat(parseFloat(total_pay * 12) / 100).toFixed(2));
                                                                                 //coupon change end....
                                                                                 let orderNo = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments());
                                                                                 let orderId = helper.generateOrderId(orderNo + 1);
                                                                                 let orderAt = new Date();
                                                                                 let orderAt_timestamp = parseInt(Date.now() + 19800000);
                                                                                 let { deliverAt, deliver_timestamp } = addWorkingDays(orderAt_timestamp);
                                                                                 let formatedeliverAt = new Date(deliverAt).getDate() + "/" + (new Date(deliverAt).getMonth() + 1) + "/" + new Date(deliverAt).getFullYear();
                                                                                 let neworderObj = {
                                                                                    orderId: orderId,
                                                                                    currency: 'INR',
                                                                                    variants: finalvariantDetails,
                                                                                    addressId: new mongoose.Types.ObjectId(newAddress._id),
                                                                                    fullfill_status: 'pending',
                                                                                    financial_status: (payment_type === 'cod') ? 'cod' : 'paid',
                                                                                    paymentId: (payment_type === 'cod') ? '' : paymentid,
                                                                                    payment_type: (payment_type.trim() != '') ? payment_type : '',
                                                                                    total_quantity: parseInt(total_quantity),
                                                                                    total_price: parseFloat(parseFloat(total_price).toFixed(2)),
                                                                                    // total_sgst: parseFloat(parseFloat(total_sgst).toFixed(2)),
                                                                                    // total_cgst: parseFloat(parseFloat(total_cgst).toFixed(2)),
                                                                                    // total_gst: parseFloat(parseFloat(total_gst).toFixed(2)),
                                                                                    total_gross_amount: parseFloat(parseFloat(total_gross_amount).toFixed(2)),
                                                                                    total_discount_amount: parseFloat(parseFloat(total_discount_amount).toFixed(2)),
                                                                                    // total_price_withtax: parseFloat(parseFloat(total_price_withtax).toFixed(2)),
                                                                                    total_pscoupon_discount: parseFloat(parseFloat(total_pscoupon_discount).toFixed(2)),
                                                                                    use_coupon_code: (code && code != null && code != undefined && code != '') ? code : '',
                                                                                    coupon_discount: parseFloat(parseFloat(coupon_discount).toFixed(2)),
                                                                                    shippingfee: parseFloat(parseFloat(shippingfee).toFixed(2)),
                                                                                    total_gst: parseFloat(parseFloat(total_gst).toFixed(2)),
                                                                                    total_pay: parseFloat(parseFloat(total_pay).toFixed(2)),
                                                                                    order_from: order_from,
                                                                                    orderAt: orderAt,
                                                                                    orderAtTimestamp: orderAt_timestamp,
                                                                                    deliverAt: deliverAt,
                                                                                    deliverAtTimestamp: deliver_timestamp,
                                                                                    razorpay_orderid: (razorpay_orderid && razorpay_orderid.trim() != '' && razorpay_orderid != null) ? razorpay_orderid : '',
                                                                                    razorpay_signature: (razorpay_signature && razorpay_signature.trim() != '' && razorpay_signature != null) ? razorpay_signature : '',
                                                                                    createBy: new mongoose.Types.ObjectId(newUser._id)
                                                                                 };
                                                                                 let newOrder = await primary.model(constants.MODELS.order, orderModel).create(neworderObj);

                                                                                 async.forEachSeries(stockDetails, (updatevariant, next_updatevariant) => {
                                                                                    (async () => {
                                                                                       let variant = await primary.model(constants.MODELS.variant, variantModel).findById(updatevariant._id).lean();
                                                                                       let updatedStock = parseInt(parseInt(variant.stock) - parseInt(updatevariant.quantity));
                                                                                       let updatedorderCount = parseInt(variant.orderCount + 1);
                                                                                       let update = await primary.model(constants.MODELS.variant, variantModel).findByIdAndUpdate(variant._id, { stock: updatedStock, orderCount: updatedorderCount });
                                                                                       // let cartData = await primary.model(constants.MODELS.cart, cartModel).findOne({ createBy: new mongoose.Types.ObjectId(userData._id) }).lean();
                                                                                       // if (cartData && cartData != null && cartData.cartItem.length > 0) {
                                                                                       //     await primary.model(constants.MODELS.cart, cartModel).findByIdAndDelete(cartData._id);
                                                                                       // }
                                                                                       //trending product change start...
                                                                                       // let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(updatevariant._id).lean();
                                                                                       // let updatedorderCount = parseInt(variantData.orderCount + 1);
                                                                                       // let updateProductOrderCount = await primary.model(constants.MODELS.variant, variantModel).findByIdAndUpdate(updatevariant._id, { orderCount: updatedorderCount });
                                                                                       //trending product change done...
                                                                                       next_updatevariant();
                                                                                    })().catch((error) => {
                                                                                       return responseManager.onError(error, res);
                                                                                    });
                                                                                 }, () => {
                                                                                    let html = `
                                                                                                            <!DOCTYPE html>
                                                            <html lang="en">
                                                               <head>
                                                                  <title>Confirm Order</title>
                                                                  <meta content="text/html; charset=utf-8" http-equiv="Content-Type" />
                                                                  <meta content="width=device-width, initial-scale=1.0" name="viewport" />
                                                                  <link rel="preconnect" href="https://fonts.googleapis.com">
                                                                  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
                                                                  <link href="https://fonts.googleapis.com/css2?family=Open+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,300;1,400;1,500;1,600;1,700;1,800&family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap" rel="stylesheet">
                                                                  <link rel="preconnect" href="https://fonts.googleapis.com">
                                                                  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
                                                                  <link href="https://fonts.googleapis.com/css2?family=Nunito:ital,wght@0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;0,1000;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900;1,1000&family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap" rel="stylesheet">
                                                                  <style>
                                                                     * {
                                                                     box-sizing: border-box;
                                                                     }
                                                                     body {
                                                                     margin: 0;
                                                                     padding: 0;
                                                                     font-family: 'Poppins', sans-serif;
                                                                     }
                                                                     h1{
                                                                     font-style: normal;
                                                                     font-weight: 500;
                                                                     font-size: 32px;
                                                                     line-height: 46px;
                                                                     color: #FFFFFF;
                                                                     }
                                                                     h2{
                                                                     font-weight: 700;
                                                                     font-size: 18.5px;
                                                                     line-height: 28px;
                                                                     letter-spacing: 0.02em;
                                                                     color: #151536;
                                                                     margin: 0;
                                                                     }
                                                                     h3{
                                                                     font-weight: 500;
                                                                     font-size: 17px;
                                                                     line-height: 26px;
                                                                     text-align: justify;
                                                                     letter-spacing: -0.01em;
                                                                     color: #000000;
                                                                     }
                                                                     ul {
                                                                     padding: 0;
                                                                     list-style: none;
                                                                     margin: 0;
                                                                     }
                                                                     ul li{
                                                                     font-weight: 500;
                                                                     font-size: 18px;
                                                                     line-height: 27px;
                                                                     text-align: justify;
                                                                     letter-spacing: 0.02em;
                                                                     color: #151536;
                                                                     display: flex;
                                                                     align-items: center;
                                                                     }
                                                                     span.dots {
                                                                     width: 10px;
                                                                     height: 10px;
                                                                     background-color: #3E6227;
                                                                     display: block;
                                                                     border-radius: 50%;
                                                                     margin-right: 10px;
                                                                     }
                                                                     a{
                                                                     color: #3271DB;
                                                                     text-decoration: none;
                                                                     }
                                                                     p{
                                                                     font-weight: 500;
                                                                     font-size: 18px;
                                                                     line-height: 29px;
                                                                     text-align: justify;
                                                                     letter-spacing: 0.03em;
                                                                     color: #151536;
                                                                     }
                                                                     .p{
                                                                     font-weight: 300;
                                                                     font-size: 16px;
                                                                     line-height: 24px;
                                                                     text-align: justify;
                                                                     letter-spacing: 0.02em;
                                                                     color: #151536
                                                                     }
                                                                     .p-3{
                                                                     font-weight: 500;
                                                                     font-size: 16px;
                                                                     line-height: 24px;
                                                                     text-align: justify;
                                                                     color: #898989;
                                                                     }
                                                                     .more{
                                                                     font-weight: 600;
                                                                     font-size: 18px;
                                                                     line-height: 25px;
                                                                     text-decoration-line: underline;
                                                                     color: #0A0A0B;
                                                                     text-align: center;
                                                                     display: block;
                                                                     font-family: 'Nunito', sans-serif;
                                                                     }
                                                                  </style>
                                                               </head>
                                                               <body style="background-color: transparent; margin: 0; padding: 0; -webkit-text-size-adjust: none; text-size-adjust: none;">
                                                                  <table border="0" cellpadding="0" cellspacing="0" class="nl-container" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; background-color: transparent; padding: 0 10px;" width="100%">
                                                                     <tbody>
                                                                        <tr>
                                                                           <td>
                                                                              <table border="0" cellpadding="0" cellspacing="0" class="row row-2" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                                                                 <tbody>
                                                                                    <tr>
                                                                                       <td>
                                                                                          <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                                                             role="presentation"
                                                                                             style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-radius: 0; color: #000000; width: 540px;"
                                                                                             width="650">
                                                                                             <tbody style="background-color: #C9DEBA; background-blend-mode: lighten; background-image:url(https://magicshaircare.com/assets/images/tree_bg.webp); background-size:cover; background-position:center top;">
                                                                                                <tr>
                                                                                                   <td class="column column-1" style="padding: 15px 18px; text-align: center;">
                                                                                                      <a href="https://magicshaircare.com/" style="display: inline-block; width: 100px; height: 100px; background-color: #FFFFFF; padding: 15px; border-radius: 50px;">
                                                                                                         <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/logo.png" width="70" height="70" alt="facebook"/>
                                                                                                      </a>
                                                                                                   </td>
                                                                                                </tr>
                                                                                             </tbody>
                                                                                          </table>
                                                                                       </td>
                                                                                    </tr>
                                                                                 </tbody>
                                                                              </table>
                                                                              <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-2" role="presentation"
                                                                                 style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                                                                 <tbody>
                                                                                    <tr>
                                                                                       <td>
                                                                                          <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                                                             role="presentation"
                                                                                             style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-radius: 0; color: #000000; width: 540px;"
                                                                                             width="650">
                                                                                             <tbody>
                                                                                                <tr>
                                                                                                   <td style="text-align: center;" width="100%">
                                                                                                      <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/Successful+purchase-bro.png" style="max-width: 70%; margin-top: -30px;" alt="conform_order"/>
                                                                                                      <h1 style="text-align: left; margin-bottom: 12px; margin-top: -50px; color: #3E6227; font-weight: 700;">Your Magics Hair Care Order is Confirmed!</h1>
                                                                                                      <p style="color: #000; margin-bottom: 7px; margin-top: 30px;">Hey, ${(newAddress.fullname && newAddress.fullname.trim() != '') ? newAddress.fullname : ''}</p>
                                                                                                      <p style="margin-top: 0;">Thank you for your purchase of Magics Hair Care! Your order is confirmed and on its way to bring the magic of Ayurveda to your hair care routine.</p>
                                                                                                   </td>
                                                                                                </tr>
                                                                                             </tbody>
                                                                                          </table>
                                                                                       </td>
                                                                                    </tr>
                                                                                 </tbody>
                                                                              </table>
                                                                              <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-5" role="presentation"
                                                                                 style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; background-size: auto;"
                                                                                 width="100%">
                                                                                 <tbody>
                                                                                    <tr>
                                                                                       <td>
                                                                                          <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                                                             role="presentation"
                                                                                             style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; background-size: auto; border-radius: 0; color: #000000; width: 540px; margin-top: 30px;"
                                                                                             width="650">
                                                                                             <tbody>
                                                                                                <tr>
                                                                                                   <td class="column column-1"
                                                                                                      style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; font-weight: 400; text-align: left; vertical-align: top; border-top: 0px; border-right: 0px; border-bottom: 0px; border-left: 0px;"
                                                                                                      width="50%">
                                                            
                                                                                                      <table border="0" cellpadding="0" cellspacing="0" class="paragraph_block block-3"
                                                                                                         role="presentation"
                                                                                                         style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; word-break: break-word;" width="100%">
                                                                                                         <tr>
                                                                                                            <td class="column column-1"
                                                                                                               style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; font-weight: 400; text-align: left; vertical-align: top; border-top: 0px; border-right: 0px; border-bottom: 0px; border-left: 0px;">
                                                                                                               <table border="0" cellpadding="0" cellspacing="0" class="heading_block block-2" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;">
                                                                                                                  <tr>
                                                                                                                     <td>
                                                                                                                        <h2>🛍️ Order Details:</h2>
                                                                                                                     </td>
                                                                                                                  </tr>
                                                                                                               </table>
                                                                                                               <table border="0" cellpadding="0" cellspacing="0" class="paragraph_block block-3"
                                                                                                                  role="presentation"
                                                                                                                  style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; word-break: break-word;">
                                                                                                                  <tr>
                                                                                                                     <td class="pad">
                                                                                                                        <ul style="margin-top: 15px;">
                                                                                                                           <li style="padding-bottom: 7px;">
                                                                                                                              <span style="width: 200px; font-size: 16px;">Product(s):</span>
                                                                                                                              <span style="font-weight: 700; color: #3E6227;">${productName}</span>
                                                                                                                           </li>
                                                                                                                           <li style="padding-bottom: 7px;">
                                                                                                                              <span style="width: 200px; font-size: 16px;">Order Number: </span>
                                                                                                                              <span style="font-weight: 700; color: #3E6227;">${orderId}</span>
                                                                                                                           </li>
                                                                                                                           <li style="padding-bottom: 7px;">
                                                                                                                              <span style="width: 200px; font-size: 16px;">Estimated Delivery: </span>
                                                                                                                              <span style="font-weight: 700; color: #3E6227;">${formatedeliverAt} </span>
                                                                                                                           </li>
                                                                                                                        </ul>
                                                                                                                     </td>
                                                                                                                  </tr>
                                                                                                               </table>
                                                                                                            </td>
                                                                                                         </tr>
                                                                                                      </table>
                                                                                                   </td>
                                                                                                </tr>
                                                                                             </tbody>
                                                                                          </table>
                                                                                       </td>
                                                                                    </tr>
                                                                                 </tbody>
                                                                              </table>
                                                                              <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-6" role="presentation"
                                                                                 style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                                                                 <tbody>
                                                                                    <tr>
                                                                                       <td>
                                                                                          <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                                                             role="presentation"
                                                                                             style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-radius: 0; color: #000000; width: 540px;"
                                                                                             width="650">
                                                                                             <tbody>
                                                                                                <tr>
                                                                                                   <td class="column column-1"
                                                                                                      width="100%">
                                                                                                      <table border="0" cellpadding="0" cellspacing="0" class="paragraph_block block-2"
                                                                                                         role="presentation"
                                                                                                         style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; word-break: break-word;" width="100%">
                                                                                                         <tr>
                                                                                                            <td style="margin-top: 20px; margin-bottom: 30px;display: block;">
                                                                                                               <p style="margin: 0; margin-bottom: 5px; font-size: 16px;line-height: 24px;">If you have any questions or need assistance, feel free to reach out to us at <b style="color: #3E6227;">info@magicshaircare.com</b></p>
                                                                                                               <p style="margin: 0; margin-bottom: 15px; font-size: 16px;line-height: 24px;">We can’t wait for you to experience the magic!</p>
                                                                                                               
                                                                                                               <p style="margin: 0;">Best Regards,</p>
                                                                                                               <p style="margin: 0;">The Magics Hair Care Team</p>
                                                                                                            </td>
                                                                                                         </tr>
                                                                                                      </table>
                                                                                                   </td>
                                                                                                </tr>
                                                                                             </tbody>
                                                                                          </table>
                                                                                       </td>
                                                                                    </tr>
                                                                                 </tbody>
                                                                              </table>
                                                                              <hr style="width: 540px; margin: 0 auto;">
                                                                              <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-11" role="presentation"
                                                                                 style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; background-color: #ffffff;" width="100%">
                                                                                 <tbody>
                                                                                    <tr>
                                                                                       <td>
                                                                                          <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                                                             role="presentation"
                                                                                             style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; color: #000000; width: 540px;" width="650">
                                                                                             <tbody>
                                                                                                <tr>
                                                                                                   <td class="column column-3" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; font-weight: 400; text-align: left; vertical-align: top; border-top: 0px; border-right: 0px; border-bottom: 0px; border-left: 0px;" width="33.333333333333336%">
                                                                                                      <table border="0" cellpadding="0" cellspacing="0" class="social_block block-5" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                                                                                         <tr>
                                                                                                            <td class="pad" style="padding-bottom:50px;padding-left:130px;padding-right:130px;padding-top:30px;text-align:left;">
                                                                                                               <div class="alignment" style="text-align:left;">
                                                                                                                  <table border="0" cellpadding="0" cellspacing="0" class="social-table" role="presentation" width="100%">
                                                                                                                     <tr align="center">
                                                                                                                        <td style="display: inline-block;">
                                                                                                                           <a href="https://www.facebook.com/people/Magics-hair-care/61561881912760/?sk=photos_by" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 8px;" target="_blank">
                                                                                                                              <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/fb.png" width="18" height="18" alt="facebook"/>
                                                                                                                           </a>
                                                                                                                        </td>
                                                                                                                        <td style="display: inline-block; margin: 0 10px;">
                                                                                                                           <a href="https://www.instagram.com/magicscare_official/?hl=en" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                                                                                                              <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/insta.png" width="18" height="18" alt="insta"/>
                                                                                                                           </a>
                                                                                                                        </td>
                                                                                                                        <td style="display: inline-block;">
                                                                                                                           <a href="https://x.com/i/flow/login?redirect_after_login=%2Fmagicshair12" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                                                                                                              <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/twitter.png" width="18" height="18" alt="twitter"/>
                                                                                                                           </a>
                                                                                                                        </td>
                                                                                                                        <td style="display: inline-block; margin: 0 10px;">
                                                                                                                           <a href="https://www.youtube.com/channel/UCOtgwj0uIxmJ7KIMvBZDYRQ" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                                                                                                              <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/youtube.png" width="18" height="18" alt="youtube"/>
                                                                                                                           </a>
                                                                                                                        </td>
                                                                                                                        <td style="display: inline-block;">
                                                                                                                           <a href="https://in.pinterest.com/navyaglobal6/" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                                                                                                              <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/pinterest.png" width="18" height="18" alt="printrest"/>
                                                                                                                           </a>
                                                                                                                        </td>
                                                                                                                     </tr>
                                                                                                                  </table>
                                                                                                               </div>
                                                                                                            </td>
                                                                                                         </tr>
                                                                                                      </table>
                                                                                                   </td>
                                                                                                </tr>
                                                                                             </tbody>
                                                                                          </table>
                                                                                       </td>
                                                                                    </tr>
                                                                                 </tbody>
                                                                              </table>
                                                                           </td>
                                                                        </tr>
                                                                     </tbody>
                                                                  </table>
                                                                  <!-- End -->
                                                               </body>
                                                            </html>
                                                                                                            `
                                                                                    let orderhtml = `
                                                                                                            <!DOCTYPE html>
                                                            <html lang="en">
                                                               <head>
                                                                  <title>Order succsess</title>
                                                                  <meta content="text/html; charset=utf-8" http-equiv="Content-Type" />
                                                                  <meta content="width=device-width, initial-scale=1.0" name="viewport" />
                                                                  <link rel="preconnect" href="https://fonts.googleapis.com">
                                                                  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
                                                                  <link href="https://fonts.googleapis.com/css2?family=Open+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,300;1,400;1,500;1,600;1,700;1,800&family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap" rel="stylesheet">
                                                                  <link rel="preconnect" href="https://fonts.googleapis.com">
                                                                  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
                                                                  <link href="https://fonts.googleapis.com/css2?family=Nunito:ital,wght@0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;0,1000;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900;1,1000&family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap" rel="stylesheet">
                                                                  <style>
                                                                     * {
                                                                     box-sizing: border-box;
                                                                     }
                                                                     body {
                                                                     margin: 0;
                                                                     padding: 0;
                                                                     font-family: 'Poppins', sans-serif;
                                                                     }
                                                                     h1{
                                                                     font-style: normal;
                                                                     font-weight: 500;
                                                                     font-size: 38px;
                                                                     line-height: 52px;
                                                                     color: #FFFFFF;
                                                                     }
                                                                     h2{
                                                                     font-weight: 700;
                                                                     font-size: 18.5px;
                                                                     line-height: 28px;
                                                                     letter-spacing: 0.02em;
                                                                     color: #151536;
                                                                     margin: 0;
                                                                     }
                                                                     h3{
                                                                     font-weight: 500;
                                                                     font-size: 17px;
                                                                     line-height: 26px;
                                                                     text-align: justify;
                                                                     letter-spacing: -0.01em;
                                                                     color: #000000;
                                                                     }
                                                                     ul {
                                                                     padding: 0;
                                                                     list-style: none;
                                                                     margin: 0;
                                                                     }
                                                                     ul li{
                                                                     font-weight: 500;
                                                                     font-size: 18px;
                                                                     line-height: 27px;
                                                                     text-align: justify;
                                                                     letter-spacing: 0.02em;
                                                                     color: #151536;
                                                                     display: flex;
                                                                     align-items: center;
                                                                     }
                                                                     span.dots {
                                                                     width: 10px;
                                                                     height: 10px;
                                                                     background-color: #3E6227;
                                                                     display: block;
                                                                     border-radius: 50%;
                                                                     margin-right: 10px;
                                                                     }
                                                                     a{
                                                                     color: #3271DB;
                                                                     text-decoration: none;
                                                                     }
                                                                     p{
                                                                     font-weight: 500;
                                                                     font-size: 18px;
                                                                     line-height: 29px;
                                                                     text-align: justify;
                                                                     letter-spacing: 0.03em;
                                                                     color: #151536;
                                                                     }
                                                                     .p{
                                                                     font-weight: 300;
                                                                     font-size: 16px;
                                                                     line-height: 24px;
                                                                     text-align: justify;
                                                                     letter-spacing: 0.02em;
                                                                     color: #151536
                                                                     }
                                                                     .p-3{
                                                                     font-weight: 500;
                                                                     font-size: 16px;
                                                                     line-height: 24px;
                                                                     text-align: justify;
                                                                     color: #898989;
                                                                     }
                                                                     .more{
                                                                     font-weight: 600;
                                                                     font-size: 18px;
                                                                     line-height: 25px;
                                                                     text-decoration-line: underline;
                                                                     color: #0A0A0B;
                                                                     text-align: center;
                                                                     display: block;
                                                                     font-family: 'Nunito', sans-serif;
                                                                     }
                                                                  </style>
                                                               </head>
                                                               <body style="background-color: transparent; margin: 0; padding: 0; -webkit-text-size-adjust: none; text-size-adjust: none;">
                                                                  <table border="0" cellpadding="0" cellspacing="0" class="nl-container" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; background-color: transparent; padding: 0 10px;" width="100%">
                                                                     <tbody>
                                                                        <tr>
                                                                           <td>
                                                                              <table border="0" cellpadding="0" cellspacing="0" class="row row-2" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                                                                 <tbody>
                                                                                    <tr>
                                                                                       <td>
                                                                                          <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                                                             role="presentation"
                                                                                             style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-radius: 0; color: #000000; width: 540px;"
                                                                                             width="650">
                                                                                             <tbody style="background-color: #3E6227; padding: 32px 0px 32px 0; display: block;">
                                                                                                <tr>
                                                                                                   <td class="column column-1" style="padding: 0 18px; font-weight: 500; text-align: center; vertical-align: top; border-right: 0px; border-bottom: 0px; border-left: 0px;" width="100%">
                                                                                                      <a href="https://magicshaircare.com/" style="display: inline-block; width: 100px; height: 100px; background-color: #FFFFFF; padding: 15px; border-radius: 50px;">
                                                                                                         <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/logo.png" width="70" height="70" alt="facebook"/>
                                                                                                      </a>
                                                                                                      <h1 style="margin-bottom: 12px; margin-top: 20px; font-size: 30px; line-height: 40px;">"You've received a new order!🌿 Time to process and ship it to the customer."</h1>
                                                                                                      <!-- <a style="padding: 8px 20px; border-radius: 50px; background-color: #FFFFFF; font-size: 18px; color: #3E6227;display: inline-block;" href="https://magicshaircare.com/">visit now</a> -->
                                                                                                   </td>
                                                                                                </tr>
                                                                                             </tbody>
                                                                                          </table>
                                                                                       </td>
                                                                                    </tr>
                                                                                 </tbody>
                                                                              </table>
                                                                              <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-3" role="presentation"
                                                                                 style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                                                                 <tbody>
                                                                                    <tr>
                                                                                       <td>
                                                                                          <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                                                             role="presentation"
                                                                                             style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-radius: 0; color: #000000; width: 540px;"
                                                                                             width="650">
                                                                                             <tbody>
                                                                                                <tr>
                                                                                                   <td class="column column-1"
                                                                                                      style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; font-weight: 400; text-align: left; vertical-align: top; border-top: 0px; border-right: 0px; border-bottom: 0px; border-left: 0px;"
                                                                                                      width="33.333333333333336%">
                                                                                                      <table border="0" cellpadding="0" cellspacing="0" class="heading_block block-2" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                                                                                        <tr>
                                                                                                          <td height="30"></td>
                                                                                                        </tr>
                                                                                                         <tr>
                                                                                                            <td>
                                                                                                               <h2>✨ Order Details</h2>
                                                                                                            </td>
                                                                                                         </tr>
                                                                                                      </table>
                                                                                                      <table border="0" cellpadding="0" cellspacing="0" class="paragraph_block block-3" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; word-break: break-word;" width="100%">
                                                                                                        <tr>
                                                                                                          <td height="7px"></td>
                                                                                                          <td height="7px"></td>
                                                                                                       </tr>
                                                                                                        <tr>
                                                                                                            <td width="25%" style="padding-top: 5px; vertical-align: top;"><b>Order ID :</b></td>
                                                                                                            <td style="padding-top: 5px; padding-left: 15px; font-size: 15px;">${orderId}</td>
                                                                                                         </tr>
                                                                                                         <tr>
                                                                                                            <td width="25%" style="padding-top: 5px; vertical-align: top;"><b>Buyer Name :</b></td>
                                                                                                            <td style="padding-top: 5px; padding-left: 15px; font-size: 15px;">${newAddress.fullname}</td>
                                                                                                         </tr>
                                                                                                         <tr>
                                                                                                            <td width="25%" style="padding-top: 5px; vertical-align: top;"><b>Buyer Address :</b></td>
                                                                                                            <td style="padding-top: 5px; padding-left: 15px; font-size: 15px;">${(newAddress.building && newAddress.building.trim() != '') ? newAddress.building : ''} ${(newAddress.sector && newAddress.sector.trim() != '') ? newAddress.sector : ''} ${(newAddress.land_mark && newAddress.land_mark.trim() != '') ? newAddress.land_mark : ''} ${(newAddress.city && newAddress.city.trim() != '') ? newAddress.city : ''} ${(newAddress.state && newAddress.state.trim() != '') ? newAddress.state : ''} ${(newAddress.country && newAddress.country.trim() != '') ? newAddress.country : ''} ${(newAddress.pincode && newAddress.pincode.trim() != '') ? newAddress.pincode : ''}</td>
                                                                                                        </tr>
                                                                                                         <tr>
                                                                                                            <td width="25%" style="padding-top: 5px; vertical-align: top;"><b>Product Name :</b></td>
                                                                                                            <td style="padding-top: 5px; padding-left: 15px; font-size: 15px;">${productName}</td>
                                                                                                         </tr>
                                                                                                         <tr>
                                                                                                            <td width="25%" style="padding-top: 5px; vertical-align: top;"><b>Quantity :</b></td>
                                                                                                            <td style="padding-top: 5px; padding-left: 15px; font-size: 15px;">${total_quantity}</td>
                                                                                                        </tr>
                                                                                                        <tr>
                                                                                                            <td width="25%" style="padding-top: 5px; vertical-align: top;"><b>Price :</b></td>
                                                                                                            <td style="padding-top: 5px; padding-left: 15px; font-size: 15px;">₹${total_pay}</td>
                                                                                                        </tr>
                                                                                                        <tr>
                                                                                                          <td width="25%" style="padding-top: 5px;"><b>COD/Online :</b></td>
                                                                                                          <td style="padding-top: 5px; padding-left: 15px; font-size: 15px;">${payment_type}</td>
                                                                                                        </tr>
                                                                                                      </table>
                                                                                                   </td>
                                                                                                </tr>
                                                                                             </tbody>
                                                                                          </table>
                                                                                       </td>
                                                                                    </tr>
                                                                                 </tbody>
                                                                              </table>
                                                                              <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-6" role="presentation"
                                                                                 style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                                                                 <tbody>
                                                                                    <tr>
                                                                                       <td>
                                                                                          <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                                                             role="presentation"
                                                                                             style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-radius: 0; color: #000000; width: 540px;"
                                                                                             width="650">
                                                                                             <tbody>
                                                                                                <tr>
                                                                                                   <td class="column column-1"
                                                                                                      width="100%">
                                                                                                      <table border="0" cellpadding="0" cellspacing="0" class="paragraph_block block-2"
                                                                                                         role="presentation"
                                                                                                         style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; word-break: break-word;" width="100%">
                                                                                                         <tr>
                                                                                                            <td style="margin-top: 39px; margin-bottom: 30px;display: block;">
                                                                                                               
                                                                                                               <p style="margin: 0;">Best Regards,</p>
                                                                                                               <p style="margin: 0;">The Magics Hair Care Team</p>
                                                                                                            </td>
                                                                                                         </tr>
                                                                                                      </table>
                                                                                                   </td>
                                                                                                </tr>
                                                                                             </tbody>
                                                                                          </table>
                                                                                       </td>
                                                                                    </tr>
                                                                                 </tbody>
                                                                              </table>
                                                                              <hr style="width: 540px; margin: 0 auto;">
                                                                              <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-11" role="presentation"
                                                                                 style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; background-color: #ffffff;" width="100%">
                                                                                 <tbody>
                                                                                    <tr>
                                                                                       <td>
                                                                                          <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                                                             role="presentation"
                                                                                             style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; color: #000000; width: 540px;" width="650">
                                                                                             <tbody>
                                                                                                <tr>
                                                                                                   <td class="column column-3" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; font-weight: 400; text-align: left; vertical-align: top; border-top: 0px; border-right: 0px; border-bottom: 0px; border-left: 0px;" width="33.333333333333336%">
                                                                                                      <table border="0" cellpadding="0" cellspacing="0" class="social_block block-5" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                                                                                         <tr>
                                                                                                            <td class="pad" style="padding-bottom:50px;padding-left:130px;padding-right:130px;padding-top:30px;text-align:left;">
                                                                                                               <div class="alignment" style="text-align:left;">
                                                                                                                  <table border="0" cellpadding="0" cellspacing="0" class="social-table" role="presentation" width="100%">
                                                                                                                     <tr align="center">
                                                                                                                        <td style="display: inline-block;">
                                                                                                                           <a href="https://www.facebook.com/people/Magics-hair-care/61561881912760/?sk=photos_by" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 8px;" target="_blank">
                                                                                                                              <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/fb.png" width="18" height="18" alt="facebook"/>
                                                                                                                           </a>
                                                                                                                        </td>
                                                                                                                        <td style="display: inline-block; margin: 0 10px;">
                                                                                                                           <a href="https://www.instagram.com/magicscare_official/?hl=en" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                                                                                                              <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/insta.png" width="18" height="18" alt="insta"/>
                                                                                                                           </a>
                                                                                                                        </td>
                                                                                                                        <td style="display: inline-block;">
                                                                                                                           <a href="https://x.com/i/flow/login?redirect_after_login=%2Fmagicshair12" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                                                                                                              <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/twitter.png" width="18" height="18" alt="twitter"/>
                                                                                                                           </a>
                                                                                                                        </td>
                                                                                                                        <td style="display: inline-block; margin: 0 10px;">
                                                                                                                           <a href="https://www.youtube.com/channel/UCOtgwj0uIxmJ7KIMvBZDYRQ" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                                                                                                              <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/youtube.png" width="18" height="18" alt="youtube"/>
                                                                                                                           </a>
                                                                                                                        </td>
                                                                                                                        <td style="display: inline-block;">
                                                                                                                           <a href="https://in.pinterest.com/navyaglobal6/" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                                                                                                              <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/pinterest.png" width="18" height="18" alt="printrest"/>
                                                                                                                           </a>
                                                                                                                        </td>
                                                                                                                     </tr>
                                                                                                                  </table>
                                                                                                               </div>
                                                                                                            </td>
                                                                                                         </tr>
                                                                                                      </table>
                                                                                                   </td>
                                                                                                </tr>
                                                                                             </tbody>
                                                                                          </table>
                                                                                       </td>
                                                                                    </tr>
                                                                                 </tbody>
                                                                              </table>
                                                                           </td>
                                                                        </tr>
                                                                     </tbody>
                                                                  </table>
                                                                  <!-- End -->
                                                               </body>
                                                            </html>
                                                                                                            `;
                                                                                    let data = {
                                                                                       _id: newOrder._id,
                                                                                       orderId: orderId,
                                                                                       deliverAt: deliverAt
                                                                                    };
                                                                                    let mailTransporter = nodemailer.createTransport({
                                                                                       service: 'gmail',
                                                                                       auth: {
                                                                                          user: process.env.EMAIL,
                                                                                          pass: process.env.PASSWORD
                                                                                       }
                                                                                    });
                                                                                    let mailDetails = {
                                                                                       from: process.env.EMAIL,
                                                                                       to: process.env.ORDER_NOTIFICATION_EMAIL,
                                                                                       subject: "You've received a new order!🌿 Time to process and ship it to the customer.",
                                                                                       html: orderhtml
                                                                                    };
                                                                                    mailTransporter.sendMail(mailDetails, function (error, data) {
                                                                                       let usermailDetails = {
                                                                                          from: process.env.EMAIL,
                                                                                          to: newUser.email,
                                                                                          subject: 'Your Magics Hair Care Order has been placed successfully!',
                                                                                          html: html
                                                                                       };
                                                                                       mailTransporter.sendMail(usermailDetails, function (error, data) {
                                                                                          let order_mailDetails = {
                                                                                             from: process.env.EMAIL,
                                                                                             to: process.env.ORDER_NOTIFICATION_EMAIL2,
                                                                                             subject: "You've received a new order!🌿 Time to process and ship it to the customer.",
                                                                                             html: orderhtml
                                                                                          };
                                                                                          mailTransporter.sendMail(order_mailDetails, function (error, data) {
                                                                                             return responseManager.onSuccess('Order placed successfully...', newOrder, res);
                                                                                          });
                                                                                       });
                                                                                    });
                                                                                 });
                                                                              })().catch((error) => {
                                                                                 return responseManager.onError(error, res);
                                                                              });
                                                                           });
                                                                        } else {
                                                                           let addressObj = {
                                                                              addresstype: addressdetails.addresstype,
                                                                              fullname: addressdetails.fullname,
                                                                              country_code: addressdetails.country_code,
                                                                              mobile: addressdetails.mobile,
                                                                              country_wise_contact: (addressdetails.country_wise_contact) ? addressdetails.country_wise_contact : {},
                                                                              alternate_country_code: addressdetails.alternate_country_code,
                                                                              alternate_phone: (addressdetails.alternate_phone && addressdetails.alternate_phone.trim() != '' && addressdetails.alternate_phone != null) ? addressdetails.alternate_phone : '',
                                                                              alternate_country_wise_contact: (addressdetails.alternate_country_wise_contact && Object.keys(addressdetails.alternate_country_wise_contact).length > 0) ? addressdetails.alternate_country_wise_contact : {},
                                                                              building: addressdetails.building,
                                                                              sector: (addressdetails.sector) ? addressdetails.sector : '',
                                                                              land_mark: (addressdetails.land_mark) ? addressdetails.land_mark : '',
                                                                              pincode: addressdetails.pincode.toString(),
                                                                              city: addressdetails.city,
                                                                              state: addressdetails.state,
                                                                              country: addressdetails.country,
                                                                              select: false,
                                                                              createBy: new mongoose.Types.ObjectId(checkExist._id)
                                                                           };
                                                                           let newAddress = await primary.model(constants.MODELS.address, addressModel).create(addressObj);
                                                                           let finalvariantDetails = [];
                                                                           let stockDetails = [];
                                                                           let total_quantity = 0;
                                                                           let total_price = 0.0;
                                                                           let total_gross_amount = 0.0;
                                                                           let total_discount_amount = 0.0;
                                                                           let total_pscoupon_discount = 0.0;
                                                                           let productName = "";
                                                                           let shippingfee = 0;
                                                                           async.forEachSeries(variants, (variant, next_variant) => {
                                                                              (async () => {
                                                                                 let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(variant._id).populate({ path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: 'en_product_name is_free' }).lean();
                                                                                 if (variantData && variantData != null) {
                                                                                    if (shippingfee == 0 && payment_type == 'cod' && variantData.productId.is_free == false) {
                                                                                       shippingfee = process.env.Shipping_Price;
                                                                                    }
                                                                                    productName += variantData.productId.en_product_name;
                                                                                    let quantity = parseInt(variant.quantity);
                                                                                    let psdiscount = parseFloat(variant.coupondiscount);
                                                                                    let totalPrice = parseFloat(parseFloat(parseFloat(variantData.inr_price) * parseFloat(quantity)).toFixed(2));
                                                                                    let discount_per = 0;
                                                                                    let discount_amount = 0.0;
                                                                                    if (variantData.discount_type === 'percentage') {
                                                                                       discount_per = parseFloat(variantData.discount_inr_per);
                                                                                       discount_amount = parseFloat(parseFloat(parseFloat(parseFloat(totalPrice) * parseFloat(discount_per)) / 100).toFixed(2));
                                                                                    } else if (variantData.discount_type === 'amount') {
                                                                                       discount_amount = parseFloat(parseFloat(variantData.discount_inr_amount * quantity).toFixed(2));
                                                                                       let discountPer = parseFloat(parseFloat(parseFloat(parseFloat(parseFloat(parseFloat(discount_amount).toFixed(2)) / parseFloat(parseFloat(totalPrice).toFixed(2))).toFixed(2)) * 100).toFixed(2));
                                                                                       discount_per = parseFloat(discountPer);
                                                                                    }
                                                                                    let gross_amount = parseFloat(parseFloat(parseFloat(totalPrice) - parseFloat(discount_amount)).toFixed(2));
                                                                                    let discounted_amount = parseFloat(parseFloat(parseFloat(gross_amount) - parseFloat(psdiscount)).toFixed(2));
                                                                                    // let sgst = parseFloat(parseFloat(parseFloat(gross_amount * 9) / 100).toFixed(2));
                                                                                    // let cgst = parseFloat(parseFloat(parseFloat(gross_amount * 9) / 100).toFixed(2));
                                                                                    // let gst = parseFloat(parseFloat(parseFloat(sgst) + parseFloat(cgst)).toFixed(2));
                                                                                    // let price_withtax = parseFloat(parseFloat(parseFloat(gross_amount) + parseFloat(gst)).toFixed(2));
                                                                                    total_quantity += quantity;
                                                                                    total_price += totalPrice;
                                                                                    // total_sgst += sgst;
                                                                                    // total_cgst += cgst;
                                                                                    // total_gst += gst;
                                                                                    total_gross_amount += gross_amount;
                                                                                    total_discount_amount += discount_amount;
                                                                                    total_pscoupon_discount += psdiscount;
                                                                                    // total_price_withtax += price_withtax;
                                                                                    let obj = {
                                                                                       variantId: new mongoose.Types.ObjectId(variantData._id),
                                                                                       quantity: quantity,
                                                                                       price: totalPrice,
                                                                                       // sgst: sgst,
                                                                                       // cgst: cgst,
                                                                                       // gst: gst,
                                                                                       gross_amount: gross_amount,
                                                                                       discount_per: discount_per,
                                                                                       discount_amount: discount_amount,
                                                                                       ps_code: (variant.code && variant.code.trim() != '') ? variant.code : '',
                                                                                       ps_coupon_discount: (variant.coupondiscount) ? variant.coupondiscount : 0,
                                                                                       discounted_amount: discounted_amount
                                                                                       // price_withtax: price_withtax
                                                                                    };
                                                                                    finalvariantDetails.push(obj);
                                                                                    if (variant.code && variant.code.trim() != '') {
                                                                                       let pscouponData = await primary.model(constants.MODELS.productcoupons, productcouponModel).findOne({ coupon_code: variant.code }).lean();
                                                                                       await primary.model(constants.MODELS.productcoupons, productcouponModel).findByIdAndUpdate(pscouponData._id, { usecouponcount: parseInt(parseInt(pscouponData.usecouponcount) + 1) });
                                                                                    }
                                                                                    let stockUpdateObj = {
                                                                                       _id: new mongoose.Types.ObjectId(variantData._id),
                                                                                       quantity: quantity
                                                                                    };
                                                                                    stockDetails.push(stockUpdateObj);
                                                                                    next_variant();
                                                                                 } else {
                                                                                    return responseManager.badrequest({ message: 'Invalid variant id...!' }, res);
                                                                                 }
                                                                              })().catch((error) => {
                                                                                 return responseManager.onError(error, res);
                                                                              });
                                                                           }, () => {
                                                                              (async () => {
                                                                                 // coupon change start....
                                                                                 let coupon_discount = 0.0;
                                                                                 let total_pay = parseFloat(parseFloat(parseFloat(total_gross_amount) - parseFloat(total_pscoupon_discount)).toFixed(2));
                                                                                 if (code && code != null && code != '') {
                                                                                    let couponData = await primary.model(constants.MODELS.coupon, couponModel).findOne({ coupon_code: code }).lean();
                                                                                    if (couponData.discount_type === 'amount') {
                                                                                       coupon_discount = couponData.discount;
                                                                                       total_pay = parseFloat(parseFloat(parseFloat(total_pay) - parseFloat(coupon_discount)).toFixed(2));
                                                                                    } else if (couponData.discount_type === 'percentage') {
                                                                                       coupon_discount = parseFloat(parseFloat(parseFloat(parseFloat(total_pay) * parseFloat(couponData.discount)) / 100).toFixed(2));
                                                                                       total_pay = parseFloat(parseFloat(parseFloat(total_pay) - parseFloat(coupon_discount)).toFixed(2));
                                                                                    }
                                                                                    await primary.model(constants.MODELS.coupon, couponModel).findByIdAndUpdate(couponData._id, { usecouponcount: parseInt(parseInt(couponData.usecouponcount) + 1) });
                                                                                 }
                                                                                 total_pay = parseFloat(parseFloat(total_pay) + parseFloat(shippingfee));
                                                                                 let total_gst = parseFloat(parseFloat(parseFloat(total_pay * 12) / 100).toFixed(2));
                                                                                 //coupon change end....
                                                                                 let orderNo = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments());
                                                                                 let orderId = helper.generateOrderId(orderNo + 1);
                                                                                 let orderAt = new Date();
                                                                                 let orderAt_timestamp = parseInt(Date.now() + 19800000);
                                                                                 let { deliverAt, deliver_timestamp } = addWorkingDays(orderAt_timestamp);
                                                                                 let formatedeliverAt = new Date(deliverAt).getDate() + "/" + (new Date(deliverAt).getMonth() + 1) + "/" + new Date(deliverAt).getFullYear();
                                                                                 let neworderObj = {
                                                                                    orderId: orderId,
                                                                                    currency: 'INR',
                                                                                    variants: finalvariantDetails,
                                                                                    addressId: new mongoose.Types.ObjectId(newAddress._id),
                                                                                    fullfill_status: 'pending',
                                                                                    financial_status: (payment_type === 'cod') ? 'cod' : 'paid',
                                                                                    paymentId: (payment_type === 'cod') ? '' : paymentid,
                                                                                    payment_type: (payment_type.trim() != '') ? payment_type : '',
                                                                                    total_quantity: parseInt(total_quantity),
                                                                                    total_price: parseFloat(parseFloat(total_price).toFixed(2)),
                                                                                    // total_sgst: parseFloat(parseFloat(total_sgst).toFixed(2)),
                                                                                    // total_cgst: parseFloat(parseFloat(total_cgst).toFixed(2)),
                                                                                    // total_gst: parseFloat(parseFloat(total_gst).toFixed(2)),
                                                                                    total_gross_amount: parseFloat(parseFloat(total_gross_amount).toFixed(2)),
                                                                                    total_discount_amount: parseFloat(parseFloat(total_discount_amount).toFixed(2)),
                                                                                    // total_price_withtax: parseFloat(parseFloat(total_price_withtax).toFixed(2)),
                                                                                    total_pscoupon_discount: parseFloat(parseFloat(total_pscoupon_discount).toFixed(2)),
                                                                                    use_coupon_code: (code && code != null && code != undefined && code != '') ? code : '',
                                                                                    coupon_discount: parseFloat(parseFloat(coupon_discount).toFixed(2)),
                                                                                    shippingfee: parseFloat(parseFloat(shippingfee).toFixed(2)),
                                                                                    total_gst: parseFloat(parseFloat(total_gst).toFixed(2)),
                                                                                    total_pay: parseFloat(parseFloat(total_pay).toFixed(2)),
                                                                                    order_from: order_from,
                                                                                    orderAt: orderAt,
                                                                                    orderAtTimestamp: orderAt_timestamp,
                                                                                    deliverAt: deliverAt,
                                                                                    deliverAtTimestamp: deliver_timestamp,
                                                                                    razorpay_orderid: (razorpay_orderid && razorpay_orderid.trim() != '' && razorpay_orderid != null) ? razorpay_orderid : '',
                                                                                    razorpay_signature: (razorpay_signature && razorpay_signature.trim() != '' && razorpay_signature != null) ? razorpay_signature : '',
                                                                                    createBy: new mongoose.Types.ObjectId(checkExist._id)
                                                                                 };
                                                                                 let newOrder = await primary.model(constants.MODELS.order, orderModel).create(neworderObj);
                                                                                 async.forEachSeries(stockDetails, (updatevariant, next_updatevariant) => {
                                                                                    (async () => {
                                                                                       let variant = await primary.model(constants.MODELS.variant, variantModel).findById(updatevariant._id).lean();
                                                                                       let updatedStock = parseInt(parseInt(variant.stock) - parseInt(updatevariant.quantity));
                                                                                       let updatedorderCount = parseInt(variant.orderCount + 1);
                                                                                       let update = await primary.model(constants.MODELS.variant, variantModel).findByIdAndUpdate(variant._id, { stock: updatedStock, orderCount: updatedorderCount });
                                                                                       let cartData = await primary.model(constants.MODELS.cart, cartModel).findOne({ createBy: new mongoose.Types.ObjectId(checkExist._id) }).lean();
                                                                                       if (cartData && cartData != null && cartData.cartItem.length > 0) {
                                                                                          await primary.model(constants.MODELS.cart, cartModel).findByIdAndDelete(cartData._id);
                                                                                       }
                                                                                       //trending product change start...
                                                                                       // let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(updatevariant._id).lean();
                                                                                       // let updatedorderCount = parseInt(variantData.orderCount + 1);
                                                                                       // let updateProductOrderCount = await primary.model(constants.MODELS.variant, variantModel).findByIdAndUpdate(updatevariant._id, { orderCount: updatedorderCount });
                                                                                       //trending product change done...
                                                                                       next_updatevariant();
                                                                                    })().catch((error) => {
                                                                                       return responseManager.onError(error, res);
                                                                                    });
                                                                                 }, () => {
                                                                                    let html = `
                                                                                                            <!DOCTYPE html>
                                                            <html lang="en">
                                                               <head>
                                                                  <title>Confirm Order</title>
                                                                  <meta content="text/html; charset=utf-8" http-equiv="Content-Type" />
                                                                  <meta content="width=device-width, initial-scale=1.0" name="viewport" />
                                                                  <link rel="preconnect" href="https://fonts.googleapis.com">
                                                                  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
                                                                  <link href="https://fonts.googleapis.com/css2?family=Open+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,300;1,400;1,500;1,600;1,700;1,800&family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap" rel="stylesheet">
                                                                  <link rel="preconnect" href="https://fonts.googleapis.com">
                                                                  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
                                                                  <link href="https://fonts.googleapis.com/css2?family=Nunito:ital,wght@0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;0,1000;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900;1,1000&family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap" rel="stylesheet">
                                                                  <style>
                                                                     * {
                                                                     box-sizing: border-box;
                                                                     }
                                                                     body {
                                                                     margin: 0;
                                                                     padding: 0;
                                                                     font-family: 'Poppins', sans-serif;
                                                                     }
                                                                     h1{
                                                                     font-style: normal;
                                                                     font-weight: 500;
                                                                     font-size: 32px;
                                                                     line-height: 46px;
                                                                     color: #FFFFFF;
                                                                     }
                                                                     h2{
                                                                     font-weight: 700;
                                                                     font-size: 18.5px;
                                                                     line-height: 28px;
                                                                     letter-spacing: 0.02em;
                                                                     color: #151536;
                                                                     margin: 0;
                                                                     }
                                                                     h3{
                                                                     font-weight: 500;
                                                                     font-size: 17px;
                                                                     line-height: 26px;
                                                                     text-align: justify;
                                                                     letter-spacing: -0.01em;
                                                                     color: #000000;
                                                                     }
                                                                     ul {
                                                                     padding: 0;
                                                                     list-style: none;
                                                                     margin: 0;
                                                                     }
                                                                     ul li{
                                                                     font-weight: 500;
                                                                     font-size: 18px;
                                                                     line-height: 27px;
                                                                     text-align: justify;
                                                                     letter-spacing: 0.02em;
                                                                     color: #151536;
                                                                     display: flex;
                                                                     align-items: center;
                                                                     }
                                                                     span.dots {
                                                                     width: 10px;
                                                                     height: 10px;
                                                                     background-color: #3E6227;
                                                                     display: block;
                                                                     border-radius: 50%;
                                                                     margin-right: 10px;
                                                                     }
                                                                     a{
                                                                     color: #3271DB;
                                                                     text-decoration: none;
                                                                     }
                                                                     p{
                                                                     font-weight: 500;
                                                                     font-size: 18px;
                                                                     line-height: 29px;
                                                                     text-align: justify;
                                                                     letter-spacing: 0.03em;
                                                                     color: #151536;
                                                                     }
                                                                     .p{
                                                                     font-weight: 300;
                                                                     font-size: 16px;
                                                                     line-height: 24px;
                                                                     text-align: justify;
                                                                     letter-spacing: 0.02em;
                                                                     color: #151536
                                                                     }
                                                                     .p-3{
                                                                     font-weight: 500;
                                                                     font-size: 16px;
                                                                     line-height: 24px;
                                                                     text-align: justify;
                                                                     color: #898989;
                                                                     }
                                                                     .more{
                                                                     font-weight: 600;
                                                                     font-size: 18px;
                                                                     line-height: 25px;
                                                                     text-decoration-line: underline;
                                                                     color: #0A0A0B;
                                                                     text-align: center;
                                                                     display: block;
                                                                     font-family: 'Nunito', sans-serif;
                                                                     }
                                                                  </style>
                                                               </head>
                                                               <body style="background-color: transparent; margin: 0; padding: 0; -webkit-text-size-adjust: none; text-size-adjust: none;">
                                                                  <table border="0" cellpadding="0" cellspacing="0" class="nl-container" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; background-color: transparent; padding: 0 10px;" width="100%">
                                                                     <tbody>
                                                                        <tr>
                                                                           <td>
                                                                              <table border="0" cellpadding="0" cellspacing="0" class="row row-2" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                                                                 <tbody>
                                                                                    <tr>
                                                                                       <td>
                                                                                          <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                                                             role="presentation"
                                                                                             style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-radius: 0; color: #000000; width: 540px;"
                                                                                             width="650">
                                                                                             <tbody style="background-color: #C9DEBA; background-blend-mode: lighten; background-image:url(https://magicshaircare.com/assets/images/tree_bg.webp); background-size:cover; background-position:center top;">
                                                                                                <tr>
                                                                                                   <td class="column column-1" style="padding: 15px 18px; text-align: center;">
                                                                                                      <a href="https://magicshaircare.com/" style="display: inline-block; width: 100px; height: 100px; background-color: #FFFFFF; padding: 15px; border-radius: 50px;">
                                                                                                         <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/logo.png" width="70" height="70" alt="facebook"/>
                                                                                                      </a>
                                                                                                   </td>
                                                                                                </tr>
                                                                                             </tbody>
                                                                                          </table>
                                                                                       </td>
                                                                                    </tr>
                                                                                 </tbody>
                                                                              </table>
                                                                              <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-2" role="presentation"
                                                                                 style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                                                                 <tbody>
                                                                                    <tr>
                                                                                       <td>
                                                                                          <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                                                             role="presentation"
                                                                                             style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-radius: 0; color: #000000; width: 540px;"
                                                                                             width="650">
                                                                                             <tbody>
                                                                                                <tr>
                                                                                                   <td style="text-align: center;" width="100%">
                                                                                                      <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/Successful+purchase-bro.png" style="max-width: 70%; margin-top: -30px;" alt="conform_order"/>
                                                                                                      <h1 style="text-align: left; margin-bottom: 12px; margin-top: -50px; color: #3E6227; font-weight: 700;">Your Magics Hair Care Order is Confirmed!</h1>
                                                                                                      <p style="color: #000; margin-bottom: 7px; margin-top: 30px;">Hey, ${(newAddress.fullname && newAddress.fullname.trim() != '') ? newAddress.fullname : ''}</p>
                                                                                                      <p style="margin-top: 0;">Thank you for your purchase of Magics Hair Care! Your order is confirmed and on its way to bring the magic of Ayurveda to your hair care routine.</p>
                                                                                                   </td>
                                                                                                </tr>
                                                                                             </tbody>
                                                                                          </table>
                                                                                       </td>
                                                                                    </tr>
                                                                                 </tbody>
                                                                              </table>
                                                                              <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-5" role="presentation"
                                                                                 style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; background-size: auto;"
                                                                                 width="100%">
                                                                                 <tbody>
                                                                                    <tr>
                                                                                       <td>
                                                                                          <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                                                             role="presentation"
                                                                                             style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; background-size: auto; border-radius: 0; color: #000000; width: 540px; margin-top: 30px;"
                                                                                             width="650">
                                                                                             <tbody>
                                                                                                <tr>
                                                                                                   <td class="column column-1"
                                                                                                      style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; font-weight: 400; text-align: left; vertical-align: top; border-top: 0px; border-right: 0px; border-bottom: 0px; border-left: 0px;"
                                                                                                      width="50%">
                                                            
                                                                                                      <table border="0" cellpadding="0" cellspacing="0" class="paragraph_block block-3"
                                                                                                         role="presentation"
                                                                                                         style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; word-break: break-word;" width="100%">
                                                                                                         <tr>
                                                                                                            <td class="column column-1"
                                                                                                               style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; font-weight: 400; text-align: left; vertical-align: top; border-top: 0px; border-right: 0px; border-bottom: 0px; border-left: 0px;">
                                                                                                               <table border="0" cellpadding="0" cellspacing="0" class="heading_block block-2" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;">
                                                                                                                  <tr>
                                                                                                                     <td>
                                                                                                                        <h2>🛍️ Order Details:</h2>
                                                                                                                     </td>
                                                                                                                  </tr>
                                                                                                               </table>
                                                                                                               <table border="0" cellpadding="0" cellspacing="0" class="paragraph_block block-3"
                                                                                                                  role="presentation"
                                                                                                                  style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; word-break: break-word;">
                                                                                                                  <tr>
                                                                                                                     <td class="pad">
                                                                                                                        <ul style="margin-top: 15px;">
                                                                                                                           <li style="padding-bottom: 7px;">
                                                                                                                              <span style="width: 200px; font-size: 16px;">Product(s):</span>
                                                                                                                              <span style="font-weight: 700; color: #3E6227;">${productName}</span>
                                                                                                                           </li>
                                                                                                                           <li style="padding-bottom: 7px;">
                                                                                                                              <span style="width: 200px; font-size: 16px;">Order Number: </span>
                                                                                                                              <span style="font-weight: 700; color: #3E6227;">${orderId}</span>
                                                                                                                           </li>
                                                                                                                           <li style="padding-bottom: 7px;">
                                                                                                                              <span style="width: 200px; font-size: 16px;">Estimated Delivery: </span>
                                                                                                                              <span style="font-weight: 700; color: #3E6227;">${formatedeliverAt} </span>
                                                                                                                           </li>
                                                                                                                        </ul>
                                                                                                                     </td>
                                                                                                                  </tr>
                                                                                                               </table>
                                                                                                            </td>
                                                                                                         </tr>
                                                                                                      </table>
                                                                                                   </td>
                                                                                                </tr>
                                                                                             </tbody>
                                                                                          </table>
                                                                                       </td>
                                                                                    </tr>
                                                                                 </tbody>
                                                                              </table>
                                                                              <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-6" role="presentation"
                                                                                 style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                                                                 <tbody>
                                                                                    <tr>
                                                                                       <td>
                                                                                          <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                                                             role="presentation"
                                                                                             style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-radius: 0; color: #000000; width: 540px;"
                                                                                             width="650">
                                                                                             <tbody>
                                                                                                <tr>
                                                                                                   <td class="column column-1"
                                                                                                      width="100%">
                                                                                                      <table border="0" cellpadding="0" cellspacing="0" class="paragraph_block block-2"
                                                                                                         role="presentation"
                                                                                                         style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; word-break: break-word;" width="100%">
                                                                                                         <tr>
                                                                                                            <td style="margin-top: 20px; margin-bottom: 30px;display: block;">
                                                                                                               <p style="margin: 0; margin-bottom: 5px; font-size: 16px;line-height: 24px;">If you have any questions or need assistance, feel free to reach out to us at <b style="color: #3E6227;">info@magicshaircare.com</b></p>
                                                                                                               <p style="margin: 0; margin-bottom: 15px; font-size: 16px;line-height: 24px;">We can’t wait for you to experience the magic!</p>
                                                                                                               
                                                                                                               <p style="margin: 0;">Best Regards,</p>
                                                                                                               <p style="margin: 0;">The Magics Hair Care Team</p>
                                                                                                            </td>
                                                                                                         </tr>
                                                                                                      </table>
                                                                                                   </td>
                                                                                                </tr>
                                                                                             </tbody>
                                                                                          </table>
                                                                                       </td>
                                                                                    </tr>
                                                                                 </tbody>
                                                                              </table>
                                                                              <hr style="width: 540px; margin: 0 auto;">
                                                                              <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-11" role="presentation"
                                                                                 style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; background-color: #ffffff;" width="100%">
                                                                                 <tbody>
                                                                                    <tr>
                                                                                       <td>
                                                                                          <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                                                             role="presentation"
                                                                                             style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; color: #000000; width: 540px;" width="650">
                                                                                             <tbody>
                                                                                                <tr>
                                                                                                   <td class="column column-3" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; font-weight: 400; text-align: left; vertical-align: top; border-top: 0px; border-right: 0px; border-bottom: 0px; border-left: 0px;" width="33.333333333333336%">
                                                                                                      <table border="0" cellpadding="0" cellspacing="0" class="social_block block-5" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                                                                                         <tr>
                                                                                                            <td class="pad" style="padding-bottom:50px;padding-left:130px;padding-right:130px;padding-top:30px;text-align:left;">
                                                                                                               <div class="alignment" style="text-align:left;">
                                                                                                                  <table border="0" cellpadding="0" cellspacing="0" class="social-table" role="presentation" width="100%">
                                                                                                                     <tr align="center">
                                                                                                                        <td style="display: inline-block;">
                                                                                                                           <a href="https://www.facebook.com/people/Magics-hair-care/61561881912760/?sk=photos_by" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 8px;" target="_blank">
                                                                                                                              <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/fb.png" width="18" height="18" alt="facebook"/>
                                                                                                                           </a>
                                                                                                                        </td>
                                                                                                                        <td style="display: inline-block; margin: 0 10px;">
                                                                                                                           <a href="https://www.instagram.com/magicscare_official/?hl=en" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                                                                                                              <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/insta.png" width="18" height="18" alt="insta"/>
                                                                                                                           </a>
                                                                                                                        </td>
                                                                                                                        <td style="display: inline-block;">
                                                                                                                           <a href="https://x.com/i/flow/login?redirect_after_login=%2Fmagicshair12" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                                                                                                              <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/twitter.png" width="18" height="18" alt="twitter"/>
                                                                                                                           </a>
                                                                                                                        </td>
                                                                                                                        <td style="display: inline-block; margin: 0 10px;">
                                                                                                                           <a href="https://www.youtube.com/channel/UCOtgwj0uIxmJ7KIMvBZDYRQ" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                                                                                                              <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/youtube.png" width="18" height="18" alt="youtube"/>
                                                                                                                           </a>
                                                                                                                        </td>
                                                                                                                        <td style="display: inline-block;">
                                                                                                                           <a href="https://in.pinterest.com/navyaglobal6/" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                                                                                                              <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/pinterest.png" width="18" height="18" alt="printrest"/>
                                                                                                                           </a>
                                                                                                                        </td>
                                                                                                                     </tr>
                                                                                                                  </table>
                                                                                                               </div>
                                                                                                            </td>
                                                                                                         </tr>
                                                                                                      </table>
                                                                                                   </td>
                                                                                                </tr>
                                                                                             </tbody>
                                                                                          </table>
                                                                                       </td>
                                                                                    </tr>
                                                                                 </tbody>
                                                                              </table>
                                                                           </td>
                                                                        </tr>
                                                                     </tbody>
                                                                  </table>
                                                                  <!-- End -->
                                                               </body>
                                                            </html>
                                                                                                            `
                                                                                    let orderhtml = `
                                                                                                            <!DOCTYPE html>
                                                            <html lang="en">
                                                               <head>
                                                                  <title>Order succsess</title>
                                                                  <meta content="text/html; charset=utf-8" http-equiv="Content-Type" />
                                                                  <meta content="width=device-width, initial-scale=1.0" name="viewport" />
                                                                  <link rel="preconnect" href="https://fonts.googleapis.com">
                                                                  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
                                                                  <link href="https://fonts.googleapis.com/css2?family=Open+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,300;1,400;1,500;1,600;1,700;1,800&family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap" rel="stylesheet">
                                                                  <link rel="preconnect" href="https://fonts.googleapis.com">
                                                                  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
                                                                  <link href="https://fonts.googleapis.com/css2?family=Nunito:ital,wght@0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;0,1000;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900;1,1000&family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap" rel="stylesheet">
                                                                  <style>
                                                                     * {
                                                                     box-sizing: border-box;
                                                                     }
                                                                     body {
                                                                     margin: 0;
                                                                     padding: 0;
                                                                     font-family: 'Poppins', sans-serif;
                                                                     }
                                                                     h1{
                                                                     font-style: normal;
                                                                     font-weight: 500;
                                                                     font-size: 38px;
                                                                     line-height: 52px;
                                                                     color: #FFFFFF;
                                                                     }
                                                                     h2{
                                                                     font-weight: 700;
                                                                     font-size: 18.5px;
                                                                     line-height: 28px;
                                                                     letter-spacing: 0.02em;
                                                                     color: #151536;
                                                                     margin: 0;
                                                                     }
                                                                     h3{
                                                                     font-weight: 500;
                                                                     font-size: 17px;
                                                                     line-height: 26px;
                                                                     text-align: justify;
                                                                     letter-spacing: -0.01em;
                                                                     color: #000000;
                                                                     }
                                                                     ul {
                                                                     padding: 0;
                                                                     list-style: none;
                                                                     margin: 0;
                                                                     }
                                                                     ul li{
                                                                     font-weight: 500;
                                                                     font-size: 18px;
                                                                     line-height: 27px;
                                                                     text-align: justify;
                                                                     letter-spacing: 0.02em;
                                                                     color: #151536;
                                                                     display: flex;
                                                                     align-items: center;
                                                                     }
                                                                     span.dots {
                                                                     width: 10px;
                                                                     height: 10px;
                                                                     background-color: #3E6227;
                                                                     display: block;
                                                                     border-radius: 50%;
                                                                     margin-right: 10px;
                                                                     }
                                                                     a{
                                                                     color: #3271DB;
                                                                     text-decoration: none;
                                                                     }
                                                                     p{
                                                                     font-weight: 500;
                                                                     font-size: 18px;
                                                                     line-height: 29px;
                                                                     text-align: justify;
                                                                     letter-spacing: 0.03em;
                                                                     color: #151536;
                                                                     }
                                                                     .p{
                                                                     font-weight: 300;
                                                                     font-size: 16px;
                                                                     line-height: 24px;
                                                                     text-align: justify;
                                                                     letter-spacing: 0.02em;
                                                                     color: #151536
                                                                     }
                                                                     .p-3{
                                                                     font-weight: 500;
                                                                     font-size: 16px;
                                                                     line-height: 24px;
                                                                     text-align: justify;
                                                                     color: #898989;
                                                                     }
                                                                     .more{
                                                                     font-weight: 600;
                                                                     font-size: 18px;
                                                                     line-height: 25px;
                                                                     text-decoration-line: underline;
                                                                     color: #0A0A0B;
                                                                     text-align: center;
                                                                     display: block;
                                                                     font-family: 'Nunito', sans-serif;
                                                                     }
                                                                  </style>
                                                               </head>
                                                               <body style="background-color: transparent; margin: 0; padding: 0; -webkit-text-size-adjust: none; text-size-adjust: none;">
                                                                  <table border="0" cellpadding="0" cellspacing="0" class="nl-container" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; background-color: transparent; padding: 0 10px;" width="100%">
                                                                     <tbody>
                                                                        <tr>
                                                                           <td>
                                                                              <table border="0" cellpadding="0" cellspacing="0" class="row row-2" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                                                                 <tbody>
                                                                                    <tr>
                                                                                       <td>
                                                                                          <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                                                             role="presentation"
                                                                                             style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-radius: 0; color: #000000; width: 540px;"
                                                                                             width="650">
                                                                                             <tbody style="background-color: #3E6227; padding: 32px 0px 32px 0; display: block;">
                                                                                                <tr>
                                                                                                   <td class="column column-1" style="padding: 0 18px; font-weight: 500; text-align: center; vertical-align: top; border-right: 0px; border-bottom: 0px; border-left: 0px;" width="100%">
                                                                                                      <a href="https://magicshaircare.com/" style="display: inline-block; width: 100px; height: 100px; background-color: #FFFFFF; padding: 15px; border-radius: 50px;">
                                                                                                         <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/logo.png" width="70" height="70" alt="facebook"/>
                                                                                                      </a>
                                                                                                      <h1 style="margin-bottom: 12px; margin-top: 20px; font-size: 30px; line-height: 40px;">"You've received a new order!🌿 Time to process and ship it to the customer."</h1>
                                                                                                      <!-- <a style="padding: 8px 20px; border-radius: 50px; background-color: #FFFFFF; font-size: 18px; color: #3E6227;display: inline-block;" href="https://magicshaircare.com/">visit now</a> -->
                                                                                                   </td>
                                                                                                </tr>
                                                                                             </tbody>
                                                                                          </table>
                                                                                       </td>
                                                                                    </tr>
                                                                                 </tbody>
                                                                              </table>
                                                                              <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-3" role="presentation"
                                                                                 style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                                                                 <tbody>
                                                                                    <tr>
                                                                                       <td>
                                                                                          <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                                                             role="presentation"
                                                                                             style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-radius: 0; color: #000000; width: 540px;"
                                                                                             width="650">
                                                                                             <tbody>
                                                                                                <tr>
                                                                                                   <td class="column column-1"
                                                                                                      style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; font-weight: 400; text-align: left; vertical-align: top; border-top: 0px; border-right: 0px; border-bottom: 0px; border-left: 0px;"
                                                                                                      width="33.333333333333336%">
                                                                                                      <table border="0" cellpadding="0" cellspacing="0" class="heading_block block-2" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                                                                                        <tr>
                                                                                                          <td height="30"></td>
                                                                                                        </tr>
                                                                                                         <tr>
                                                                                                            <td>
                                                                                                               <h2>✨ Order Details</h2>
                                                                                                            </td>
                                                                                                         </tr>
                                                                                                      </table>
                                                                                                      <table border="0" cellpadding="0" cellspacing="0" class="paragraph_block block-3" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; word-break: break-word;" width="100%">
                                                                                                        <tr>
                                                                                                          <td height="7px"></td>
                                                                                                          <td height="7px"></td>
                                                                                                       </tr>
                                                                                                        <tr>
                                                                                                            <td width="25%" style="padding-top: 5px; vertical-align: top;"><b>Order ID :</b></td>
                                                                                                            <td style="padding-top: 5px; padding-left: 15px; font-size: 15px;">${orderId}</td>
                                                                                                         </tr>
                                                                                                         <tr>
                                                                                                            <td width="25%" style="padding-top: 5px; vertical-align: top;"><b>Buyer Name :</b></td>
                                                                                                            <td style="padding-top: 5px; padding-left: 15px; font-size: 15px;">${newAddress.fullname}</td>
                                                                                                         </tr>
                                                                                                         <tr>
                                                                                                            <td width="25%" style="padding-top: 5px; vertical-align: top;"><b>Buyer Address :</b></td>
                                                                                                            <td style="padding-top: 5px; padding-left: 15px; font-size: 15px;">${(newAddress.building && newAddress.building.trim() != '') ? newAddress.building : ''} ${(newAddress.sector && newAddress.sector.trim() != '') ? newAddress.sector : ''} ${(newAddress.land_mark && newAddress.land_mark.trim() != '') ? newAddress.land_mark : ''} ${(newAddress.city && newAddress.city.trim() != '') ? newAddress.city : ''} ${(newAddress.state && newAddress.state.trim() != '') ? newAddress.state : ''} ${(newAddress.country && newAddress.country.trim() != '') ? newAddress.country : ''} ${(newAddress.pincode && newAddress.pincode.trim() != '') ? newAddress.pincode : ''}</td>
                                                                                                        </tr>
                                                                                                         <tr>
                                                                                                            <td width="25%" style="padding-top: 5px; vertical-align: top;"><b>Product Name :</b></td>
                                                                                                            <td style="padding-top: 5px; padding-left: 15px; font-size: 15px;">${productName}</td>
                                                                                                         </tr>
                                                                                                         <tr>
                                                                                                            <td width="25%" style="padding-top: 5px; vertical-align: top;"><b>Quantity :</b></td>
                                                                                                            <td style="padding-top: 5px; padding-left: 15px; font-size: 15px;">${total_quantity}</td>
                                                                                                        </tr>
                                                                                                        <tr>
                                                                                                            <td width="25%" style="padding-top: 5px; vertical-align: top;"><b>Price :</b></td>
                                                                                                            <td style="padding-top: 5px; padding-left: 15px; font-size: 15px;">₹${total_pay}</td>
                                                                                                        </tr>
                                                                                                        <tr>
                                                                                                          <td width="25%" style="padding-top: 5px;"><b>COD/Online :</b></td>
                                                                                                          <td style="padding-top: 5px; padding-left: 15px; font-size: 15px;">${payment_type}</td>
                                                                                                        </tr>
                                                                                                      </table>
                                                                                                   </td>
                                                                                                </tr>
                                                                                             </tbody>
                                                                                          </table>
                                                                                       </td>
                                                                                    </tr>
                                                                                 </tbody>
                                                                              </table>
                                                                              <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-6" role="presentation"
                                                                                 style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                                                                 <tbody>
                                                                                    <tr>
                                                                                       <td>
                                                                                          <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                                                             role="presentation"
                                                                                             style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-radius: 0; color: #000000; width: 540px;"
                                                                                             width="650">
                                                                                             <tbody>
                                                                                                <tr>
                                                                                                   <td class="column column-1"
                                                                                                      width="100%">
                                                                                                      <table border="0" cellpadding="0" cellspacing="0" class="paragraph_block block-2"
                                                                                                         role="presentation"
                                                                                                         style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; word-break: break-word;" width="100%">
                                                                                                         <tr>
                                                                                                            <td style="margin-top: 39px; margin-bottom: 30px;display: block;">
                                                                                                               
                                                                                                               <p style="margin: 0;">Best Regards,</p>
                                                                                                               <p style="margin: 0;">The Magics Hair Care Team</p>
                                                                                                            </td>
                                                                                                         </tr>
                                                                                                      </table>
                                                                                                   </td>
                                                                                                </tr>
                                                                                             </tbody>
                                                                                          </table>
                                                                                       </td>
                                                                                    </tr>
                                                                                 </tbody>
                                                                              </table>
                                                                              <hr style="width: 540px; margin: 0 auto;">
                                                                              <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-11" role="presentation"
                                                                                 style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; background-color: #ffffff;" width="100%">
                                                                                 <tbody>
                                                                                    <tr>
                                                                                       <td>
                                                                                          <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                                                             role="presentation"
                                                                                             style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; color: #000000; width: 540px;" width="650">
                                                                                             <tbody>
                                                                                                <tr>
                                                                                                   <td class="column column-3" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; font-weight: 400; text-align: left; vertical-align: top; border-top: 0px; border-right: 0px; border-bottom: 0px; border-left: 0px;" width="33.333333333333336%">
                                                                                                      <table border="0" cellpadding="0" cellspacing="0" class="social_block block-5" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                                                                                         <tr>
                                                                                                            <td class="pad" style="padding-bottom:50px;padding-left:130px;padding-right:130px;padding-top:30px;text-align:left;">
                                                                                                               <div class="alignment" style="text-align:left;">
                                                                                                                  <table border="0" cellpadding="0" cellspacing="0" class="social-table" role="presentation" width="100%">
                                                                                                                     <tr align="center">
                                                                                                                        <td style="display: inline-block;">
                                                                                                                           <a href="https://www.facebook.com/people/Magics-hair-care/61561881912760/?sk=photos_by" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 8px;" target="_blank">
                                                                                                                              <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/fb.png" width="18" height="18" alt="facebook"/>
                                                                                                                           </a>
                                                                                                                        </td>
                                                                                                                        <td style="display: inline-block; margin: 0 10px;">
                                                                                                                           <a href="https://www.instagram.com/magicscare_official/?hl=en" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                                                                                                              <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/insta.png" width="18" height="18" alt="insta"/>
                                                                                                                           </a>
                                                                                                                        </td>
                                                                                                                        <td style="display: inline-block;">
                                                                                                                           <a href="https://x.com/i/flow/login?redirect_after_login=%2Fmagicshair12" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                                                                                                              <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/twitter.png" width="18" height="18" alt="twitter"/>
                                                                                                                           </a>
                                                                                                                        </td>
                                                                                                                        <td style="display: inline-block; margin: 0 10px;">
                                                                                                                           <a href="https://www.youtube.com/channel/UCOtgwj0uIxmJ7KIMvBZDYRQ" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                                                                                                              <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/youtube.png" width="18" height="18" alt="youtube"/>
                                                                                                                           </a>
                                                                                                                        </td>
                                                                                                                        <td style="display: inline-block;">
                                                                                                                           <a href="https://in.pinterest.com/navyaglobal6/" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                                                                                                              <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/pinterest.png" width="18" height="18" alt="printrest"/>
                                                                                                                           </a>
                                                                                                                        </td>
                                                                                                                     </tr>
                                                                                                                  </table>
                                                                                                               </div>
                                                                                                            </td>
                                                                                                         </tr>
                                                                                                      </table>
                                                                                                   </td>
                                                                                                </tr>
                                                                                             </tbody>
                                                                                          </table>
                                                                                       </td>
                                                                                    </tr>
                                                                                 </tbody>
                                                                              </table>
                                                                           </td>
                                                                        </tr>
                                                                     </tbody>
                                                                  </table>
                                                                  <!-- End -->
                                                               </body>
                                                            </html>
                                                                                                            `;
                                                                                    let data = {
                                                                                       _id: newOrder._id,
                                                                                       orderId: orderId,
                                                                                       deliverAt: deliverAt
                                                                                    };
                                                                                    let mailTransporter = nodemailer.createTransport({
                                                                                       service: 'gmail',
                                                                                       auth: {
                                                                                          user: process.env.EMAIL,
                                                                                          pass: process.env.PASSWORD
                                                                                       }
                                                                                    });
                                                                                    let mailDetails = {
                                                                                       from: process.env.EMAIL,
                                                                                       to: process.env.ORDER_NOTIFICATION_EMAIL,
                                                                                       subject: "You've received a new order!🌿 Time to process and ship it to the customer.",
                                                                                       html: orderhtml
                                                                                    };
                                                                                    mailTransporter.sendMail(mailDetails, function (error, data) {
                                                                                       let usermailDetails = {
                                                                                          from: process.env.EMAIL,
                                                                                          to: checkExist.email,
                                                                                          subject: 'Your Magics Hair Care Order has been placed successfully!',
                                                                                          html: html
                                                                                       };
                                                                                       mailTransporter.sendMail(usermailDetails, function (error, data) {
                                                                                          let order_mailDetails = {
                                                                                             from: process.env.EMAIL,
                                                                                             to: process.env.ORDER_NOTIFICATION_EMAIL2,
                                                                                             subject: "You've received a new order!🌿 Time to process and ship it to the customer.",
                                                                                             html: orderhtml
                                                                                          };
                                                                                          mailTransporter.sendMail(order_mailDetails, function (error, data) {
                                                                                             return responseManager.onSuccess('Order placed successfully...', newOrder, res);
                                                                                          });
                                                                                       });
                                                                                    });
                                                                                 });
                                                                              })().catch((error) => {
                                                                                 return responseManager.onError(error, res);
                                                                              });
                                                                           });
                                                                        }
                                                                     } else {
                                                                        let checkExist = await primary.model(constants.MODELS.users, userModel).findOne(
                                                                           {
                                                                              $or: [
                                                                                 { email: userdetails.email },
                                                                                 { mobile: userdetails.mobile }
                                                                              ],
                                                                              fake: { $ne: true }
                                                                           }
                                                                        ).lean();
                                                                        if (checkExist == null) {
                                                                           // let enpin = await helper.PasswordEncryptor(userdetails.pin);
                                                                           let userObj = {
                                                                              fullname: userdetails.fullname,
                                                                              email: userdetails.email,
                                                                              gender: userdetails.gender,
                                                                              country_code: userdetails.country_code,
                                                                              country_wise_contact: (userdetails.country_wise_contact) ? userdetails.country_wise_contact : {},
                                                                              mobile: userdetails.mobile,
                                                                              // pin: enpin,
                                                                              email_verified: true,
                                                                              user_from: order_from,
                                                                              createdAtTimestamps: Date.now(),
                                                                              base_currency: 'USD'
                                                                           };
                                                                           let newUser = await primary.model(constants.MODELS.users, userModel).create(userObj);
                                                                           let channelId = newUser._id.toString() + '_' + newUser.mobile.toString();
                                                                           await primary.model(constants.MODELS.users, userModel).findByIdAndUpdate(newUser._id, { channel_id: channelId });
                                                                           let addressObj = {
                                                                              addresstype: addressdetails.addresstype,
                                                                              fullname: addressdetails.fullname,
                                                                              country_code: addressdetails.country_code,
                                                                              mobile: addressdetails.mobile,
                                                                              country_wise_contact: (addressdetails.country_wise_contact) ? addressdetails.country_wise_contact : {},
                                                                              alternate_country_code: addressdetails.alternate_country_code,
                                                                              alternate_phone: (addressdetails.alternate_phone && addressdetails.alternate_phone.trim() != '' && addressdetails.alternate_phone != null) ? addressdetails.alternate_phone : '',
                                                                              alternate_country_wise_contact: (addressdetails.alternate_country_wise_contact && Object.keys(addressdetails.alternate_country_wise_contact).length > 0) ? addressdetails.alternate_country_wise_contact : {},
                                                                              building: addressdetails.building,
                                                                              sector: (addressdetails.sector) ? addressdetails.sector : '',
                                                                              land_mark: (addressdetails.land_mark) ? addressdetails.land_mark : '',
                                                                              pincode: addressdetails.pincode.toString(),
                                                                              city: addressdetails.city,
                                                                              state: addressdetails.state,
                                                                              country: addressdetails.country,
                                                                              select: true,
                                                                              createBy: new mongoose.Types.ObjectId(newUser._id)
                                                                           };
                                                                           let newAddress = await primary.model(constants.MODELS.address, addressModel).create(addressObj);
                                                                           let finalvariantDetails = [];
                                                                           let stockDetails = [];
                                                                           let total_quantity = 0;
                                                                           let total_price = 0.0;
                                                                           let total_gross_amount = 0.0;
                                                                           let total_discount_amount = 0.0;
                                                                           let total_pscoupon_discount = 0.0;
                                                                           let productName = "";
                                                                           let shippingfee = 0;
                                                                           async.forEachSeries(variants, (variant, next_variant) => {
                                                                              (async () => {
                                                                                 let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(variant._id).populate({ path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: 'en_product_name is_free' }).lean();
                                                                                 if (variantData && variantData != null) {
                                                                                    if (shippingfee == 0 && payment_type == 'cod' && variantData.productId.is_free == false) {
                                                                                       shippingfee = process.env.Shipping_Price;
                                                                                    }
                                                                                    productName += variantData.productId.en_product_name;
                                                                                    let quantity = parseInt(variant.quantity);
                                                                                    let psdiscount = parseFloat(variant.coupondiscount);
                                                                                    let totalPrice = parseFloat(parseFloat(parseFloat(variantData.usd_price) * parseFloat(quantity)).toFixed(2));
                                                                                    let discount_per = 0;
                                                                                    let discount_amount = 0.0;
                                                                                    if (variantData.discount_type === 'percentage') {
                                                                                       discount_per = parseFloat(variantData.discount_usd_per);
                                                                                       discount_amount = parseFloat(parseFloat(parseFloat(parseFloat(totalPrice) * parseFloat(discount_per)) / 100).toFixed(2));
                                                                                    } else if (variantData.discount_type === 'amount') {
                                                                                       discount_amount = parseFloat(parseFloat(variantData.discount_usd_amount * quantity).toFixed(2));
                                                                                       let discountPer = parseFloat(parseFloat(parseFloat(parseFloat(parseFloat(parseFloat(discount_amount).toFixed(2)) / parseFloat(parseFloat(totalPrice).toFixed(2))).toFixed(2)) * 100).toFixed(2));
                                                                                       discount_per = parseFloat(discountPer);
                                                                                    }
                                                                                    let gross_amount = parseFloat(parseFloat(parseFloat(totalPrice) - parseFloat(discount_amount)).toFixed(2));
                                                                                    let discounted_amount = parseFloat(parseFloat(parseFloat(gross_amount) - parseFloat(psdiscount)).toFixed(2));
                                                                                    // let sgst = parseFloat(parseFloat(parseFloat(gross_amount * 9) / 100).toFixed(2));
                                                                                    // let cgst = parseFloat(parseFloat(parseFloat(gross_amount * 9) / 100).toFixed(2));
                                                                                    // let gst = parseFloat(parseFloat(parseFloat(sgst) + parseFloat(cgst)).toFixed(2));
                                                                                    // let price_withtax = parseFloat(parseFloat(parseFloat(gross_amount) + parseFloat(gst)).toFixed(2));
                                                                                    total_quantity += quantity;
                                                                                    total_price += totalPrice;
                                                                                    // total_sgst += sgst;
                                                                                    // total_cgst += cgst;
                                                                                    // total_gst += gst;
                                                                                    total_gross_amount += gross_amount;
                                                                                    total_discount_amount += discount_amount;
                                                                                    total_pscoupon_discount += psdiscount;
                                                                                    // total_price_withtax += price_withtax;
                                                                                    let obj = {
                                                                                       variantId: new mongoose.Types.ObjectId(variantData._id),
                                                                                       quantity: quantity,
                                                                                       price: totalPrice,
                                                                                       // sgst: sgst,
                                                                                       // cgst: cgst,
                                                                                       // gst: gst,
                                                                                       gross_amount: gross_amount,
                                                                                       discount_per: discount_per,
                                                                                       discount_amount: discount_amount,
                                                                                       ps_code: (variant.code && variant.code.trim() != '') ? variant.code : '',
                                                                                       ps_coupon_discount: (variant.coupondiscount) ? variant.coupondiscount : 0,
                                                                                       discounted_amount: discounted_amount
                                                                                       // price_withtax: price_withtax
                                                                                    };
                                                                                    finalvariantDetails.push(obj);
                                                                                    if (variant.code && variant.code.trim() != '') {
                                                                                       let pscouponData = await primary.model(constants.MODELS.productcoupons, productcouponModel).findOne({ coupon_code: variant.code }).lean();
                                                                                       await primary.model(constants.MODELS.productcoupons, productcouponModel).findByIdAndUpdate(pscouponData._id, { usecouponcount: parseInt(parseInt(pscouponData.usecouponcount) + 1) });
                                                                                    }
                                                                                    let stockUpdateObj = {
                                                                                       _id: new mongoose.Types.ObjectId(variantData._id),
                                                                                       quantity: quantity
                                                                                    };
                                                                                    stockDetails.push(stockUpdateObj);
                                                                                    next_variant();
                                                                                 } else {
                                                                                    return responseManager.badrequest({ message: 'Invalid variant id...!' }, res);
                                                                                 }
                                                                              })().catch((error) => {
                                                                                 return responseManager.onError(error, res);
                                                                              });
                                                                           }, () => {
                                                                              (async () => {
                                                                                 // coupon change start....
                                                                                 let coupon_discount = 0.0;
                                                                                 let total_pay = parseFloat(parseFloat(parseFloat(total_gross_amount) - parseFloat(total_pscoupon_discount)).toFixed(2));
                                                                                 if (code && code != null && code != '') {
                                                                                    let couponData = await primary.model(constants.MODELS.coupon, couponModel).findOne({ coupon_code: code }).lean();
                                                                                    if (couponData.discount_type === 'amount') {
                                                                                       coupon_discount = couponData.discount;
                                                                                       total_pay = parseFloat(parseFloat(parseFloat(total_pay) - parseFloat(coupon_discount)).toFixed(2));
                                                                                    } else if (couponData.discount_type === 'percentage') {
                                                                                       coupon_discount = parseFloat(parseFloat(parseFloat(parseFloat(total_pay) * parseFloat(couponData.discount)) / 100).toFixed(2));
                                                                                       total_pay = parseFloat(parseFloat(parseFloat(total_pay) - parseFloat(coupon_discount)).toFixed(2));
                                                                                    }
                                                                                    await primary.model(constants.MODELS.coupon, couponModel).findByIdAndUpdate(couponData._id, { usecouponcount: parseInt(parseInt(couponData.usecouponcount) + 1) });
                                                                                 }
                                                                                 total_pay = parseFloat(parseFloat(total_pay) + parseFloat(shippingfee));
                                                                                 let total_gst = parseFloat(parseFloat(parseFloat(total_pay * 12) / 100).toFixed(2));
                                                                                 //coupon change end....
                                                                                 let orderNo = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments());
                                                                                 let orderId = helper.generateOrderId(orderNo + 1);
                                                                                 let orderAt = new Date();
                                                                                 let orderAt_timestamp = parseInt(Date.now() + 19800000);
                                                                                 let { deliverAt, deliver_timestamp } = addWorkingDays(orderAt_timestamp);
                                                                                 let formatedeliverAt = new Date(deliverAt).getDate() + "/" + (new Date(deliverAt).getMonth() + 1) + "/" + new Date(deliverAt).getFullYear();
                                                                                 let neworderObj = {
                                                                                    orderId: orderId,
                                                                                    currency: 'USD',
                                                                                    variants: finalvariantDetails,
                                                                                    addressId: new mongoose.Types.ObjectId(newAddress._id),
                                                                                    fullfill_status: 'pending',
                                                                                    financial_status: (payment_type === 'cod') ? 'cod' : 'paid',
                                                                                    paymentId: (payment_type === 'cod') ? '' : paymentid,
                                                                                    payment_type: (payment_type.trim() != '') ? payment_type : '',
                                                                                    total_quantity: parseInt(total_quantity),
                                                                                    total_price: parseFloat(parseFloat(total_price).toFixed(2)),
                                                                                    // total_sgst: parseFloat(parseFloat(total_sgst).toFixed(2)),
                                                                                    // total_cgst: parseFloat(parseFloat(total_cgst).toFixed(2)),
                                                                                    // total_gst: parseFloat(parseFloat(total_gst).toFixed(2)),
                                                                                    total_gross_amount: parseFloat(parseFloat(total_gross_amount).toFixed(2)),
                                                                                    total_discount_amount: parseFloat(parseFloat(total_discount_amount).toFixed(2)),
                                                                                    // total_price_withtax: parseFloat(parseFloat(total_price_withtax).toFixed(2)),
                                                                                    total_pscoupon_discount: parseFloat(parseFloat(total_pscoupon_discount).toFixed(2)),
                                                                                    use_coupon_code: (code && code != null && code != undefined && code != '') ? code : '',
                                                                                    coupon_discount: parseFloat(parseFloat(coupon_discount).toFixed(2)),
                                                                                    shippingfee: parseFloat(parseFloat(shippingfee).toFixed(2)),
                                                                                    total_gst: parseFloat(parseFloat(total_gst).toFixed(2)),
                                                                                    total_pay: parseFloat(parseFloat(total_pay).toFixed(2)),
                                                                                    order_from: order_from,
                                                                                    orderAt: orderAt,
                                                                                    orderAtTimestamp: orderAt_timestamp,
                                                                                    deliverAt: deliverAt,
                                                                                    deliverAtTimestamp: deliver_timestamp,
                                                                                    razorpay_orderid: (razorpay_orderid && razorpay_orderid.trim() != '' && razorpay_orderid != null) ? razorpay_orderid : '',
                                                                                    razorpay_signature: (razorpay_signature && razorpay_signature.trim() != '' && razorpay_signature != null) ? razorpay_signature : '',
                                                                                    createBy: new mongoose.Types.ObjectId(newUser._id)
                                                                                 };
                                                                                 let newOrder = await primary.model(constants.MODELS.order, orderModel).create(neworderObj);
                                                                                 async.forEachSeries(stockDetails, (updatevariant, next_updatevariant) => {
                                                                                    (async () => {
                                                                                       let variant = await primary.model(constants.MODELS.variant, variantModel).findById(updatevariant._id).lean();
                                                                                       let updatedStock = parseInt(parseInt(variant.stock) - parseInt(updatevariant.quantity));
                                                                                       let updatedorderCount = parseInt(variant.orderCount + 1);
                                                                                       let update = await primary.model(constants.MODELS.variant, variantModel).findByIdAndUpdate(variant._id, { stock: updatedStock, orderCount: updatedorderCount });
                                                                                       // let cartData = await primary.model(constants.MODELS.cart, cartModel).findOne({ createBy: new mongoose.Types.ObjectId(userData._id) }).lean();
                                                                                       // if (cartData && cartData != null && cartData.cartItem.length > 0) {
                                                                                       //     await primary.model(constants.MODELS.cart, cartModel).findByIdAndDelete(cartData._id);
                                                                                       // }
                                                                                       //trending product change start...
                                                                                       // let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(updatevariant._id).lean();
                                                                                       // let updatedorderCount = parseInt(variantData.orderCount + 1);
                                                                                       // let updateProductOrderCount = await primary.model(constants.MODELS.variant, variantModel).findByIdAndUpdate(updatevariant._id, { orderCount: updatedorderCount });
                                                                                       //trending product change done...
                                                                                       next_updatevariant();
                                                                                    })().catch((error) => {
                                                                                       return responseManager.onError(error, res);
                                                                                    });
                                                                                 }, () => {
                                                                                    let html = `
                                                                                                            <!DOCTYPE html>
                                                            <html lang="en">
                                                               <head>
                                                                  <title>Confirm Order</title>
                                                                  <meta content="text/html; charset=utf-8" http-equiv="Content-Type" />
                                                                  <meta content="width=device-width, initial-scale=1.0" name="viewport" />
                                                                  <link rel="preconnect" href="https://fonts.googleapis.com">
                                                                  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
                                                                  <link href="https://fonts.googleapis.com/css2?family=Open+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,300;1,400;1,500;1,600;1,700;1,800&family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap" rel="stylesheet">
                                                                  <link rel="preconnect" href="https://fonts.googleapis.com">
                                                                  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
                                                                  <link href="https://fonts.googleapis.com/css2?family=Nunito:ital,wght@0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;0,1000;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900;1,1000&family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap" rel="stylesheet">
                                                                  <style>
                                                                     * {
                                                                     box-sizing: border-box;
                                                                     }
                                                                     body {
                                                                     margin: 0;
                                                                     padding: 0;
                                                                     font-family: 'Poppins', sans-serif;
                                                                     }
                                                                     h1{
                                                                     font-style: normal;
                                                                     font-weight: 500;
                                                                     font-size: 32px;
                                                                     line-height: 46px;
                                                                     color: #FFFFFF;
                                                                     }
                                                                     h2{
                                                                     font-weight: 700;
                                                                     font-size: 18.5px;
                                                                     line-height: 28px;
                                                                     letter-spacing: 0.02em;
                                                                     color: #151536;
                                                                     margin: 0;
                                                                     }
                                                                     h3{
                                                                     font-weight: 500;
                                                                     font-size: 17px;
                                                                     line-height: 26px;
                                                                     text-align: justify;
                                                                     letter-spacing: -0.01em;
                                                                     color: #000000;
                                                                     }
                                                                     ul {
                                                                     padding: 0;
                                                                     list-style: none;
                                                                     margin: 0;
                                                                     }
                                                                     ul li{
                                                                     font-weight: 500;
                                                                     font-size: 18px;
                                                                     line-height: 27px;
                                                                     text-align: justify;
                                                                     letter-spacing: 0.02em;
                                                                     color: #151536;
                                                                     display: flex;
                                                                     align-items: center;
                                                                     }
                                                                     span.dots {
                                                                     width: 10px;
                                                                     height: 10px;
                                                                     background-color: #3E6227;
                                                                     display: block;
                                                                     border-radius: 50%;
                                                                     margin-right: 10px;
                                                                     }
                                                                     a{
                                                                     color: #3271DB;
                                                                     text-decoration: none;
                                                                     }
                                                                     p{
                                                                     font-weight: 500;
                                                                     font-size: 18px;
                                                                     line-height: 29px;
                                                                     text-align: justify;
                                                                     letter-spacing: 0.03em;
                                                                     color: #151536;
                                                                     }
                                                                     .p{
                                                                     font-weight: 300;
                                                                     font-size: 16px;
                                                                     line-height: 24px;
                                                                     text-align: justify;
                                                                     letter-spacing: 0.02em;
                                                                     color: #151536
                                                                     }
                                                                     .p-3{
                                                                     font-weight: 500;
                                                                     font-size: 16px;
                                                                     line-height: 24px;
                                                                     text-align: justify;
                                                                     color: #898989;
                                                                     }
                                                                     .more{
                                                                     font-weight: 600;
                                                                     font-size: 18px;
                                                                     line-height: 25px;
                                                                     text-decoration-line: underline;
                                                                     color: #0A0A0B;
                                                                     text-align: center;
                                                                     display: block;
                                                                     font-family: 'Nunito', sans-serif;
                                                                     }
                                                                  </style>
                                                               </head>
                                                               <body style="background-color: transparent; margin: 0; padding: 0; -webkit-text-size-adjust: none; text-size-adjust: none;">
                                                                  <table border="0" cellpadding="0" cellspacing="0" class="nl-container" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; background-color: transparent; padding: 0 10px;" width="100%">
                                                                     <tbody>
                                                                        <tr>
                                                                           <td>
                                                                              <table border="0" cellpadding="0" cellspacing="0" class="row row-2" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                                                                 <tbody>
                                                                                    <tr>
                                                                                       <td>
                                                                                          <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                                                             role="presentation"
                                                                                             style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-radius: 0; color: #000000; width: 540px;"
                                                                                             width="650">
                                                                                             <tbody style="background-color: #C9DEBA; background-blend-mode: lighten; background-image:url(https://magicshaircare.com/assets/images/tree_bg.webp); background-size:cover; background-position:center top;">
                                                                                                <tr>
                                                                                                   <td class="column column-1" style="padding: 15px 18px; text-align: center;">
                                                                                                      <a href="https://magicshaircare.com/" style="display: inline-block; width: 100px; height: 100px; background-color: #FFFFFF; padding: 15px; border-radius: 50px;">
                                                                                                         <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/logo.png" width="70" height="70" alt="facebook"/>
                                                                                                      </a>
                                                                                                   </td>
                                                                                                </tr>
                                                                                             </tbody>
                                                                                          </table>
                                                                                       </td>
                                                                                    </tr>
                                                                                 </tbody>
                                                                              </table>
                                                                              <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-2" role="presentation"
                                                                                 style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                                                                 <tbody>
                                                                                    <tr>
                                                                                       <td>
                                                                                          <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                                                             role="presentation"
                                                                                             style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-radius: 0; color: #000000; width: 540px;"
                                                                                             width="650">
                                                                                             <tbody>
                                                                                                <tr>
                                                                                                   <td style="text-align: center;" width="100%">
                                                                                                      <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/Successful+purchase-bro.png" style="max-width: 70%; margin-top: -30px;" alt="conform_order"/>
                                                                                                      <h1 style="text-align: left; margin-bottom: 12px; margin-top: -50px; color: #3E6227; font-weight: 700;">Your Magics Hair Care Order is Confirmed!</h1>
                                                                                                      <p style="color: #000; margin-bottom: 7px; margin-top: 30px;">Hey, ${(newAddress.fullname && newAddress.fullname.trim() != '') ? newAddress.fullname : ''}</p>
                                                                                                      <p style="margin-top: 0;">Thank you for your purchase of Magics Hair Care! Your order is confirmed and on its way to bring the magic of Ayurveda to your hair care routine.</p>
                                                                                                   </td>
                                                                                                </tr>
                                                                                             </tbody>
                                                                                          </table>
                                                                                       </td>
                                                                                    </tr>
                                                                                 </tbody>
                                                                              </table>
                                                                              <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-5" role="presentation"
                                                                                 style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; background-size: auto;"
                                                                                 width="100%">
                                                                                 <tbody>
                                                                                    <tr>
                                                                                       <td>
                                                                                          <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                                                             role="presentation"
                                                                                             style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; background-size: auto; border-radius: 0; color: #000000; width: 540px; margin-top: 30px;"
                                                                                             width="650">
                                                                                             <tbody>
                                                                                                <tr>
                                                                                                   <td class="column column-1"
                                                                                                      style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; font-weight: 400; text-align: left; vertical-align: top; border-top: 0px; border-right: 0px; border-bottom: 0px; border-left: 0px;"
                                                                                                      width="50%">
                                                            
                                                                                                      <table border="0" cellpadding="0" cellspacing="0" class="paragraph_block block-3"
                                                                                                         role="presentation"
                                                                                                         style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; word-break: break-word;" width="100%">
                                                                                                         <tr>
                                                                                                            <td class="column column-1"
                                                                                                               style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; font-weight: 400; text-align: left; vertical-align: top; border-top: 0px; border-right: 0px; border-bottom: 0px; border-left: 0px;">
                                                                                                               <table border="0" cellpadding="0" cellspacing="0" class="heading_block block-2" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;">
                                                                                                                  <tr>
                                                                                                                     <td>
                                                                                                                        <h2>🛍️ Order Details:</h2>
                                                                                                                     </td>
                                                                                                                  </tr>
                                                                                                               </table>
                                                                                                               <table border="0" cellpadding="0" cellspacing="0" class="paragraph_block block-3"
                                                                                                                  role="presentation"
                                                                                                                  style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; word-break: break-word;">
                                                                                                                  <tr>
                                                                                                                     <td class="pad">
                                                                                                                        <ul style="margin-top: 15px;">
                                                                                                                           <li style="padding-bottom: 7px;">
                                                                                                                              <span style="width: 200px; font-size: 16px;">Product(s):</span>
                                                                                                                              <span style="font-weight: 700; color: #3E6227;">${productName}</span>
                                                                                                                           </li>
                                                                                                                           <li style="padding-bottom: 7px;">
                                                                                                                              <span style="width: 200px; font-size: 16px;">Order Number: </span>
                                                                                                                              <span style="font-weight: 700; color: #3E6227;">${orderId}</span>
                                                                                                                           </li>
                                                                                                                           <li style="padding-bottom: 7px;">
                                                                                                                              <span style="width: 200px; font-size: 16px;">Estimated Delivery: </span>
                                                                                                                              <span style="font-weight: 700; color: #3E6227;">${formatedeliverAt} </span>
                                                                                                                           </li>
                                                                                                                        </ul>
                                                                                                                     </td>
                                                                                                                  </tr>
                                                                                                               </table>
                                                                                                            </td>
                                                                                                         </tr>
                                                                                                      </table>
                                                                                                   </td>
                                                                                                </tr>
                                                                                             </tbody>
                                                                                          </table>
                                                                                       </td>
                                                                                    </tr>
                                                                                 </tbody>
                                                                              </table>
                                                                              <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-6" role="presentation"
                                                                                 style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                                                                 <tbody>
                                                                                    <tr>
                                                                                       <td>
                                                                                          <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                                                             role="presentation"
                                                                                             style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-radius: 0; color: #000000; width: 540px;"
                                                                                             width="650">
                                                                                             <tbody>
                                                                                                <tr>
                                                                                                   <td class="column column-1"
                                                                                                      width="100%">
                                                                                                      <table border="0" cellpadding="0" cellspacing="0" class="paragraph_block block-2"
                                                                                                         role="presentation"
                                                                                                         style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; word-break: break-word;" width="100%">
                                                                                                         <tr>
                                                                                                            <td style="margin-top: 20px; margin-bottom: 30px;display: block;">
                                                                                                               <p style="margin: 0; margin-bottom: 5px; font-size: 16px;line-height: 24px;">If you have any questions or need assistance, feel free to reach out to us at <b style="color: #3E6227;">info@magicshaircare.com</b></p>
                                                                                                               <p style="margin: 0; margin-bottom: 15px; font-size: 16px;line-height: 24px;">We can’t wait for you to experience the magic!</p>
                                                                                                               
                                                                                                               <p style="margin: 0;">Best Regards,</p>
                                                                                                               <p style="margin: 0;">The Magics Hair Care Team</p>
                                                                                                            </td>
                                                                                                         </tr>
                                                                                                      </table>
                                                                                                   </td>
                                                                                                </tr>
                                                                                             </tbody>
                                                                                          </table>
                                                                                       </td>
                                                                                    </tr>
                                                                                 </tbody>
                                                                              </table>
                                                                              <hr style="width: 540px; margin: 0 auto;">
                                                                              <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-11" role="presentation"
                                                                                 style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; background-color: #ffffff;" width="100%">
                                                                                 <tbody>
                                                                                    <tr>
                                                                                       <td>
                                                                                          <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                                                             role="presentation"
                                                                                             style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; color: #000000; width: 540px;" width="650">
                                                                                             <tbody>
                                                                                                <tr>
                                                                                                   <td class="column column-3" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; font-weight: 400; text-align: left; vertical-align: top; border-top: 0px; border-right: 0px; border-bottom: 0px; border-left: 0px;" width="33.333333333333336%">
                                                                                                      <table border="0" cellpadding="0" cellspacing="0" class="social_block block-5" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                                                                                         <tr>
                                                                                                            <td class="pad" style="padding-bottom:50px;padding-left:130px;padding-right:130px;padding-top:30px;text-align:left;">
                                                                                                               <div class="alignment" style="text-align:left;">
                                                                                                                  <table border="0" cellpadding="0" cellspacing="0" class="social-table" role="presentation" width="100%">
                                                                                                                     <tr align="center">
                                                                                                                        <td style="display: inline-block;">
                                                                                                                           <a href="https://www.facebook.com/people/Magics-hair-care/61561881912760/?sk=photos_by" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 8px;" target="_blank">
                                                                                                                              <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/fb.png" width="18" height="18" alt="facebook"/>
                                                                                                                           </a>
                                                                                                                        </td>
                                                                                                                        <td style="display: inline-block; margin: 0 10px;">
                                                                                                                           <a href="https://www.instagram.com/magicscare_official/?hl=en" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                                                                                                              <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/insta.png" width="18" height="18" alt="insta"/>
                                                                                                                           </a>
                                                                                                                        </td>
                                                                                                                        <td style="display: inline-block;">
                                                                                                                           <a href="https://x.com/i/flow/login?redirect_after_login=%2Fmagicshair12" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                                                                                                              <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/twitter.png" width="18" height="18" alt="twitter"/>
                                                                                                                           </a>
                                                                                                                        </td>
                                                                                                                        <td style="display: inline-block; margin: 0 10px;">
                                                                                                                           <a href="https://www.youtube.com/channel/UCOtgwj0uIxmJ7KIMvBZDYRQ" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                                                                                                              <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/youtube.png" width="18" height="18" alt="youtube"/>
                                                                                                                           </a>
                                                                                                                        </td>
                                                                                                                        <td style="display: inline-block;">
                                                                                                                           <a href="https://in.pinterest.com/navyaglobal6/" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                                                                                                              <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/pinterest.png" width="18" height="18" alt="printrest"/>
                                                                                                                           </a>
                                                                                                                        </td>
                                                                                                                     </tr>
                                                                                                                  </table>
                                                                                                               </div>
                                                                                                            </td>
                                                                                                         </tr>
                                                                                                      </table>
                                                                                                   </td>
                                                                                                </tr>
                                                                                             </tbody>
                                                                                          </table>
                                                                                       </td>
                                                                                    </tr>
                                                                                 </tbody>
                                                                              </table>
                                                                           </td>
                                                                        </tr>
                                                                     </tbody>
                                                                  </table>
                                                                  <!-- End -->
                                                               </body>
                                                            </html>
                                                                                                            `
                                                                                    let orderhtml = `
                                                                                                            <!DOCTYPE html>
                                                            <html lang="en">
                                                               <head>
                                                                  <title>Order succsess</title>
                                                                  <meta content="text/html; charset=utf-8" http-equiv="Content-Type" />
                                                                  <meta content="width=device-width, initial-scale=1.0" name="viewport" />
                                                                  <link rel="preconnect" href="https://fonts.googleapis.com">
                                                                  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
                                                                  <link href="https://fonts.googleapis.com/css2?family=Open+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,300;1,400;1,500;1,600;1,700;1,800&family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap" rel="stylesheet">
                                                                  <link rel="preconnect" href="https://fonts.googleapis.com">
                                                                  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
                                                                  <link href="https://fonts.googleapis.com/css2?family=Nunito:ital,wght@0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;0,1000;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900;1,1000&family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap" rel="stylesheet">
                                                                  <style>
                                                                     * {
                                                                     box-sizing: border-box;
                                                                     }
                                                                     body {
                                                                     margin: 0;
                                                                     padding: 0;
                                                                     font-family: 'Poppins', sans-serif;
                                                                     }
                                                                     h1{
                                                                     font-style: normal;
                                                                     font-weight: 500;
                                                                     font-size: 38px;
                                                                     line-height: 52px;
                                                                     color: #FFFFFF;
                                                                     }
                                                                     h2{
                                                                     font-weight: 700;
                                                                     font-size: 18.5px;
                                                                     line-height: 28px;
                                                                     letter-spacing: 0.02em;
                                                                     color: #151536;
                                                                     margin: 0;
                                                                     }
                                                                     h3{
                                                                     font-weight: 500;
                                                                     font-size: 17px;
                                                                     line-height: 26px;
                                                                     text-align: justify;
                                                                     letter-spacing: -0.01em;
                                                                     color: #000000;
                                                                     }
                                                                     ul {
                                                                     padding: 0;
                                                                     list-style: none;
                                                                     margin: 0;
                                                                     }
                                                                     ul li{
                                                                     font-weight: 500;
                                                                     font-size: 18px;
                                                                     line-height: 27px;
                                                                     text-align: justify;
                                                                     letter-spacing: 0.02em;
                                                                     color: #151536;
                                                                     display: flex;
                                                                     align-items: center;
                                                                     }
                                                                     span.dots {
                                                                     width: 10px;
                                                                     height: 10px;
                                                                     background-color: #3E6227;
                                                                     display: block;
                                                                     border-radius: 50%;
                                                                     margin-right: 10px;
                                                                     }
                                                                     a{
                                                                     color: #3271DB;
                                                                     text-decoration: none;
                                                                     }
                                                                     p{
                                                                     font-weight: 500;
                                                                     font-size: 18px;
                                                                     line-height: 29px;
                                                                     text-align: justify;
                                                                     letter-spacing: 0.03em;
                                                                     color: #151536;
                                                                     }
                                                                     .p{
                                                                     font-weight: 300;
                                                                     font-size: 16px;
                                                                     line-height: 24px;
                                                                     text-align: justify;
                                                                     letter-spacing: 0.02em;
                                                                     color: #151536
                                                                     }
                                                                     .p-3{
                                                                     font-weight: 500;
                                                                     font-size: 16px;
                                                                     line-height: 24px;
                                                                     text-align: justify;
                                                                     color: #898989;
                                                                     }
                                                                     .more{
                                                                     font-weight: 600;
                                                                     font-size: 18px;
                                                                     line-height: 25px;
                                                                     text-decoration-line: underline;
                                                                     color: #0A0A0B;
                                                                     text-align: center;
                                                                     display: block;
                                                                     font-family: 'Nunito', sans-serif;
                                                                     }
                                                                  </style>
                                                               </head>
                                                               <body style="background-color: transparent; margin: 0; padding: 0; -webkit-text-size-adjust: none; text-size-adjust: none;">
                                                                  <table border="0" cellpadding="0" cellspacing="0" class="nl-container" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; background-color: transparent; padding: 0 10px;" width="100%">
                                                                     <tbody>
                                                                        <tr>
                                                                           <td>
                                                                              <table border="0" cellpadding="0" cellspacing="0" class="row row-2" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                                                                 <tbody>
                                                                                    <tr>
                                                                                       <td>
                                                                                          <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                                                             role="presentation"
                                                                                             style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-radius: 0; color: #000000; width: 540px;"
                                                                                             width="650">
                                                                                             <tbody style="background-color: #3E6227; padding: 32px 0px 32px 0; display: block;">
                                                                                                <tr>
                                                                                                   <td class="column column-1" style="padding: 0 18px; font-weight: 500; text-align: center; vertical-align: top; border-right: 0px; border-bottom: 0px; border-left: 0px;" width="100%">
                                                                                                      <a href="https://magicshaircare.com/" style="display: inline-block; width: 100px; height: 100px; background-color: #FFFFFF; padding: 15px; border-radius: 50px;">
                                                                                                         <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/logo.png" width="70" height="70" alt="facebook"/>
                                                                                                      </a>
                                                                                                      <h1 style="margin-bottom: 12px; margin-top: 20px; font-size: 30px; line-height: 40px;">"You've received a new order!🌿 Time to process and ship it to the customer."</h1>
                                                                                                      <!-- <a style="padding: 8px 20px; border-radius: 50px; background-color: #FFFFFF; font-size: 18px; color: #3E6227;display: inline-block;" href="https://magicshaircare.com/">visit now</a> -->
                                                                                                   </td>
                                                                                                </tr>
                                                                                             </tbody>
                                                                                          </table>
                                                                                       </td>
                                                                                    </tr>
                                                                                 </tbody>
                                                                              </table>
                                                                              <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-3" role="presentation"
                                                                                 style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                                                                 <tbody>
                                                                                    <tr>
                                                                                       <td>
                                                                                          <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                                                             role="presentation"
                                                                                             style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-radius: 0; color: #000000; width: 540px;"
                                                                                             width="650">
                                                                                             <tbody>
                                                                                                <tr>
                                                                                                   <td class="column column-1"
                                                                                                      style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; font-weight: 400; text-align: left; vertical-align: top; border-top: 0px; border-right: 0px; border-bottom: 0px; border-left: 0px;"
                                                                                                      width="33.333333333333336%">
                                                                                                      <table border="0" cellpadding="0" cellspacing="0" class="heading_block block-2" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                                                                                        <tr>
                                                                                                          <td height="30"></td>
                                                                                                        </tr>
                                                                                                         <tr>
                                                                                                            <td>
                                                                                                               <h2>✨ Order Details</h2>
                                                                                                            </td>
                                                                                                         </tr>
                                                                                                      </table>
                                                                                                      <table border="0" cellpadding="0" cellspacing="0" class="paragraph_block block-3" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; word-break: break-word;" width="100%">
                                                                                                        <tr>
                                                                                                          <td height="7px"></td>
                                                                                                          <td height="7px"></td>
                                                                                                       </tr>
                                                                                                        <tr>
                                                                                                            <td width="25%" style="padding-top: 5px; vertical-align: top;"><b>Order ID :</b></td>
                                                                                                            <td style="padding-top: 5px; padding-left: 15px; font-size: 15px;">${orderId}</td>
                                                                                                         </tr>
                                                                                                         <tr>
                                                                                                            <td width="25%" style="padding-top: 5px; vertical-align: top;"><b>Buyer Name :</b></td>
                                                                                                            <td style="padding-top: 5px; padding-left: 15px; font-size: 15px;">${newAddress.fullname}</td>
                                                                                                         </tr>
                                                                                                         <tr>
                                                                                                            <td width="25%" style="padding-top: 5px; vertical-align: top;"><b>Buyer Address :</b></td>
                                                                                                            <td style="padding-top: 5px; padding-left: 15px; font-size: 15px;">${(newAddress.building && newAddress.building.trim() != '') ? newAddress.building : ''} ${(newAddress.sector && newAddress.sector.trim() != '') ? newAddress.sector : ''} ${(newAddress.land_mark && newAddress.land_mark.trim() != '') ? newAddress.land_mark : ''} ${(newAddress.city && newAddress.city.trim() != '') ? newAddress.city : ''} ${(newAddress.state && newAddress.state.trim() != '') ? newAddress.state : ''} ${(newAddress.country && newAddress.country.trim() != '') ? newAddress.country : ''} ${(newAddress.pincode && newAddress.pincode.trim() != '') ? newAddress.pincode : ''}</td>
                                                                                                        </tr>
                                                                                                         <tr>
                                                                                                            <td width="25%" style="padding-top: 5px; vertical-align: top;"><b>Product Name :</b></td>
                                                                                                            <td style="padding-top: 5px; padding-left: 15px; font-size: 15px;">${productName}</td>
                                                                                                         </tr>
                                                                                                         <tr>
                                                                                                            <td width="25%" style="padding-top: 5px; vertical-align: top;"><b>Quantity :</b></td>
                                                                                                            <td style="padding-top: 5px; padding-left: 15px; font-size: 15px;">${total_quantity}</td>
                                                                                                        </tr>
                                                                                                        <tr>
                                                                                                            <td width="25%" style="padding-top: 5px; vertical-align: top;"><b>Price :</b></td>
                                                                                                            <td style="padding-top: 5px; padding-left: 15px; font-size: 15px;">₹${total_pay}</td>
                                                                                                        </tr>
                                                                                                        <tr>
                                                                                                          <td width="25%" style="padding-top: 5px;"><b>COD/Online :</b></td>
                                                                                                          <td style="padding-top: 5px; padding-left: 15px; font-size: 15px;">${payment_type}</td>
                                                                                                        </tr>
                                                                                                      </table>
                                                                                                   </td>
                                                                                                </tr>
                                                                                             </tbody>
                                                                                          </table>
                                                                                       </td>
                                                                                    </tr>
                                                                                 </tbody>
                                                                              </table>
                                                                              <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-6" role="presentation"
                                                                                 style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                                                                 <tbody>
                                                                                    <tr>
                                                                                       <td>
                                                                                          <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                                                             role="presentation"
                                                                                             style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-radius: 0; color: #000000; width: 540px;"
                                                                                             width="650">
                                                                                             <tbody>
                                                                                                <tr>
                                                                                                   <td class="column column-1"
                                                                                                      width="100%">
                                                                                                      <table border="0" cellpadding="0" cellspacing="0" class="paragraph_block block-2"
                                                                                                         role="presentation"
                                                                                                         style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; word-break: break-word;" width="100%">
                                                                                                         <tr>
                                                                                                            <td style="margin-top: 39px; margin-bottom: 30px;display: block;">
                                                                                                               
                                                                                                               <p style="margin: 0;">Best Regards,</p>
                                                                                                               <p style="margin: 0;">The Magics Hair Care Team</p>
                                                                                                            </td>
                                                                                                         </tr>
                                                                                                      </table>
                                                                                                   </td>
                                                                                                </tr>
                                                                                             </tbody>
                                                                                          </table>
                                                                                       </td>
                                                                                    </tr>
                                                                                 </tbody>
                                                                              </table>
                                                                              <hr style="width: 540px; margin: 0 auto;">
                                                                              <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-11" role="presentation"
                                                                                 style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; background-color: #ffffff;" width="100%">
                                                                                 <tbody>
                                                                                    <tr>
                                                                                       <td>
                                                                                          <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                                                             role="presentation"
                                                                                             style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; color: #000000; width: 540px;" width="650">
                                                                                             <tbody>
                                                                                                <tr>
                                                                                                   <td class="column column-3" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; font-weight: 400; text-align: left; vertical-align: top; border-top: 0px; border-right: 0px; border-bottom: 0px; border-left: 0px;" width="33.333333333333336%">
                                                                                                      <table border="0" cellpadding="0" cellspacing="0" class="social_block block-5" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                                                                                         <tr>
                                                                                                            <td class="pad" style="padding-bottom:50px;padding-left:130px;padding-right:130px;padding-top:30px;text-align:left;">
                                                                                                               <div class="alignment" style="text-align:left;">
                                                                                                                  <table border="0" cellpadding="0" cellspacing="0" class="social-table" role="presentation" width="100%">
                                                                                                                     <tr align="center">
                                                                                                                        <td style="display: inline-block;">
                                                                                                                           <a href="https://www.facebook.com/people/Magics-hair-care/61561881912760/?sk=photos_by" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 8px;" target="_blank">
                                                                                                                              <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/fb.png" width="18" height="18" alt="facebook"/>
                                                                                                                           </a>
                                                                                                                        </td>
                                                                                                                        <td style="display: inline-block; margin: 0 10px;">
                                                                                                                           <a href="https://www.instagram.com/magicscare_official/?hl=en" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                                                                                                              <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/insta.png" width="18" height="18" alt="insta"/>
                                                                                                                           </a>
                                                                                                                        </td>
                                                                                                                        <td style="display: inline-block;">
                                                                                                                           <a href="https://x.com/i/flow/login?redirect_after_login=%2Fmagicshair12" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                                                                                                              <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/twitter.png" width="18" height="18" alt="twitter"/>
                                                                                                                           </a>
                                                                                                                        </td>
                                                                                                                        <td style="display: inline-block; margin: 0 10px;">
                                                                                                                           <a href="https://www.youtube.com/channel/UCOtgwj0uIxmJ7KIMvBZDYRQ" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                                                                                                              <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/youtube.png" width="18" height="18" alt="youtube"/>
                                                                                                                           </a>
                                                                                                                        </td>
                                                                                                                        <td style="display: inline-block;">
                                                                                                                           <a href="https://in.pinterest.com/navyaglobal6/" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                                                                                                              <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/pinterest.png" width="18" height="18" alt="printrest"/>
                                                                                                                           </a>
                                                                                                                        </td>
                                                                                                                     </tr>
                                                                                                                  </table>
                                                                                                               </div>
                                                                                                            </td>
                                                                                                         </tr>
                                                                                                      </table>
                                                                                                   </td>
                                                                                                </tr>
                                                                                             </tbody>
                                                                                          </table>
                                                                                       </td>
                                                                                    </tr>
                                                                                 </tbody>
                                                                              </table>
                                                                           </td>
                                                                        </tr>
                                                                     </tbody>
                                                                  </table>
                                                                  <!-- End -->
                                                               </body>
                                                            </html>
                                                                                                            `;
                                                                                    let data = {
                                                                                       _id: newOrder._id,
                                                                                       orderId: orderId,
                                                                                       deliverAt: deliverAt
                                                                                    };
                                                                                    let mailTransporter = nodemailer.createTransport({
                                                                                       service: 'gmail',
                                                                                       auth: {
                                                                                          user: process.env.EMAIL,
                                                                                          pass: process.env.PASSWORD
                                                                                       }
                                                                                    });
                                                                                    let mailDetails = {
                                                                                       from: process.env.EMAIL,
                                                                                       to: process.env.ORDER_NOTIFICATION_EMAIL,
                                                                                       subject: "You've received a new order!🌿 Time to process and ship it to the customer.",
                                                                                       html: orderhtml
                                                                                    };
                                                                                    mailTransporter.sendMail(mailDetails, function (error, data) {
                                                                                       let usermailDetails = {
                                                                                          from: process.env.EMAIL,
                                                                                          to: newUser.email,
                                                                                          subject: 'Your Magics Hair Care Order has been placed successfully!',
                                                                                          html: html
                                                                                       };
                                                                                       mailTransporter.sendMail(usermailDetails, function (error, data) {
                                                                                          let order_mailDetails = {
                                                                                             from: process.env.EMAIL,
                                                                                             to: process.env.ORDER_NOTIFICATION_EMAIL2,
                                                                                             subject: "You've received a new order!🌿 Time to process and ship it to the customer.",
                                                                                             html: orderhtml
                                                                                          };
                                                                                          mailTransporter.sendMail(order_mailDetails, function (error, data) {
                                                                                             return responseManager.onSuccess('Order placed successfully...', newOrder, res);
                                                                                          });
                                                                                       });
                                                                                    });
                                                                                 });
                                                                              })().catch((error) => {
                                                                                 return responseManager.onError(error, res);
                                                                              });
                                                                           });
                                                                        } else {
                                                                           let addressObj = {
                                                                              addresstype: addressdetails.addresstype,
                                                                              fullname: addressdetails.fullname,
                                                                              country_code: addressdetails.country_code,
                                                                              mobile: addressdetails.mobile,
                                                                              country_wise_contact: (addressdetails.country_wise_contact) ? addressdetails.country_wise_contact : {},
                                                                              alternate_country_code: addressdetails.alternate_country_code,
                                                                              alternate_phone: (addressdetails.alternate_phone && addressdetails.alternate_phone.trim() != '' && addressdetails.alternate_phone != null) ? addressdetails.alternate_phone : '',
                                                                              alternate_country_wise_contact: (addressdetails.alternate_country_wise_contact && Object.keys(addressdetails.alternate_country_wise_contact).length > 0) ? addressdetails.alternate_country_wise_contact : {},
                                                                              building: addressdetails.building,
                                                                              sector: (addressdetails.sector) ? addressdetails.sector : '',
                                                                              land_mark: (addressdetails.land_mark) ? addressdetails.land_mark : '',
                                                                              pincode: addressdetails.pincode.toString(),
                                                                              city: addressdetails.city,
                                                                              state: addressdetails.state,
                                                                              country: addressdetails.country,
                                                                              select: false,
                                                                              createBy: new mongoose.Types.ObjectId(checkExist._id)
                                                                           };
                                                                           let newAddress = await primary.model(constants.MODELS.address, addressModel).create(addressObj);
                                                                           let finalvariantDetails = [];
                                                                           let stockDetails = [];
                                                                           let total_quantity = 0;
                                                                           let total_price = 0.0;
                                                                           let total_gross_amount = 0.0;
                                                                           let total_discount_amount = 0.0;
                                                                           let total_pscoupon_discount = 0.0;
                                                                           let productName = "";
                                                                           let shippingfee = 0;
                                                                           async.forEachSeries(variants, (variant, next_variant) => {
                                                                              (async () => {
                                                                                 let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(variant._id).populate({ path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: 'en_product_name is_free' }).lean();
                                                                                 if (variantData && variantData != null) {
                                                                                    if (shippingfee == 0 && payment_type == 'cod' && variantData.productId.is_free == false) {
                                                                                       shippingfee = process.env.Shipping_Price;
                                                                                    }
                                                                                    productName += variantData.productId.en_product_name;
                                                                                    let quantity = parseInt(variant.quantity);
                                                                                    let psdiscount = parseFloat(variant.coupondiscount);
                                                                                    let totalPrice = parseFloat(parseFloat(parseFloat(variantData.usd_price) * parseFloat(quantity)).toFixed(2));
                                                                                    let discount_per = 0;
                                                                                    let discount_amount = 0.0;
                                                                                    if (variantData.discount_type === 'percentage') {
                                                                                       discount_per = parseFloat(variantData.discount_usd_per);
                                                                                       discount_amount = parseFloat(parseFloat(parseFloat(parseFloat(totalPrice) * parseFloat(discount_per)) / 100).toFixed(2));
                                                                                    } else if (variantData.discount_type === 'amount') {
                                                                                       discount_amount = parseFloat(parseFloat(variantData.discount_usd_amount * quantity).toFixed(2));
                                                                                       let discountPer = parseFloat(parseFloat(parseFloat(parseFloat(parseFloat(parseFloat(discount_amount).toFixed(2)) / parseFloat(parseFloat(totalPrice).toFixed(2))).toFixed(2)) * 100).toFixed(2));
                                                                                       discount_per = parseFloat(discountPer);
                                                                                    }
                                                                                    let gross_amount = parseFloat(parseFloat(parseFloat(totalPrice) - parseFloat(discount_amount)).toFixed(2));
                                                                                    let discounted_amount = parseFloat(parseFloat(parseFloat(gross_amount) - parseFloat(psdiscount)).toFixed(2));
                                                                                    // let sgst = parseFloat(parseFloat(parseFloat(gross_amount * 9) / 100).toFixed(2));
                                                                                    // let cgst = parseFloat(parseFloat(parseFloat(gross_amount * 9) / 100).toFixed(2));
                                                                                    // let gst = parseFloat(parseFloat(parseFloat(sgst) + parseFloat(cgst)).toFixed(2));
                                                                                    // let price_withtax = parseFloat(parseFloat(parseFloat(gross_amount) + parseFloat(gst)).toFixed(2));
                                                                                    total_quantity += quantity;
                                                                                    total_price += totalPrice;
                                                                                    // total_sgst += sgst;
                                                                                    // total_cgst += cgst;
                                                                                    // total_gst += gst;
                                                                                    total_gross_amount += gross_amount;
                                                                                    total_discount_amount += discount_amount;
                                                                                    total_pscoupon_discount += psdiscount;
                                                                                    // total_price_withtax += price_withtax;
                                                                                    let obj = {
                                                                                       variantId: new mongoose.Types.ObjectId(variantData._id),
                                                                                       quantity: quantity,
                                                                                       price: totalPrice,
                                                                                       // sgst: sgst,
                                                                                       // cgst: cgst,
                                                                                       // gst: gst,
                                                                                       gross_amount: gross_amount,
                                                                                       discount_per: discount_per,
                                                                                       discount_amount: discount_amount,
                                                                                       ps_code: (variant.code && variant.code.trim() != '') ? variant.code : '',
                                                                                       ps_coupon_discount: (variant.coupondiscount) ? variant.coupondiscount : 0,
                                                                                       discounted_amount: discounted_amount
                                                                                       // price_withtax: price_withtax
                                                                                    };
                                                                                    finalvariantDetails.push(obj);
                                                                                    if (variant.code && variant.code.trim() != '') {
                                                                                       let pscouponData = await primary.model(constants.MODELS.productcoupons, productcouponModel).findOne({ coupon_code: variant.code }).lean();
                                                                                       await primary.model(constants.MODELS.productcoupons, productcouponModel).findByIdAndUpdate(pscouponData._id, { usecouponcount: parseInt(parseInt(pscouponData.usecouponcount) + 1) });
                                                                                    }
                                                                                    let stockUpdateObj = {
                                                                                       _id: new mongoose.Types.ObjectId(variantData._id),
                                                                                       quantity: quantity
                                                                                    };
                                                                                    stockDetails.push(stockUpdateObj);
                                                                                    next_variant();
                                                                                 } else {
                                                                                    return responseManager.badrequest({ message: 'Invalid variant id...!' }, res);
                                                                                 }
                                                                              })().catch((error) => {
                                                                                 return responseManager.onError(error, res);
                                                                              });
                                                                           }, () => {
                                                                              (async () => {
                                                                                 // coupon change start....
                                                                                 let coupon_discount = 0.0;
                                                                                 let total_pay = parseFloat(parseFloat(parseFloat(total_gross_amount) - parseFloat(total_pscoupon_discount)).toFixed(2));
                                                                                 if (code && code != null && code != '') {
                                                                                    let couponData = await primary.model(constants.MODELS.coupon, couponModel).findOne({ coupon_code: code }).lean();
                                                                                    if (couponData.discount_type === 'amount') {
                                                                                       coupon_discount = couponData.discount;
                                                                                       total_pay = parseFloat(parseFloat(parseFloat(total_pay) - parseFloat(coupon_discount)).toFixed(2));
                                                                                    } else if (couponData.discount_type === 'percentage') {
                                                                                       coupon_discount = parseFloat(parseFloat(parseFloat(parseFloat(total_pay) * parseFloat(couponData.discount)) / 100).toFixed(2));
                                                                                       total_pay = parseFloat(parseFloat(parseFloat(total_pay) - parseFloat(coupon_discount)).toFixed(2));
                                                                                    }
                                                                                    await primary.model(constants.MODELS.coupon, couponModel).findByIdAndUpdate(couponData._id, { usecouponcount: parseInt(parseInt(couponData.usecouponcount) + 1) });
                                                                                 }
                                                                                 total_pay = parseFloat(parseFloat(total_pay) + parseFloat(shippingfee));
                                                                                 let total_gst = parseFloat(parseFloat(parseFloat(total_pay * 12) / 100).toFixed(2));
                                                                                 //coupon change end....
                                                                                 let orderNo = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments());
                                                                                 let orderId = helper.generateOrderId(orderNo + 1);
                                                                                 let orderAt = new Date();
                                                                                 let orderAt_timestamp = parseInt(Date.now() + 19800000);
                                                                                 let { deliverAt, deliver_timestamp } = addWorkingDays(orderAt_timestamp);
                                                                                 let formatedeliverAt = new Date(deliverAt).getDate() + "/" + (new Date(deliverAt).getMonth() + 1) + "/" + new Date(deliverAt).getFullYear();
                                                                                 let neworderObj = {
                                                                                    orderId: orderId,
                                                                                    currency: 'USD',
                                                                                    variants: finalvariantDetails,
                                                                                    addressId: new mongoose.Types.ObjectId(newAddress._id),
                                                                                    fullfill_status: 'pending',
                                                                                    financial_status: (payment_type === 'cod') ? 'cod' : 'paid',
                                                                                    paymentId: (payment_type === 'cod') ? '' : paymentid,
                                                                                    payment_type: (payment_type.trim() != '') ? payment_type : '',
                                                                                    total_quantity: parseInt(total_quantity),
                                                                                    total_price: parseFloat(parseFloat(total_price).toFixed(2)),
                                                                                    // total_sgst: parseFloat(parseFloat(total_sgst).toFixed(2)),
                                                                                    // total_cgst: parseFloat(parseFloat(total_cgst).toFixed(2)),
                                                                                    // total_gst: parseFloat(parseFloat(total_gst).toFixed(2)),
                                                                                    total_gross_amount: parseFloat(parseFloat(total_gross_amount).toFixed(2)),
                                                                                    total_discount_amount: parseFloat(parseFloat(total_discount_amount).toFixed(2)),
                                                                                    // total_price_withtax: parseFloat(parseFloat(total_price_withtax).toFixed(2)),
                                                                                    total_pscoupon_discount: parseFloat(parseFloat(total_pscoupon_discount).toFixed(2)),
                                                                                    use_coupon_code: (code && code != null && code != undefined && code != '') ? code : '',
                                                                                    coupon_discount: parseFloat(parseFloat(coupon_discount).toFixed(2)),
                                                                                    shippingfee: parseFloat(parseFloat(shippingfee).toFixed(2)),
                                                                                    total_gst: parseFloat(parseFloat(total_gst).toFixed(2)),
                                                                                    total_pay: parseFloat(parseFloat(total_pay).toFixed(2)),
                                                                                    order_from: order_from,
                                                                                    orderAt: orderAt,
                                                                                    orderAtTimestamp: orderAt_timestamp,
                                                                                    deliverAt: deliverAt,
                                                                                    deliverAtTimestamp: deliver_timestamp,
                                                                                    razorpay_orderid: (razorpay_orderid && razorpay_orderid.trim() != '' && razorpay_orderid != null) ? razorpay_orderid : '',
                                                                                    razorpay_signature: (razorpay_signature && razorpay_signature.trim() != '' && razorpay_signature != null) ? razorpay_signature : '',
                                                                                    createBy: new mongoose.Types.ObjectId(checkExist._id)
                                                                                 };
                                                                                 let newOrder = await primary.model(constants.MODELS.order, orderModel).create(neworderObj);
                                                                                 async.forEachSeries(stockDetails, (updatevariant, next_updatevariant) => {
                                                                                    (async () => {
                                                                                       let variant = await primary.model(constants.MODELS.variant, variantModel).findById(updatevariant._id).lean();
                                                                                       let updatedStock = parseInt(parseInt(variant.stock) - parseInt(updatevariant.quantity));
                                                                                       let updatedorderCount = parseInt(variant.orderCount + 1);
                                                                                       let update = await primary.model(constants.MODELS.variant, variantModel).findByIdAndUpdate(variant._id, { stock: updatedStock, orderCount: updatedorderCount });
                                                                                       let cartData = await primary.model(constants.MODELS.cart, cartModel).findOne({ createBy: new mongoose.Types.ObjectId(checkExist._id) }).lean();
                                                                                       if (cartData && cartData != null && cartData.cartItem.length > 0) {
                                                                                          await primary.model(constants.MODELS.cart, cartModel).findByIdAndDelete(cartData._id);
                                                                                       }
                                                                                       //trending product change start...
                                                                                       // let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(updatevariant._id).lean();
                                                                                       // let updatedorderCount = parseInt(variantData.orderCount + 1);
                                                                                       // let updateProductOrderCount = await primary.model(constants.MODELS.variant, variantModel).findByIdAndUpdate(updatevariant._id, { orderCount: updatedorderCount });
                                                                                       //trending product change done...
                                                                                       next_updatevariant();
                                                                                    })().catch((error) => {
                                                                                       return responseManager.onError(error, res);
                                                                                    });
                                                                                 }, () => {
                                                                                    let html = `
                                                                                                            <!DOCTYPE html>
                                                            <html lang="en">
                                                               <head>
                                                                  <title>Confirm Order</title>
                                                                  <meta content="text/html; charset=utf-8" http-equiv="Content-Type" />
                                                                  <meta content="width=device-width, initial-scale=1.0" name="viewport" />
                                                                  <link rel="preconnect" href="https://fonts.googleapis.com">
                                                                  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
                                                                  <link href="https://fonts.googleapis.com/css2?family=Open+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,300;1,400;1,500;1,600;1,700;1,800&family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap" rel="stylesheet">
                                                                  <link rel="preconnect" href="https://fonts.googleapis.com">
                                                                  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
                                                                  <link href="https://fonts.googleapis.com/css2?family=Nunito:ital,wght@0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;0,1000;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900;1,1000&family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap" rel="stylesheet">
                                                                  <style>
                                                                     * {
                                                                     box-sizing: border-box;
                                                                     }
                                                                     body {
                                                                     margin: 0;
                                                                     padding: 0;
                                                                     font-family: 'Poppins', sans-serif;
                                                                     }
                                                                     h1{
                                                                     font-style: normal;
                                                                     font-weight: 500;
                                                                     font-size: 32px;
                                                                     line-height: 46px;
                                                                     color: #FFFFFF;
                                                                     }
                                                                     h2{
                                                                     font-weight: 700;
                                                                     font-size: 18.5px;
                                                                     line-height: 28px;
                                                                     letter-spacing: 0.02em;
                                                                     color: #151536;
                                                                     margin: 0;
                                                                     }
                                                                     h3{
                                                                     font-weight: 500;
                                                                     font-size: 17px;
                                                                     line-height: 26px;
                                                                     text-align: justify;
                                                                     letter-spacing: -0.01em;
                                                                     color: #000000;
                                                                     }
                                                                     ul {
                                                                     padding: 0;
                                                                     list-style: none;
                                                                     margin: 0;
                                                                     }
                                                                     ul li{
                                                                     font-weight: 500;
                                                                     font-size: 18px;
                                                                     line-height: 27px;
                                                                     text-align: justify;
                                                                     letter-spacing: 0.02em;
                                                                     color: #151536;
                                                                     display: flex;
                                                                     align-items: center;
                                                                     }
                                                                     span.dots {
                                                                     width: 10px;
                                                                     height: 10px;
                                                                     background-color: #3E6227;
                                                                     display: block;
                                                                     border-radius: 50%;
                                                                     margin-right: 10px;
                                                                     }
                                                                     a{
                                                                     color: #3271DB;
                                                                     text-decoration: none;
                                                                     }
                                                                     p{
                                                                     font-weight: 500;
                                                                     font-size: 18px;
                                                                     line-height: 29px;
                                                                     text-align: justify;
                                                                     letter-spacing: 0.03em;
                                                                     color: #151536;
                                                                     }
                                                                     .p{
                                                                     font-weight: 300;
                                                                     font-size: 16px;
                                                                     line-height: 24px;
                                                                     text-align: justify;
                                                                     letter-spacing: 0.02em;
                                                                     color: #151536
                                                                     }
                                                                     .p-3{
                                                                     font-weight: 500;
                                                                     font-size: 16px;
                                                                     line-height: 24px;
                                                                     text-align: justify;
                                                                     color: #898989;
                                                                     }
                                                                     .more{
                                                                     font-weight: 600;
                                                                     font-size: 18px;
                                                                     line-height: 25px;
                                                                     text-decoration-line: underline;
                                                                     color: #0A0A0B;
                                                                     text-align: center;
                                                                     display: block;
                                                                     font-family: 'Nunito', sans-serif;
                                                                     }
                                                                  </style>
                                                               </head>
                                                               <body style="background-color: transparent; margin: 0; padding: 0; -webkit-text-size-adjust: none; text-size-adjust: none;">
                                                                  <table border="0" cellpadding="0" cellspacing="0" class="nl-container" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; background-color: transparent; padding: 0 10px;" width="100%">
                                                                     <tbody>
                                                                        <tr>
                                                                           <td>
                                                                              <table border="0" cellpadding="0" cellspacing="0" class="row row-2" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                                                                 <tbody>
                                                                                    <tr>
                                                                                       <td>
                                                                                          <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                                                             role="presentation"
                                                                                             style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-radius: 0; color: #000000; width: 540px;"
                                                                                             width="650">
                                                                                             <tbody style="background-color: #C9DEBA; background-blend-mode: lighten; background-image:url(https://magicshaircare.com/assets/images/tree_bg.webp); background-size:cover; background-position:center top;">
                                                                                                <tr>
                                                                                                   <td class="column column-1" style="padding: 15px 18px; text-align: center;">
                                                                                                      <a href="https://magicshaircare.com/" style="display: inline-block; width: 100px; height: 100px; background-color: #FFFFFF; padding: 15px; border-radius: 50px;">
                                                                                                         <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/logo.png" width="70" height="70" alt="facebook"/>
                                                                                                      </a>
                                                                                                   </td>
                                                                                                </tr>
                                                                                             </tbody>
                                                                                          </table>
                                                                                       </td>
                                                                                    </tr>
                                                                                 </tbody>
                                                                              </table>
                                                                              <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-2" role="presentation"
                                                                                 style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                                                                 <tbody>
                                                                                    <tr>
                                                                                       <td>
                                                                                          <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                                                             role="presentation"
                                                                                             style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-radius: 0; color: #000000; width: 540px;"
                                                                                             width="650">
                                                                                             <tbody>
                                                                                                <tr>
                                                                                                   <td style="text-align: center;" width="100%">
                                                                                                      <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/Successful+purchase-bro.png" style="max-width: 70%; margin-top: -30px;" alt="conform_order"/>
                                                                                                      <h1 style="text-align: left; margin-bottom: 12px; margin-top: -50px; color: #3E6227; font-weight: 700;">Your Magics Hair Care Order is Confirmed!</h1>
                                                                                                      <p style="color: #000; margin-bottom: 7px; margin-top: 30px;">Hey, ${(newAddress.fullname && newAddress.fullname.trim() != '') ? newAddress.fullname : ''}</p>
                                                                                                      <p style="margin-top: 0;">Thank you for your purchase of Magics Hair Care! Your order is confirmed and on its way to bring the magic of Ayurveda to your hair care routine.</p>
                                                                                                   </td>
                                                                                                </tr>
                                                                                             </tbody>
                                                                                          </table>
                                                                                       </td>
                                                                                    </tr>
                                                                                 </tbody>
                                                                              </table>
                                                                              <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-5" role="presentation"
                                                                                 style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; background-size: auto;"
                                                                                 width="100%">
                                                                                 <tbody>
                                                                                    <tr>
                                                                                       <td>
                                                                                          <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                                                             role="presentation"
                                                                                             style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; background-size: auto; border-radius: 0; color: #000000; width: 540px; margin-top: 30px;"
                                                                                             width="650">
                                                                                             <tbody>
                                                                                                <tr>
                                                                                                   <td class="column column-1"
                                                                                                      style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; font-weight: 400; text-align: left; vertical-align: top; border-top: 0px; border-right: 0px; border-bottom: 0px; border-left: 0px;"
                                                                                                      width="50%">
                                                            
                                                                                                      <table border="0" cellpadding="0" cellspacing="0" class="paragraph_block block-3"
                                                                                                         role="presentation"
                                                                                                         style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; word-break: break-word;" width="100%">
                                                                                                         <tr>
                                                                                                            <td class="column column-1"
                                                                                                               style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; font-weight: 400; text-align: left; vertical-align: top; border-top: 0px; border-right: 0px; border-bottom: 0px; border-left: 0px;">
                                                                                                               <table border="0" cellpadding="0" cellspacing="0" class="heading_block block-2" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;">
                                                                                                                  <tr>
                                                                                                                     <td>
                                                                                                                        <h2>🛍️ Order Details:</h2>
                                                                                                                     </td>
                                                                                                                  </tr>
                                                                                                               </table>
                                                                                                               <table border="0" cellpadding="0" cellspacing="0" class="paragraph_block block-3"
                                                                                                                  role="presentation"
                                                                                                                  style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; word-break: break-word;">
                                                                                                                  <tr>
                                                                                                                     <td class="pad">
                                                                                                                        <ul style="margin-top: 15px;">
                                                                                                                           <li style="padding-bottom: 7px;">
                                                                                                                              <span style="width: 200px; font-size: 16px;">Product(s):</span>
                                                                                                                              <span style="font-weight: 700; color: #3E6227;">${productName}</span>
                                                                                                                           </li>
                                                                                                                           <li style="padding-bottom: 7px;">
                                                                                                                              <span style="width: 200px; font-size: 16px;">Order Number: </span>
                                                                                                                              <span style="font-weight: 700; color: #3E6227;">${orderId}</span>
                                                                                                                           </li>
                                                                                                                           <li style="padding-bottom: 7px;">
                                                                                                                              <span style="width: 200px; font-size: 16px;">Estimated Delivery: </span>
                                                                                                                              <span style="font-weight: 700; color: #3E6227;">${formatedeliverAt} </span>
                                                                                                                           </li>
                                                                                                                        </ul>
                                                                                                                     </td>
                                                                                                                  </tr>
                                                                                                               </table>
                                                                                                            </td>
                                                                                                         </tr>
                                                                                                      </table>
                                                                                                   </td>
                                                                                                </tr>
                                                                                             </tbody>
                                                                                          </table>
                                                                                       </td>
                                                                                    </tr>
                                                                                 </tbody>
                                                                              </table>
                                                                              <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-6" role="presentation"
                                                                                 style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                                                                 <tbody>
                                                                                    <tr>
                                                                                       <td>
                                                                                          <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                                                             role="presentation"
                                                                                             style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-radius: 0; color: #000000; width: 540px;"
                                                                                             width="650">
                                                                                             <tbody>
                                                                                                <tr>
                                                                                                   <td class="column column-1"
                                                                                                      width="100%">
                                                                                                      <table border="0" cellpadding="0" cellspacing="0" class="paragraph_block block-2"
                                                                                                         role="presentation"
                                                                                                         style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; word-break: break-word;" width="100%">
                                                                                                         <tr>
                                                                                                            <td style="margin-top: 20px; margin-bottom: 30px;display: block;">
                                                                                                               <p style="margin: 0; margin-bottom: 5px; font-size: 16px;line-height: 24px;">If you have any questions or need assistance, feel free to reach out to us at <b style="color: #3E6227;">info@magicshaircare.com</b></p>
                                                                                                               <p style="margin: 0; margin-bottom: 15px; font-size: 16px;line-height: 24px;">We can’t wait for you to experience the magic!</p>
                                                                                                               
                                                                                                               <p style="margin: 0;">Best Regards,</p>
                                                                                                               <p style="margin: 0;">The Magics Hair Care Team</p>
                                                                                                            </td>
                                                                                                         </tr>
                                                                                                      </table>
                                                                                                   </td>
                                                                                                </tr>
                                                                                             </tbody>
                                                                                          </table>
                                                                                       </td>
                                                                                    </tr>
                                                                                 </tbody>
                                                                              </table>
                                                                              <hr style="width: 540px; margin: 0 auto;">
                                                                              <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-11" role="presentation"
                                                                                 style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; background-color: #ffffff;" width="100%">
                                                                                 <tbody>
                                                                                    <tr>
                                                                                       <td>
                                                                                          <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                                                             role="presentation"
                                                                                             style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; color: #000000; width: 540px;" width="650">
                                                                                             <tbody>
                                                                                                <tr>
                                                                                                   <td class="column column-3" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; font-weight: 400; text-align: left; vertical-align: top; border-top: 0px; border-right: 0px; border-bottom: 0px; border-left: 0px;" width="33.333333333333336%">
                                                                                                      <table border="0" cellpadding="0" cellspacing="0" class="social_block block-5" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                                                                                         <tr>
                                                                                                            <td class="pad" style="padding-bottom:50px;padding-left:130px;padding-right:130px;padding-top:30px;text-align:left;">
                                                                                                               <div class="alignment" style="text-align:left;">
                                                                                                                  <table border="0" cellpadding="0" cellspacing="0" class="social-table" role="presentation" width="100%">
                                                                                                                     <tr align="center">
                                                                                                                        <td style="display: inline-block;">
                                                                                                                           <a href="https://www.facebook.com/people/Magics-hair-care/61561881912760/?sk=photos_by" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 8px;" target="_blank">
                                                                                                                              <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/fb.png" width="18" height="18" alt="facebook"/>
                                                                                                                           </a>
                                                                                                                        </td>
                                                                                                                        <td style="display: inline-block; margin: 0 10px;">
                                                                                                                           <a href="https://www.instagram.com/magicscare_official/?hl=en" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                                                                                                              <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/insta.png" width="18" height="18" alt="insta"/>
                                                                                                                           </a>
                                                                                                                        </td>
                                                                                                                        <td style="display: inline-block;">
                                                                                                                           <a href="https://x.com/i/flow/login?redirect_after_login=%2Fmagicshair12" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                                                                                                              <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/twitter.png" width="18" height="18" alt="twitter"/>
                                                                                                                           </a>
                                                                                                                        </td>
                                                                                                                        <td style="display: inline-block; margin: 0 10px;">
                                                                                                                           <a href="https://www.youtube.com/channel/UCOtgwj0uIxmJ7KIMvBZDYRQ" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                                                                                                              <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/youtube.png" width="18" height="18" alt="youtube"/>
                                                                                                                           </a>
                                                                                                                        </td>
                                                                                                                        <td style="display: inline-block;">
                                                                                                                           <a href="https://in.pinterest.com/navyaglobal6/" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                                                                                                              <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/pinterest.png" width="18" height="18" alt="printrest"/>
                                                                                                                           </a>
                                                                                                                        </td>
                                                                                                                     </tr>
                                                                                                                  </table>
                                                                                                               </div>
                                                                                                            </td>
                                                                                                         </tr>
                                                                                                      </table>
                                                                                                   </td>
                                                                                                </tr>
                                                                                             </tbody>
                                                                                          </table>
                                                                                       </td>
                                                                                    </tr>
                                                                                 </tbody>
                                                                              </table>
                                                                           </td>
                                                                        </tr>
                                                                     </tbody>
                                                                  </table>
                                                                  <!-- End -->
                                                               </body>
                                                            </html>
                                                                                                            `
                                                                                    let orderhtml = `
                                                                                                            <!DOCTYPE html>
                                                            <html lang="en">
                                                               <head>
                                                                  <title>Order succsess</title>
                                                                  <meta content="text/html; charset=utf-8" http-equiv="Content-Type" />
                                                                  <meta content="width=device-width, initial-scale=1.0" name="viewport" />
                                                                  <link rel="preconnect" href="https://fonts.googleapis.com">
                                                                  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
                                                                  <link href="https://fonts.googleapis.com/css2?family=Open+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,300;1,400;1,500;1,600;1,700;1,800&family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap" rel="stylesheet">
                                                                  <link rel="preconnect" href="https://fonts.googleapis.com">
                                                                  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
                                                                  <link href="https://fonts.googleapis.com/css2?family=Nunito:ital,wght@0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;0,1000;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900;1,1000&family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap" rel="stylesheet">
                                                                  <style>
                                                                     * {
                                                                     box-sizing: border-box;
                                                                     }
                                                                     body {
                                                                     margin: 0;
                                                                     padding: 0;
                                                                     font-family: 'Poppins', sans-serif;
                                                                     }
                                                                     h1{
                                                                     font-style: normal;
                                                                     font-weight: 500;
                                                                     font-size: 38px;
                                                                     line-height: 52px;
                                                                     color: #FFFFFF;
                                                                     }
                                                                     h2{
                                                                     font-weight: 700;
                                                                     font-size: 18.5px;
                                                                     line-height: 28px;
                                                                     letter-spacing: 0.02em;
                                                                     color: #151536;
                                                                     margin: 0;
                                                                     }
                                                                     h3{
                                                                     font-weight: 500;
                                                                     font-size: 17px;
                                                                     line-height: 26px;
                                                                     text-align: justify;
                                                                     letter-spacing: -0.01em;
                                                                     color: #000000;
                                                                     }
                                                                     ul {
                                                                     padding: 0;
                                                                     list-style: none;
                                                                     margin: 0;
                                                                     }
                                                                     ul li{
                                                                     font-weight: 500;
                                                                     font-size: 18px;
                                                                     line-height: 27px;
                                                                     text-align: justify;
                                                                     letter-spacing: 0.02em;
                                                                     color: #151536;
                                                                     display: flex;
                                                                     align-items: center;
                                                                     }
                                                                     span.dots {
                                                                     width: 10px;
                                                                     height: 10px;
                                                                     background-color: #3E6227;
                                                                     display: block;
                                                                     border-radius: 50%;
                                                                     margin-right: 10px;
                                                                     }
                                                                     a{
                                                                     color: #3271DB;
                                                                     text-decoration: none;
                                                                     }
                                                                     p{
                                                                     font-weight: 500;
                                                                     font-size: 18px;
                                                                     line-height: 29px;
                                                                     text-align: justify;
                                                                     letter-spacing: 0.03em;
                                                                     color: #151536;
                                                                     }
                                                                     .p{
                                                                     font-weight: 300;
                                                                     font-size: 16px;
                                                                     line-height: 24px;
                                                                     text-align: justify;
                                                                     letter-spacing: 0.02em;
                                                                     color: #151536
                                                                     }
                                                                     .p-3{
                                                                     font-weight: 500;
                                                                     font-size: 16px;
                                                                     line-height: 24px;
                                                                     text-align: justify;
                                                                     color: #898989;
                                                                     }
                                                                     .more{
                                                                     font-weight: 600;
                                                                     font-size: 18px;
                                                                     line-height: 25px;
                                                                     text-decoration-line: underline;
                                                                     color: #0A0A0B;
                                                                     text-align: center;
                                                                     display: block;
                                                                     font-family: 'Nunito', sans-serif;
                                                                     }
                                                                  </style>
                                                               </head>
                                                               <body style="background-color: transparent; margin: 0; padding: 0; -webkit-text-size-adjust: none; text-size-adjust: none;">
                                                                  <table border="0" cellpadding="0" cellspacing="0" class="nl-container" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; background-color: transparent; padding: 0 10px;" width="100%">
                                                                     <tbody>
                                                                        <tr>
                                                                           <td>
                                                                              <table border="0" cellpadding="0" cellspacing="0" class="row row-2" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                                                                 <tbody>
                                                                                    <tr>
                                                                                       <td>
                                                                                          <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                                                             role="presentation"
                                                                                             style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-radius: 0; color: #000000; width: 540px;"
                                                                                             width="650">
                                                                                             <tbody style="background-color: #3E6227; padding: 32px 0px 32px 0; display: block;">
                                                                                                <tr>
                                                                                                   <td class="column column-1" style="padding: 0 18px; font-weight: 500; text-align: center; vertical-align: top; border-right: 0px; border-bottom: 0px; border-left: 0px;" width="100%">
                                                                                                      <a href="https://magicshaircare.com/" style="display: inline-block; width: 100px; height: 100px; background-color: #FFFFFF; padding: 15px; border-radius: 50px;">
                                                                                                         <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/logo.png" width="70" height="70" alt="facebook"/>
                                                                                                      </a>
                                                                                                      <h1 style="margin-bottom: 12px; margin-top: 20px; font-size: 30px; line-height: 40px;">"You've received a new order!🌿 Time to process and ship it to the customer."</h1>
                                                                                                      <!-- <a style="padding: 8px 20px; border-radius: 50px; background-color: #FFFFFF; font-size: 18px; color: #3E6227;display: inline-block;" href="https://magicshaircare.com/">visit now</a> -->
                                                                                                   </td>
                                                                                                </tr>
                                                                                             </tbody>
                                                                                          </table>
                                                                                       </td>
                                                                                    </tr>
                                                                                 </tbody>
                                                                              </table>
                                                                              <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-3" role="presentation"
                                                                                 style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                                                                 <tbody>
                                                                                    <tr>
                                                                                       <td>
                                                                                          <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                                                             role="presentation"
                                                                                             style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-radius: 0; color: #000000; width: 540px;"
                                                                                             width="650">
                                                                                             <tbody>
                                                                                                <tr>
                                                                                                   <td class="column column-1"
                                                                                                      style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; font-weight: 400; text-align: left; vertical-align: top; border-top: 0px; border-right: 0px; border-bottom: 0px; border-left: 0px;"
                                                                                                      width="33.333333333333336%">
                                                                                                      <table border="0" cellpadding="0" cellspacing="0" class="heading_block block-2" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                                                                                        <tr>
                                                                                                          <td height="30"></td>
                                                                                                        </tr>
                                                                                                         <tr>
                                                                                                            <td>
                                                                                                               <h2>✨ Order Details</h2>
                                                                                                            </td>
                                                                                                         </tr>
                                                                                                      </table>
                                                                                                      <table border="0" cellpadding="0" cellspacing="0" class="paragraph_block block-3" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; word-break: break-word;" width="100%">
                                                                                                        <tr>
                                                                                                          <td height="7px"></td>
                                                                                                          <td height="7px"></td>
                                                                                                       </tr>
                                                                                                        <tr>
                                                                                                            <td width="25%" style="padding-top: 5px; vertical-align: top;"><b>Order ID :</b></td>
                                                                                                            <td style="padding-top: 5px; padding-left: 15px; font-size: 15px;">${orderId}</td>
                                                                                                         </tr>
                                                                                                         <tr>
                                                                                                            <td width="25%" style="padding-top: 5px; vertical-align: top;"><b>Buyer Name :</b></td>
                                                                                                            <td style="padding-top: 5px; padding-left: 15px; font-size: 15px;">${newAddress.fullname}</td>
                                                                                                         </tr>
                                                                                                         <tr>
                                                                                                            <td width="25%" style="padding-top: 5px; vertical-align: top;"><b>Buyer Address :</b></td>
                                                                                                            <td style="padding-top: 5px; padding-left: 15px; font-size: 15px;">${(newAddress.building && newAddress.building.trim() != '') ? newAddress.building : ''} ${(newAddress.sector && newAddress.sector.trim() != '') ? newAddress.sector : ''} ${(newAddress.land_mark && newAddress.land_mark.trim() != '') ? newAddress.land_mark : ''} ${(newAddress.city && newAddress.city.trim() != '') ? newAddress.city : ''} ${(newAddress.state && newAddress.state.trim() != '') ? newAddress.state : ''} ${(newAddress.country && newAddress.country.trim() != '') ? newAddress.country : ''} ${(newAddress.pincode && newAddress.pincode.trim() != '') ? newAddress.pincode : ''}</td>
                                                                                                        </tr>
                                                                                                         <tr>
                                                                                                            <td width="25%" style="padding-top: 5px; vertical-align: top;"><b>Product Name :</b></td>
                                                                                                            <td style="padding-top: 5px; padding-left: 15px; font-size: 15px;">${productName}</td>
                                                                                                         </tr>
                                                                                                         <tr>
                                                                                                            <td width="25%" style="padding-top: 5px; vertical-align: top;"><b>Quantity :</b></td>
                                                                                                            <td style="padding-top: 5px; padding-left: 15px; font-size: 15px;">${total_quantity}</td>
                                                                                                        </tr>
                                                                                                        <tr>
                                                                                                            <td width="25%" style="padding-top: 5px; vertical-align: top;"><b>Price :</b></td>
                                                                                                            <td style="padding-top: 5px; padding-left: 15px; font-size: 15px;">₹${total_pay}</td>
                                                                                                        </tr>
                                                                                                        <tr>
                                                                                                          <td width="25%" style="padding-top: 5px;"><b>COD/Online :</b></td>
                                                                                                          <td style="padding-top: 5px; padding-left: 15px; font-size: 15px;">${payment_type}</td>
                                                                                                        </tr>
                                                                                                      </table>
                                                                                                   </td>
                                                                                                </tr>
                                                                                             </tbody>
                                                                                          </table>
                                                                                       </td>
                                                                                    </tr>
                                                                                 </tbody>
                                                                              </table>
                                                                              <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-6" role="presentation"
                                                                                 style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                                                                 <tbody>
                                                                                    <tr>
                                                                                       <td>
                                                                                          <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                                                             role="presentation"
                                                                                             style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-radius: 0; color: #000000; width: 540px;"
                                                                                             width="650">
                                                                                             <tbody>
                                                                                                <tr>
                                                                                                   <td class="column column-1"
                                                                                                      width="100%">
                                                                                                      <table border="0" cellpadding="0" cellspacing="0" class="paragraph_block block-2"
                                                                                                         role="presentation"
                                                                                                         style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; word-break: break-word;" width="100%">
                                                                                                         <tr>
                                                                                                            <td style="margin-top: 39px; margin-bottom: 30px;display: block;">
                                                                                                               
                                                                                                               <p style="margin: 0;">Best Regards,</p>
                                                                                                               <p style="margin: 0;">The Magics Hair Care Team</p>
                                                                                                            </td>
                                                                                                         </tr>
                                                                                                      </table>
                                                                                                   </td>
                                                                                                </tr>
                                                                                             </tbody>
                                                                                          </table>
                                                                                       </td>
                                                                                    </tr>
                                                                                 </tbody>
                                                                              </table>
                                                                              <hr style="width: 540px; margin: 0 auto;">
                                                                              <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-11" role="presentation"
                                                                                 style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; background-color: #ffffff;" width="100%">
                                                                                 <tbody>
                                                                                    <tr>
                                                                                       <td>
                                                                                          <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                                                             role="presentation"
                                                                                             style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; color: #000000; width: 540px;" width="650">
                                                                                             <tbody>
                                                                                                <tr>
                                                                                                   <td class="column column-3" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; font-weight: 400; text-align: left; vertical-align: top; border-top: 0px; border-right: 0px; border-bottom: 0px; border-left: 0px;" width="33.333333333333336%">
                                                                                                      <table border="0" cellpadding="0" cellspacing="0" class="social_block block-5" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                                                                                         <tr>
                                                                                                            <td class="pad" style="padding-bottom:50px;padding-left:130px;padding-right:130px;padding-top:30px;text-align:left;">
                                                                                                               <div class="alignment" style="text-align:left;">
                                                                                                                  <table border="0" cellpadding="0" cellspacing="0" class="social-table" role="presentation" width="100%">
                                                                                                                     <tr align="center">
                                                                                                                        <td style="display: inline-block;">
                                                                                                                           <a href="https://www.facebook.com/people/Magics-hair-care/61561881912760/?sk=photos_by" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 8px;" target="_blank">
                                                                                                                              <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/fb.png" width="18" height="18" alt="facebook"/>
                                                                                                                           </a>
                                                                                                                        </td>
                                                                                                                        <td style="display: inline-block; margin: 0 10px;">
                                                                                                                           <a href="https://www.instagram.com/magicscare_official/?hl=en" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                                                                                                              <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/insta.png" width="18" height="18" alt="insta"/>
                                                                                                                           </a>
                                                                                                                        </td>
                                                                                                                        <td style="display: inline-block;">
                                                                                                                           <a href="https://x.com/i/flow/login?redirect_after_login=%2Fmagicshair12" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                                                                                                              <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/twitter.png" width="18" height="18" alt="twitter"/>
                                                                                                                           </a>
                                                                                                                        </td>
                                                                                                                        <td style="display: inline-block; margin: 0 10px;">
                                                                                                                           <a href="https://www.youtube.com/channel/UCOtgwj0uIxmJ7KIMvBZDYRQ" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                                                                                                              <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/youtube.png" width="18" height="18" alt="youtube"/>
                                                                                                                           </a>
                                                                                                                        </td>
                                                                                                                        <td style="display: inline-block;">
                                                                                                                           <a href="https://in.pinterest.com/navyaglobal6/" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                                                                                                              <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/pinterest.png" width="18" height="18" alt="printrest"/>
                                                                                                                           </a>
                                                                                                                        </td>
                                                                                                                     </tr>
                                                                                                                  </table>
                                                                                                               </div>
                                                                                                            </td>
                                                                                                         </tr>
                                                                                                      </table>
                                                                                                   </td>
                                                                                                </tr>
                                                                                             </tbody>
                                                                                          </table>
                                                                                       </td>
                                                                                    </tr>
                                                                                 </tbody>
                                                                              </table>
                                                                           </td>
                                                                        </tr>
                                                                     </tbody>
                                                                  </table>
                                                                  <!-- End -->
                                                               </body>
                                                            </html>
                                                                                                            `;
                                                                                    let data = {
                                                                                       _id: newOrder._id,
                                                                                       orderId: orderId,
                                                                                       deliverAt: deliverAt
                                                                                    };
                                                                                    let mailTransporter = nodemailer.createTransport({
                                                                                       service: 'gmail',
                                                                                       auth: {
                                                                                          user: process.env.EMAIL,
                                                                                          pass: process.env.PASSWORD
                                                                                       }
                                                                                    });
                                                                                    let mailDetails = {
                                                                                       from: process.env.EMAIL,
                                                                                       to: process.env.ORDER_NOTIFICATION_EMAIL,
                                                                                       subject: "You've received a new order!🌿 Time to process and ship it to the customer.",
                                                                                       html: orderhtml
                                                                                    };
                                                                                    mailTransporter.sendMail(mailDetails, function (error, data) {
                                                                                       let usermailDetails = {
                                                                                          from: process.env.EMAIL,
                                                                                          to: checkExist.email,
                                                                                          subject: 'Your Magics Hair Care Order has been placed successfully!',
                                                                                          html: html
                                                                                       };
                                                                                       mailTransporter.sendMail(usermailDetails, function (error, data) {
                                                                                          let order_mailDetails = {
                                                                                             from: process.env.EMAIL,
                                                                                             to: process.env.ORDER_NOTIFICATION_EMAIL2,
                                                                                             subject: "You've received a new order!🌿 Time to process and ship it to the customer.",
                                                                                             html: orderhtml
                                                                                          };
                                                                                          mailTransporter.sendMail(order_mailDetails, function (error, data) {
                                                                                             return responseManager.onSuccess('Order placed successfully...', newOrder, res);
                                                                                          });
                                                                                       });
                                                                                    });
                                                                                 });
                                                                              })().catch((error) => {
                                                                                 return responseManager.onError(error, res);
                                                                              });
                                                                           });
                                                                        }
                                                                     }
                                                                  } else {
                                                                     return responseManager.badrequest({ message: 'Invalid country...!' }, res);
                                                                  }
                                                               } else {
                                                                  return responseManager.badrequest({ message: 'Invalid state...!' }, res);
                                                               }
                                                            } else {
                                                               return responseManager.badrequest({ message: 'Invalid city...!' }, res);
                                                            }
                                                         } else {
                                                            return responseManager.badrequest({ message: 'Invalid pincode...!' }, res);
                                                         }
                                                      } else {
                                                         return responseManager.badrequest({ message: 'Invalid building...!' }, res);
                                                      }
                                                   // } else {
                                                   //    return responseManager.badrequest({ message: 'Invalid alternate phone number...!' }, res);
                                                   // }
                                                } else {
                                                   return responseManager.badrequest({ message: 'Invalid alternate country code...!' }, res);
                                                }
                                             } else {
                                                return responseManager.badrequest({ message: 'Invalid mobile number...!' }, res);
                                             }
                                          } else {
                                             return responseManager.badrequest({ message: 'Invalid country code...!' }, res);
                                          }
                                       } else {
                                          return responseManager.badrequest({ message: 'Invalid fullname...!' }, res);
                                       }
                                    } else {
                                       return responseManager.badrequest({ message: 'Invalid address type...!' }, res);
                                    }
                                 // } else {
                                 //    return responseManager.badrequest({ message: 'Invalid pin, please enter 4 digits pin...!' }, res);
                                 // }
                              } else {
                                 return responseManager.badrequest({ message: 'Invalid mobile number...!' }, res);
                              }
                           } else {
                              return responseManager.badrequest({ message: 'Invalid country code...!' }, res);
                           }
                        } else {
                           return responseManager.badrequest({ message: 'Invalid gender...!' }, res);
                        }
                     } else {
                        return responseManager.badrequest({ message: 'Invalid email...!' }, res);
                     }
                  } else {
                     return responseManager.badrequest({ message: 'Invalid order from details...!' }, res);
                  }
               } else {
                  return responseManager.badrequest({ message: 'Invalid fullname...!' }, res);
               }
            } else {
               return responseManager.badrequest({ message: 'Invalid payment details...!' }, res);
            }
         } else {
            return responseManager.badrequest({ message: 'Invalid payment type...!' }, res);
         }
      } else {
         return responseManager.badrequest({ message: 'Invalid address details...!' }, res);
      }
   } else {
      return responseManager.badrequest({ message: 'Invalid user details...!' }, res);
   }
}