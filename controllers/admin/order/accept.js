const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const orderModel = require('../../../models/orders.model');
const productModel = require('../../../models/products.model');
const variantModel = require('../../../models/variants.model');
const addressModel = require('../../../models/address.model');
const userModel = require('../../../models/users.model');
const sizeModel = require('../../../models/sizes.model');
const invoiceSettingModel = require('../../../models/invoicesettings.model');
const awsCloud = require('../../../utilities/aws');
const helper = require('../../../utilities/helper');
const async = require('async');
const nodemailer = require('nodemailer');
const puppeteer = require('puppeteer');
const PDFMerger = require('pdf-merger-js');
const fs = require('fs');
const axios = require('axios');
const QRcode = require('qrcode');
function currentDate() {
    const currentDateObject = new Date();

    const day = currentDateObject.getDate();
    const month = currentDateObject.getMonth() + 1;
    const year = currentDateObject.getFullYear();

    const formattedDay = (day < 10) ? `0${day}` : day;
    const formattedMonth = (month < 10) ? `0${month}` : month;

    const currentDate = `${formattedDay}/${formattedMonth}/${year}`;

    return currentDate;
}
exports.acceptOrder = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { orderids } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (orderids && Array.isArray(orderids) && orderids.length > 0) {
                let updateOrderIds = [];
                async.forEachSeries(orderids, (order, next_order) => {
                    if (order._id && order._id.trim() != '' && order._id != null && mongoose.Types.ObjectId.isValid(order._id)) {
                        (async () => {
                            let orderData = await primary.model(constants.MODELS.order, orderModel).findById(order._id).populate({ path: 'createBy', model: primary.model(constants.MODELS.users, userModel), select: 'email' }).lean();
                            if (orderData && orderData != null) {
                                if (orderData.fullfill_status === 'pending') {
                                    updateOrderIds.push(orderData._id.toString());
                                    let html = `
                                    <!DOCTYPE html>
<html lang="en">
   <head>
      <title>Ask for Feedback</title>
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
         letter-spacing: 0.02em;
         color: #151536;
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
                                 <tbody style="background-color: #3E6227;">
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
                                          <h1 style="margin-bottom: 12px;color: #3E6227; font-weight: 700;">We’d Love Your Feedback! 💚 How’s Your Magics Hair Care Experience?</h1>
                                          <p style="color: #000; margin-bottom: 7px; margin-top: 30px;font-size: 16px;">Hey,</p>
                                          <p style="margin-top: 0; font-size: 16px;">We hope you’re loving your journey with Magics Hair Care! Your opinion means the world to us, and we’d love to hear how your experience has been so far.</p>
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
                                          <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/Feedback-amico.png" style="max-width: 70%;" alt="conform_order"/>
                                          <h2 style="text-align: left; margin-bottom: 12px; font-weight: 500; font-size: 16px;">If you have a moment, please leave us a review or simply reply to this email with your thoughts. Your feedback helps us continue bringing the magic of Ayurveda to hair care!</h2>
                                          <a href="" style="display: block; margin-top: 10px; margin-bottom: 30px; color: #fff; font-weight: 500; letter-spacing: 1px; text-transform: uppercase; padding: 10px 25px; border-radius: 7px; background-color: #3E6227;">🌟 Leave a Review</a>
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
                                    let mailTransporter = nodemailer.createTransport({
                                        service: 'gmail',
                                        auth: {
                                            user: process.env.EMAIL,
                                            pass: process.env.PASSWORD
                                        }
                                    });
                                    let mailDetails = {
                                        from: process.env.EMAIL,
                                        to: orderData.createBy.email,
                                        subject: "How's Your Magics Hair Care Experience?",
                                        html: html
                                    };
                                    mailTransporter.sendMail(mailDetails, function (error, data) {
                                        if (error) {
                                            return responseManager.onError(error, res);
                                        } else {
                                            next_order();
                                        }
                                    });
                                } else if (orderData.fullfill_status === 'ready_to_ship') {
                                    return responseManager.badrequest({ message: 'Order is already accept...!' }, res);
                                } else if (orderData.fullfill_status === 'shipped') {
                                    return responseManager.badrequest({ message: 'Order is shipped...!' }, res);
                                } else if (orderData.fullfill_status === 'delivered') {
                                    return responseManager.badrequest({ message: 'Order is delivered...!' }, res);
                                } else if (orderData.fullfill_status === 'rto') {
                                    return responseManager.badrequest({ message: 'Order is rto...!' }, res);
                                } else {
                                    return responseManager.badrequest({ message: 'Order is cancelled...!' }, res);
                                }
                            } else {
                                return responseManager.badrequest({ message: 'Invalid order details...' }, res);
                            }
                        })().catch((error) => {
                            return responseManager.onError(error, res);
                        });
                    } else {
                        return responseManager.badrequest({ message: 'Invalid order details...' }, res);
                    }
                }, () => {
                    (async () => {
                        let ready_to_shipobj = {
                            fullfill_status: 'ready_to_ship',
                            delivery_type: 'Manual',
                            ready_to_shipAt: new Date(),
                            ready_to_shipAtTimestamp: Date.now(),
                            ready_to_shipBy: new mongoose.Types.ObjectId(adminData._id)
                        }
                        let update = await primary.model(constants.MODELS.order, orderModel).updateMany({ _id: { $in: updateOrderIds } }, ready_to_shipobj);
                        return responseManager.onSuccess('All order accept successfully...', 1, res);
                    })().catch((error) => {
                        return responseManager.onError(error, res);
                    });
                });
            } else {
                return responseManager.badrequest({ message: 'Invalid orderId...' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
};
// exports.newacceptOrder = async (req, res) => {
//     res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
//     res.setHeader('Access-Control-Allow-Origin', '*');
//     let { orderids } = req.body;
//     if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
//         let primary = mongoConnection.useDb(constants.DEFAULT_DB);
//         let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
//         if (adminData && adminData != null && adminData.status === true) {
//             if (orderids && Array.isArray(orderids) && orderids.length > 0) {
//                 let url = process.env.DTDC_CONSIGNMENT_URL;
//                 async.forEachSeries(orderids, (order, next_order) => {
//                     var merger = new PDFMerger();
//                     if (order._id && order._id.trim() != '' && order._id != null && mongoose.Types.ObjectId.isValid(order._id)) {
//                         (async () => {
//                             let orderData = await primary.model(constants.MODELS.order, orderModel).findById(order._id).populate({ path: 'addressId', model: primary.model(constants.MODELS.address, addressModel) }).lean();
//                             if (orderData && orderData != null) {
//                                 if (orderData.fullfill_status === 'pending') {
//                                     let finalvariantArray = [];
//                                     async.forEachSeries(orderData.variants, (variant, next_variant) => {
//                                         (async () => {
//                                             let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(variant.variantId).lean();
//                                             let headerdata = {
//                                                 headers: {
//                                                     'Content-Type': 'application/json;charset=UTF-8',
//                                                     "Access-Control-Allow-Origin": "*",
//                                                     "api-key": process.env.DTDC_CONSIGNMENT_API_KEY
//                                                 }
//                                             };
//                                             let orderconsignmentarray = [];
//                                             let orderconsignmentobj = {
//                                                 "customer_code": process.env.DTDC_CONSIGNMENT_CUSTOMER_CODE,
//                                                 "service_type_id": process.env.DTDC_CONSIGNMENT_SERVICE_TYPE_ID,
//                                                 "load_type": process.env.DTDC_CONSIGNMENT_LOAD_TYPE,
//                                                 "description": variantData.SKUID.toString(),
//                                                 "cod_favor_of": (orderData.financial_status == 'cod') ? "navya globle trade" : "",
//                                                 "cod_amount": (orderData.financial_status == 'cod') ? variant.discounted_amount.toString() : "",
//                                                 "cod_collection_mode": (orderData.financial_status == 'cod') ? "cash" : "",
//                                                 "consignment_type": "Forward",
//                                                 "dimension_unit": variantData.dimension_unit,
//                                                 "length": variantData.productlength,
//                                                 "width": variantData.width,
//                                                 "height": variantData.height,
//                                                 "weight_unit": variantData.weight_unit,
//                                                 "weight": variantData.weight,
//                                                 "declared_value": variant.discounted_amount.toString(),
//                                                 "customer_reference_number": orderData.orderId.toString(),
//                                                 "commodity_id": "magic hair care",
//                                                 "origin_details": {
//                                                     "name": process.env.DTDC_ORIGIN_NAME,
//                                                     "phone": process.env.DTDC_ORIGIN_PHONE,
//                                                     "address_line_1": process.env.DTDC_ORIGIN_ADDRESS,
//                                                     "pincode": process.env.DTDC_ORIGIN_PINCODE,
//                                                     "city": process.env.DTDC_ORIGIN_CITY,
//                                                     "state": process.env.DTDC_ORIGIN_STATE
//                                                 },
//                                                 "destination_details": {
//                                                     "name": orderData.addressId.fullname,
//                                                     "phone": orderData.addressId.mobile,
//                                                     "alternate_phone": orderData.addressId.alternate_phone,
//                                                     "address_line_1": orderData.addressId.building + ' ' + orderData.addressId.sector + ' ' + orderData.addressId.land_mark + ' ' + orderData.addressId.city + ' ' + orderData.addressId.state + ' ' + orderData.addressId.pincode,
//                                                     "pincode": orderData.addressId.pincode,
//                                                     "city": orderData.addressId.city,
//                                                     "state": orderData.addressId.state
//                                                 }
//                                             };
//                                             orderconsignmentarray.push(orderconsignmentobj);
//                                             let postdata = {
//                                                 "consignments": orderconsignmentarray
//                                             }
//                                             let responseData = await axios.post(url, postdata, headerdata);
//                                             variant.shippingdata = responseData.data.data;
//                                             finalvariantArray.push(variant);
//                                             let labalurl = process.env.DTDC_LABEL_API_URL;
//                                             let labalheaderdata = {
//                                                 headers: {
//                                                     'Content-Type': 'application/json;charset=UTF-8',
//                                                     "Access-Control-Allow-Origin": "*",
//                                                     "api-key": process.env.DTDC_CONSIGNMENT_API_KEY
//                                                 }
//                                             };
//                                             let labalpostdata = {
//                                                 "reference_number": responseData.data.data[0].reference_number
//                                             };
//                                             let response = await axios.post(labalurl, labalpostdata, labalheaderdata);
//                                             if (response && response.data && response.data.data[0].label) {
//                                                 const buffer = Buffer.from(response.data.data[0].label, "base64");
//                                                 await merger.add(buffer);
//                                             } else {
//                                                 return responseManager.badrequest({ message: 'Error occur...!' }, res);
//                                             }
//                                             next_variant();
//                                         })().catch((error) => {
//                                             return responseManager.onError(error, res);
//                                         });

//                                     }, async () => {
//                                         const mergedPdfBuffer = await merger.saveAsBuffer();
//                                         let result = await awsCloud.saveToS3(mergedPdfBuffer, adminData._id.toString(), 'application/pdf', 'Mergelable');
//                                         let obj = {
//                                             variants: finalvariantArray,
//                                             labalPath: result.data.Key,
//                                             fullfill_status: 'ready_to_ship',
//                                             ready_to_shipAt: new Date(),
//                                             ready_to_shipAtTimestamp: Date.now(),
//                                             ready_to_shipBy: new mongoose.Types.ObjectId(adminData._id)
//                                         }
//                                         await primary.model(constants.MODELS.order, orderModel).findByIdAndUpdate(orderData._id, obj);
//                                         next_order();
//                                     });
//                                 } else if (orderData.fullfill_status === 'ready_to_ship') {
//                                     return responseManager.badrequest({ message: 'Order is already accept...!' }, res);
//                                 } else if (orderData.fullfill_status === 'shipped') {
//                                     return responseManager.badrequest({ message: 'Order is shipped...!' }, res);
//                                 } else if (orderData.fullfill_status === 'delivered') {
//                                     return responseManager.badrequest({ message: 'Order is delivered...!' }, res);
//                                 } else if (orderData.fullfill_status === 'rto') {
//                                     return responseManager.badrequest({ message: 'Order is rto...!' }, res);
//                                 } else {
//                                     return responseManager.badrequest({ message: 'Order is cancelled...!' }, res);
//                                 }
//                             } else {
//                                 return responseManager.badrequest({ message: 'Invalid order details...' }, res);
//                             }
//                         })().catch((error) => {
//                             return responseManager.onError(error, res);
//                         });
//                     } else {
//                         return responseManager.badrequest({ message: 'Invalid order details...' }, res);
//                     }
//                 }, () => {
//                     return responseManager.onSuccess('All order accept successfully...', 1, res);
//                 });
//             } else {
//                 return responseManager.badrequest({ message: 'Invalid orderId...' }, res);
//             }
//         } else {
//             return responseManager.unauthorisedRequest(res);
//         }
//     } else {
//         return responseManager.unauthorisedRequest(res);
//     }
// };
// exports.newacceptOrderwithinvoice = async (req, res) => {
//     res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
//     res.setHeader('Access-Control-Allow-Origin', '*');
//     let { orderids } = req.body;
//     if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
//         let primary = mongoConnection.useDb(constants.DEFAULT_DB);
//         let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
//         if (adminData && adminData != null && adminData.status === true) {
//             if (orderids && Array.isArray(orderids) && orderids.length > 0) {
//                 let veriants = '';
//                 let codSVG = '<svg xmlns="http://www.w3.org/2000/svg" style="width:100%;margin-left:-48px;overflow: visible;" height="48" viewBox="0 0 592 48" fill="none"> <rect style="width:684px" height="48" fill="black"/> <path d="M21.774 23.718C21.774 22.494 22.05 21.396 22.602 20.424C23.154 19.44 23.904 18.672 24.852 18.12C25.812 17.568 26.874 17.292 28.038 17.292C29.406 17.292 30.6 17.622 31.62 18.282C32.64 18.942 33.384 19.878 33.852 21.09H31.89C31.542 20.334 31.038 19.752 30.378 19.344C29.73 18.936 28.95 18.732 28.038 18.732C27.162 18.732 26.376 18.936 25.68 19.344C24.984 19.752 24.438 20.334 24.042 21.09C23.646 21.834 23.448 22.71 23.448 23.718C23.448 24.714 23.646 25.59 24.042 26.346C24.438 27.09 24.984 27.666 25.68 28.074C26.376 28.482 27.162 28.686 28.038 28.686C28.95 28.686 29.73 28.488 30.378 28.092C31.038 27.684 31.542 27.102 31.89 26.346H33.852C33.384 27.546 32.64 28.476 31.62 29.136C30.6 29.784 29.406 30.108 28.038 30.108C26.874 30.108 25.812 29.838 24.852 29.298C23.904 28.746 23.154 27.984 22.602 27.012C22.05 26.04 21.774 24.942 21.774 23.718ZM41.9783 30.126C40.8143 30.126 39.7523 29.856 38.7923 29.316C37.8323 28.764 37.0703 28.002 36.5063 27.03C35.9543 26.046 35.6783 24.942 35.6783 23.718C35.6783 22.494 35.9543 21.396 36.5063 20.424C37.0703 19.44 37.8323 18.678 38.7923 18.138C39.7523 17.586 40.8143 17.31 41.9783 17.31C43.1543 17.31 44.2223 17.586 45.1823 18.138C46.1423 18.678 46.8983 19.434 47.4503 20.406C48.0023 21.378 48.2783 22.482 48.2783 23.718C48.2783 24.954 48.0023 26.058 47.4503 27.03C46.8983 28.002 46.1423 28.764 45.1823 29.316C44.2223 29.856 43.1543 30.126 41.9783 30.126ZM41.9783 28.704C42.8543 28.704 43.6403 28.5 44.3363 28.092C45.0443 27.684 45.5963 27.102 45.9923 26.346C46.4003 25.59 46.6043 24.714 46.6043 23.718C46.6043 22.71 46.4003 21.834 45.9923 21.09C45.5963 20.334 45.0503 19.752 44.3543 19.344C43.6583 18.936 42.8663 18.732 41.9783 18.732C41.0903 18.732 40.2983 18.936 39.6023 19.344C38.9063 19.752 38.3543 20.334 37.9463 21.09C37.5503 21.834 37.3523 22.71 37.3523 23.718C37.3523 24.714 37.5503 25.59 37.9463 26.346C38.3543 27.102 38.9063 27.684 39.6023 28.092C40.3103 28.5 41.1023 28.704 41.9783 28.704ZM54.3467 17.454C55.7147 17.454 56.8967 17.712 57.8927 18.228C58.9007 18.732 59.6687 19.458 60.1967 20.406C60.7367 21.354 61.0067 22.47 61.0067 23.754C61.0067 25.038 60.7367 26.154 60.1967 27.102C59.6687 28.038 58.9007 28.758 57.8927 29.262C56.8967 29.754 55.7147 30 54.3467 30H50.4407V17.454H54.3467ZM54.3467 28.65C55.9667 28.65 57.2027 28.224 58.0547 27.372C58.9067 26.508 59.3327 25.302 59.3327 23.754C59.3327 22.194 58.9007 20.976 58.0367 20.1C57.1847 19.224 55.9547 18.786 54.3467 18.786H52.0787V28.65H54.3467ZM68.4881 30.108C68.1761 30.108 67.9121 30 67.6961 29.784C67.4801 29.568 67.3721 29.304 67.3721 28.992C67.3721 28.68 67.4801 28.416 67.6961 28.2C67.9121 27.984 68.1761 27.876 68.4881 27.876C68.7881 27.876 69.0401 27.984 69.2441 28.2C69.4601 28.416 69.5681 28.68 69.5681 28.992C69.5681 29.304 69.4601 29.568 69.2441 29.784C69.0401 30 68.7881 30.108 68.4881 30.108ZM68.4881 22.404C68.1761 22.404 67.9121 22.296 67.6961 22.08C67.4801 21.864 67.3721 21.6 67.3721 21.288C67.3721 20.976 67.4801 20.712 67.6961 20.496C67.9121 20.28 68.1761 20.172 68.4881 20.172C68.7881 20.172 69.0401 20.28 69.2441 20.496C69.4601 20.712 69.5681 20.976 69.5681 21.288C69.5681 21.6 69.4601 21.864 69.2441 22.08C69.0401 22.296 68.7881 22.404 68.4881 22.404ZM75.9849 23.718C75.9849 22.494 76.2609 21.396 76.8129 20.424C77.3649 19.44 78.1149 18.672 79.0629 18.12C80.0229 17.568 81.0849 17.292 82.2489 17.292C83.6169 17.292 84.8109 17.622 85.8309 18.282C86.8509 18.942 87.5949 19.878 88.0629 21.09H86.1009C85.7529 20.334 85.2489 19.752 84.5889 19.344C83.9409 18.936 83.1609 18.732 82.2489 18.732C81.3729 18.732 80.5869 18.936 79.8909 19.344C79.1949 19.752 78.6489 20.334 78.2529 21.09C77.8569 21.834 77.6589 22.71 77.6589 23.718C77.6589 24.714 77.8569 25.59 78.2529 26.346C78.6489 27.09 79.1949 27.666 79.8909 28.074C80.5869 28.482 81.3729 28.686 82.2489 28.686C83.1609 28.686 83.9409 28.488 84.5889 28.092C85.2489 27.684 85.7529 27.102 86.1009 26.346H88.0629C87.5949 27.546 86.8509 28.476 85.8309 29.136C84.8109 29.784 83.6169 30.108 82.2489 30.108C81.0849 30.108 80.0229 29.838 79.0629 29.298C78.1149 28.746 77.3649 27.984 76.8129 27.012C76.2609 26.04 75.9849 24.942 75.9849 23.718ZM95.3972 19.956C96.1412 19.956 96.8132 20.118 97.4132 20.442C98.0132 20.754 98.4812 21.228 98.8172 21.864C99.1652 22.5 99.3392 23.274 99.3392 24.186V30H97.7192V24.42C97.7192 23.436 97.4732 22.686 96.9812 22.17C96.4892 21.642 95.8172 21.378 94.9652 21.378C94.1012 21.378 93.4112 21.648 92.8952 22.188C92.3912 22.728 92.1392 23.514 92.1392 24.546V30H90.5012V16.68H92.1392V21.54C92.4632 21.036 92.9072 20.646 93.4712 20.37C94.0472 20.094 94.6892 19.956 95.3972 19.956ZM111.015 24.69C111.015 25.002 110.997 25.332 110.961 25.68H103.077C103.137 26.652 103.467 27.414 104.067 27.966C104.679 28.506 105.417 28.776 106.281 28.776C106.989 28.776 107.577 28.614 108.045 28.29C108.525 27.954 108.861 27.51 109.053 26.958H110.817C110.553 27.906 110.025 28.68 109.233 29.28C108.441 29.868 107.457 30.162 106.281 30.162C105.345 30.162 104.505 29.952 103.761 29.532C103.029 29.112 102.453 28.518 102.033 27.75C101.613 26.97 101.403 26.07 101.403 25.05C101.403 24.03 101.607 23.136 102.015 22.368C102.423 21.6 102.993 21.012 103.725 20.604C104.469 20.184 105.321 19.974 106.281 19.974C107.217 19.974 108.045 20.178 108.765 20.586C109.485 20.994 110.037 21.558 110.421 22.278C110.817 22.986 111.015 23.79 111.015 24.69ZM109.323 24.348C109.323 23.724 109.185 23.19 108.909 22.746C108.633 22.29 108.255 21.948 107.775 21.72C107.307 21.48 106.785 21.36 106.209 21.36C105.381 21.36 104.673 21.624 104.085 22.152C103.509 22.68 103.179 23.412 103.095 24.348H109.323ZM112.565 25.05C112.565 24.03 112.769 23.142 113.177 22.386C113.585 21.618 114.149 21.024 114.869 20.604C115.601 20.184 116.435 19.974 117.371 19.974C118.583 19.974 119.579 20.268 120.359 20.856C121.151 21.444 121.673 22.26 121.925 23.304H120.161C119.993 22.704 119.663 22.23 119.171 21.882C118.691 21.534 118.091 21.36 117.371 21.36C116.435 21.36 115.679 21.684 115.103 22.332C114.527 22.968 114.239 23.874 114.239 25.05C114.239 26.238 114.527 27.156 115.103 27.804C115.679 28.452 116.435 28.776 117.371 28.776C118.091 28.776 118.691 28.608 119.171 28.272C119.651 27.936 119.981 27.456 120.161 26.832H121.925C121.661 27.84 121.133 28.65 120.341 29.262C119.549 29.862 118.559 30.162 117.371 30.162C116.435 30.162 115.601 29.952 114.869 29.532C114.149 29.112 113.585 28.518 113.177 27.75C112.769 26.982 112.565 26.082 112.565 25.05ZM129.619 30L125.749 25.644V30H124.111V16.68H125.749V24.51L129.547 20.136H131.833L127.189 25.05L131.851 30H129.619ZM140.171 21.486V27.3C140.171 27.78 140.273 28.122 140.477 28.326C140.681 28.518 141.035 28.614 141.539 28.614H142.745V30H141.269C140.357 30 139.673 29.79 139.217 29.37C138.761 28.95 138.533 28.26 138.533 27.3V21.486H137.255V20.136H138.533V17.652H140.171V20.136H142.745V21.486H140.171ZM149.626 19.956C150.37 19.956 151.042 20.118 151.642 20.442C152.242 20.754 152.71 21.228 153.046 21.864C153.394 22.5 153.568 23.274 153.568 24.186V30H151.948V24.42C151.948 23.436 151.702 22.686 151.21 22.17C150.718 21.642 150.046 21.378 149.194 21.378C148.33 21.378 147.64 21.648 147.124 22.188C146.62 22.728 146.368 23.514 146.368 24.546V30H144.73V16.68H146.368V21.54C146.692 21.036 147.136 20.646 147.7 20.37C148.276 20.094 148.918 19.956 149.626 19.956ZM165.243 24.69C165.243 25.002 165.225 25.332 165.189 25.68H157.305C157.365 26.652 157.695 27.414 158.295 27.966C158.907 28.506 159.645 28.776 160.509 28.776C161.217 28.776 161.805 28.614 162.273 28.29C162.753 27.954 163.089 27.51 163.281 26.958H165.045C164.781 27.906 164.253 28.68 163.461 29.28C162.669 29.868 161.685 30.162 160.509 30.162C159.573 30.162 158.733 29.952 157.989 29.532C157.257 29.112 156.681 28.518 156.261 27.75C155.841 26.97 155.631 26.07 155.631 25.05C155.631 24.03 155.835 23.136 156.243 22.368C156.651 21.6 157.221 21.012 157.953 20.604C158.697 20.184 159.549 19.974 160.509 19.974C161.445 19.974 162.273 20.178 162.993 20.586C163.713 20.994 164.265 21.558 164.649 22.278C165.045 22.986 165.243 23.79 165.243 24.69ZM163.551 24.348C163.551 23.724 163.413 23.19 163.137 22.746C162.861 22.29 162.483 21.948 162.003 21.72C161.535 21.48 161.013 21.36 160.437 21.36C159.609 21.36 158.901 21.624 158.313 22.152C157.737 22.68 157.407 23.412 157.323 24.348H163.551ZM173.842 21.954C174.166 21.39 174.646 20.922 175.282 20.55C175.93 20.166 176.68 19.974 177.532 19.974C178.408 19.974 179.2 20.184 179.908 20.604C180.628 21.024 181.192 21.618 181.6 22.386C182.008 23.142 182.212 24.024 182.212 25.032C182.212 26.028 182.008 26.916 181.6 27.696C181.192 28.476 180.628 29.082 179.908 29.514C179.2 29.946 178.408 30.162 177.532 30.162C176.692 30.162 175.948 29.976 175.3 29.604C174.664 29.22 174.178 28.746 173.842 28.182V34.68H172.204V20.136H173.842V21.954ZM180.538 25.032C180.538 24.288 180.388 23.64 180.088 23.088C179.788 22.536 179.38 22.116 178.864 21.828C178.36 21.54 177.802 21.396 177.19 21.396C176.59 21.396 176.032 21.546 175.516 21.846C175.012 22.134 174.604 22.56 174.292 23.124C173.992 23.676 173.842 24.318 173.842 25.05C173.842 25.794 173.992 26.448 174.292 27.012C174.604 27.564 175.012 27.99 175.516 28.29C176.032 28.578 176.59 28.722 177.19 28.722C177.802 28.722 178.36 28.578 178.864 28.29C179.38 27.99 179.788 27.564 180.088 27.012C180.388 26.448 180.538 25.788 180.538 25.032ZM183.756 25.032C183.756 24.024 183.96 23.142 184.368 22.386C184.776 21.618 185.334 21.024 186.042 20.604C186.762 20.184 187.56 19.974 188.436 19.974C189.3 19.974 190.05 20.16 190.686 20.532C191.322 20.904 191.796 21.372 192.108 21.936V20.136H193.764V30H192.108V28.164C191.784 28.74 191.298 29.22 190.65 29.604C190.014 29.976 189.27 30.162 188.418 30.162C187.542 30.162 186.75 29.946 186.042 29.514C185.334 29.082 184.776 28.476 184.368 27.696C183.96 26.916 183.756 26.028 183.756 25.032ZM192.108 25.05C192.108 24.306 191.958 23.658 191.658 23.106C191.358 22.554 190.95 22.134 190.434 21.846C189.93 21.546 189.372 21.396 188.76 21.396C188.148 21.396 187.59 21.54 187.086 21.828C186.582 22.116 186.18 22.536 185.88 23.088C185.58 23.64 185.43 24.288 185.43 25.032C185.43 25.788 185.58 26.448 185.88 27.012C186.18 27.564 186.582 27.99 187.086 28.29C187.59 28.578 188.148 28.722 188.76 28.722C189.372 28.722 189.93 28.578 190.434 28.29C190.95 27.99 191.358 27.564 191.658 27.012C191.958 26.448 192.108 25.794 192.108 25.05ZM205.028 20.136L199.088 34.644H197.396L199.34 29.892L195.362 20.136H197.18L200.276 28.128L203.336 20.136H205.028ZM206.063 25.032C206.063 24.024 206.267 23.142 206.675 22.386C207.083 21.618 207.641 21.024 208.349 20.604C209.069 20.184 209.867 19.974 210.743 19.974C211.607 19.974 212.357 20.16 212.993 20.532C213.629 20.904 214.103 21.372 214.415 21.936V20.136H216.071V30H214.415V28.164C214.091 28.74 213.605 29.22 212.957 29.604C212.321 29.976 211.577 30.162 210.725 30.162C209.849 30.162 209.057 29.946 208.349 29.514C207.641 29.082 207.083 28.476 206.675 27.696C206.267 26.916 206.063 26.028 206.063 25.032ZM214.415 25.05C214.415 24.306 214.265 23.658 213.965 23.106C213.665 22.554 213.257 22.134 212.741 21.846C212.237 21.546 211.679 21.396 211.067 21.396C210.455 21.396 209.897 21.54 209.393 21.828C208.889 22.116 208.487 22.536 208.187 23.088C207.887 23.64 207.737 24.288 207.737 25.032C207.737 25.788 207.887 26.448 208.187 27.012C208.487 27.564 208.889 27.99 209.393 28.29C209.897 28.578 210.455 28.722 211.067 28.722C211.679 28.722 212.237 28.578 212.741 28.29C213.257 27.99 213.665 27.564 213.965 27.012C214.265 26.448 214.415 25.794 214.415 25.05ZM220.477 21.972C220.813 21.384 221.305 20.904 221.953 20.532C222.601 20.16 223.339 19.974 224.167 19.974C225.055 19.974 225.853 20.184 226.561 20.604C227.269 21.024 227.827 21.618 228.235 22.386C228.643 23.142 228.847 24.024 228.847 25.032C228.847 26.028 228.643 26.916 228.235 27.696C227.827 28.476 227.263 29.082 226.543 29.514C225.835 29.946 225.043 30.162 224.167 30.162C223.315 30.162 222.565 29.976 221.917 29.604C221.281 29.232 220.801 28.758 220.477 28.182V30H218.839V16.68H220.477V21.972ZM227.173 25.032C227.173 24.288 227.023 23.64 226.723 23.088C226.423 22.536 226.015 22.116 225.499 21.828C224.995 21.54 224.437 21.396 223.825 21.396C223.225 21.396 222.667 21.546 222.151 21.846C221.647 22.134 221.239 22.56 220.927 23.124C220.627 23.676 220.477 24.318 220.477 25.05C220.477 25.794 220.627 26.448 220.927 27.012C221.239 27.564 221.647 27.99 222.151 28.29C222.667 28.578 223.225 28.722 223.825 28.722C224.437 28.722 224.995 28.578 225.499 28.29C226.015 27.99 226.423 27.564 226.723 27.012C227.023 26.448 227.173 25.788 227.173 25.032ZM232.641 16.68V30H231.003V16.68H232.641ZM244.433 24.69C244.433 25.002 244.415 25.332 244.379 25.68H236.495C236.555 26.652 236.885 27.414 237.485 27.966C238.097 28.506 238.835 28.776 239.699 28.776C240.407 28.776 240.995 28.614 241.463 28.29C241.943 27.954 242.279 27.51 242.471 26.958H244.235C243.971 27.906 243.443 28.68 242.651 29.28C241.859 29.868 240.875 30.162 239.699 30.162C238.763 30.162 237.923 29.952 237.179 29.532C236.447 29.112 235.871 28.518 235.451 27.75C235.031 26.97 234.821 26.07 234.821 25.05C234.821 24.03 235.025 23.136 235.433 22.368C235.841 21.6 236.411 21.012 237.143 20.604C237.887 20.184 238.739 19.974 239.699 19.974C240.635 19.974 241.463 20.178 242.183 20.586C242.903 20.994 243.455 21.558 243.839 22.278C244.235 22.986 244.433 23.79 244.433 24.69ZM242.741 24.348C242.741 23.724 242.603 23.19 242.327 22.746C242.051 22.29 241.673 21.948 241.193 21.72C240.725 21.48 240.203 21.36 239.627 21.36C238.799 21.36 238.091 21.624 237.503 22.152C236.927 22.68 236.597 23.412 236.513 24.348H242.741ZM250.782 25.032C250.782 24.024 250.986 23.142 251.394 22.386C251.802 21.618 252.36 21.024 253.068 20.604C253.788 20.184 254.586 19.974 255.462 19.974C256.326 19.974 257.076 20.16 257.712 20.532C258.348 20.904 258.822 21.372 259.134 21.936V20.136H260.79V30H259.134V28.164C258.81 28.74 258.324 29.22 257.676 29.604C257.04 29.976 256.296 30.162 255.444 30.162C254.568 30.162 253.776 29.946 253.068 29.514C252.36 29.082 251.802 28.476 251.394 27.696C250.986 26.916 250.782 26.028 250.782 25.032ZM259.134 25.05C259.134 24.306 258.984 23.658 258.684 23.106C258.384 22.554 257.976 22.134 257.46 21.846C256.956 21.546 256.398 21.396 255.786 21.396C255.174 21.396 254.616 21.54 254.112 21.828C253.608 22.116 253.206 22.536 252.906 23.088C252.606 23.64 252.456 24.288 252.456 25.032C252.456 25.788 252.606 26.448 252.906 27.012C253.206 27.564 253.608 27.99 254.112 28.29C254.616 28.578 255.174 28.722 255.786 28.722C256.398 28.722 256.956 28.578 257.46 28.29C257.976 27.99 258.384 27.564 258.684 27.012C258.984 26.448 259.134 25.794 259.134 25.05ZM275.42 19.956C276.188 19.956 276.872 20.118 277.472 20.442C278.072 20.754 278.546 21.228 278.894 21.864C279.242 22.5 279.416 23.274 279.416 24.186V30H277.796V24.42C277.796 23.436 277.55 22.686 277.058 22.17C276.578 21.642 275.924 21.378 275.096 21.378C274.244 21.378 273.566 21.654 273.062 22.206C272.558 22.746 272.306 23.532 272.306 24.564V30H270.686V24.42C270.686 23.436 270.44 22.686 269.948 22.17C269.468 21.642 268.814 21.378 267.986 21.378C267.134 21.378 266.456 21.654 265.952 22.206C265.448 22.746 265.196 23.532 265.196 24.564V30H263.558V20.136H265.196V21.558C265.52 21.042 265.952 20.646 266.492 20.37C267.044 20.094 267.65 19.956 268.31 19.956C269.138 19.956 269.87 20.142 270.506 20.514C271.142 20.886 271.616 21.432 271.928 22.152C272.204 21.456 272.66 20.916 273.296 20.532C273.932 20.148 274.64 19.956 275.42 19.956ZM286.405 30.162C285.481 30.162 284.641 29.952 283.885 29.532C283.141 29.112 282.553 28.518 282.121 27.75C281.701 26.97 281.491 26.07 281.491 25.05C281.491 24.042 281.707 23.154 282.139 22.386C282.583 21.606 283.183 21.012 283.939 20.604C284.695 20.184 285.541 19.974 286.477 19.974C287.413 19.974 288.259 20.184 289.015 20.604C289.771 21.012 290.365 21.6 290.797 22.368C291.241 23.136 291.463 24.03 291.463 25.05C291.463 26.07 291.235 26.97 290.779 27.75C290.335 28.518 289.729 29.112 288.961 29.532C288.193 29.952 287.341 30.162 286.405 30.162ZM286.405 28.722C286.993 28.722 287.545 28.584 288.061 28.308C288.577 28.032 288.991 27.618 289.303 27.066C289.627 26.514 289.789 25.842 289.789 25.05C289.789 24.258 289.633 23.586 289.321 23.034C289.009 22.482 288.601 22.074 288.097 21.81C287.593 21.534 287.047 21.396 286.459 21.396C285.859 21.396 285.307 21.534 284.803 21.81C284.311 22.074 283.915 22.482 283.615 23.034C283.315 23.586 283.165 24.258 283.165 25.05C283.165 25.854 283.309 26.532 283.597 27.084C283.897 27.636 284.293 28.05 284.785 28.326C285.277 28.59 285.817 28.722 286.405 28.722ZM302.364 20.136V30H300.726V28.542C300.414 29.046 299.976 29.442 299.412 29.73C298.86 30.006 298.248 30.144 297.576 30.144C296.808 30.144 296.118 29.988 295.506 29.676C294.894 29.352 294.408 28.872 294.048 28.236C293.7 27.6 293.526 26.826 293.526 25.914V20.136H295.146V25.698C295.146 26.67 295.392 27.42 295.884 27.948C296.376 28.464 297.048 28.722 297.9 28.722C298.776 28.722 299.466 28.452 299.97 27.912C300.474 27.372 300.726 26.586 300.726 25.554V20.136H302.364ZM309.936 19.956C311.136 19.956 312.108 20.322 312.852 21.054C313.596 21.774 313.968 22.818 313.968 24.186V30H312.348V24.42C312.348 23.436 312.102 22.686 311.61 22.17C311.118 21.642 310.446 21.378 309.594 21.378C308.73 21.378 308.04 21.648 307.524 22.188C307.02 22.728 306.768 23.514 306.768 24.546V30H305.13V20.136H306.768V21.54C307.092 21.036 307.53 20.646 308.082 20.37C308.646 20.094 309.264 19.956 309.936 19.956ZM318.642 21.486V27.3C318.642 27.78 318.744 28.122 318.948 28.326C319.152 28.518 319.506 28.614 320.01 28.614H321.216V30H319.74C318.828 30 318.144 29.79 317.688 29.37C317.232 28.95 317.004 28.26 317.004 27.3V21.486H315.726V20.136H317.004V17.652H318.642V20.136H321.216V21.486H318.642ZM332.301 30.162C331.377 30.162 330.537 29.952 329.781 29.532C329.037 29.112 328.449 28.518 328.017 27.75C327.597 26.97 327.387 26.07 327.387 25.05C327.387 24.042 327.603 23.154 328.035 22.386C328.479 21.606 329.079 21.012 329.835 20.604C330.591 20.184 331.437 19.974 332.373 19.974C333.309 19.974 334.155 20.184 334.911 20.604C335.667 21.012 336.261 21.6 336.693 22.368C337.137 23.136 337.359 24.03 337.359 25.05C337.359 26.07 337.131 26.97 336.675 27.75C336.231 28.518 335.625 29.112 334.857 29.532C334.089 29.952 333.237 30.162 332.301 30.162ZM332.301 28.722C332.889 28.722 333.441 28.584 333.957 28.308C334.473 28.032 334.887 27.618 335.199 27.066C335.523 26.514 335.685 25.842 335.685 25.05C335.685 24.258 335.529 23.586 335.217 23.034C334.905 22.482 334.497 22.074 333.993 21.81C333.489 21.534 332.943 21.396 332.355 21.396C331.755 21.396 331.203 21.534 330.699 21.81C330.207 22.074 329.811 22.482 329.511 23.034C329.211 23.586 329.061 24.258 329.061 25.05C329.061 25.854 329.205 26.532 329.493 27.084C329.793 27.636 330.189 28.05 330.681 28.326C331.173 28.59 331.713 28.722 332.301 28.722ZM344.319 19.956C345.519 19.956 346.491 20.322 347.235 21.054C347.979 21.774 348.351 22.818 348.351 24.186V30H346.731V24.42C346.731 23.436 346.485 22.686 345.993 22.17C345.501 21.642 344.829 21.378 343.977 21.378C343.113 21.378 342.423 21.648 341.907 22.188C341.403 22.728 341.151 23.514 341.151 24.546V30H339.513V20.136H341.151V21.54C341.475 21.036 341.913 20.646 342.465 20.37C343.029 20.094 343.647 19.956 344.319 19.956ZM357.823 21.486V27.3C357.823 27.78 357.925 28.122 358.129 28.326C358.333 28.518 358.687 28.614 359.191 28.614H360.397V30H358.921C358.009 30 357.325 29.79 356.869 29.37C356.413 28.95 356.185 28.26 356.185 27.3V21.486H354.907V20.136H356.185V17.652H357.823V20.136H360.397V21.486H357.823ZM367.278 19.956C368.022 19.956 368.694 20.118 369.294 20.442C369.894 20.754 370.362 21.228 370.698 21.864C371.046 22.5 371.22 23.274 371.22 24.186V30H369.6V24.42C369.6 23.436 369.354 22.686 368.862 22.17C368.37 21.642 367.698 21.378 366.846 21.378C365.982 21.378 365.292 21.648 364.776 22.188C364.272 22.728 364.02 23.514 364.02 24.546V30H362.382V16.68H364.02V21.54C364.344 21.036 364.788 20.646 365.352 20.37C365.928 20.094 366.57 19.956 367.278 19.956ZM382.896 24.69C382.896 25.002 382.878 25.332 382.842 25.68H374.958C375.018 26.652 375.348 27.414 375.948 27.966C376.56 28.506 377.298 28.776 378.162 28.776C378.87 28.776 379.458 28.614 379.926 28.29C380.406 27.954 380.742 27.51 380.934 26.958H382.698C382.434 27.906 381.906 28.68 381.114 29.28C380.322 29.868 379.338 30.162 378.162 30.162C377.226 30.162 376.386 29.952 375.642 29.532C374.91 29.112 374.334 28.518 373.914 27.75C373.494 26.97 373.284 26.07 373.284 25.05C373.284 24.03 373.488 23.136 373.896 22.368C374.304 21.6 374.874 21.012 375.606 20.604C376.35 20.184 377.202 19.974 378.162 19.974C379.098 19.974 379.926 20.178 380.646 20.586C381.366 20.994 381.918 21.558 382.302 22.278C382.698 22.986 382.896 23.79 382.896 24.69ZM381.204 24.348C381.204 23.724 381.066 23.19 380.79 22.746C380.514 22.29 380.136 21.948 379.656 21.72C379.188 21.48 378.666 21.36 378.09 21.36C377.262 21.36 376.554 21.624 375.966 22.152C375.39 22.68 375.06 23.412 374.976 24.348H381.204ZM389.245 25.032C389.245 24.024 389.449 23.142 389.857 22.386C390.265 21.618 390.823 21.024 391.531 20.604C392.251 20.184 393.049 19.974 393.925 19.974C394.789 19.974 395.539 20.16 396.175 20.532C396.811 20.904 397.285 21.372 397.597 21.936V20.136H399.253V30H397.597V28.164C397.273 28.74 396.787 29.22 396.139 29.604C395.503 29.976 394.759 30.162 393.907 30.162C393.031 30.162 392.239 29.946 391.531 29.514C390.823 29.082 390.265 28.476 389.857 27.696C389.449 26.916 389.245 26.028 389.245 25.032ZM397.597 25.05C397.597 24.306 397.447 23.658 397.147 23.106C396.847 22.554 396.439 22.134 395.923 21.846C395.419 21.546 394.861 21.396 394.249 21.396C393.637 21.396 393.079 21.54 392.575 21.828C392.071 22.116 391.669 22.536 391.369 23.088C391.069 23.64 390.919 24.288 390.919 25.032C390.919 25.788 391.069 26.448 391.369 27.012C391.669 27.564 392.071 27.99 392.575 28.29C393.079 28.578 393.637 28.722 394.249 28.722C394.861 28.722 395.419 28.578 395.923 28.29C396.439 27.99 396.847 27.564 397.147 27.012C397.447 26.448 397.597 25.794 397.597 25.05ZM403.659 21.954C403.983 21.39 404.463 20.922 405.099 20.55C405.747 20.166 406.497 19.974 407.349 19.974C408.225 19.974 409.017 20.184 409.725 20.604C410.445 21.024 411.009 21.618 411.417 22.386C411.825 23.142 412.029 24.024 412.029 25.032C412.029 26.028 411.825 26.916 411.417 27.696C411.009 28.476 410.445 29.082 409.725 29.514C409.017 29.946 408.225 30.162 407.349 30.162C406.509 30.162 405.765 29.976 405.117 29.604C404.481 29.22 403.995 28.746 403.659 28.182V34.68H402.021V20.136H403.659V21.954ZM410.355 25.032C410.355 24.288 410.205 23.64 409.905 23.088C409.605 22.536 409.197 22.116 408.681 21.828C408.177 21.54 407.619 21.396 407.007 21.396C406.407 21.396 405.849 21.546 405.333 21.846C404.829 22.134 404.421 22.56 404.109 23.124C403.809 23.676 403.659 24.318 403.659 25.05C403.659 25.794 403.809 26.448 404.109 27.012C404.421 27.564 404.829 27.99 405.333 28.29C405.849 28.578 406.407 28.722 407.007 28.722C407.619 28.722 408.177 28.578 408.681 28.29C409.197 27.99 409.605 27.564 409.905 27.012C410.205 26.448 410.355 25.788 410.355 25.032ZM415.823 21.954C416.147 21.39 416.627 20.922 417.263 20.55C417.911 20.166 418.661 19.974 419.513 19.974C420.389 19.974 421.181 20.184 421.889 20.604C422.609 21.024 423.173 21.618 423.581 22.386C423.989 23.142 424.193 24.024 424.193 25.032C424.193 26.028 423.989 26.916 423.581 27.696C423.173 28.476 422.609 29.082 421.889 29.514C421.181 29.946 420.389 30.162 419.513 30.162C418.673 30.162 417.929 29.976 417.281 29.604C416.645 29.22 416.159 28.746 415.823 28.182V34.68H414.185V20.136H415.823V21.954ZM422.519 25.032C422.519 24.288 422.369 23.64 422.069 23.088C421.769 22.536 421.361 22.116 420.845 21.828C420.341 21.54 419.783 21.396 419.171 21.396C418.571 21.396 418.013 21.546 417.497 21.846C416.993 22.134 416.585 22.56 416.273 23.124C415.973 23.676 415.823 24.318 415.823 25.05C415.823 25.794 415.973 26.448 416.273 27.012C416.585 27.564 416.993 27.99 417.497 28.29C418.013 28.578 418.571 28.722 419.171 28.722C419.783 28.722 420.341 28.578 420.845 28.29C421.361 27.99 421.769 27.564 422.069 27.012C422.369 26.448 422.519 25.788 422.519 25.032Z" fill="white"/> </svg>';
//                 var invoicemerger = new PDFMerger();
//                 let invoiceSettingsDataArray = await primary.model(constants.MODELS.invoicesetting, invoiceSettingModel).find({}).lean();
//                 if (invoiceSettingsDataArray && invoiceSettingsDataArray.length > 0) {
//                     let invoiceSettingsData = invoiceSettingsDataArray[0];
//                     async.forEachSeries(orderids, (order, next_order) => {
//                         var merger = new PDFMerger();
//                         if (order._id && order._id.trim() != '' && order._id != null && mongoose.Types.ObjectId.isValid(order._id)) {
//                             (async () => {
//                                 let orderData = await primary.model(constants.MODELS.order, orderModel).findById(order._id).populate([
//                                     // { path: 'variants.variantId', model: primary.model(constants.MODELS.variant, variantModel), select: '-status -createdBy -updatedBy -createdAt -updatedAt -__v' },
//                                     { path: 'addressId', model: primary.model(constants.MODELS.address, addressModel), select: '-status -createdBy -updatedBy -createdAt -updatedAt -__v' },
//                                     { path: 'createBy', model: primary.model(constants.MODELS.users, userModel), select: '_id fullname country_code mobile' },
//                                     { path: 'replaceorderid', model: primary.model(constants.MODELS.order, orderModel), select: 'orderId' }
//                                 ]).select('-is_download -status -updatedBy -updatedAt -__v').lean();
//                                 if (orderData && orderData != null) {
//                                     if (orderData.fullfill_status === 'pending') {
//                                         const invoiceNo = helper.generateINVOId(orderData.orderId);
//                                         orderData.invoiceNo = invoiceNo;
//                                         let replacerow = `<tr>
//                                        <td style="font-size: 14px;font-weight: 500;padding: 0;"><span
//                                            style="font-weight: 600;">Replace order From : </span> ${(orderData.replaceorder) ? orderData?.replaceorderid?.orderId : ''}</td>
//                                      </tr>`;
//                                         let finalvariantArray = [];
//                                         async.forEachSeries(orderData.variants, (variant, next_variant) => {
//                                             (async () => {
//                                                 let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(variant.variantId).populate([
//                                                     {path : 'productId',  model : primary.model(constants.MODELS.product, productModel) , select : 'product_name' },
//                                                     {path : 'sizeId',  model : primary.model(constants.MODELS.size, sizeModel) , select : 'size_name' }
//                                                 ]).lean();
//                                                 // let productData = await primary.model(constants.MODELS.product, productModel).findById(variant.variantId.productId).select('-status -createdBy -updatedBy -createdAt -updatedAt -__v').lean();
//                                                 // variant.variantId.productId = productData;
//                                                 // let sizeData = await primary.model(constants.MODELS.size, sizeModel).findById(variant.variantId.sizeId).select('_id size_name').lean();
//                                                 // variant.variantId.sizeId = sizeData;
//                                                 let Tax = parseFloat(parseFloat(parseFloat(variant.discounted_amount * 12) / 100).toFixed(2));
//                                                 let Taxableamount = parseFloat(parseFloat(variant.discounted_amount - Tax).toFixed(2));
//                                                 veriants += `
//                                                 <tr>
//                                                     <td style="font-size: 14px;font-weight: 500;padding: 8px 10px;border:2px solid black;border-spacing: 0;">${variantData.productId.product_name}</td>
//                                                     <td style="font-size: 14px;font-weight: 500;padding: 8px 10px;border:2px solid black;border-spacing: 0;">${variantData.SKUID}</td>
//                                                     <td style="font-size: 14px;font-weight: 500;padding: 8px 10px;border:2px solid black;border-spacing: 0;">${variantData.sizeId.size_name}</td>
//                                                     <td style="font-size: 14px;font-weight: 500;padding: 8px 10px;border:2px solid black;border-spacing: 0;">${variant.quantity}</td>
//                                                     <td style="font-size: 14px;font-weight: 500;padding: 8px 10px;border:2px solid black;border-spacing: 0;">${variant.gross_amount}</td>
//                                                     <td style="font-size: 14px;font-weight: 500;padding: 8px 10px;border:2px solid black;border-spacing: 0;">${variant.ps_coupon_discount}</td>
//                                                     <td style="font-size: 14px;font-weight: 500;padding: 8px 10px;border:2px solid black;border-spacing: 0;">${Taxableamount}</td>
//                                                     <td style="font-size: 14px;font-weight: 500;padding: 8px 10px;border:2px solid black;border-spacing: 0;">
//                                                     <table style="width: 100%;border: none;border-spacing: 0;">
//                                                         <tbody>
//                                                             <tr><td style="border: none;font-size: 14px;font-weight: 500;padding: 0;">GST @12.0%</td></tr>
//                                                             <tr><td style="border: none;font-size: 14px;font-weight: 500;padding: 0;">${(orderData.currency == 'INR') ? '₹ ' : '$ '} ${Tax}</td></tr>
//                                                         </tbody>
//                                                     </table>
//                                                     </td>
//                                                     <td style="font-size: 14px;font-weight: 500;padding: 8px 10px;border:2px solid black;border-spacing: 0;">${(orderData.currency == 'INR') ? '₹ ' : '$ '} ${variant.discounted_amount}</td>
//                                                 </tr>
//                                                 `
//                                                 // let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(variant.variantId).lean();
//                                                 let headerdata = {
//                                                     headers: {
//                                                         'Content-Type': 'application/json;charset=UTF-8',
//                                                         "Access-Control-Allow-Origin": "*",
//                                                         "api-key": process.env.DTDC_CONSIGNMENT_API_KEY
//                                                     }
//                                                 };
//                                                 console.log("headerdata->",headerdata);
//                                                 let orderconsignmentarray = [];
//                                                 let orderconsignmentobj = {
//                                                     "customer_code": process.env.DTDC_CONSIGNMENT_CUSTOMER_CODE,
//                                                     "service_type_id": process.env.DTDC_CONSIGNMENT_SERVICE_TYPE_ID,
//                                                     "load_type": process.env.DTDC_CONSIGNMENT_LOAD_TYPE,
//                                                     "description": variantData.SKUID.toString(),
//                                                     "cod_favor_of": (orderData.financial_status == 'cod') ? "" : "",
//                                                     "cod_amount": (orderData.financial_status == 'cod') ? variant.discounted_amount.toString() : "",
//                                                     "cod_collection_mode": (orderData.financial_status == 'cod') ? "CASH" : "",
//                                                     "consignment_type": "Forward",
//                                                     "dimension_unit": variantData.dimension_unit,
//                                                     "length": variantData.productlength,
//                                                     "width": variantData.width,
//                                                     "height": variantData.height,
//                                                     "weight_unit": variantData.weight_unit,
//                                                     "weight": variantData.weight,
//                                                     "declared_value": variant.discounted_amount.toString(),
//                                                     "invoice_number": orderData.invoiceNo.toString(),
//                                                     "invoice_date": new Date().toDateString().toString(),
//                                                     "customer_reference_number": orderData.orderId.toString(),
//                                                     "commodity_id": "magic hair care",
//                                                     "origin_details": {
//                                                         "name": process.env.DTDC_ORIGIN_NAME,
//                                                         "phone": process.env.DTDC_ORIGIN_PHONE,
//                                                         "address_line_1": process.env.DTDC_ORIGIN_ADDRESS,
//                                                         "pincode": process.env.DTDC_ORIGIN_PINCODE,
//                                                         "city": process.env.DTDC_ORIGIN_CITY,
//                                                         "state": process.env.DTDC_ORIGIN_STATE
//                                                     },
//                                                     "destination_details": {
//                                                         "name": orderData.addressId.fullname,
//                                                         "phone": orderData.addressId.mobile,
//                                                         "alternate_phone": (orderData.addressId.alternate_phone && orderData.addressId.alternate_phone.trim() != '') ? orderData.addressId.alternate_phone : orderData.addressId.mobile,
//                                                         "address_line_1": orderData.addressId.building + ' ' + orderData.addressId.sector + ' ' + orderData.addressId.land_mark + ' ' + orderData.addressId.city + ' ' + orderData.addressId.state + ' ' + orderData.addressId.country + ' ' + orderData.addressId.pincode,
//                                                         "pincode": orderData.addressId.pincode,
//                                                         "city": orderData.addressId.city,
//                                                         "state": orderData.addressId.state
//                                                     }
//                                                 };
//                                                 console.log("orderconsignmentobj->",orderconsignmentobj);
//                                                 orderconsignmentarray.push(orderconsignmentobj);
//                                                 let postdata = {
//                                                     "consignments": orderconsignmentarray
//                                                 }
//                                                 console.log("postdata->",postdata);
//                                                 let url = process.env.DTDC_CONSIGNMENT_URL;
//                                                 let responseData = await axios.post(url, postdata, headerdata);
//                                                 console.log("responseData->",responseData);
//                                                 variant.shippingdata = responseData.data.data;
//                                                 finalvariantArray.push(variant);
//                                                 console.log("finalvariantArray->",finalvariantArray);
//                                                 let labalurl = process.env.DTDC_LABEL_API_URL;
//                                                 let labalheaderdata = {
//                                                     headers: {
//                                                         'Content-Type': 'application/json;charset=UTF-8',
//                                                         "Access-Control-Allow-Origin": "*",
//                                                         "api-key": process.env.DTDC_CONSIGNMENT_API_KEY
//                                                     }
//                                                 };
//                                                 console.log("labalheaderdata->",labalheaderdata);
//                                                 console.log("responseData.data->",responseData.data);
//                                                 let labalpostdata = {
//                                                     "reference_number": responseData.data.data[0].reference_number
//                                                 };
//                                                 console.log("labalheaderdata->",labalheaderdata);
//                                                 let response = await axios.post(labalurl, labalpostdata, labalheaderdata);
//                                                 console.log("response->",response);
//                                                 if (response && response.data && response.data.data[0].label) {
//                                                     const buffer = Buffer.from(response.data.data[0].label, "base64");
//                                                     await merger.add(buffer);
//                                                 } else {
//                                                     return responseManager.badrequest({ message: 'Error occur...!' }, res);
//                                                 }
//                                                 next_variant();
//                                             })().catch((error) => {
//                                                 return responseManager.onError(error, res);
//                                             });
//                                         }, async () => {
//                                             QRcode.toDataURL(orderData.orderId, (err, code) => {
//                                                 (async () => {
//                                                     if (code) {
//                                                         console.log("in");
//                                                         orderData.QRcode = code;
//                                                         const dateObject = new Date(orderData.createdAt);
//                                                         const orderDate = dateObject.toLocaleDateString("en-GB");
//                                                         const currentdate = currentDate();
//                                                         let html = `
//                                                         <!DOCTYPE html>
//                                                         <html lang="en">
//                                                         <head>
//                                                         <meta charset="UTF-8">
//                                                         <meta name="viewport" content="width=device-width, initial-scale=1.0">
//                                                         <title>E-commerce || Invoice</title>
//                                                         <style>
//                                                             *{
//                                                             margin: 0;
//                                                             }
//                                                             /* Set padding for page breaks */
//                                                             table.page-break {
//                                                                 page-break-after: always !important;
//                                                                 padding-top: 20px !important; /* Adjust as needed */
//                                                             }
//                                                             @media print {
//                                                                 /* Set padding for page breaks */
//                                                                 table.page-break {
//                                                                     page-break-after: always !important;
//                                                                     padding-top: 20px !important; /* Adjust as needed */
//                                                                 }
//                                                             }
//                                                         </style>
//                                                         </head>
//                                                         <body>
//                                                             <table class="page-break" style="width: 1024px;margin: 0 auto;border: none;font-family: Arial, sans-serif;" border="1" cellspacing="10" cellpadding="0">
//                                                                 <tbody>
//                                                                     <tr>
//                                                                         <td style="padding: 20px;border: none;">
//                                                                             <table style="width: 100%;border-spacing: 0;">
//                                                                                 <tbody>
//                                                                                 <tr>
//                                                                                     <td>
//                                                                                     <table style="width: 100%;border-spacing: 0;border-collapse: collapse;">
//                                                                                         <tbody>
//                                                                                         <tr>
//                                                                                             <td width="30%" style="padding: 10px;border:2px solid black;">
//                                                                                             <span style="display: block;font-size: 18px;font-weight: 600;padding-bottom: 6px;">Deliver To.</span>      
//                                                                                             <span style="display: block;width: 100%;font-size: 16px;font-weight: 500;letter-spacing: 1.1px;">${orderData.createBy.fullname} ${orderData.addressId.building}, ${orderData.addressId.sector}, ${orderData.addressId.city}, ${orderData.addressId.state}, ${orderData.addressId.country}-${orderData.addressId.pincode}</span>
//                                                                                             <span style="display: block;width: 100%;font-size: 16px;font-weight: 600;padding-top: 5px;">${orderData.createBy.country_code} ${orderData.createBy.mobile}</span>
//                                                                                             </td>
//                                                                                             <td width="70%" style="vertical-align: top;padding: 0;border:2px solid black;" rowspan="2">
//                                                                                             <table style="width: 100%;border-spacing: 0;">
//                                                                                                 <tbody>
//                                                                                                 <tr>
//                                                                                                     <td style="padding: 0;overflow: hidden;padding-bottom: 15px;">
//                                                                                                     ${orderData.financial_status === 'cod' ? codSVG : ''}
//                                                                                                     </td>
//                                                                                                 </tr>
//                                                                                                 <tr>
//                                                                                                     <td style="padding: 16px;padding-top: 0;">
//                                                                                                     <table style="width: 100%;border-spacing: 0;">
//                                                                                                         <tr>
//                                                                                                         <td style="font-size: 14px;font-weight: 500;padding: 0;"><span style="font-weight: 600;">Order No : </span>${orderData.orderId}</td>
//                                                                                                         <td rowspan=" ${orderData.replaceorder ? '6' : '5'}" style="text-align: -webkit-right; padding: 0;">
//                                                                                                             <div style="width: 200px;height: 200px;">
//                                                                                                             <img src=${orderData.QRcode} style="width: 100%;"></img>
//                                                                                                             </div>
//                                                                                                         </td>
//                                                                                                         </tr>
//                                                                                                         <tr>
//                                                                                                         <td style="font-size: 14px;font-weight: 500;padding: 0;"><span style="font-weight: 600;">Order Date : </span>${orderDate}</td>
//                                                                                                         </tr>
//                                                                                                         <tr>
//                                                                                                         <td style="font-size: 14px;font-weight: 500;padding: 0;"><span style="font-weight: 600;">Invoice No : </span>${orderData.invoiceNo}</td>
//                                                                                                         </tr>
//                                                                                                         <tr>
//                                                                                                         <td style="font-size: 14px;font-weight: 500;padding: 0;"><span style="font-weight: 600;">Invoice Date : </span>${currentdate}</td>
//                                                                                                         </tr>
//                                                                                                         <tr>
//                                                                                                         <td style="font-size: 14px;font-weight: 500;padding: 0;"><span style="font-weight: 600;">GSTIN : </span> ${invoiceSettingsData.gst_no}</td>
//                                                                                                         </tr>
//                                                                                                         ${orderData.replaceorder ? replacerow : ''}
//                                                                                                     </table>
//                                                                                                     </td>
//                                                                                                 </tr>
//                                                                                                 </tbody>
//                                                                                             </table>
//                                                                                             </td>
//                                                                                         </tr>
//                                                                                         <tr>
//                                                                                             <td style="padding: 10px;border:2px solid black;">
//                                                                                             <span style="display: block;font-size: 18px;font-weight: 600;padding-bottom: 6px;">Deliver From.</span>    
//                                                                                             <span style="display: block;width: 100%;font-size: 16px;font-weight: 500;letter-spacing: 1.1px;">${invoiceSettingsData.company_name} ${invoiceSettingsData.company_address} ${invoiceSettingsData.support_email}</span>
//                                                                                             <span style="display: block;width: 100%;font-size: 16px;font-weight: 600;padding-top: 5px;">${invoiceSettingsData.support_mobile}</span>
//                                                                                             </td>
//                                                                                         </tr>
//                                                                                         </tbody>
//                                                                                     </table>
//                                                                                     </td>
//                                                                                 </tr>
//                                                                                 <tr>
//                                                                                     <td>
//                                                                                     <table style="width: 100%;border-spacing: 0;">
//                                                                                         <tbody>
//                                                                                         <tr>
//                                                                                             <td width="300px"><span style="display: block;border: 1px dashed black;"></span></td>
//                                                                                             <td width="70px"><span style="display: block;text-align: center;font-size: 14px;font-weight: 600;letter-spacing: 0.1em;">Fold Here</span></td>
//                                                                                             <td width="300px"><span style="display: block;border: 1px dashed black;"></span></td>
//                                                                                         </tr>
//                                                                                         </tbody>
//                                                                                     </table>
//                                                                                     </td>
//                                                                                 </tr>
//                                                                                 <tr>
//                                                                                     <td colspan="6">
//                                                                                     <table style="border-collapse: collapse;border-spacing: 0;width: 100%;">
//                                                                                         <thead>
//                                                                                         <th style="font-size: 14px;padding: 8px 10px;border:2px solid black;border-spacing: 0;text-align: left;text-wrap: nowrap;">Product Name</th>
//                                                                                         <th style="font-size: 14px;padding: 8px 10px;border:2px solid black;border-spacing: 0;text-align: left;text-wrap: nowrap;">SKUID</th>
//                                                                                         <th style="font-size: 14px;padding: 8px 10px;border:2px solid black;border-spacing: 0;text-align: left;text-wrap: nowrap;">Size</th>
//                                                                                         <th style="font-size: 14px;padding: 8px 10px;border:2px solid black;border-spacing: 0;text-align: left;text-wrap: nowrap;">Qty</th>
//                                                                                         <th style="font-size: 14px;padding: 8px 10px;border:2px solid black;border-spacing: 0;text-align: left;text-wrap: nowrap;">Gross Amount</th>
//                                                                                         <th style="font-size: 14px;padding: 8px 10px;border:2px solid black;border-spacing: 0;text-align: left;text-wrap: nowrap;">Discount</th>
//                                                                                         <th style="font-size: 14px;padding: 8px 10px;border:2px solid black;border-spacing: 0;text-align: left;text-wrap: nowrap;">Taxable Amount</th>
//                                                                                         <th style="font-size: 14px;padding: 8px 10px;border:2px solid black;border-spacing: 0;text-align: left;text-wrap: nowrap;">Taxes(CGST,SGST)</th>
//                                                                                         <th style="font-size: 14px;padding: 8px 10px;border:2px solid black;border-spacing: 0;text-align: left;text-wrap: nowrap;">Payable Amount</th>
//                                                                                         </thead>
//                                                                                         <tbody>
//                                                                                             ${veriants}
//                                                                                             <tr>
//                                                                                                 <td colspan="7" style="border: 2px solid black;border-spacing: 0;padding: 20px;">
//                                                                                                 <table style="width: 100%;border-collapse: collapse;border-spacing: 0;">
//                                                                                                     <tbody>
//                                                                                                     <tr>
//                                                                                                         <td style="font-weight: 600;font-size: 18px;">Payment info&nbsp;:&nbsp;</td>
//                                                                                                         <td rowspan="2" style="text-align: right;font-weight: 600;font-size: 18px;">Grand Total : &nbsp;&nbsp;</td>
//                                                                                                     </tr>
//                                                                                                     <tr style="">
//                                                                                                         <td style="font-size: 14px;color: rgba(0,0,0,0.9);letter-spacing:0.05rem;padding-top: 5px;">${orderData.payment_type} - ${orderData.createBy.mobile}</td>
//                                                                                                     </tr>
//                                                                                                     </tbody>
//                                                                                                 </table>
//                                                                                                 </td>
//                                                                                                 <td colspan="1" style="font-size: 18px;font-weight: 500;padding: 6px 10px;border: 2px solid black;border-spacing: 0;">${(orderData.currency == 'INR') ? '₹ ' : '$ '} ${orderData.total_gst}</td>
//                                                                                                 <td colspan="1" style="font-size: 18px;font-weight: 500;padding: 6px 10px;border: 2px solid black;border-spacing: 0;">${(orderData.currency == 'INR') ? '₹ ' : '$ '} ${orderData.total_pay}</td>
//                                                                                             </tr>
//                                                                                         </tbody>
//                                                                                     </table>
//                                                                                     </td>
//                                                                                 </tr>
//                                                                                 <tr>
//                                                                                     <td style="padding:0;">
//                                                                                     <div style="display: flex;align-items: center;">
// <svg xmlns="http://www.w3.org/2000/svg" width="120" height="60" viewBox="0 0 548 264" fill="none">
// <g clip-path="url(#clip0_2587_8111)">
// <path d="M57.6198 23.1104V26.7204H38.6198V89.8004H34.3398V26.7204H15.3398V23.1104H57.6198Z" fill="black"/>
// <path d="M117.18 23.1104V89.8004H112.9V57.5004H73.9597V89.8004H69.6797V23.1104H73.9597V53.8904H112.91V23.1104H117.18Z" fill="black"/>
// <path d="M172.56 72.6999H140.93L134.56 89.7999H129.91L154.42 24.6299H159.17L183.59 89.7999H178.93L172.56 72.6999ZM171.23 69.0899L156.8 30.2399L142.26 69.0999H171.23V69.0899Z" fill="black"/>
// <path d="M243.91 89.8H239.63L200.5 30.14V89.8H196.22V23.21H200.5L239.64 82.68V23.21H243.92V89.8H243.91Z" fill="black"/>
// <path d="M296.439 89.8004L265.759 58.3503V89.8004H261.479V23.1104H265.759V54.8404L296.439 23.1104H301.949L269.459 56.5504L302.049 89.8004H296.439Z" fill="black"/>
// <path d="M383.65 23.1104L362.65 62.8204V89.8004H358.38V62.8204L337.2 23.1104H342.05L360.48 58.8304L378.81 23.1104H383.65Z" fill="black"/>
// <path d="M405.499 87.3305C401.639 85.1805 398.609 82.0905 396.429 78.0705C394.249 74.0505 393.149 69.3505 393.149 63.9605C393.149 58.6405 394.259 53.9705 396.479 49.9505C398.699 45.9305 401.749 42.8605 405.649 40.7405C409.549 38.6205 413.899 37.5605 418.709 37.5605C423.519 37.5605 427.859 38.6205 431.729 40.7405C435.589 42.8605 438.619 45.9205 440.799 49.9105C442.979 53.9005 444.079 58.5905 444.079 63.9705C444.079 69.3505 442.969 74.0605 440.749 78.0805C438.529 82.1005 435.479 85.1905 431.579 87.3405C427.679 89.4905 423.329 90.5705 418.519 90.5705C413.699 90.5605 409.359 89.4905 405.499 87.3305ZM429.009 84.2405C432.269 82.5605 434.879 80.0105 436.849 76.5905C438.809 73.1705 439.799 68.9605 439.799 63.9605C439.799 59.0205 438.819 54.8405 436.849 51.4205C434.889 48.0005 432.289 45.4505 429.059 43.7705C425.829 42.0905 422.349 41.2505 418.609 41.2505C414.869 41.2505 411.399 42.0905 408.209 43.7705C405.009 45.4505 402.429 48.0005 400.469 51.4205C398.509 54.8405 397.519 59.0205 397.519 63.9605C397.519 68.9605 398.479 73.1705 400.419 76.5905C402.349 80.0105 404.919 82.5605 408.119 84.2405C411.319 85.9205 414.789 86.7605 418.519 86.7605C422.249 86.7605 425.749 85.9205 429.009 84.2405Z" fill="black"/>
// <path d="M502.59 38.2207V89.8007H498.32V78.5907C496.86 82.5207 494.44 85.5107 491.05 87.5707C487.66 89.6307 483.78 90.6607 479.41 90.6607C473.27 90.6607 468.25 88.7807 464.35 85.0107C460.46 81.2407 458.51 75.6507 458.51 68.2407V38.2207H462.69V67.9607C462.69 74.1007 464.24 78.8107 467.35 82.0707C470.45 85.3307 474.66 86.9607 479.98 86.9607C485.55 86.9607 490 85.1907 493.33 81.6407C496.65 78.0907 498.32 72.8407 498.32 65.8707V38.2207H502.59Z" fill="black"/>
// <path d="M521.59 89.0404C520.89 88.3404 520.55 87.4603 520.55 86.3803C520.55 85.3003 520.9 84.4204 521.59 83.7204C522.29 83.0204 523.17 82.6804 524.25 82.6804C525.26 82.6804 526.12 83.0304 526.82 83.7204C527.52 84.4204 527.86 85.3003 527.86 86.3803C527.86 87.4603 527.51 88.3404 526.82 89.0404C526.12 89.7404 525.27 90.0804 524.25 90.0804C523.17 90.0904 522.29 89.7404 521.59 89.0404ZM526.34 23.1104L525.87 73.5603H522.16L521.59 23.1104H526.34Z" fill="black"/>
// <path d="M47.8101 116.489V122.159H29.8101V134.659H43.8401V140.329H29.8201V158.869H22.8701V116.479H47.8101V116.489Z" fill="black"/>
// <path d="M63.9497 156.53C60.6297 154.68 58.0097 152.1 56.0797 148.78C54.1497 145.47 53.1797 141.73 53.1797 137.59C53.1797 133.45 54.1497 129.72 56.0797 126.43C58.0097 123.14 60.6297 120.56 63.9497 118.71C67.2597 116.86 70.8897 115.93 74.8397 115.93C78.8297 115.93 82.4697 116.86 85.7897 118.71C89.0997 120.56 91.7197 123.13 93.6297 126.43C95.5397 129.73 96.4997 133.45 96.4997 137.59C96.4997 141.73 95.5397 145.47 93.6297 148.78C91.7197 152.09 89.1097 154.68 85.7897 156.53C82.4797 158.38 78.8297 159.31 74.8397 159.31C70.8897 159.31 67.2597 158.38 63.9497 156.53ZM82.3397 151.35C84.5397 150.07 86.2497 148.24 87.4897 145.86C88.7297 143.48 89.3497 140.73 89.3497 137.59C89.3497 134.46 88.7297 131.71 87.4897 129.36C86.2497 127 84.5297 125.19 82.3397 123.93C80.1397 122.67 77.6397 122.04 74.8397 122.04C72.0397 122.04 69.5297 122.67 67.3397 123.93C65.1397 125.19 63.4297 127 62.1897 129.36C60.9497 131.72 60.3297 134.46 60.3297 137.59C60.3297 140.72 60.9497 143.48 62.1897 145.86C63.4297 148.24 65.1497 150.07 67.3397 151.35C69.5397 152.63 72.0397 153.27 74.8397 153.27C77.6397 153.27 80.1397 152.63 82.3397 151.35Z" fill="black"/>
// <path d="M126.56 158.879L116.8 141.919H111.49V158.879H104.54V116.489H119.18C122.43 116.489 125.19 117.059 127.44 118.199C129.7 119.339 131.38 120.859 132.5 122.769C133.62 124.679 134.18 126.819 134.18 129.169C134.18 131.939 133.38 134.449 131.77 136.699C130.16 138.959 127.69 140.489 124.36 141.309L134.85 158.879H126.56ZM111.49 136.369H119.18C121.78 136.369 123.74 135.719 125.07 134.419C126.39 133.119 127.05 131.369 127.05 129.169C127.05 126.969 126.4 125.259 125.1 124.019C123.8 122.779 121.83 122.159 119.18 122.159H111.49V136.369Z" fill="black"/>
// <path d="M192.8 116.489L178.77 143.509V158.879H171.82V143.509L157.73 116.489H165.48L175.3 137.289L185.12 116.489H192.8Z" fill="black"/>
// <path d="M207.96 156.53C204.64 154.68 202.02 152.1 200.09 148.78C198.16 145.47 197.19 141.73 197.19 137.59C197.19 133.45 198.16 129.72 200.09 126.43C202.02 123.14 204.64 120.56 207.96 118.71C211.27 116.86 214.9 115.93 218.85 115.93C222.84 115.93 226.48 116.86 229.8 118.71C233.11 120.56 235.73 123.13 237.64 126.43C239.55 129.73 240.51 133.45 240.51 137.59C240.51 141.73 239.55 145.47 237.64 148.78C235.73 152.09 233.12 154.68 229.8 156.53C226.49 158.38 222.84 159.31 218.85 159.31C214.91 159.31 211.28 158.38 207.96 156.53ZM226.35 151.35C228.55 150.07 230.26 148.24 231.5 145.86C232.74 143.48 233.36 140.73 233.36 137.59C233.36 134.46 232.74 131.71 231.5 129.36C230.26 127 228.54 125.19 226.35 123.93C224.15 122.67 221.65 122.04 218.85 122.04C216.05 122.04 213.54 122.67 211.35 123.93C209.15 125.19 207.44 127 206.2 129.36C204.96 131.72 204.34 134.46 204.34 137.59C204.34 140.72 204.96 143.48 206.2 145.86C207.44 148.24 209.16 150.07 211.35 151.35C213.55 152.63 216.05 153.27 218.85 153.27C221.65 153.27 224.16 152.63 226.35 151.35Z" fill="black"/>
// <path d="M255.45 116.489V143.509C255.45 146.719 256.29 149.139 257.98 150.769C259.67 152.399 262.02 153.209 265.02 153.209C268.07 153.209 270.44 152.399 272.13 150.769C273.82 149.139 274.66 146.719 274.66 143.509V116.489H281.61V143.389C281.61 146.849 280.86 149.769 279.35 152.169C277.85 154.569 275.83 156.359 273.31 157.539C270.79 158.719 268 159.309 264.95 159.309C261.9 159.309 259.12 158.719 256.62 157.539C254.12 156.359 252.14 154.569 250.67 152.169C249.21 149.769 248.47 146.839 248.47 143.389V116.489H255.45Z" fill="black"/>
// <path d="M313.88 158.879L304.12 141.919H298.81V158.879H291.86V116.489H306.5C309.75 116.489 312.51 117.059 314.76 118.199C317.02 119.339 318.7 120.859 319.82 122.769C320.94 124.679 321.5 126.819 321.5 129.169C321.5 131.939 320.7 134.449 319.09 136.699C317.48 138.959 315.01 140.489 311.68 141.309L322.17 158.879H313.88ZM298.82 136.369H306.51C309.11 136.369 311.07 135.719 312.4 134.419C313.72 133.119 314.38 131.369 314.38 129.169C314.38 126.969 313.73 125.259 312.43 124.019C311.13 122.779 309.16 122.159 306.51 122.159H298.82V136.369Z" fill="black"/>
// <path d="M50.9901 208.409C49.9701 210.319 48.3501 211.879 46.1101 213.079C43.8701 214.279 41.0101 214.879 37.5101 214.879H29.8201V232.079H22.8701V189.689H37.5101C40.7601 189.689 43.5201 190.249 45.7701 191.369C48.0301 192.489 49.7101 193.999 50.8301 195.909C51.9501 197.819 52.5101 199.959 52.5101 202.319C52.5101 204.469 52.0001 206.499 50.9901 208.409ZM43.4201 207.399C44.7201 206.199 45.3701 204.499 45.3701 202.309C45.3701 197.669 42.7501 195.359 37.5001 195.359H29.8101V209.209H37.5001C40.1501 209.199 42.1201 208.599 43.4201 207.399Z" fill="black"/>
// <path d="M67.27 189.68V216.7C67.27 219.91 68.11 222.33 69.8 223.96C71.49 225.59 73.84 226.4 76.84 226.4C79.89 226.4 82.26 225.59 83.95 223.96C85.64 222.33 86.48 219.91 86.48 216.7V189.68H93.43V216.58C93.43 220.04 92.68 222.96 91.17 225.36C89.67 227.76 87.65 229.55 85.13 230.73C82.61 231.91 79.82 232.5 76.77 232.5C73.72 232.5 70.94 231.91 68.44 230.73C65.94 229.55 63.96 227.76 62.49 225.36C61.03 222.96 60.29 220.03 60.29 216.58V189.68H67.27Z" fill="black"/>
// <path d="M125.71 232.079L115.95 215.119H110.64V232.079H103.69V189.689H118.33C121.58 189.689 124.34 190.259 126.59 191.399C128.85 192.539 130.53 194.059 131.65 195.979C132.77 197.889 133.33 200.029 133.33 202.379C133.33 205.149 132.53 207.659 130.92 209.909C129.31 212.169 126.84 213.699 123.51 214.519L134 232.079H125.71ZM110.64 209.569H118.33C120.93 209.569 122.89 208.919 124.22 207.619C125.54 206.319 126.2 204.569 126.2 202.369C126.2 200.169 125.55 198.459 124.25 197.219C122.95 195.979 120.98 195.359 118.33 195.359H110.64V209.569Z" fill="black"/>
// <path d="M144.04 199.63C145.97 196.34 148.59 193.76 151.91 191.91C155.22 190.06 158.85 189.13 162.8 189.13C167.31 189.13 171.33 190.24 174.85 192.45C178.37 194.67 180.92 197.81 182.51 201.87H174.15C173.05 199.63 171.53 197.97 169.57 196.87C167.62 195.77 165.36 195.22 162.8 195.22C159.99 195.22 157.49 195.85 155.3 197.11C153.1 198.37 151.39 200.18 150.15 202.54C148.91 204.9 148.29 207.64 148.29 210.77C148.29 213.9 148.91 216.65 150.15 219C151.39 221.36 153.11 223.18 155.3 224.46C157.5 225.74 160 226.38 162.8 226.38C165.36 226.38 167.62 225.83 169.57 224.73C171.52 223.63 173.05 221.97 174.15 219.73H182.51C180.92 223.8 178.37 226.93 174.85 229.12C171.33 231.32 167.32 232.41 162.8 232.41C158.81 232.41 155.18 231.49 151.88 229.63C148.58 227.77 145.97 225.21 144.04 221.91C142.11 218.62 141.14 214.89 141.14 210.75C141.14 206.61 142.1 202.92 144.04 199.63Z" fill="black"/>
// <path d="M225.68 189.68V232.07H218.73V213.53H198.78V232.07H191.83V189.68H198.78V207.86H218.73V189.68H225.68Z" fill="black"/>
// <path d="M261.61 223.42H243.86L240.81 232.08H233.55L248.74 189.63H256.79L271.98 232.08H264.66L261.61 223.42ZM259.66 217.74L252.77 198.04L245.82 217.74H259.66Z" fill="black"/>
// <path d="M286.07 231.01C283.79 230.01 282 228.6 280.7 226.77C279.4 224.94 278.75 222.81 278.75 220.37H286.19C286.35 222.2 287.07 223.7 288.36 224.88C289.64 226.06 291.44 226.65 293.76 226.65C296.16 226.65 298.03 226.07 299.37 224.91C300.71 223.75 301.38 222.26 301.38 220.43C301.38 219.01 300.96 217.85 300.13 216.95C299.3 216.06 298.26 215.36 297.02 214.88C295.78 214.39 294.06 213.86 291.87 213.29C289.1 212.56 286.86 211.82 285.13 211.06C283.4 210.31 281.93 209.14 280.71 207.55C279.49 205.96 278.88 203.85 278.88 201.21C278.88 198.77 279.49 196.64 280.71 194.81C281.93 192.98 283.64 191.58 285.83 190.6C288.03 189.62 290.57 189.14 293.45 189.14C297.56 189.14 300.92 190.17 303.55 192.22C306.17 194.27 307.63 197.09 307.91 200.67H300.22C300.1 199.13 299.37 197.8 298.02 196.71C296.68 195.61 294.91 195.06 292.71 195.06C290.72 195.06 289.09 195.57 287.83 196.58C286.57 197.6 285.94 199.06 285.94 200.97C285.94 202.27 286.34 203.34 287.13 204.17C287.92 205 288.93 205.66 290.15 206.15C291.37 206.64 293.04 207.17 295.15 207.74C297.96 208.51 300.24 209.29 302.01 210.06C303.78 210.83 305.28 212.02 306.52 213.63C307.76 215.24 308.38 217.38 308.38 220.07C308.38 222.23 307.8 224.26 306.64 226.17C305.48 228.08 303.79 229.62 301.58 230.78C299.36 231.94 296.75 232.52 293.74 232.52C290.91 232.5 288.34 232.01 286.07 231.01Z" fill="black"/>
// <path d="M324.801 195.3V207.74H339.441V213.41H324.801V226.4H341.271V232.07H317.851V189.62H341.271V195.29H324.801V195.3Z" fill="black"/>
// <path d="M494.88 137.349L478.788 159.194L453.308 121.83L427.634 159.583L412.115 138.086L360 216.07L407.703 215.691L453.974 146.521L470.936 172.389L454.004 197.511L435.23 173.28L427.184 185.349L454.004 223L480.733 184.295L500.858 216.101H547.947L494.88 137.349ZM399.678 202.946L387.107 202.015L412.648 163.832L419.291 173.403L399.678 202.946ZM488.574 173.178L495.862 163.862L522.519 202.946H508.832L488.574 173.178Z" fill="black"/>
// </g>
// <defs>
// <clipPath id="clip0_2587_8111">
// <rect width="547.96" height="263.75" fill="white"/>
// </clipPath>
// </defs>
// </svg>                                                                                       </div>
//                                                                                     </td>
//                                                                                 </tr>
//                                                                                 <tr>
//                                                                                     <td style="width: 100%;border: 2px solid black;border-spacing: 0;padding: 16px;">
//                                                                                     <div style="width: 100%;">
//                                                                                         <span style="font-weight: 600;display: block;padding-bottom: 10px;">Terms & Conditions:</span>
//                                                                                         <div>${invoiceSettingsData.tc}</div>
//                                                                                     </div>
//                                                                                     </td>
//                                                                                 </tr>
//                                                                                 </tbody>
//                                                                             </table>
//                                                                         </td>
//                                                                     </tr>
//                                                                 </tbody>
//                                                             </table>
//                                                         </body>
//                                                         </html>
//                                                         `;
//                                                         const browser = await puppeteer.launch({
//                                                             headless: 'new',
//                                                             executablePath: '/usr/bin/chromium-browser',
//                                                             args: ["--no-sandbox"]
//                                                         });
//                                                         // server code end...
//                                                         const page = await browser.newPage();
//                                                         await page.setContent(html, { waitUntil: 'domcontentloaded' });
//                                                         await page.emulateMediaType('screen');
//                                                         const pdf = await page.pdf({
//                                                             path: 'invoice.pdf',
//                                                             printBackground: true,
//                                                             format: 'A4',
//                                                         });
//                                                         await browser.close();
//                                                         const pdffileBuffer = fs.readFileSync('invoice.pdf');
//                                                         if (pdffileBuffer) {
//                                                             let invoiceresult = await awsCloud.saveToS3withInvoiceFileName(pdffileBuffer, 'Invoices', 'application/pdf', invoiceNo);
//                                                             const mergedPdfBuffer = await merger.saveAsBuffer();
//                                                             let result = await awsCloud.saveToS3(mergedPdfBuffer, adminData._id.toString(), 'application/pdf', 'Mergelable');
//                                                             let obj = {
//                                                                 invoiceNo: invoiceNo,
//                                                                 invoice_path: invoiceresult.data.Key,
//                                                                 is_download: true,
//                                                                 variants: finalvariantArray,
//                                                                 labalPath: result.data.Key,
//                                                                 fullfill_status: 'ready_to_ship',
//                                                                 ready_to_shipAt: new Date(),
//                                                                 ready_to_shipAtTimestamp: Date.now(),
//                                                                 ready_to_shipBy: new mongoose.Types.ObjectId(adminData._id),
//                                                                 updatedBy: new mongoose.Types.ObjectId(adminData._id),
//                                                                 updatedAt: new Date()
//                                                             };
//                                                             // console.log('order id :',orderData.orderId);
//                                                             await primary.model(constants.MODELS.order, orderModel).findByIdAndUpdate(orderData._id, obj);
//                                                             // console.log('updatedOrdersData :', updatedOrdersData);
//                                                             await invoicemerger.add('invoice.pdf');
//                                                             veriants = '';
//                                                             next_order();
//                                                         } else {
//                                                             return responseManager.onError('Unable to generate invoice, Please try again...!', res);
//                                                         }
//                                                     } else {
//                                                         return responseManager.onError(err, res);
//                                                     }
//                                                 })().catch((error) => {
//                                                     return responseManager.onError(error, res);
//                                                 });
//                                             });
//                                         });
//                                     } else if (orderData.fullfill_status === 'ready_to_ship') {
//                                         return responseManager.badrequest({ message: 'Order is already accept...!' }, res);
//                                     } else if (orderData.fullfill_status === 'shipped') {
//                                         return responseManager.badrequest({ message: 'Order is shipped...!' }, res);
//                                     } else if (orderData.fullfill_status === 'delivered') {
//                                         return responseManager.badrequest({ message: 'Order is delivered...!' }, res);
//                                     } else if (orderData.fullfill_status === 'rto') {
//                                         return responseManager.badrequest({ message: 'Order is rto...!' }, res);
//                                     } else {
//                                         return responseManager.badrequest({ message: 'Order is cancelled...!' }, res);
//                                     }
//                                 } else {
//                                     return responseManager.badrequest({ message: 'Invalid order details...' }, res);
//                                 }
//                             })().catch((error) => {
//                                 return responseManager.onError(error, res);
//                             });
//                         } else {
//                             return responseManager.badrequest({ message: 'Invalid order details...' }, res);
//                         }
//                     }, async () => {
//                         const mergedinPdfBuffer = await invoicemerger.saveAsBuffer();
//                         awsCloud.saveToS3(mergedinPdfBuffer, adminData._id.toString(), 'application/pdf', 'MergeInvoice').then((result) => {
//                             let data = {
//                                 path: result.data.Key,
//                             };
//                             return responseManager.onSuccess('All order accept successfully...', data, res);
//                         }).catch((error) => {
//                             return responseManager.onError(error, res);
//                         });
//                     });
//                 } else {
//                     return responseManager.onError('Unable to get invoice settings data, Please try later...!', res);
//                 }
//             } else {
//                 return responseManager.badrequest({ message: 'Invalid orderId...' }, res);
//             }
//         } else {
//             return responseManager.unauthorisedRequest(res);
//         }
//     } else {
//         return responseManager.unauthorisedRequest(res);
//     }
// };
// exports.newacceptOrderwithinvoice = async (req, res) => {
//     res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
//     res.setHeader('Access-Control-Allow-Origin', '*');
//     let { orderid } = req.body;
//     if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
//         let primary = mongoConnection.useDb(constants.DEFAULT_DB);
//         let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
//         if (adminData && adminData != null && adminData.status === true) {
//             if (orderid && orderid.trim() != '' && orderid != null && orderid != undefined && mongoose.Types.ObjectId.isValid(orderid)) {
//                 let veriants = '';
//                 let codSVG = '<svg xmlns="http://www.w3.org/2000/svg" style="width:100%;margin-left:-48px;overflow: visible;" height="48" viewBox="0 0 592 48" fill="none"> <rect style="width:684px" height="48" fill="black"/> <path d="M21.774 23.718C21.774 22.494 22.05 21.396 22.602 20.424C23.154 19.44 23.904 18.672 24.852 18.12C25.812 17.568 26.874 17.292 28.038 17.292C29.406 17.292 30.6 17.622 31.62 18.282C32.64 18.942 33.384 19.878 33.852 21.09H31.89C31.542 20.334 31.038 19.752 30.378 19.344C29.73 18.936 28.95 18.732 28.038 18.732C27.162 18.732 26.376 18.936 25.68 19.344C24.984 19.752 24.438 20.334 24.042 21.09C23.646 21.834 23.448 22.71 23.448 23.718C23.448 24.714 23.646 25.59 24.042 26.346C24.438 27.09 24.984 27.666 25.68 28.074C26.376 28.482 27.162 28.686 28.038 28.686C28.95 28.686 29.73 28.488 30.378 28.092C31.038 27.684 31.542 27.102 31.89 26.346H33.852C33.384 27.546 32.64 28.476 31.62 29.136C30.6 29.784 29.406 30.108 28.038 30.108C26.874 30.108 25.812 29.838 24.852 29.298C23.904 28.746 23.154 27.984 22.602 27.012C22.05 26.04 21.774 24.942 21.774 23.718ZM41.9783 30.126C40.8143 30.126 39.7523 29.856 38.7923 29.316C37.8323 28.764 37.0703 28.002 36.5063 27.03C35.9543 26.046 35.6783 24.942 35.6783 23.718C35.6783 22.494 35.9543 21.396 36.5063 20.424C37.0703 19.44 37.8323 18.678 38.7923 18.138C39.7523 17.586 40.8143 17.31 41.9783 17.31C43.1543 17.31 44.2223 17.586 45.1823 18.138C46.1423 18.678 46.8983 19.434 47.4503 20.406C48.0023 21.378 48.2783 22.482 48.2783 23.718C48.2783 24.954 48.0023 26.058 47.4503 27.03C46.8983 28.002 46.1423 28.764 45.1823 29.316C44.2223 29.856 43.1543 30.126 41.9783 30.126ZM41.9783 28.704C42.8543 28.704 43.6403 28.5 44.3363 28.092C45.0443 27.684 45.5963 27.102 45.9923 26.346C46.4003 25.59 46.6043 24.714 46.6043 23.718C46.6043 22.71 46.4003 21.834 45.9923 21.09C45.5963 20.334 45.0503 19.752 44.3543 19.344C43.6583 18.936 42.8663 18.732 41.9783 18.732C41.0903 18.732 40.2983 18.936 39.6023 19.344C38.9063 19.752 38.3543 20.334 37.9463 21.09C37.5503 21.834 37.3523 22.71 37.3523 23.718C37.3523 24.714 37.5503 25.59 37.9463 26.346C38.3543 27.102 38.9063 27.684 39.6023 28.092C40.3103 28.5 41.1023 28.704 41.9783 28.704ZM54.3467 17.454C55.7147 17.454 56.8967 17.712 57.8927 18.228C58.9007 18.732 59.6687 19.458 60.1967 20.406C60.7367 21.354 61.0067 22.47 61.0067 23.754C61.0067 25.038 60.7367 26.154 60.1967 27.102C59.6687 28.038 58.9007 28.758 57.8927 29.262C56.8967 29.754 55.7147 30 54.3467 30H50.4407V17.454H54.3467ZM54.3467 28.65C55.9667 28.65 57.2027 28.224 58.0547 27.372C58.9067 26.508 59.3327 25.302 59.3327 23.754C59.3327 22.194 58.9007 20.976 58.0367 20.1C57.1847 19.224 55.9547 18.786 54.3467 18.786H52.0787V28.65H54.3467ZM68.4881 30.108C68.1761 30.108 67.9121 30 67.6961 29.784C67.4801 29.568 67.3721 29.304 67.3721 28.992C67.3721 28.68 67.4801 28.416 67.6961 28.2C67.9121 27.984 68.1761 27.876 68.4881 27.876C68.7881 27.876 69.0401 27.984 69.2441 28.2C69.4601 28.416 69.5681 28.68 69.5681 28.992C69.5681 29.304 69.4601 29.568 69.2441 29.784C69.0401 30 68.7881 30.108 68.4881 30.108ZM68.4881 22.404C68.1761 22.404 67.9121 22.296 67.6961 22.08C67.4801 21.864 67.3721 21.6 67.3721 21.288C67.3721 20.976 67.4801 20.712 67.6961 20.496C67.9121 20.28 68.1761 20.172 68.4881 20.172C68.7881 20.172 69.0401 20.28 69.2441 20.496C69.4601 20.712 69.5681 20.976 69.5681 21.288C69.5681 21.6 69.4601 21.864 69.2441 22.08C69.0401 22.296 68.7881 22.404 68.4881 22.404ZM75.9849 23.718C75.9849 22.494 76.2609 21.396 76.8129 20.424C77.3649 19.44 78.1149 18.672 79.0629 18.12C80.0229 17.568 81.0849 17.292 82.2489 17.292C83.6169 17.292 84.8109 17.622 85.8309 18.282C86.8509 18.942 87.5949 19.878 88.0629 21.09H86.1009C85.7529 20.334 85.2489 19.752 84.5889 19.344C83.9409 18.936 83.1609 18.732 82.2489 18.732C81.3729 18.732 80.5869 18.936 79.8909 19.344C79.1949 19.752 78.6489 20.334 78.2529 21.09C77.8569 21.834 77.6589 22.71 77.6589 23.718C77.6589 24.714 77.8569 25.59 78.2529 26.346C78.6489 27.09 79.1949 27.666 79.8909 28.074C80.5869 28.482 81.3729 28.686 82.2489 28.686C83.1609 28.686 83.9409 28.488 84.5889 28.092C85.2489 27.684 85.7529 27.102 86.1009 26.346H88.0629C87.5949 27.546 86.8509 28.476 85.8309 29.136C84.8109 29.784 83.6169 30.108 82.2489 30.108C81.0849 30.108 80.0229 29.838 79.0629 29.298C78.1149 28.746 77.3649 27.984 76.8129 27.012C76.2609 26.04 75.9849 24.942 75.9849 23.718ZM95.3972 19.956C96.1412 19.956 96.8132 20.118 97.4132 20.442C98.0132 20.754 98.4812 21.228 98.8172 21.864C99.1652 22.5 99.3392 23.274 99.3392 24.186V30H97.7192V24.42C97.7192 23.436 97.4732 22.686 96.9812 22.17C96.4892 21.642 95.8172 21.378 94.9652 21.378C94.1012 21.378 93.4112 21.648 92.8952 22.188C92.3912 22.728 92.1392 23.514 92.1392 24.546V30H90.5012V16.68H92.1392V21.54C92.4632 21.036 92.9072 20.646 93.4712 20.37C94.0472 20.094 94.6892 19.956 95.3972 19.956ZM111.015 24.69C111.015 25.002 110.997 25.332 110.961 25.68H103.077C103.137 26.652 103.467 27.414 104.067 27.966C104.679 28.506 105.417 28.776 106.281 28.776C106.989 28.776 107.577 28.614 108.045 28.29C108.525 27.954 108.861 27.51 109.053 26.958H110.817C110.553 27.906 110.025 28.68 109.233 29.28C108.441 29.868 107.457 30.162 106.281 30.162C105.345 30.162 104.505 29.952 103.761 29.532C103.029 29.112 102.453 28.518 102.033 27.75C101.613 26.97 101.403 26.07 101.403 25.05C101.403 24.03 101.607 23.136 102.015 22.368C102.423 21.6 102.993 21.012 103.725 20.604C104.469 20.184 105.321 19.974 106.281 19.974C107.217 19.974 108.045 20.178 108.765 20.586C109.485 20.994 110.037 21.558 110.421 22.278C110.817 22.986 111.015 23.79 111.015 24.69ZM109.323 24.348C109.323 23.724 109.185 23.19 108.909 22.746C108.633 22.29 108.255 21.948 107.775 21.72C107.307 21.48 106.785 21.36 106.209 21.36C105.381 21.36 104.673 21.624 104.085 22.152C103.509 22.68 103.179 23.412 103.095 24.348H109.323ZM112.565 25.05C112.565 24.03 112.769 23.142 113.177 22.386C113.585 21.618 114.149 21.024 114.869 20.604C115.601 20.184 116.435 19.974 117.371 19.974C118.583 19.974 119.579 20.268 120.359 20.856C121.151 21.444 121.673 22.26 121.925 23.304H120.161C119.993 22.704 119.663 22.23 119.171 21.882C118.691 21.534 118.091 21.36 117.371 21.36C116.435 21.36 115.679 21.684 115.103 22.332C114.527 22.968 114.239 23.874 114.239 25.05C114.239 26.238 114.527 27.156 115.103 27.804C115.679 28.452 116.435 28.776 117.371 28.776C118.091 28.776 118.691 28.608 119.171 28.272C119.651 27.936 119.981 27.456 120.161 26.832H121.925C121.661 27.84 121.133 28.65 120.341 29.262C119.549 29.862 118.559 30.162 117.371 30.162C116.435 30.162 115.601 29.952 114.869 29.532C114.149 29.112 113.585 28.518 113.177 27.75C112.769 26.982 112.565 26.082 112.565 25.05ZM129.619 30L125.749 25.644V30H124.111V16.68H125.749V24.51L129.547 20.136H131.833L127.189 25.05L131.851 30H129.619ZM140.171 21.486V27.3C140.171 27.78 140.273 28.122 140.477 28.326C140.681 28.518 141.035 28.614 141.539 28.614H142.745V30H141.269C140.357 30 139.673 29.79 139.217 29.37C138.761 28.95 138.533 28.26 138.533 27.3V21.486H137.255V20.136H138.533V17.652H140.171V20.136H142.745V21.486H140.171ZM149.626 19.956C150.37 19.956 151.042 20.118 151.642 20.442C152.242 20.754 152.71 21.228 153.046 21.864C153.394 22.5 153.568 23.274 153.568 24.186V30H151.948V24.42C151.948 23.436 151.702 22.686 151.21 22.17C150.718 21.642 150.046 21.378 149.194 21.378C148.33 21.378 147.64 21.648 147.124 22.188C146.62 22.728 146.368 23.514 146.368 24.546V30H144.73V16.68H146.368V21.54C146.692 21.036 147.136 20.646 147.7 20.37C148.276 20.094 148.918 19.956 149.626 19.956ZM165.243 24.69C165.243 25.002 165.225 25.332 165.189 25.68H157.305C157.365 26.652 157.695 27.414 158.295 27.966C158.907 28.506 159.645 28.776 160.509 28.776C161.217 28.776 161.805 28.614 162.273 28.29C162.753 27.954 163.089 27.51 163.281 26.958H165.045C164.781 27.906 164.253 28.68 163.461 29.28C162.669 29.868 161.685 30.162 160.509 30.162C159.573 30.162 158.733 29.952 157.989 29.532C157.257 29.112 156.681 28.518 156.261 27.75C155.841 26.97 155.631 26.07 155.631 25.05C155.631 24.03 155.835 23.136 156.243 22.368C156.651 21.6 157.221 21.012 157.953 20.604C158.697 20.184 159.549 19.974 160.509 19.974C161.445 19.974 162.273 20.178 162.993 20.586C163.713 20.994 164.265 21.558 164.649 22.278C165.045 22.986 165.243 23.79 165.243 24.69ZM163.551 24.348C163.551 23.724 163.413 23.19 163.137 22.746C162.861 22.29 162.483 21.948 162.003 21.72C161.535 21.48 161.013 21.36 160.437 21.36C159.609 21.36 158.901 21.624 158.313 22.152C157.737 22.68 157.407 23.412 157.323 24.348H163.551ZM173.842 21.954C174.166 21.39 174.646 20.922 175.282 20.55C175.93 20.166 176.68 19.974 177.532 19.974C178.408 19.974 179.2 20.184 179.908 20.604C180.628 21.024 181.192 21.618 181.6 22.386C182.008 23.142 182.212 24.024 182.212 25.032C182.212 26.028 182.008 26.916 181.6 27.696C181.192 28.476 180.628 29.082 179.908 29.514C179.2 29.946 178.408 30.162 177.532 30.162C176.692 30.162 175.948 29.976 175.3 29.604C174.664 29.22 174.178 28.746 173.842 28.182V34.68H172.204V20.136H173.842V21.954ZM180.538 25.032C180.538 24.288 180.388 23.64 180.088 23.088C179.788 22.536 179.38 22.116 178.864 21.828C178.36 21.54 177.802 21.396 177.19 21.396C176.59 21.396 176.032 21.546 175.516 21.846C175.012 22.134 174.604 22.56 174.292 23.124C173.992 23.676 173.842 24.318 173.842 25.05C173.842 25.794 173.992 26.448 174.292 27.012C174.604 27.564 175.012 27.99 175.516 28.29C176.032 28.578 176.59 28.722 177.19 28.722C177.802 28.722 178.36 28.578 178.864 28.29C179.38 27.99 179.788 27.564 180.088 27.012C180.388 26.448 180.538 25.788 180.538 25.032ZM183.756 25.032C183.756 24.024 183.96 23.142 184.368 22.386C184.776 21.618 185.334 21.024 186.042 20.604C186.762 20.184 187.56 19.974 188.436 19.974C189.3 19.974 190.05 20.16 190.686 20.532C191.322 20.904 191.796 21.372 192.108 21.936V20.136H193.764V30H192.108V28.164C191.784 28.74 191.298 29.22 190.65 29.604C190.014 29.976 189.27 30.162 188.418 30.162C187.542 30.162 186.75 29.946 186.042 29.514C185.334 29.082 184.776 28.476 184.368 27.696C183.96 26.916 183.756 26.028 183.756 25.032ZM192.108 25.05C192.108 24.306 191.958 23.658 191.658 23.106C191.358 22.554 190.95 22.134 190.434 21.846C189.93 21.546 189.372 21.396 188.76 21.396C188.148 21.396 187.59 21.54 187.086 21.828C186.582 22.116 186.18 22.536 185.88 23.088C185.58 23.64 185.43 24.288 185.43 25.032C185.43 25.788 185.58 26.448 185.88 27.012C186.18 27.564 186.582 27.99 187.086 28.29C187.59 28.578 188.148 28.722 188.76 28.722C189.372 28.722 189.93 28.578 190.434 28.29C190.95 27.99 191.358 27.564 191.658 27.012C191.958 26.448 192.108 25.794 192.108 25.05ZM205.028 20.136L199.088 34.644H197.396L199.34 29.892L195.362 20.136H197.18L200.276 28.128L203.336 20.136H205.028ZM206.063 25.032C206.063 24.024 206.267 23.142 206.675 22.386C207.083 21.618 207.641 21.024 208.349 20.604C209.069 20.184 209.867 19.974 210.743 19.974C211.607 19.974 212.357 20.16 212.993 20.532C213.629 20.904 214.103 21.372 214.415 21.936V20.136H216.071V30H214.415V28.164C214.091 28.74 213.605 29.22 212.957 29.604C212.321 29.976 211.577 30.162 210.725 30.162C209.849 30.162 209.057 29.946 208.349 29.514C207.641 29.082 207.083 28.476 206.675 27.696C206.267 26.916 206.063 26.028 206.063 25.032ZM214.415 25.05C214.415 24.306 214.265 23.658 213.965 23.106C213.665 22.554 213.257 22.134 212.741 21.846C212.237 21.546 211.679 21.396 211.067 21.396C210.455 21.396 209.897 21.54 209.393 21.828C208.889 22.116 208.487 22.536 208.187 23.088C207.887 23.64 207.737 24.288 207.737 25.032C207.737 25.788 207.887 26.448 208.187 27.012C208.487 27.564 208.889 27.99 209.393 28.29C209.897 28.578 210.455 28.722 211.067 28.722C211.679 28.722 212.237 28.578 212.741 28.29C213.257 27.99 213.665 27.564 213.965 27.012C214.265 26.448 214.415 25.794 214.415 25.05ZM220.477 21.972C220.813 21.384 221.305 20.904 221.953 20.532C222.601 20.16 223.339 19.974 224.167 19.974C225.055 19.974 225.853 20.184 226.561 20.604C227.269 21.024 227.827 21.618 228.235 22.386C228.643 23.142 228.847 24.024 228.847 25.032C228.847 26.028 228.643 26.916 228.235 27.696C227.827 28.476 227.263 29.082 226.543 29.514C225.835 29.946 225.043 30.162 224.167 30.162C223.315 30.162 222.565 29.976 221.917 29.604C221.281 29.232 220.801 28.758 220.477 28.182V30H218.839V16.68H220.477V21.972ZM227.173 25.032C227.173 24.288 227.023 23.64 226.723 23.088C226.423 22.536 226.015 22.116 225.499 21.828C224.995 21.54 224.437 21.396 223.825 21.396C223.225 21.396 222.667 21.546 222.151 21.846C221.647 22.134 221.239 22.56 220.927 23.124C220.627 23.676 220.477 24.318 220.477 25.05C220.477 25.794 220.627 26.448 220.927 27.012C221.239 27.564 221.647 27.99 222.151 28.29C222.667 28.578 223.225 28.722 223.825 28.722C224.437 28.722 224.995 28.578 225.499 28.29C226.015 27.99 226.423 27.564 226.723 27.012C227.023 26.448 227.173 25.788 227.173 25.032ZM232.641 16.68V30H231.003V16.68H232.641ZM244.433 24.69C244.433 25.002 244.415 25.332 244.379 25.68H236.495C236.555 26.652 236.885 27.414 237.485 27.966C238.097 28.506 238.835 28.776 239.699 28.776C240.407 28.776 240.995 28.614 241.463 28.29C241.943 27.954 242.279 27.51 242.471 26.958H244.235C243.971 27.906 243.443 28.68 242.651 29.28C241.859 29.868 240.875 30.162 239.699 30.162C238.763 30.162 237.923 29.952 237.179 29.532C236.447 29.112 235.871 28.518 235.451 27.75C235.031 26.97 234.821 26.07 234.821 25.05C234.821 24.03 235.025 23.136 235.433 22.368C235.841 21.6 236.411 21.012 237.143 20.604C237.887 20.184 238.739 19.974 239.699 19.974C240.635 19.974 241.463 20.178 242.183 20.586C242.903 20.994 243.455 21.558 243.839 22.278C244.235 22.986 244.433 23.79 244.433 24.69ZM242.741 24.348C242.741 23.724 242.603 23.19 242.327 22.746C242.051 22.29 241.673 21.948 241.193 21.72C240.725 21.48 240.203 21.36 239.627 21.36C238.799 21.36 238.091 21.624 237.503 22.152C236.927 22.68 236.597 23.412 236.513 24.348H242.741ZM250.782 25.032C250.782 24.024 250.986 23.142 251.394 22.386C251.802 21.618 252.36 21.024 253.068 20.604C253.788 20.184 254.586 19.974 255.462 19.974C256.326 19.974 257.076 20.16 257.712 20.532C258.348 20.904 258.822 21.372 259.134 21.936V20.136H260.79V30H259.134V28.164C258.81 28.74 258.324 29.22 257.676 29.604C257.04 29.976 256.296 30.162 255.444 30.162C254.568 30.162 253.776 29.946 253.068 29.514C252.36 29.082 251.802 28.476 251.394 27.696C250.986 26.916 250.782 26.028 250.782 25.032ZM259.134 25.05C259.134 24.306 258.984 23.658 258.684 23.106C258.384 22.554 257.976 22.134 257.46 21.846C256.956 21.546 256.398 21.396 255.786 21.396C255.174 21.396 254.616 21.54 254.112 21.828C253.608 22.116 253.206 22.536 252.906 23.088C252.606 23.64 252.456 24.288 252.456 25.032C252.456 25.788 252.606 26.448 252.906 27.012C253.206 27.564 253.608 27.99 254.112 28.29C254.616 28.578 255.174 28.722 255.786 28.722C256.398 28.722 256.956 28.578 257.46 28.29C257.976 27.99 258.384 27.564 258.684 27.012C258.984 26.448 259.134 25.794 259.134 25.05ZM275.42 19.956C276.188 19.956 276.872 20.118 277.472 20.442C278.072 20.754 278.546 21.228 278.894 21.864C279.242 22.5 279.416 23.274 279.416 24.186V30H277.796V24.42C277.796 23.436 277.55 22.686 277.058 22.17C276.578 21.642 275.924 21.378 275.096 21.378C274.244 21.378 273.566 21.654 273.062 22.206C272.558 22.746 272.306 23.532 272.306 24.564V30H270.686V24.42C270.686 23.436 270.44 22.686 269.948 22.17C269.468 21.642 268.814 21.378 267.986 21.378C267.134 21.378 266.456 21.654 265.952 22.206C265.448 22.746 265.196 23.532 265.196 24.564V30H263.558V20.136H265.196V21.558C265.52 21.042 265.952 20.646 266.492 20.37C267.044 20.094 267.65 19.956 268.31 19.956C269.138 19.956 269.87 20.142 270.506 20.514C271.142 20.886 271.616 21.432 271.928 22.152C272.204 21.456 272.66 20.916 273.296 20.532C273.932 20.148 274.64 19.956 275.42 19.956ZM286.405 30.162C285.481 30.162 284.641 29.952 283.885 29.532C283.141 29.112 282.553 28.518 282.121 27.75C281.701 26.97 281.491 26.07 281.491 25.05C281.491 24.042 281.707 23.154 282.139 22.386C282.583 21.606 283.183 21.012 283.939 20.604C284.695 20.184 285.541 19.974 286.477 19.974C287.413 19.974 288.259 20.184 289.015 20.604C289.771 21.012 290.365 21.6 290.797 22.368C291.241 23.136 291.463 24.03 291.463 25.05C291.463 26.07 291.235 26.97 290.779 27.75C290.335 28.518 289.729 29.112 288.961 29.532C288.193 29.952 287.341 30.162 286.405 30.162ZM286.405 28.722C286.993 28.722 287.545 28.584 288.061 28.308C288.577 28.032 288.991 27.618 289.303 27.066C289.627 26.514 289.789 25.842 289.789 25.05C289.789 24.258 289.633 23.586 289.321 23.034C289.009 22.482 288.601 22.074 288.097 21.81C287.593 21.534 287.047 21.396 286.459 21.396C285.859 21.396 285.307 21.534 284.803 21.81C284.311 22.074 283.915 22.482 283.615 23.034C283.315 23.586 283.165 24.258 283.165 25.05C283.165 25.854 283.309 26.532 283.597 27.084C283.897 27.636 284.293 28.05 284.785 28.326C285.277 28.59 285.817 28.722 286.405 28.722ZM302.364 20.136V30H300.726V28.542C300.414 29.046 299.976 29.442 299.412 29.73C298.86 30.006 298.248 30.144 297.576 30.144C296.808 30.144 296.118 29.988 295.506 29.676C294.894 29.352 294.408 28.872 294.048 28.236C293.7 27.6 293.526 26.826 293.526 25.914V20.136H295.146V25.698C295.146 26.67 295.392 27.42 295.884 27.948C296.376 28.464 297.048 28.722 297.9 28.722C298.776 28.722 299.466 28.452 299.97 27.912C300.474 27.372 300.726 26.586 300.726 25.554V20.136H302.364ZM309.936 19.956C311.136 19.956 312.108 20.322 312.852 21.054C313.596 21.774 313.968 22.818 313.968 24.186V30H312.348V24.42C312.348 23.436 312.102 22.686 311.61 22.17C311.118 21.642 310.446 21.378 309.594 21.378C308.73 21.378 308.04 21.648 307.524 22.188C307.02 22.728 306.768 23.514 306.768 24.546V30H305.13V20.136H306.768V21.54C307.092 21.036 307.53 20.646 308.082 20.37C308.646 20.094 309.264 19.956 309.936 19.956ZM318.642 21.486V27.3C318.642 27.78 318.744 28.122 318.948 28.326C319.152 28.518 319.506 28.614 320.01 28.614H321.216V30H319.74C318.828 30 318.144 29.79 317.688 29.37C317.232 28.95 317.004 28.26 317.004 27.3V21.486H315.726V20.136H317.004V17.652H318.642V20.136H321.216V21.486H318.642ZM332.301 30.162C331.377 30.162 330.537 29.952 329.781 29.532C329.037 29.112 328.449 28.518 328.017 27.75C327.597 26.97 327.387 26.07 327.387 25.05C327.387 24.042 327.603 23.154 328.035 22.386C328.479 21.606 329.079 21.012 329.835 20.604C330.591 20.184 331.437 19.974 332.373 19.974C333.309 19.974 334.155 20.184 334.911 20.604C335.667 21.012 336.261 21.6 336.693 22.368C337.137 23.136 337.359 24.03 337.359 25.05C337.359 26.07 337.131 26.97 336.675 27.75C336.231 28.518 335.625 29.112 334.857 29.532C334.089 29.952 333.237 30.162 332.301 30.162ZM332.301 28.722C332.889 28.722 333.441 28.584 333.957 28.308C334.473 28.032 334.887 27.618 335.199 27.066C335.523 26.514 335.685 25.842 335.685 25.05C335.685 24.258 335.529 23.586 335.217 23.034C334.905 22.482 334.497 22.074 333.993 21.81C333.489 21.534 332.943 21.396 332.355 21.396C331.755 21.396 331.203 21.534 330.699 21.81C330.207 22.074 329.811 22.482 329.511 23.034C329.211 23.586 329.061 24.258 329.061 25.05C329.061 25.854 329.205 26.532 329.493 27.084C329.793 27.636 330.189 28.05 330.681 28.326C331.173 28.59 331.713 28.722 332.301 28.722ZM344.319 19.956C345.519 19.956 346.491 20.322 347.235 21.054C347.979 21.774 348.351 22.818 348.351 24.186V30H346.731V24.42C346.731 23.436 346.485 22.686 345.993 22.17C345.501 21.642 344.829 21.378 343.977 21.378C343.113 21.378 342.423 21.648 341.907 22.188C341.403 22.728 341.151 23.514 341.151 24.546V30H339.513V20.136H341.151V21.54C341.475 21.036 341.913 20.646 342.465 20.37C343.029 20.094 343.647 19.956 344.319 19.956ZM357.823 21.486V27.3C357.823 27.78 357.925 28.122 358.129 28.326C358.333 28.518 358.687 28.614 359.191 28.614H360.397V30H358.921C358.009 30 357.325 29.79 356.869 29.37C356.413 28.95 356.185 28.26 356.185 27.3V21.486H354.907V20.136H356.185V17.652H357.823V20.136H360.397V21.486H357.823ZM367.278 19.956C368.022 19.956 368.694 20.118 369.294 20.442C369.894 20.754 370.362 21.228 370.698 21.864C371.046 22.5 371.22 23.274 371.22 24.186V30H369.6V24.42C369.6 23.436 369.354 22.686 368.862 22.17C368.37 21.642 367.698 21.378 366.846 21.378C365.982 21.378 365.292 21.648 364.776 22.188C364.272 22.728 364.02 23.514 364.02 24.546V30H362.382V16.68H364.02V21.54C364.344 21.036 364.788 20.646 365.352 20.37C365.928 20.094 366.57 19.956 367.278 19.956ZM382.896 24.69C382.896 25.002 382.878 25.332 382.842 25.68H374.958C375.018 26.652 375.348 27.414 375.948 27.966C376.56 28.506 377.298 28.776 378.162 28.776C378.87 28.776 379.458 28.614 379.926 28.29C380.406 27.954 380.742 27.51 380.934 26.958H382.698C382.434 27.906 381.906 28.68 381.114 29.28C380.322 29.868 379.338 30.162 378.162 30.162C377.226 30.162 376.386 29.952 375.642 29.532C374.91 29.112 374.334 28.518 373.914 27.75C373.494 26.97 373.284 26.07 373.284 25.05C373.284 24.03 373.488 23.136 373.896 22.368C374.304 21.6 374.874 21.012 375.606 20.604C376.35 20.184 377.202 19.974 378.162 19.974C379.098 19.974 379.926 20.178 380.646 20.586C381.366 20.994 381.918 21.558 382.302 22.278C382.698 22.986 382.896 23.79 382.896 24.69ZM381.204 24.348C381.204 23.724 381.066 23.19 380.79 22.746C380.514 22.29 380.136 21.948 379.656 21.72C379.188 21.48 378.666 21.36 378.09 21.36C377.262 21.36 376.554 21.624 375.966 22.152C375.39 22.68 375.06 23.412 374.976 24.348H381.204ZM389.245 25.032C389.245 24.024 389.449 23.142 389.857 22.386C390.265 21.618 390.823 21.024 391.531 20.604C392.251 20.184 393.049 19.974 393.925 19.974C394.789 19.974 395.539 20.16 396.175 20.532C396.811 20.904 397.285 21.372 397.597 21.936V20.136H399.253V30H397.597V28.164C397.273 28.74 396.787 29.22 396.139 29.604C395.503 29.976 394.759 30.162 393.907 30.162C393.031 30.162 392.239 29.946 391.531 29.514C390.823 29.082 390.265 28.476 389.857 27.696C389.449 26.916 389.245 26.028 389.245 25.032ZM397.597 25.05C397.597 24.306 397.447 23.658 397.147 23.106C396.847 22.554 396.439 22.134 395.923 21.846C395.419 21.546 394.861 21.396 394.249 21.396C393.637 21.396 393.079 21.54 392.575 21.828C392.071 22.116 391.669 22.536 391.369 23.088C391.069 23.64 390.919 24.288 390.919 25.032C390.919 25.788 391.069 26.448 391.369 27.012C391.669 27.564 392.071 27.99 392.575 28.29C393.079 28.578 393.637 28.722 394.249 28.722C394.861 28.722 395.419 28.578 395.923 28.29C396.439 27.99 396.847 27.564 397.147 27.012C397.447 26.448 397.597 25.794 397.597 25.05ZM403.659 21.954C403.983 21.39 404.463 20.922 405.099 20.55C405.747 20.166 406.497 19.974 407.349 19.974C408.225 19.974 409.017 20.184 409.725 20.604C410.445 21.024 411.009 21.618 411.417 22.386C411.825 23.142 412.029 24.024 412.029 25.032C412.029 26.028 411.825 26.916 411.417 27.696C411.009 28.476 410.445 29.082 409.725 29.514C409.017 29.946 408.225 30.162 407.349 30.162C406.509 30.162 405.765 29.976 405.117 29.604C404.481 29.22 403.995 28.746 403.659 28.182V34.68H402.021V20.136H403.659V21.954ZM410.355 25.032C410.355 24.288 410.205 23.64 409.905 23.088C409.605 22.536 409.197 22.116 408.681 21.828C408.177 21.54 407.619 21.396 407.007 21.396C406.407 21.396 405.849 21.546 405.333 21.846C404.829 22.134 404.421 22.56 404.109 23.124C403.809 23.676 403.659 24.318 403.659 25.05C403.659 25.794 403.809 26.448 404.109 27.012C404.421 27.564 404.829 27.99 405.333 28.29C405.849 28.578 406.407 28.722 407.007 28.722C407.619 28.722 408.177 28.578 408.681 28.29C409.197 27.99 409.605 27.564 409.905 27.012C410.205 26.448 410.355 25.788 410.355 25.032ZM415.823 21.954C416.147 21.39 416.627 20.922 417.263 20.55C417.911 20.166 418.661 19.974 419.513 19.974C420.389 19.974 421.181 20.184 421.889 20.604C422.609 21.024 423.173 21.618 423.581 22.386C423.989 23.142 424.193 24.024 424.193 25.032C424.193 26.028 423.989 26.916 423.581 27.696C423.173 28.476 422.609 29.082 421.889 29.514C421.181 29.946 420.389 30.162 419.513 30.162C418.673 30.162 417.929 29.976 417.281 29.604C416.645 29.22 416.159 28.746 415.823 28.182V34.68H414.185V20.136H415.823V21.954ZM422.519 25.032C422.519 24.288 422.369 23.64 422.069 23.088C421.769 22.536 421.361 22.116 420.845 21.828C420.341 21.54 419.783 21.396 419.171 21.396C418.571 21.396 418.013 21.546 417.497 21.846C416.993 22.134 416.585 22.56 416.273 23.124C415.973 23.676 415.823 24.318 415.823 25.05C415.823 25.794 415.973 26.448 416.273 27.012C416.585 27.564 416.993 27.99 417.497 28.29C418.013 28.578 418.571 28.722 419.171 28.722C419.783 28.722 420.341 28.578 420.845 28.29C421.361 27.99 421.769 27.564 422.069 27.012C422.369 26.448 422.519 25.788 422.519 25.032Z" fill="white"/> </svg>';
//                 let invoiceSettingsDataArray = await primary.model(constants.MODELS.invoicesetting, invoiceSettingModel).find({}).lean();
//                 if (invoiceSettingsDataArray && invoiceSettingsDataArray.length > 0) {
//                     let invoiceSettingsData = invoiceSettingsDataArray[0];
//                     var merger = new PDFMerger();
//                     let orderData = await primary.model(constants.MODELS.order, orderModel).findById(orderid).populate([
//                         { path: 'addressId', model: primary.model(constants.MODELS.address, addressModel), select: '-status -createdBy -updatedBy -createdAt -updatedAt -__v' },
//                         { path: 'createBy', model: primary.model(constants.MODELS.users, userModel), select: '_id fullname country_code mobile email' },
//                         { path: 'replaceorderid', model: primary.model(constants.MODELS.order, orderModel), select: 'orderId' }
//                     ]).select('-is_download -status -updatedBy -updatedAt -__v').lean();
//                     if (orderData && orderData != null) {
//                         if (orderData.fullfill_status === 'pending') {
//                             if (orderData.addressId.pincode && orderData.addressId.pincode.trim() != '') {
//                                 let pincodepostdata = {
//                                     "orgPincode": process.env.DTDC_ORGPINCODE,
//                                     "desPincode": orderData.addressId.pincode
//                                 };
//                                 let pincodeurl = process.env.DTDC_CHECK_PINCODE_URL;
//                                 let pincodeheaderdata = {
//                                     headers: {
//                                         "Content-Type": 'application/json;charset=UTF-8',
//                                         "Access-Control-Allow-Origin": "*",
//                                         "Cookie": process.env.DTDC_COOKIE,
//                                         "GCLB": process.env.DTDC_GCLB
//                                     }
//                                 };
//                                 let pincoderesponse = await axios.post(pincodeurl, pincodepostdata, pincodeheaderdata);
//                                 console.log("pincoderesponse.data->", pincoderesponse.data);
//                                 if ((pincoderesponse.data && pincoderesponse.data.SERV_LIST && pincoderesponse.data.SERV_LIST[0].COD_Serviceable == 'YES' && pincoderesponse.data.SERV_LIST[0].b2C_COD_Serviceable == 'YES' && pincoderesponse.data.SERV_LIST[0].b2C_SERVICEABLE == 'YES' && orderData.financial_status == 'cod') || (pincoderesponse.data && pincoderesponse.data.SERV_LIST && pincoderesponse.data.SERV_LIST[0].b2C_SERVICEABLE == 'YES' && orderData.financial_status != 'cod')) {
//                                     const invoiceNo = helper.generateINVOId(orderData.orderId);
//                                     orderData.invoiceNo = invoiceNo;
//                                     let replacerow = `<tr>
//                                                <td style="font-size: 14px;font-weight: 500;padding: 0;"><span
//                                                    style="font-weight: 600;">Replace order From : </span> ${(orderData.replaceorder) ? orderData?.replaceorderid?.orderId : ''}</td>
//                                              </tr>`;
//                                     let finalvariantArray = [];
//                                     async.forEachSeries(orderData.variants, (variant, next_variant) => {
//                                         (async () => {
//                                             let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(variant.variantId).populate([
//                                                 { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: 'en_product_name' },
//                                                 { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: 'size_name' }
//                                             ]).lean();
//                                             let Tax = parseFloat(parseFloat(parseFloat(variant.discounted_amount * 12) / 100).toFixed(2));
//                                             let Taxableamount = parseFloat(parseFloat(variant.discounted_amount - Tax).toFixed(2));
//                                             veriants += `
//                                                         <tr>
//                                                             <td style="font-size: 14px;font-weight: 500;padding: 8px 10px;border:2px solid black;border-spacing: 0;">${variantData.productId.en_product_name}</td>
//                                                             <td style="font-size: 14px;font-weight: 500;padding: 8px 10px;border:2px solid black;border-spacing: 0;">${variantData.SKUID}</td>
//                                                             <td style="font-size: 14px;font-weight: 500;padding: 8px 10px;border:2px solid black;border-spacing: 0;">${variantData.sizeId.size_name}</td>
//                                                             <td style="font-size: 14px;font-weight: 500;padding: 8px 10px;border:2px solid black;border-spacing: 0;">${variant.quantity}</td>
//                                                             <td style="font-size: 14px;font-weight: 500;padding: 8px 10px;border:2px solid black;border-spacing: 0;">${variant.gross_amount}</td>
//                                                             <td style="font-size: 14px;font-weight: 500;padding: 8px 10px;border:2px solid black;border-spacing: 0;">${variant.ps_coupon_discount}</td>
//                                                             <td style="font-size: 14px;font-weight: 500;padding: 8px 10px;border:2px solid black;border-spacing: 0;">${Taxableamount}</td>
//                                                             <td style="font-size: 14px;font-weight: 500;padding: 8px 10px;border:2px solid black;border-spacing: 0;">
//                                                             <table style="width: 100%;border: none;border-spacing: 0;">
//                                                                 <tbody>
//                                                                     <tr><td style="border: none;font-size: 14px;font-weight: 500;padding: 0;">GST @12.0%</td></tr>
//                                                                     <tr><td style="border: none;font-size: 14px;font-weight: 500;padding: 0;">${(orderData.currency == 'INR') ? '₹ ' : '$ '} ${Tax}</td></tr>
//                                                                 </tbody>
//                                                             </table>
//                                                             </td>
//                                                             <td style="font-size: 14px;font-weight: 500;padding: 8px 10px;border:2px solid black;border-spacing: 0;">${(orderData.currency == 'INR') ? '₹ ' : '$ '} ${variant.discounted_amount}</td>
//                                                         </tr>
//                                                         `
//                                             let headerdata = {
//                                                 headers: {
//                                                     'Content-Type': 'application/json;charset=UTF-8',
//                                                     "Access-Control-Allow-Origin": "*",
//                                                     "api-key": process.env.DTDC_CONSIGNMENT_API_KEY
//                                                 }
//                                             };
//                                             console.log("headerdata->", headerdata);
//                                             let orderconsignmentarray = [];
//                                             let weightwithquantity = parseFloat(variantData.weight) * parseFloat(variant.quantity);
//                                             let orderconsignmentobj = {
//                                                 "customer_code": process.env.DTDC_CONSIGNMENT_CUSTOMER_CODE,
//                                                 "service_type_id": process.env.DTDC_CONSIGNMENT_SERVICE_TYPE_ID,
//                                                 "load_type": process.env.DTDC_CONSIGNMENT_LOAD_TYPE,
//                                                 "description": variantData.SKUID.toString(),
//                                                 "cod_favor_of": (orderData.financial_status == 'cod') ? "" : "",
//                                                 "cod_amount": (orderData.financial_status == 'cod') ? variant.discounted_amount.toString() : "",
//                                                 // "cod_amount": (orderData.financial_status == 'cod') ? orderData.total_pay.toString() : "",
//                                                 "cod_collection_mode": (orderData.financial_status == 'cod') ? "CASH" : "",
//                                                 "consignment_type": "Forward",
//                                                 "dimension_unit": variantData.dimension_unit,
//                                                 "length": variantData.productlength,
//                                                 "width": variantData.width,
//                                                 "height": variantData.height,
//                                                 "weight_unit": variantData.weight_unit,
//                                                 "weight": weightwithquantity,
//                                                 "declared_value": variant.discounted_amount.toString(),
//                                                 // "declared_value": orderData.total_pay.toString(),
//                                                 "invoice_number": orderData.invoiceNo.toString(),
//                                                 "invoice_date": new Date().toDateString().toString(),
//                                                 "customer_reference_number": orderData.orderId.toString(),
//                                                 "commodity_id": "magic hair care",
//                                                 "origin_details": {
//                                                     "name": process.env.DTDC_ORIGIN_NAME,
//                                                     "phone": process.env.DTDC_ORIGIN_PHONE,
//                                                     "address_line_1": process.env.DTDC_ORIGIN_ADDRESS,
//                                                     "pincode": process.env.DTDC_ORIGIN_PINCODE,
//                                                     "city": process.env.DTDC_ORIGIN_CITY,
//                                                     "state": process.env.DTDC_ORIGIN_STATE
//                                                 },
//                                                 "destination_details": {
//                                                     "name": orderData.addressId.fullname,
//                                                     "phone": orderData.addressId.mobile,
//                                                     "alternate_phone": (orderData.addressId.alternate_phone && orderData.addressId.alternate_phone.trim() != '') ? orderData.addressId.alternate_phone : orderData.addressId.mobile,
//                                                     "address_line_1": orderData.addressId.building + ' ' + orderData.addressId.sector + ' ' + orderData.addressId.land_mark + ' ' + orderData.addressId.city + ' ' + orderData.addressId.state + ' ' + orderData.addressId.country + ' ' + orderData.addressId.pincode,
//                                                     "pincode": orderData.addressId.pincode,
//                                                     "city": orderData.addressId.city,
//                                                     "state": orderData.addressId.state
//                                                 }
//                                             };
//                                             console.log("orderconsignmentobj->", orderconsignmentobj);
//                                             orderconsignmentarray.push(orderconsignmentobj);
//                                             let postdata = {
//                                                 "consignments": orderconsignmentarray
//                                             }
//                                             console.log("postdata->", postdata);
//                                             let url = process.env.DTDC_CONSIGNMENT_URL;
//                                             let responseData = await axios.post(url, postdata, headerdata);
//                                             console.log("responseData->", responseData);
//                                             console.log("responseData.data.data->", responseData.data.data);
//                                             if (responseData.data && responseData.data.data && responseData.data.data[0].success == true) {
//                                                 variant.shippingdata = responseData.data.data;
//                                                 finalvariantArray.push(variant);
//                                                 console.log("finalvariantArray->", finalvariantArray);
//                                                 let labalurl = process.env.DTDC_LABEL_API_URL;
//                                                 let labalheaderdata = {
//                                                     headers: {
//                                                         'Content-Type': 'application/json;charset=UTF-8',
//                                                         "Access-Control-Allow-Origin": "*",
//                                                         "api-key": process.env.DTDC_CONSIGNMENT_API_KEY
//                                                     }
//                                                 };
//                                                 console.log("labalheaderdata->", labalheaderdata);
//                                                 console.log("responseData.data->", responseData.data);
//                                                 let labalpostdata = {
//                                                     "reference_number": responseData.data.data[0].reference_number
//                                                 };
//                                                 console.log("labalheaderdata->", labalheaderdata);
//                                                 let response = await axios.post(labalurl, labalpostdata, labalheaderdata);
//                                                 console.log("response->", response);
//                                                 if (response && response.data && response.data.data[0].label) {
//                                                     const buffer = Buffer.from(response.data.data[0].label, "base64");
//                                                     await merger.add(buffer);
//                                                 } else {
//                                                     return responseManager.badrequest({ message: 'Error occur...!' }, res);
//                                                 }
//                                             } else {
//                                                 return responseManager.badrequest({ message: 'An error occurred while create consignment...!' }, res);
//                                             }
//                                             next_variant();
//                                         })().catch((error) => {
//                                             return responseManager.onError(error, res);
//                                         });
//                                     }, async () => {
//                                         QRcode.toDataURL(orderData.orderId, (err, code) => {
//                                             (async () => {
//                                                 if (code) {
//                                                     orderData.QRcode = code;
//                                                     const dateObject = new Date(orderData.createdAt);
//                                                     const orderDate = dateObject.toLocaleDateString("en-GB");
//                                                     const currentdate = currentDate();
//                                                     let html = `
//                                                                 <!DOCTYPE html>
//                                                                 <html lang="en">
//                                                                 <head>
//                                                                 <meta charset="UTF-8">
//                                                                 <meta name="viewport" content="width=device-width, initial-scale=1.0">
//                                                                 <title>E-commerce || Invoice</title>
//                                                                 <style>
//                                                                     *{
//                                                                     margin: 0;
//                                                                     }
//                                                                     /* Set padding for page breaks */
//                                                                     table.page-break {
//                                                                         page-break-after: always !important;
//                                                                         padding-top: 20px !important; /* Adjust as needed */
//                                                                     }
//                                                                     @media print {
//                                                                         /* Set padding for page breaks */
//                                                                         table.page-break {
//                                                                             page-break-after: always !important;
//                                                                             padding-top: 20px !important; /* Adjust as needed */
//                                                                         }
//                                                                     }
//                                                                 </style>
//                                                                 </head>
//                                                                 <body>
//                                                                     <table class="page-break" style="width: 1024px;margin: 0 auto;border: none;font-family: Arial, sans-serif;" border="1" cellspacing="10" cellpadding="0">
//                                                                         <tbody>
//                                                                             <tr>
//                                                                                 <td style="padding: 20px;border: none;">
//                                                                                     <table style="width: 100%;border-spacing: 0;">
//                                                                                         <tbody>
//                                                                                         <tr>
//                                                                                             <td>
//                                                                                             <table style="width: 100%;border-spacing: 0;border-collapse: collapse;">
//                                                                                                 <tbody>
//                                                                                                 <tr>
//                                                                                                     <td width="30%" style="padding: 10px;border:2px solid black;">
//                                                                                                     <span style="display: block;font-size: 18px;font-weight: 600;padding-bottom: 6px;">Deliver To.</span>      
//                                                                                                     <span style="display: block;width: 100%;font-size: 16px;font-weight: 500;letter-spacing: 1.1px;">${orderData.createBy.fullname} ${orderData.addressId.building}, ${orderData.addressId.sector}, ${orderData.addressId.city}, ${orderData.addressId.state}, ${orderData.addressId.country}-${orderData.addressId.pincode}</span>
//                                                                                                     <span style="display: block;width: 100%;font-size: 16px;font-weight: 600;padding-top: 5px;">${orderData.createBy.country_code} ${orderData.createBy.mobile}</span>
//                                                                                                     </td>
//                                                                                                     <td width="70%" style="vertical-align: top;padding: 0;border:2px solid black;" rowspan="2">
//                                                                                                     <table style="width: 100%;border-spacing: 0;">
//                                                                                                         <tbody>
//                                                                                                         <tr>
//                                                                                                             <td style="padding: 0;overflow: hidden;padding-bottom: 15px;">
//                                                                                                             ${orderData.financial_status === 'cod' ? codSVG : ''}
//                                                                                                             </td>
//                                                                                                         </tr>
//                                                                                                         <tr>
//                                                                                                             <td style="padding: 16px;padding-top: 0;">
//                                                                                                             <table style="width: 100%;border-spacing: 0;">
//                                                                                                                 <tr>
//                                                                                                                 <td style="font-size: 14px;font-weight: 500;padding: 0;"><span style="font-weight: 600;">Order No : </span>${orderData.orderId}</td>
//                                                                                                                 <td rowspan=" ${orderData.replaceorder ? '6' : '5'}" style="text-align: -webkit-right; padding: 0;">
//                                                                                                                     <div style="width: 200px;height: 200px;">
//                                                                                                                     <img src=${orderData.QRcode} style="width: 100%;"></img>
//                                                                                                                     </div>
//                                                                                                                 </td>
//                                                                                                                 </tr>
//                                                                                                                 <tr>
//                                                                                                                 <td style="font-size: 14px;font-weight: 500;padding: 0;"><span style="font-weight: 600;">Order Date : </span>${orderDate}</td>
//                                                                                                                 </tr>
//                                                                                                                 <tr>
//                                                                                                                 <td style="font-size: 14px;font-weight: 500;padding: 0;"><span style="font-weight: 600;">Invoice No : </span>${orderData.invoiceNo}</td>
//                                                                                                                 </tr>
//                                                                                                                 <tr>
//                                                                                                                 <td style="font-size: 14px;font-weight: 500;padding: 0;"><span style="font-weight: 600;">Invoice Date : </span>${currentdate}</td>
//                                                                                                                 </tr>
//                                                                                                                 <tr>
//                                                                                                                 <td style="font-size: 14px;font-weight: 500;padding: 0;"><span style="font-weight: 600;">GSTIN : </span> ${invoiceSettingsData.gst_no}</td>
//                                                                                                                 </tr>
//                                                                                                                 ${orderData.replaceorder ? replacerow : ''}
//                                                                                                             </table>
//                                                                                                             </td>
//                                                                                                         </tr>
//                                                                                                         </tbody>
//                                                                                                     </table>
//                                                                                                     </td>
//                                                                                                 </tr>
//                                                                                                 <tr>
//                                                                                                     <td style="padding: 10px;border:2px solid black;">
//                                                                                                     <span style="display: block;font-size: 18px;font-weight: 600;padding-bottom: 6px;">Deliver From.</span>    
//                                                                                                     <span style="display: block;width: 100%;font-size: 16px;font-weight: 500;letter-spacing: 1.1px;">${invoiceSettingsData.company_name} ${invoiceSettingsData.company_address} ${invoiceSettingsData.support_email}</span>
//                                                                                                     <span style="display: block;width: 100%;font-size: 16px;font-weight: 600;padding-top: 5px;">${invoiceSettingsData.support_mobile}</span>
//                                                                                                     </td>
//                                                                                                 </tr>
//                                                                                                 </tbody>
//                                                                                             </table>
//                                                                                             </td>
//                                                                                         </tr>
//                                                                                         <tr>
//                                                                                             <td>
//                                                                                             <table style="width: 100%;border-spacing: 0;">
//                                                                                                 <tbody>
//                                                                                                 <tr>
//                                                                                                     <td width="300px"><span style="display: block;border: 1px dashed black;"></span></td>
//                                                                                                     <td width="70px"><span style="display: block;text-align: center;font-size: 14px;font-weight: 600;letter-spacing: 0.1em;">Fold Here</span></td>
//                                                                                                     <td width="300px"><span style="display: block;border: 1px dashed black;"></span></td>
//                                                                                                 </tr>
//                                                                                                 </tbody>
//                                                                                             </table>
//                                                                                             </td>
//                                                                                         </tr>
//                                                                                         <tr>
//                                                                                             <td colspan="6">
//                                                                                             <table style="border-collapse: collapse;border-spacing: 0;width: 100%;">
//                                                                                                 <thead>
//                                                                                                 <th style="font-size: 14px;padding: 8px 10px;border:2px solid black;border-spacing: 0;text-align: left;text-wrap: nowrap;">Product Name</th>
//                                                                                                 <th style="font-size: 14px;padding: 8px 10px;border:2px solid black;border-spacing: 0;text-align: left;text-wrap: nowrap;">SKUID</th>
//                                                                                                 <th style="font-size: 14px;padding: 8px 10px;border:2px solid black;border-spacing: 0;text-align: left;text-wrap: nowrap;">Size</th>
//                                                                                                 <th style="font-size: 14px;padding: 8px 10px;border:2px solid black;border-spacing: 0;text-align: left;text-wrap: nowrap;">Qty</th>
//                                                                                                 <th style="font-size: 14px;padding: 8px 10px;border:2px solid black;border-spacing: 0;text-align: left;text-wrap: nowrap;">Gross Amount</th>
//                                                                                                 <th style="font-size: 14px;padding: 8px 10px;border:2px solid black;border-spacing: 0;text-align: left;text-wrap: nowrap;">Discount</th>
//                                                                                                 <th style="font-size: 14px;padding: 8px 10px;border:2px solid black;border-spacing: 0;text-align: left;text-wrap: nowrap;">Taxable Amount</th>
//                                                                                                 <th style="font-size: 14px;padding: 8px 10px;border:2px solid black;border-spacing: 0;text-align: left;text-wrap: nowrap;">Taxes(CGST,SGST)</th>
//                                                                                                 <th style="font-size: 14px;padding: 8px 10px;border:2px solid black;border-spacing: 0;text-align: left;text-wrap: nowrap;">Payable Amount</th>
//                                                                                                 </thead>
//                                                                                                 <tbody>
//                                                                                                     ${veriants}
//                                                                                                     <tr>
//                                                                                                         <td colspan="7" style="border: 2px solid black;border-spacing: 0;padding: 20px;">
//                                                                                                         <table style="width: 100%;border-collapse: collapse;border-spacing: 0;">
//                                                                                                             <tbody>
//                                                                                                             <tr>
//                                                                                                                 <td style="font-weight: 600;font-size: 18px;">Payment info&nbsp;:&nbsp;</td>
//                                                                                                                 <td rowspan="2" style="text-align: right;font-weight: 600;font-size: 18px;">Grand Total : &nbsp;&nbsp;</td>
//                                                                                                             </tr>
//                                                                                                             <tr style="">
//                                                                                                                 <td style="font-size: 14px;color: rgba(0,0,0,0.9);letter-spacing:0.05rem;padding-top: 5px;">${orderData.payment_type} - ${orderData.createBy.mobile}</td>
//                                                                                                             </tr>
//                                                                                                             </tbody>
//                                                                                                         </table>
//                                                                                                         </td>
//                                                                                                         <td colspan="1" style="font-size: 18px;font-weight: 500;padding: 6px 10px;border: 2px solid black;border-spacing: 0;">${(orderData.currency == 'INR') ? '₹ ' : '$ '} ${orderData.total_gst}</td>
//                                                                                                         <td colspan="1" style="font-size: 18px;font-weight: 500;padding: 6px 10px;border: 2px solid black;border-spacing: 0;">${(orderData.currency == 'INR') ? '₹ ' : '$ '} ${orderData.total_pay}</td>
//                                                                                                     </tr>
//                                                                                                 </tbody>
//                                                                                             </table>
//                                                                                             </td>
//                                                                                         </tr>
//                                                                                         <tr>
//                                                                                             <td style="padding:0;">
//                                                                                             <div style="display: flex;align-items: center;">
//         <svg xmlns="http://www.w3.org/2000/svg" width="120" height="60" viewBox="0 0 548 264" fill="none">
//         <g clip-path="url(#clip0_2587_8111)">
//         <path d="M57.6198 23.1104V26.7204H38.6198V89.8004H34.3398V26.7204H15.3398V23.1104H57.6198Z" fill="black"/>
//         <path d="M117.18 23.1104V89.8004H112.9V57.5004H73.9597V89.8004H69.6797V23.1104H73.9597V53.8904H112.91V23.1104H117.18Z" fill="black"/>
//         <path d="M172.56 72.6999H140.93L134.56 89.7999H129.91L154.42 24.6299H159.17L183.59 89.7999H178.93L172.56 72.6999ZM171.23 69.0899L156.8 30.2399L142.26 69.0999H171.23V69.0899Z" fill="black"/>
//         <path d="M243.91 89.8H239.63L200.5 30.14V89.8H196.22V23.21H200.5L239.64 82.68V23.21H243.92V89.8H243.91Z" fill="black"/>
//         <path d="M296.439 89.8004L265.759 58.3503V89.8004H261.479V23.1104H265.759V54.8404L296.439 23.1104H301.949L269.459 56.5504L302.049 89.8004H296.439Z" fill="black"/>
//         <path d="M383.65 23.1104L362.65 62.8204V89.8004H358.38V62.8204L337.2 23.1104H342.05L360.48 58.8304L378.81 23.1104H383.65Z" fill="black"/>
//         <path d="M405.499 87.3305C401.639 85.1805 398.609 82.0905 396.429 78.0705C394.249 74.0505 393.149 69.3505 393.149 63.9605C393.149 58.6405 394.259 53.9705 396.479 49.9505C398.699 45.9305 401.749 42.8605 405.649 40.7405C409.549 38.6205 413.899 37.5605 418.709 37.5605C423.519 37.5605 427.859 38.6205 431.729 40.7405C435.589 42.8605 438.619 45.9205 440.799 49.9105C442.979 53.9005 444.079 58.5905 444.079 63.9705C444.079 69.3505 442.969 74.0605 440.749 78.0805C438.529 82.1005 435.479 85.1905 431.579 87.3405C427.679 89.4905 423.329 90.5705 418.519 90.5705C413.699 90.5605 409.359 89.4905 405.499 87.3305ZM429.009 84.2405C432.269 82.5605 434.879 80.0105 436.849 76.5905C438.809 73.1705 439.799 68.9605 439.799 63.9605C439.799 59.0205 438.819 54.8405 436.849 51.4205C434.889 48.0005 432.289 45.4505 429.059 43.7705C425.829 42.0905 422.349 41.2505 418.609 41.2505C414.869 41.2505 411.399 42.0905 408.209 43.7705C405.009 45.4505 402.429 48.0005 400.469 51.4205C398.509 54.8405 397.519 59.0205 397.519 63.9605C397.519 68.9605 398.479 73.1705 400.419 76.5905C402.349 80.0105 404.919 82.5605 408.119 84.2405C411.319 85.9205 414.789 86.7605 418.519 86.7605C422.249 86.7605 425.749 85.9205 429.009 84.2405Z" fill="black"/>
//         <path d="M502.59 38.2207V89.8007H498.32V78.5907C496.86 82.5207 494.44 85.5107 491.05 87.5707C487.66 89.6307 483.78 90.6607 479.41 90.6607C473.27 90.6607 468.25 88.7807 464.35 85.0107C460.46 81.2407 458.51 75.6507 458.51 68.2407V38.2207H462.69V67.9607C462.69 74.1007 464.24 78.8107 467.35 82.0707C470.45 85.3307 474.66 86.9607 479.98 86.9607C485.55 86.9607 490 85.1907 493.33 81.6407C496.65 78.0907 498.32 72.8407 498.32 65.8707V38.2207H502.59Z" fill="black"/>
//         <path d="M521.59 89.0404C520.89 88.3404 520.55 87.4603 520.55 86.3803C520.55 85.3003 520.9 84.4204 521.59 83.7204C522.29 83.0204 523.17 82.6804 524.25 82.6804C525.26 82.6804 526.12 83.0304 526.82 83.7204C527.52 84.4204 527.86 85.3003 527.86 86.3803C527.86 87.4603 527.51 88.3404 526.82 89.0404C526.12 89.7404 525.27 90.0804 524.25 90.0804C523.17 90.0904 522.29 89.7404 521.59 89.0404ZM526.34 23.1104L525.87 73.5603H522.16L521.59 23.1104H526.34Z" fill="black"/>
//         <path d="M47.8101 116.489V122.159H29.8101V134.659H43.8401V140.329H29.8201V158.869H22.8701V116.479H47.8101V116.489Z" fill="black"/>
//         <path d="M63.9497 156.53C60.6297 154.68 58.0097 152.1 56.0797 148.78C54.1497 145.47 53.1797 141.73 53.1797 137.59C53.1797 133.45 54.1497 129.72 56.0797 126.43C58.0097 123.14 60.6297 120.56 63.9497 118.71C67.2597 116.86 70.8897 115.93 74.8397 115.93C78.8297 115.93 82.4697 116.86 85.7897 118.71C89.0997 120.56 91.7197 123.13 93.6297 126.43C95.5397 129.73 96.4997 133.45 96.4997 137.59C96.4997 141.73 95.5397 145.47 93.6297 148.78C91.7197 152.09 89.1097 154.68 85.7897 156.53C82.4797 158.38 78.8297 159.31 74.8397 159.31C70.8897 159.31 67.2597 158.38 63.9497 156.53ZM82.3397 151.35C84.5397 150.07 86.2497 148.24 87.4897 145.86C88.7297 143.48 89.3497 140.73 89.3497 137.59C89.3497 134.46 88.7297 131.71 87.4897 129.36C86.2497 127 84.5297 125.19 82.3397 123.93C80.1397 122.67 77.6397 122.04 74.8397 122.04C72.0397 122.04 69.5297 122.67 67.3397 123.93C65.1397 125.19 63.4297 127 62.1897 129.36C60.9497 131.72 60.3297 134.46 60.3297 137.59C60.3297 140.72 60.9497 143.48 62.1897 145.86C63.4297 148.24 65.1497 150.07 67.3397 151.35C69.5397 152.63 72.0397 153.27 74.8397 153.27C77.6397 153.27 80.1397 152.63 82.3397 151.35Z" fill="black"/>
//         <path d="M126.56 158.879L116.8 141.919H111.49V158.879H104.54V116.489H119.18C122.43 116.489 125.19 117.059 127.44 118.199C129.7 119.339 131.38 120.859 132.5 122.769C133.62 124.679 134.18 126.819 134.18 129.169C134.18 131.939 133.38 134.449 131.77 136.699C130.16 138.959 127.69 140.489 124.36 141.309L134.85 158.879H126.56ZM111.49 136.369H119.18C121.78 136.369 123.74 135.719 125.07 134.419C126.39 133.119 127.05 131.369 127.05 129.169C127.05 126.969 126.4 125.259 125.1 124.019C123.8 122.779 121.83 122.159 119.18 122.159H111.49V136.369Z" fill="black"/>
//         <path d="M192.8 116.489L178.77 143.509V158.879H171.82V143.509L157.73 116.489H165.48L175.3 137.289L185.12 116.489H192.8Z" fill="black"/>
//         <path d="M207.96 156.53C204.64 154.68 202.02 152.1 200.09 148.78C198.16 145.47 197.19 141.73 197.19 137.59C197.19 133.45 198.16 129.72 200.09 126.43C202.02 123.14 204.64 120.56 207.96 118.71C211.27 116.86 214.9 115.93 218.85 115.93C222.84 115.93 226.48 116.86 229.8 118.71C233.11 120.56 235.73 123.13 237.64 126.43C239.55 129.73 240.51 133.45 240.51 137.59C240.51 141.73 239.55 145.47 237.64 148.78C235.73 152.09 233.12 154.68 229.8 156.53C226.49 158.38 222.84 159.31 218.85 159.31C214.91 159.31 211.28 158.38 207.96 156.53ZM226.35 151.35C228.55 150.07 230.26 148.24 231.5 145.86C232.74 143.48 233.36 140.73 233.36 137.59C233.36 134.46 232.74 131.71 231.5 129.36C230.26 127 228.54 125.19 226.35 123.93C224.15 122.67 221.65 122.04 218.85 122.04C216.05 122.04 213.54 122.67 211.35 123.93C209.15 125.19 207.44 127 206.2 129.36C204.96 131.72 204.34 134.46 204.34 137.59C204.34 140.72 204.96 143.48 206.2 145.86C207.44 148.24 209.16 150.07 211.35 151.35C213.55 152.63 216.05 153.27 218.85 153.27C221.65 153.27 224.16 152.63 226.35 151.35Z" fill="black"/>
//         <path d="M255.45 116.489V143.509C255.45 146.719 256.29 149.139 257.98 150.769C259.67 152.399 262.02 153.209 265.02 153.209C268.07 153.209 270.44 152.399 272.13 150.769C273.82 149.139 274.66 146.719 274.66 143.509V116.489H281.61V143.389C281.61 146.849 280.86 149.769 279.35 152.169C277.85 154.569 275.83 156.359 273.31 157.539C270.79 158.719 268 159.309 264.95 159.309C261.9 159.309 259.12 158.719 256.62 157.539C254.12 156.359 252.14 154.569 250.67 152.169C249.21 149.769 248.47 146.839 248.47 143.389V116.489H255.45Z" fill="black"/>
//         <path d="M313.88 158.879L304.12 141.919H298.81V158.879H291.86V116.489H306.5C309.75 116.489 312.51 117.059 314.76 118.199C317.02 119.339 318.7 120.859 319.82 122.769C320.94 124.679 321.5 126.819 321.5 129.169C321.5 131.939 320.7 134.449 319.09 136.699C317.48 138.959 315.01 140.489 311.68 141.309L322.17 158.879H313.88ZM298.82 136.369H306.51C309.11 136.369 311.07 135.719 312.4 134.419C313.72 133.119 314.38 131.369 314.38 129.169C314.38 126.969 313.73 125.259 312.43 124.019C311.13 122.779 309.16 122.159 306.51 122.159H298.82V136.369Z" fill="black"/>
//         <path d="M50.9901 208.409C49.9701 210.319 48.3501 211.879 46.1101 213.079C43.8701 214.279 41.0101 214.879 37.5101 214.879H29.8201V232.079H22.8701V189.689H37.5101C40.7601 189.689 43.5201 190.249 45.7701 191.369C48.0301 192.489 49.7101 193.999 50.8301 195.909C51.9501 197.819 52.5101 199.959 52.5101 202.319C52.5101 204.469 52.0001 206.499 50.9901 208.409ZM43.4201 207.399C44.7201 206.199 45.3701 204.499 45.3701 202.309C45.3701 197.669 42.7501 195.359 37.5001 195.359H29.8101V209.209H37.5001C40.1501 209.199 42.1201 208.599 43.4201 207.399Z" fill="black"/>
//         <path d="M67.27 189.68V216.7C67.27 219.91 68.11 222.33 69.8 223.96C71.49 225.59 73.84 226.4 76.84 226.4C79.89 226.4 82.26 225.59 83.95 223.96C85.64 222.33 86.48 219.91 86.48 216.7V189.68H93.43V216.58C93.43 220.04 92.68 222.96 91.17 225.36C89.67 227.76 87.65 229.55 85.13 230.73C82.61 231.91 79.82 232.5 76.77 232.5C73.72 232.5 70.94 231.91 68.44 230.73C65.94 229.55 63.96 227.76 62.49 225.36C61.03 222.96 60.29 220.03 60.29 216.58V189.68H67.27Z" fill="black"/>
//         <path d="M125.71 232.079L115.95 215.119H110.64V232.079H103.69V189.689H118.33C121.58 189.689 124.34 190.259 126.59 191.399C128.85 192.539 130.53 194.059 131.65 195.979C132.77 197.889 133.33 200.029 133.33 202.379C133.33 205.149 132.53 207.659 130.92 209.909C129.31 212.169 126.84 213.699 123.51 214.519L134 232.079H125.71ZM110.64 209.569H118.33C120.93 209.569 122.89 208.919 124.22 207.619C125.54 206.319 126.2 204.569 126.2 202.369C126.2 200.169 125.55 198.459 124.25 197.219C122.95 195.979 120.98 195.359 118.33 195.359H110.64V209.569Z" fill="black"/>
//         <path d="M144.04 199.63C145.97 196.34 148.59 193.76 151.91 191.91C155.22 190.06 158.85 189.13 162.8 189.13C167.31 189.13 171.33 190.24 174.85 192.45C178.37 194.67 180.92 197.81 182.51 201.87H174.15C173.05 199.63 171.53 197.97 169.57 196.87C167.62 195.77 165.36 195.22 162.8 195.22C159.99 195.22 157.49 195.85 155.3 197.11C153.1 198.37 151.39 200.18 150.15 202.54C148.91 204.9 148.29 207.64 148.29 210.77C148.29 213.9 148.91 216.65 150.15 219C151.39 221.36 153.11 223.18 155.3 224.46C157.5 225.74 160 226.38 162.8 226.38C165.36 226.38 167.62 225.83 169.57 224.73C171.52 223.63 173.05 221.97 174.15 219.73H182.51C180.92 223.8 178.37 226.93 174.85 229.12C171.33 231.32 167.32 232.41 162.8 232.41C158.81 232.41 155.18 231.49 151.88 229.63C148.58 227.77 145.97 225.21 144.04 221.91C142.11 218.62 141.14 214.89 141.14 210.75C141.14 206.61 142.1 202.92 144.04 199.63Z" fill="black"/>
//         <path d="M225.68 189.68V232.07H218.73V213.53H198.78V232.07H191.83V189.68H198.78V207.86H218.73V189.68H225.68Z" fill="black"/>
//         <path d="M261.61 223.42H243.86L240.81 232.08H233.55L248.74 189.63H256.79L271.98 232.08H264.66L261.61 223.42ZM259.66 217.74L252.77 198.04L245.82 217.74H259.66Z" fill="black"/>
//         <path d="M286.07 231.01C283.79 230.01 282 228.6 280.7 226.77C279.4 224.94 278.75 222.81 278.75 220.37H286.19C286.35 222.2 287.07 223.7 288.36 224.88C289.64 226.06 291.44 226.65 293.76 226.65C296.16 226.65 298.03 226.07 299.37 224.91C300.71 223.75 301.38 222.26 301.38 220.43C301.38 219.01 300.96 217.85 300.13 216.95C299.3 216.06 298.26 215.36 297.02 214.88C295.78 214.39 294.06 213.86 291.87 213.29C289.1 212.56 286.86 211.82 285.13 211.06C283.4 210.31 281.93 209.14 280.71 207.55C279.49 205.96 278.88 203.85 278.88 201.21C278.88 198.77 279.49 196.64 280.71 194.81C281.93 192.98 283.64 191.58 285.83 190.6C288.03 189.62 290.57 189.14 293.45 189.14C297.56 189.14 300.92 190.17 303.55 192.22C306.17 194.27 307.63 197.09 307.91 200.67H300.22C300.1 199.13 299.37 197.8 298.02 196.71C296.68 195.61 294.91 195.06 292.71 195.06C290.72 195.06 289.09 195.57 287.83 196.58C286.57 197.6 285.94 199.06 285.94 200.97C285.94 202.27 286.34 203.34 287.13 204.17C287.92 205 288.93 205.66 290.15 206.15C291.37 206.64 293.04 207.17 295.15 207.74C297.96 208.51 300.24 209.29 302.01 210.06C303.78 210.83 305.28 212.02 306.52 213.63C307.76 215.24 308.38 217.38 308.38 220.07C308.38 222.23 307.8 224.26 306.64 226.17C305.48 228.08 303.79 229.62 301.58 230.78C299.36 231.94 296.75 232.52 293.74 232.52C290.91 232.5 288.34 232.01 286.07 231.01Z" fill="black"/>
//         <path d="M324.801 195.3V207.74H339.441V213.41H324.801V226.4H341.271V232.07H317.851V189.62H341.271V195.29H324.801V195.3Z" fill="black"/>
//         <path d="M494.88 137.349L478.788 159.194L453.308 121.83L427.634 159.583L412.115 138.086L360 216.07L407.703 215.691L453.974 146.521L470.936 172.389L454.004 197.511L435.23 173.28L427.184 185.349L454.004 223L480.733 184.295L500.858 216.101H547.947L494.88 137.349ZM399.678 202.946L387.107 202.015L412.648 163.832L419.291 173.403L399.678 202.946ZM488.574 173.178L495.862 163.862L522.519 202.946H508.832L488.574 173.178Z" fill="black"/>
//         </g>
//         <defs>
//         <clipPath id="clip0_2587_8111">
//         <rect width="547.96" height="263.75" fill="white"/>
//         </clipPath>
//         </defs>
//         </svg>                                                                                       </div>
//                                                                                             </td>
//                                                                                         </tr>
//                                                                                         <tr>
//                                                                                             <td style="width: 100%;border: 2px solid black;border-spacing: 0;padding: 16px;">
//                                                                                             <div style="width: 100%;">
//                                                                                                 <span style="font-weight: 600;display: block;padding-bottom: 10px;">Terms & Conditions:</span>
//                                                                                                 <div>${invoiceSettingsData.tc}</div>
//                                                                                             </div>
//                                                                                             </td>
//                                                                                         </tr>
//                                                                                         </tbody>
//                                                                                     </table>
//                                                                                 </td>
//                                                                             </tr>
//                                                                         </tbody>
//                                                                     </table>
//                                                                 </body>
//                                                                 </html>
//                                                                 `;
//                                                     const browser = await puppeteer.launch({
//                                                         headless: 'new',
//                                                         executablePath: '/usr/bin/chromium-browser',
//                                                         args: ["--no-sandbox"]
//                                                     });
//                                                     // server code end...
//                                                     const page = await browser.newPage();
//                                                     await page.setContent(html, { waitUntil: 'domcontentloaded' });
//                                                     await page.emulateMediaType('screen');
//                                                     const pdf = await page.pdf({
//                                                         path: 'invoice.pdf',
//                                                         printBackground: true,
//                                                         format: 'A4',
//                                                     });
//                                                     await browser.close();
//                                                     const pdffileBuffer = fs.readFileSync('invoice.pdf');
//                                                     if (pdffileBuffer) {
//                                                         let invoiceresult = await awsCloud.saveToS3withInvoiceFileName(pdffileBuffer, 'Invoices', 'application/pdf', invoiceNo);
//                                                         const mergedPdfBuffer = await merger.saveAsBuffer();
//                                                         let result = await awsCloud.saveToS3(mergedPdfBuffer, adminData._id.toString(), 'application/pdf', 'Mergelable');
//                                                         let obj = {
//                                                             invoiceNo: invoiceNo,
//                                                             invoice_path: invoiceresult.data.Key,
//                                                             is_download: true,
//                                                             variants: finalvariantArray,
//                                                             labalPath: result.data.Key,
//                                                             fullfill_status: 'shipped',
//                                                             shippedAt: new Date(),
//                                                             shippedAtTimestamp: Date.now(),
//                                                             shippedBy: new mongoose.Types.ObjectId(adminData._id),
//                                                             delivery_type: 'DTDC',
//                                                             updatedBy: new mongoose.Types.ObjectId(adminData._id),
//                                                             updatedAt: new Date()
//                                                         };
//                                                         let html = `
//                                                         <!DOCTYPE html>
// <html lang="en">
//    <head>
//       <title>Ask for Feedback</title>
//       <meta content="text/html; charset=utf-8" http-equiv="Content-Type" />
//       <meta content="width=device-width, initial-scale=1.0" name="viewport" />
//       <link rel="preconnect" href="https://fonts.googleapis.com">
//       <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
//       <link href="https://fonts.googleapis.com/css2?family=Open+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,300;1,400;1,500;1,600;1,700;1,800&family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap" rel="stylesheet">
//       <link rel="preconnect" href="https://fonts.googleapis.com">
//       <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
//       <link href="https://fonts.googleapis.com/css2?family=Nunito:ital,wght@0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;0,1000;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900;1,1000&family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap" rel="stylesheet">
//       <style>
//          * {
//          box-sizing: border-box;
//          }
//          body {
//          margin: 0;
//          padding: 0;
//          font-family: 'Poppins', sans-serif;
//          }
//          h1{
//          font-style: normal;
//          font-weight: 500;
//          font-size: 32px;
//          line-height: 46px;
//          color: #FFFFFF;
//          }
//          h2{
//          font-weight: 700;
//          font-size: 18.5px;
//          line-height: 28px;
//          letter-spacing: 0.02em;
//          color: #151536;
//          margin: 0;
//          }
//          h3{
//          font-weight: 500;
//          font-size: 17px;
//          line-height: 26px;
//          text-align: justify;
//          letter-spacing: -0.01em;
//          color: #000000;
//          }
//          ul {
//          padding: 0;
//          list-style: none;
//          margin: 0;
//          }
//          ul li{
//          font-weight: 500;
//          font-size: 18px;
//          line-height: 27px;
//          letter-spacing: 0.02em;
//          color: #151536;
//          }
//          span.dots {
//          width: 10px;
//          height: 10px;
//          background-color: #3E6227;
//          display: block;
//          border-radius: 50%;
//          margin-right: 10px;
//          }
//          a{
//          color: #3271DB;
//          text-decoration: none;
//          }
//          p{
//          font-weight: 500;
//          font-size: 18px;
//          line-height: 29px;
//          text-align: justify;
//          letter-spacing: 0.03em;
//          color: #151536;
//          }
//          .p{
//          font-weight: 300;
//          font-size: 16px;
//          line-height: 24px;
//          text-align: justify;
//          letter-spacing: 0.02em;
//          color: #151536
//          }
//          .p-3{
//          font-weight: 500;
//          font-size: 16px;
//          line-height: 24px;
//          text-align: justify;
//          color: #898989;
//          }
//          .more{
//          font-weight: 600;
//          font-size: 18px;
//          line-height: 25px;
//          text-decoration-line: underline;
//          color: #0A0A0B;
//          text-align: center;
//          display: block;
//          font-family: 'Nunito', sans-serif;
//          }
//       </style>
//    </head>
//    <body style="background-color: transparent; margin: 0; padding: 0; -webkit-text-size-adjust: none; text-size-adjust: none;">
//       <table border="0" cellpadding="0" cellspacing="0" class="nl-container" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; background-color: transparent; padding: 0 10px;" width="100%">
//          <tbody>
//             <tr>
//                <td>
//                   <table border="0" cellpadding="0" cellspacing="0" class="row row-2" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
//                      <tbody>
//                         <tr>
//                            <td>
//                               <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
//                                  role="presentation"
//                                  style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-radius: 0; color: #000000; width: 540px;"
//                                  width="650">
//                                  <tbody style="background-color: #3E6227;">
//                                     <tr>
//                                        <td class="column column-1" style="padding: 15px 18px; text-align: center;">
//                                           <a href="https://magicshaircare.com/" style="display: inline-block; width: 100px; height: 100px; background-color: #FFFFFF; padding: 15px; border-radius: 50px;">
//                                              <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/logo.png" width="70" height="70" alt="facebook"/>
//                                           </a>
//                                        </td>
//                                     </tr>
//                                  </tbody>
//                               </table>
//                            </td>
//                         </tr>
//                      </tbody>
//                   </table>
//                   <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-2" role="presentation"
//                      style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
//                      <tbody>
//                         <tr>
//                            <td>
//                               <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
//                                  role="presentation"
//                                  style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-radius: 0; color: #000000; width: 540px;"
//                                  width="650">
//                                  <tbody>
//                                     <tr>
//                                        <td style="text-align: center;" width="100%">
//                                           <h1 style="margin-bottom: 12px;color: #3E6227; font-weight: 700;">We’d Love Your Feedback! 💚 How’s Your Magics Hair Care Experience?</h1>
//                                           <p style="color: #000; margin-bottom: 7px; margin-top: 30px;font-size: 16px;">Hey,</p>
//                                           <p style="margin-top: 0; font-size: 16px;">We hope you’re loving your journey with Magics Hair Care! Your opinion means the world to us, and we’d love to hear how your experience has been so far.</p>
//                                        </td>
//                                     </tr>
//                                  </tbody>
//                               </table>
//                            </td>
//                         </tr>
//                      </tbody>
//                   </table>
//                   <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-2" role="presentation"
//                      style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
//                      <tbody>
//                         <tr>
//                            <td>
//                               <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
//                                  role="presentation"
//                                  style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-radius: 0; color: #000000; width: 540px;"
//                                  width="650">
//                                  <tbody>
//                                     <tr>
//                                        <td style="text-align: center;" width="100%">
//                                           <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/Feedback-amico.png" style="max-width: 70%;" alt="conform_order"/>
//                                           <h2 style="text-align: left; margin-bottom: 12px; font-weight: 500; font-size: 16px;">If you have a moment, please leave us a review or simply reply to this email with your thoughts. Your feedback helps us continue bringing the magic of Ayurveda to hair care!</h2>
//                                           <a href="" style="display: block; margin-top: 10px; margin-bottom: 30px; color: #fff; font-weight: 500; letter-spacing: 1px; text-transform: uppercase; padding: 10px 25px; border-radius: 7px; background-color: #3E6227;">🌟 Leave a Review</a>
//                                        </td>
//                                     </tr>
//                                  </tbody>
//                               </table>
//                            </td>
//                         </tr>
//                      </tbody>
//                   </table>
//                   <hr style="width: 540px; margin: 0 auto;">
//                   <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-11" role="presentation"
//                      style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; background-color: #ffffff;" width="100%">
//                      <tbody>
//                         <tr>
//                            <td>
//                               <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
//                                  role="presentation"
//                                  style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; color: #000000; width: 540px;" width="650">
//                                  <tbody>
//                                     <tr>
//                                        <td class="column column-3" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; font-weight: 400; text-align: left; vertical-align: top; border-top: 0px; border-right: 0px; border-bottom: 0px; border-left: 0px;" width="33.333333333333336%">
//                                           <table border="0" cellpadding="0" cellspacing="0" class="social_block block-5" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
//                                              <tr>
//                                                 <td class="pad" style="padding-bottom:50px;padding-left:130px;padding-right:130px;padding-top:30px;text-align:left;">
//                                                    <div class="alignment" style="text-align:left;">
//                                                       <table border="0" cellpadding="0" cellspacing="0" class="social-table" role="presentation" width="100%">
//                                                          <tr align="center">
//                                                             <td style="display: inline-block;">
//                                                                <a href="https://www.facebook.com/people/Magics-hair-care/61561881912760/?sk=photos_by" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 8px;" target="_blank">
//                                                                   <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/fb.png" width="18" height="18" alt="facebook"/>
//                                                                </a>
//                                                             </td>
//                                                             <td style="display: inline-block; margin: 0 10px;">
//                                                                <a href="https://www.instagram.com/magicscare_official/?hl=en" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
//                                                                   <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/insta.png" width="18" height="18" alt="insta"/>
//                                                                </a>
//                                                             </td>
//                                                             <td style="display: inline-block;">
//                                                                <a href="https://x.com/i/flow/login?redirect_after_login=%2Fmagicshair12" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
//                                                                   <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/twitter.png" width="18" height="18" alt="twitter"/>
//                                                                </a>
//                                                             </td>
//                                                             <td style="display: inline-block; margin: 0 10px;">
//                                                                <a href="https://www.youtube.com/channel/UCOtgwj0uIxmJ7KIMvBZDYRQ" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
//                                                                   <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/youtube.png" width="18" height="18" alt="youtube"/>
//                                                                </a>
//                                                             </td>
//                                                             <td style="display: inline-block;">
//                                                                <a href="https://in.pinterest.com/navyaglobal6/" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
//                                                                   <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/pinterest.png" width="18" height="18" alt="printrest"/>
//                                                                </a>
//                                                             </td>
//                                                          </tr>
//                                                       </table>
//                                                    </div>
//                                                 </td>
//                                              </tr>
//                                           </table>
//                                        </td>
//                                     </tr>
//                                  </tbody>
//                               </table>
//                            </td>
//                         </tr>
//                      </tbody>
//                   </table>
//                </td>
//             </tr>
//          </tbody>
//       </table>
//       <!-- End -->
//    </body>
// </html>
//                                                         `;
//                                                         let mailTransporter = nodemailer.createTransport({
//                                                             service: 'gmail',
//                                                             auth: {
//                                                                 user: process.env.EMAIL,
//                                                                 pass: process.env.PASSWORD
//                                                             }
//                                                         });
//                                                         let mailDetails = {
//                                                             from: process.env.EMAIL,
//                                                             to: orderData.createBy.email,
//                                                             subject: "How's Your Magics Hair Care Experience?",
//                                                             html: html
//                                                         };
//                                                         mailTransporter.sendMail(mailDetails, function (error, data) {
//                                                             (async () => {
//                                                                 await primary.model(constants.MODELS.order, orderModel).findByIdAndUpdate(orderData._id, obj);
//                                                                 let updatedorder = await primary.model(constants.MODELS.order, orderModel).findById(orderid).lean();
//                                                                 return responseManager.onSuccess('Order accept successfully...', updatedorder, res);
//                                                             })().catch((error) => {
//                                                                 return responseManager.onError(err, res);
//                                                             });
//                                                         });
//                                                     } else {
//                                                         return responseManager.onError('Unable to generate invoice, Please try again...!', res);
//                                                     }
//                                                 } else {
//                                                     return responseManager.onError(err, res);
//                                                 }
//                                             })().catch((error) => {
//                                                 return responseManager.onError(error, res);
//                                             });
//                                         });
//                                     });
//                                 } else {
//                                     return responseManager.badrequest({ message: 'DTDC not deliver order...!' }, res);
//                                 }
//                             } else {
//                                 return responseManager.badrequest({ message: 'Invalid address pincode...!' }, res);
//                             }
//                         } else if (orderData.fullfill_status === 'ready_to_ship') {
//                             return responseManager.badrequest({ message: 'Order is already accept...!' }, res);
//                         } else if (orderData.fullfill_status === 'shipped') {
//                             return responseManager.badrequest({ message: 'Order is shipped...!' }, res);
//                         } else if (orderData.fullfill_status === 'delivered') {
//                             return responseManager.badrequest({ message: 'Order is delivered...!' }, res);
//                         } else if (orderData.fullfill_status === 'rto') {
//                             return responseManager.badrequest({ message: 'Order is rto...!' }, res);
//                         } else {
//                             return responseManager.badrequest({ message: 'Order is cancelled...!' }, res);
//                         }
//                     } else {
//                         return responseManager.badrequest({ message: 'Invalid order details...' }, res);
//                     }
//                 } else {
//                     return responseManager.onError('Unable to get invoice settings data, Please try later...!', res);
//                 }
//             } else {
//                 return responseManager.badrequest({ message: 'Invalid orderId...' }, res);
//             }
//         } else {
//             return responseManager.unauthorisedRequest(res);
//         }
//     } else {
//         return responseManager.unauthorisedRequest(res);
//     }
// };
// accept order with shiprocket
exports.acceptOrderwithshiprocket = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { orderid } = req.body; 
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (orderid && orderid.trim() != '' && orderid != null && orderid != undefined && mongoose.Types.ObjectId.isValid(orderid)) {
                let veriants = '';
                let codSVG = '<svg xmlns="http://www.w3.org/2000/svg" style="width:100%;margin-left:-48px;overflow: visible;" height="48" viewBox="0 0 592 48" fill="none"> <rect style="width:684px" height="48" fill="black"/> <path d="M21.774 23.718C21.774 22.494 22.05 21.396 22.602 20.424C23.154 19.44 23.904 18.672 24.852 18.12C25.812 17.568 26.874 17.292 28.038 17.292C29.406 17.292 30.6 17.622 31.62 18.282C32.64 18.942 33.384 19.878 33.852 21.09H31.89C31.542 20.334 31.038 19.752 30.378 19.344C29.73 18.936 28.95 18.732 28.038 18.732C27.162 18.732 26.376 18.936 25.68 19.344C24.984 19.752 24.438 20.334 24.042 21.09C23.646 21.834 23.448 22.71 23.448 23.718C23.448 24.714 23.646 25.59 24.042 26.346C24.438 27.09 24.984 27.666 25.68 28.074C26.376 28.482 27.162 28.686 28.038 28.686C28.95 28.686 29.73 28.488 30.378 28.092C31.038 27.684 31.542 27.102 31.89 26.346H33.852C33.384 27.546 32.64 28.476 31.62 29.136C30.6 29.784 29.406 30.108 28.038 30.108C26.874 30.108 25.812 29.838 24.852 29.298C23.904 28.746 23.154 27.984 22.602 27.012C22.05 26.04 21.774 24.942 21.774 23.718ZM41.9783 30.126C40.8143 30.126 39.7523 29.856 38.7923 29.316C37.8323 28.764 37.0703 28.002 36.5063 27.03C35.9543 26.046 35.6783 24.942 35.6783 23.718C35.6783 22.494 35.9543 21.396 36.5063 20.424C37.0703 19.44 37.8323 18.678 38.7923 18.138C39.7523 17.586 40.8143 17.31 41.9783 17.31C43.1543 17.31 44.2223 17.586 45.1823 18.138C46.1423 18.678 46.8983 19.434 47.4503 20.406C48.0023 21.378 48.2783 22.482 48.2783 23.718C48.2783 24.954 48.0023 26.058 47.4503 27.03C46.8983 28.002 46.1423 28.764 45.1823 29.316C44.2223 29.856 43.1543 30.126 41.9783 30.126ZM41.9783 28.704C42.8543 28.704 43.6403 28.5 44.3363 28.092C45.0443 27.684 45.5963 27.102 45.9923 26.346C46.4003 25.59 46.6043 24.714 46.6043 23.718C46.6043 22.71 46.4003 21.834 45.9923 21.09C45.5963 20.334 45.0503 19.752 44.3543 19.344C43.6583 18.936 42.8663 18.732 41.9783 18.732C41.0903 18.732 40.2983 18.936 39.6023 19.344C38.9063 19.752 38.3543 20.334 37.9463 21.09C37.5503 21.834 37.3523 22.71 37.3523 23.718C37.3523 24.714 37.5503 25.59 37.9463 26.346C38.3543 27.102 38.9063 27.684 39.6023 28.092C40.3103 28.5 41.1023 28.704 41.9783 28.704ZM54.3467 17.454C55.7147 17.454 56.8967 17.712 57.8927 18.228C58.9007 18.732 59.6687 19.458 60.1967 20.406C60.7367 21.354 61.0067 22.47 61.0067 23.754C61.0067 25.038 60.7367 26.154 60.1967 27.102C59.6687 28.038 58.9007 28.758 57.8927 29.262C56.8967 29.754 55.7147 30 54.3467 30H50.4407V17.454H54.3467ZM54.3467 28.65C55.9667 28.65 57.2027 28.224 58.0547 27.372C58.9067 26.508 59.3327 25.302 59.3327 23.754C59.3327 22.194 58.9007 20.976 58.0367 20.1C57.1847 19.224 55.9547 18.786 54.3467 18.786H52.0787V28.65H54.3467ZM68.4881 30.108C68.1761 30.108 67.9121 30 67.6961 29.784C67.4801 29.568 67.3721 29.304 67.3721 28.992C67.3721 28.68 67.4801 28.416 67.6961 28.2C67.9121 27.984 68.1761 27.876 68.4881 27.876C68.7881 27.876 69.0401 27.984 69.2441 28.2C69.4601 28.416 69.5681 28.68 69.5681 28.992C69.5681 29.304 69.4601 29.568 69.2441 29.784C69.0401 30 68.7881 30.108 68.4881 30.108ZM68.4881 22.404C68.1761 22.404 67.9121 22.296 67.6961 22.08C67.4801 21.864 67.3721 21.6 67.3721 21.288C67.3721 20.976 67.4801 20.712 67.6961 20.496C67.9121 20.28 68.1761 20.172 68.4881 20.172C68.7881 20.172 69.0401 20.28 69.2441 20.496C69.4601 20.712 69.5681 20.976 69.5681 21.288C69.5681 21.6 69.4601 21.864 69.2441 22.08C69.0401 22.296 68.7881 22.404 68.4881 22.404ZM75.9849 23.718C75.9849 22.494 76.2609 21.396 76.8129 20.424C77.3649 19.44 78.1149 18.672 79.0629 18.12C80.0229 17.568 81.0849 17.292 82.2489 17.292C83.6169 17.292 84.8109 17.622 85.8309 18.282C86.8509 18.942 87.5949 19.878 88.0629 21.09H86.1009C85.7529 20.334 85.2489 19.752 84.5889 19.344C83.9409 18.936 83.1609 18.732 82.2489 18.732C81.3729 18.732 80.5869 18.936 79.8909 19.344C79.1949 19.752 78.6489 20.334 78.2529 21.09C77.8569 21.834 77.6589 22.71 77.6589 23.718C77.6589 24.714 77.8569 25.59 78.2529 26.346C78.6489 27.09 79.1949 27.666 79.8909 28.074C80.5869 28.482 81.3729 28.686 82.2489 28.686C83.1609 28.686 83.9409 28.488 84.5889 28.092C85.2489 27.684 85.7529 27.102 86.1009 26.346H88.0629C87.5949 27.546 86.8509 28.476 85.8309 29.136C84.8109 29.784 83.6169 30.108 82.2489 30.108C81.0849 30.108 80.0229 29.838 79.0629 29.298C78.1149 28.746 77.3649 27.984 76.8129 27.012C76.2609 26.04 75.9849 24.942 75.9849 23.718ZM95.3972 19.956C96.1412 19.956 96.8132 20.118 97.4132 20.442C98.0132 20.754 98.4812 21.228 98.8172 21.864C99.1652 22.5 99.3392 23.274 99.3392 24.186V30H97.7192V24.42C97.7192 23.436 97.4732 22.686 96.9812 22.17C96.4892 21.642 95.8172 21.378 94.9652 21.378C94.1012 21.378 93.4112 21.648 92.8952 22.188C92.3912 22.728 92.1392 23.514 92.1392 24.546V30H90.5012V16.68H92.1392V21.54C92.4632 21.036 92.9072 20.646 93.4712 20.37C94.0472 20.094 94.6892 19.956 95.3972 19.956ZM111.015 24.69C111.015 25.002 110.997 25.332 110.961 25.68H103.077C103.137 26.652 103.467 27.414 104.067 27.966C104.679 28.506 105.417 28.776 106.281 28.776C106.989 28.776 107.577 28.614 108.045 28.29C108.525 27.954 108.861 27.51 109.053 26.958H110.817C110.553 27.906 110.025 28.68 109.233 29.28C108.441 29.868 107.457 30.162 106.281 30.162C105.345 30.162 104.505 29.952 103.761 29.532C103.029 29.112 102.453 28.518 102.033 27.75C101.613 26.97 101.403 26.07 101.403 25.05C101.403 24.03 101.607 23.136 102.015 22.368C102.423 21.6 102.993 21.012 103.725 20.604C104.469 20.184 105.321 19.974 106.281 19.974C107.217 19.974 108.045 20.178 108.765 20.586C109.485 20.994 110.037 21.558 110.421 22.278C110.817 22.986 111.015 23.79 111.015 24.69ZM109.323 24.348C109.323 23.724 109.185 23.19 108.909 22.746C108.633 22.29 108.255 21.948 107.775 21.72C107.307 21.48 106.785 21.36 106.209 21.36C105.381 21.36 104.673 21.624 104.085 22.152C103.509 22.68 103.179 23.412 103.095 24.348H109.323ZM112.565 25.05C112.565 24.03 112.769 23.142 113.177 22.386C113.585 21.618 114.149 21.024 114.869 20.604C115.601 20.184 116.435 19.974 117.371 19.974C118.583 19.974 119.579 20.268 120.359 20.856C121.151 21.444 121.673 22.26 121.925 23.304H120.161C119.993 22.704 119.663 22.23 119.171 21.882C118.691 21.534 118.091 21.36 117.371 21.36C116.435 21.36 115.679 21.684 115.103 22.332C114.527 22.968 114.239 23.874 114.239 25.05C114.239 26.238 114.527 27.156 115.103 27.804C115.679 28.452 116.435 28.776 117.371 28.776C118.091 28.776 118.691 28.608 119.171 28.272C119.651 27.936 119.981 27.456 120.161 26.832H121.925C121.661 27.84 121.133 28.65 120.341 29.262C119.549 29.862 118.559 30.162 117.371 30.162C116.435 30.162 115.601 29.952 114.869 29.532C114.149 29.112 113.585 28.518 113.177 27.75C112.769 26.982 112.565 26.082 112.565 25.05ZM129.619 30L125.749 25.644V30H124.111V16.68H125.749V24.51L129.547 20.136H131.833L127.189 25.05L131.851 30H129.619ZM140.171 21.486V27.3C140.171 27.78 140.273 28.122 140.477 28.326C140.681 28.518 141.035 28.614 141.539 28.614H142.745V30H141.269C140.357 30 139.673 29.79 139.217 29.37C138.761 28.95 138.533 28.26 138.533 27.3V21.486H137.255V20.136H138.533V17.652H140.171V20.136H142.745V21.486H140.171ZM149.626 19.956C150.37 19.956 151.042 20.118 151.642 20.442C152.242 20.754 152.71 21.228 153.046 21.864C153.394 22.5 153.568 23.274 153.568 24.186V30H151.948V24.42C151.948 23.436 151.702 22.686 151.21 22.17C150.718 21.642 150.046 21.378 149.194 21.378C148.33 21.378 147.64 21.648 147.124 22.188C146.62 22.728 146.368 23.514 146.368 24.546V30H144.73V16.68H146.368V21.54C146.692 21.036 147.136 20.646 147.7 20.37C148.276 20.094 148.918 19.956 149.626 19.956ZM165.243 24.69C165.243 25.002 165.225 25.332 165.189 25.68H157.305C157.365 26.652 157.695 27.414 158.295 27.966C158.907 28.506 159.645 28.776 160.509 28.776C161.217 28.776 161.805 28.614 162.273 28.29C162.753 27.954 163.089 27.51 163.281 26.958H165.045C164.781 27.906 164.253 28.68 163.461 29.28C162.669 29.868 161.685 30.162 160.509 30.162C159.573 30.162 158.733 29.952 157.989 29.532C157.257 29.112 156.681 28.518 156.261 27.75C155.841 26.97 155.631 26.07 155.631 25.05C155.631 24.03 155.835 23.136 156.243 22.368C156.651 21.6 157.221 21.012 157.953 20.604C158.697 20.184 159.549 19.974 160.509 19.974C161.445 19.974 162.273 20.178 162.993 20.586C163.713 20.994 164.265 21.558 164.649 22.278C165.045 22.986 165.243 23.79 165.243 24.69ZM163.551 24.348C163.551 23.724 163.413 23.19 163.137 22.746C162.861 22.29 162.483 21.948 162.003 21.72C161.535 21.48 161.013 21.36 160.437 21.36C159.609 21.36 158.901 21.624 158.313 22.152C157.737 22.68 157.407 23.412 157.323 24.348H163.551ZM173.842 21.954C174.166 21.39 174.646 20.922 175.282 20.55C175.93 20.166 176.68 19.974 177.532 19.974C178.408 19.974 179.2 20.184 179.908 20.604C180.628 21.024 181.192 21.618 181.6 22.386C182.008 23.142 182.212 24.024 182.212 25.032C182.212 26.028 182.008 26.916 181.6 27.696C181.192 28.476 180.628 29.082 179.908 29.514C179.2 29.946 178.408 30.162 177.532 30.162C176.692 30.162 175.948 29.976 175.3 29.604C174.664 29.22 174.178 28.746 173.842 28.182V34.68H172.204V20.136H173.842V21.954ZM180.538 25.032C180.538 24.288 180.388 23.64 180.088 23.088C179.788 22.536 179.38 22.116 178.864 21.828C178.36 21.54 177.802 21.396 177.19 21.396C176.59 21.396 176.032 21.546 175.516 21.846C175.012 22.134 174.604 22.56 174.292 23.124C173.992 23.676 173.842 24.318 173.842 25.05C173.842 25.794 173.992 26.448 174.292 27.012C174.604 27.564 175.012 27.99 175.516 28.29C176.032 28.578 176.59 28.722 177.19 28.722C177.802 28.722 178.36 28.578 178.864 28.29C179.38 27.99 179.788 27.564 180.088 27.012C180.388 26.448 180.538 25.788 180.538 25.032ZM183.756 25.032C183.756 24.024 183.96 23.142 184.368 22.386C184.776 21.618 185.334 21.024 186.042 20.604C186.762 20.184 187.56 19.974 188.436 19.974C189.3 19.974 190.05 20.16 190.686 20.532C191.322 20.904 191.796 21.372 192.108 21.936V20.136H193.764V30H192.108V28.164C191.784 28.74 191.298 29.22 190.65 29.604C190.014 29.976 189.27 30.162 188.418 30.162C187.542 30.162 186.75 29.946 186.042 29.514C185.334 29.082 184.776 28.476 184.368 27.696C183.96 26.916 183.756 26.028 183.756 25.032ZM192.108 25.05C192.108 24.306 191.958 23.658 191.658 23.106C191.358 22.554 190.95 22.134 190.434 21.846C189.93 21.546 189.372 21.396 188.76 21.396C188.148 21.396 187.59 21.54 187.086 21.828C186.582 22.116 186.18 22.536 185.88 23.088C185.58 23.64 185.43 24.288 185.43 25.032C185.43 25.788 185.58 26.448 185.88 27.012C186.18 27.564 186.582 27.99 187.086 28.29C187.59 28.578 188.148 28.722 188.76 28.722C189.372 28.722 189.93 28.578 190.434 28.29C190.95 27.99 191.358 27.564 191.658 27.012C191.958 26.448 192.108 25.794 192.108 25.05ZM205.028 20.136L199.088 34.644H197.396L199.34 29.892L195.362 20.136H197.18L200.276 28.128L203.336 20.136H205.028ZM206.063 25.032C206.063 24.024 206.267 23.142 206.675 22.386C207.083 21.618 207.641 21.024 208.349 20.604C209.069 20.184 209.867 19.974 210.743 19.974C211.607 19.974 212.357 20.16 212.993 20.532C213.629 20.904 214.103 21.372 214.415 21.936V20.136H216.071V30H214.415V28.164C214.091 28.74 213.605 29.22 212.957 29.604C212.321 29.976 211.577 30.162 210.725 30.162C209.849 30.162 209.057 29.946 208.349 29.514C207.641 29.082 207.083 28.476 206.675 27.696C206.267 26.916 206.063 26.028 206.063 25.032ZM214.415 25.05C214.415 24.306 214.265 23.658 213.965 23.106C213.665 22.554 213.257 22.134 212.741 21.846C212.237 21.546 211.679 21.396 211.067 21.396C210.455 21.396 209.897 21.54 209.393 21.828C208.889 22.116 208.487 22.536 208.187 23.088C207.887 23.64 207.737 24.288 207.737 25.032C207.737 25.788 207.887 26.448 208.187 27.012C208.487 27.564 208.889 27.99 209.393 28.29C209.897 28.578 210.455 28.722 211.067 28.722C211.679 28.722 212.237 28.578 212.741 28.29C213.257 27.99 213.665 27.564 213.965 27.012C214.265 26.448 214.415 25.794 214.415 25.05ZM220.477 21.972C220.813 21.384 221.305 20.904 221.953 20.532C222.601 20.16 223.339 19.974 224.167 19.974C225.055 19.974 225.853 20.184 226.561 20.604C227.269 21.024 227.827 21.618 228.235 22.386C228.643 23.142 228.847 24.024 228.847 25.032C228.847 26.028 228.643 26.916 228.235 27.696C227.827 28.476 227.263 29.082 226.543 29.514C225.835 29.946 225.043 30.162 224.167 30.162C223.315 30.162 222.565 29.976 221.917 29.604C221.281 29.232 220.801 28.758 220.477 28.182V30H218.839V16.68H220.477V21.972ZM227.173 25.032C227.173 24.288 227.023 23.64 226.723 23.088C226.423 22.536 226.015 22.116 225.499 21.828C224.995 21.54 224.437 21.396 223.825 21.396C223.225 21.396 222.667 21.546 222.151 21.846C221.647 22.134 221.239 22.56 220.927 23.124C220.627 23.676 220.477 24.318 220.477 25.05C220.477 25.794 220.627 26.448 220.927 27.012C221.239 27.564 221.647 27.99 222.151 28.29C222.667 28.578 223.225 28.722 223.825 28.722C224.437 28.722 224.995 28.578 225.499 28.29C226.015 27.99 226.423 27.564 226.723 27.012C227.023 26.448 227.173 25.788 227.173 25.032ZM232.641 16.68V30H231.003V16.68H232.641ZM244.433 24.69C244.433 25.002 244.415 25.332 244.379 25.68H236.495C236.555 26.652 236.885 27.414 237.485 27.966C238.097 28.506 238.835 28.776 239.699 28.776C240.407 28.776 240.995 28.614 241.463 28.29C241.943 27.954 242.279 27.51 242.471 26.958H244.235C243.971 27.906 243.443 28.68 242.651 29.28C241.859 29.868 240.875 30.162 239.699 30.162C238.763 30.162 237.923 29.952 237.179 29.532C236.447 29.112 235.871 28.518 235.451 27.75C235.031 26.97 234.821 26.07 234.821 25.05C234.821 24.03 235.025 23.136 235.433 22.368C235.841 21.6 236.411 21.012 237.143 20.604C237.887 20.184 238.739 19.974 239.699 19.974C240.635 19.974 241.463 20.178 242.183 20.586C242.903 20.994 243.455 21.558 243.839 22.278C244.235 22.986 244.433 23.79 244.433 24.69ZM242.741 24.348C242.741 23.724 242.603 23.19 242.327 22.746C242.051 22.29 241.673 21.948 241.193 21.72C240.725 21.48 240.203 21.36 239.627 21.36C238.799 21.36 238.091 21.624 237.503 22.152C236.927 22.68 236.597 23.412 236.513 24.348H242.741ZM250.782 25.032C250.782 24.024 250.986 23.142 251.394 22.386C251.802 21.618 252.36 21.024 253.068 20.604C253.788 20.184 254.586 19.974 255.462 19.974C256.326 19.974 257.076 20.16 257.712 20.532C258.348 20.904 258.822 21.372 259.134 21.936V20.136H260.79V30H259.134V28.164C258.81 28.74 258.324 29.22 257.676 29.604C257.04 29.976 256.296 30.162 255.444 30.162C254.568 30.162 253.776 29.946 253.068 29.514C252.36 29.082 251.802 28.476 251.394 27.696C250.986 26.916 250.782 26.028 250.782 25.032ZM259.134 25.05C259.134 24.306 258.984 23.658 258.684 23.106C258.384 22.554 257.976 22.134 257.46 21.846C256.956 21.546 256.398 21.396 255.786 21.396C255.174 21.396 254.616 21.54 254.112 21.828C253.608 22.116 253.206 22.536 252.906 23.088C252.606 23.64 252.456 24.288 252.456 25.032C252.456 25.788 252.606 26.448 252.906 27.012C253.206 27.564 253.608 27.99 254.112 28.29C254.616 28.578 255.174 28.722 255.786 28.722C256.398 28.722 256.956 28.578 257.46 28.29C257.976 27.99 258.384 27.564 258.684 27.012C258.984 26.448 259.134 25.794 259.134 25.05ZM275.42 19.956C276.188 19.956 276.872 20.118 277.472 20.442C278.072 20.754 278.546 21.228 278.894 21.864C279.242 22.5 279.416 23.274 279.416 24.186V30H277.796V24.42C277.796 23.436 277.55 22.686 277.058 22.17C276.578 21.642 275.924 21.378 275.096 21.378C274.244 21.378 273.566 21.654 273.062 22.206C272.558 22.746 272.306 23.532 272.306 24.564V30H270.686V24.42C270.686 23.436 270.44 22.686 269.948 22.17C269.468 21.642 268.814 21.378 267.986 21.378C267.134 21.378 266.456 21.654 265.952 22.206C265.448 22.746 265.196 23.532 265.196 24.564V30H263.558V20.136H265.196V21.558C265.52 21.042 265.952 20.646 266.492 20.37C267.044 20.094 267.65 19.956 268.31 19.956C269.138 19.956 269.87 20.142 270.506 20.514C271.142 20.886 271.616 21.432 271.928 22.152C272.204 21.456 272.66 20.916 273.296 20.532C273.932 20.148 274.64 19.956 275.42 19.956ZM286.405 30.162C285.481 30.162 284.641 29.952 283.885 29.532C283.141 29.112 282.553 28.518 282.121 27.75C281.701 26.97 281.491 26.07 281.491 25.05C281.491 24.042 281.707 23.154 282.139 22.386C282.583 21.606 283.183 21.012 283.939 20.604C284.695 20.184 285.541 19.974 286.477 19.974C287.413 19.974 288.259 20.184 289.015 20.604C289.771 21.012 290.365 21.6 290.797 22.368C291.241 23.136 291.463 24.03 291.463 25.05C291.463 26.07 291.235 26.97 290.779 27.75C290.335 28.518 289.729 29.112 288.961 29.532C288.193 29.952 287.341 30.162 286.405 30.162ZM286.405 28.722C286.993 28.722 287.545 28.584 288.061 28.308C288.577 28.032 288.991 27.618 289.303 27.066C289.627 26.514 289.789 25.842 289.789 25.05C289.789 24.258 289.633 23.586 289.321 23.034C289.009 22.482 288.601 22.074 288.097 21.81C287.593 21.534 287.047 21.396 286.459 21.396C285.859 21.396 285.307 21.534 284.803 21.81C284.311 22.074 283.915 22.482 283.615 23.034C283.315 23.586 283.165 24.258 283.165 25.05C283.165 25.854 283.309 26.532 283.597 27.084C283.897 27.636 284.293 28.05 284.785 28.326C285.277 28.59 285.817 28.722 286.405 28.722ZM302.364 20.136V30H300.726V28.542C300.414 29.046 299.976 29.442 299.412 29.73C298.86 30.006 298.248 30.144 297.576 30.144C296.808 30.144 296.118 29.988 295.506 29.676C294.894 29.352 294.408 28.872 294.048 28.236C293.7 27.6 293.526 26.826 293.526 25.914V20.136H295.146V25.698C295.146 26.67 295.392 27.42 295.884 27.948C296.376 28.464 297.048 28.722 297.9 28.722C298.776 28.722 299.466 28.452 299.97 27.912C300.474 27.372 300.726 26.586 300.726 25.554V20.136H302.364ZM309.936 19.956C311.136 19.956 312.108 20.322 312.852 21.054C313.596 21.774 313.968 22.818 313.968 24.186V30H312.348V24.42C312.348 23.436 312.102 22.686 311.61 22.17C311.118 21.642 310.446 21.378 309.594 21.378C308.73 21.378 308.04 21.648 307.524 22.188C307.02 22.728 306.768 23.514 306.768 24.546V30H305.13V20.136H306.768V21.54C307.092 21.036 307.53 20.646 308.082 20.37C308.646 20.094 309.264 19.956 309.936 19.956ZM318.642 21.486V27.3C318.642 27.78 318.744 28.122 318.948 28.326C319.152 28.518 319.506 28.614 320.01 28.614H321.216V30H319.74C318.828 30 318.144 29.79 317.688 29.37C317.232 28.95 317.004 28.26 317.004 27.3V21.486H315.726V20.136H317.004V17.652H318.642V20.136H321.216V21.486H318.642ZM332.301 30.162C331.377 30.162 330.537 29.952 329.781 29.532C329.037 29.112 328.449 28.518 328.017 27.75C327.597 26.97 327.387 26.07 327.387 25.05C327.387 24.042 327.603 23.154 328.035 22.386C328.479 21.606 329.079 21.012 329.835 20.604C330.591 20.184 331.437 19.974 332.373 19.974C333.309 19.974 334.155 20.184 334.911 20.604C335.667 21.012 336.261 21.6 336.693 22.368C337.137 23.136 337.359 24.03 337.359 25.05C337.359 26.07 337.131 26.97 336.675 27.75C336.231 28.518 335.625 29.112 334.857 29.532C334.089 29.952 333.237 30.162 332.301 30.162ZM332.301 28.722C332.889 28.722 333.441 28.584 333.957 28.308C334.473 28.032 334.887 27.618 335.199 27.066C335.523 26.514 335.685 25.842 335.685 25.05C335.685 24.258 335.529 23.586 335.217 23.034C334.905 22.482 334.497 22.074 333.993 21.81C333.489 21.534 332.943 21.396 332.355 21.396C331.755 21.396 331.203 21.534 330.699 21.81C330.207 22.074 329.811 22.482 329.511 23.034C329.211 23.586 329.061 24.258 329.061 25.05C329.061 25.854 329.205 26.532 329.493 27.084C329.793 27.636 330.189 28.05 330.681 28.326C331.173 28.59 331.713 28.722 332.301 28.722ZM344.319 19.956C345.519 19.956 346.491 20.322 347.235 21.054C347.979 21.774 348.351 22.818 348.351 24.186V30H346.731V24.42C346.731 23.436 346.485 22.686 345.993 22.17C345.501 21.642 344.829 21.378 343.977 21.378C343.113 21.378 342.423 21.648 341.907 22.188C341.403 22.728 341.151 23.514 341.151 24.546V30H339.513V20.136H341.151V21.54C341.475 21.036 341.913 20.646 342.465 20.37C343.029 20.094 343.647 19.956 344.319 19.956ZM357.823 21.486V27.3C357.823 27.78 357.925 28.122 358.129 28.326C358.333 28.518 358.687 28.614 359.191 28.614H360.397V30H358.921C358.009 30 357.325 29.79 356.869 29.37C356.413 28.95 356.185 28.26 356.185 27.3V21.486H354.907V20.136H356.185V17.652H357.823V20.136H360.397V21.486H357.823ZM367.278 19.956C368.022 19.956 368.694 20.118 369.294 20.442C369.894 20.754 370.362 21.228 370.698 21.864C371.046 22.5 371.22 23.274 371.22 24.186V30H369.6V24.42C369.6 23.436 369.354 22.686 368.862 22.17C368.37 21.642 367.698 21.378 366.846 21.378C365.982 21.378 365.292 21.648 364.776 22.188C364.272 22.728 364.02 23.514 364.02 24.546V30H362.382V16.68H364.02V21.54C364.344 21.036 364.788 20.646 365.352 20.37C365.928 20.094 366.57 19.956 367.278 19.956ZM382.896 24.69C382.896 25.002 382.878 25.332 382.842 25.68H374.958C375.018 26.652 375.348 27.414 375.948 27.966C376.56 28.506 377.298 28.776 378.162 28.776C378.87 28.776 379.458 28.614 379.926 28.29C380.406 27.954 380.742 27.51 380.934 26.958H382.698C382.434 27.906 381.906 28.68 381.114 29.28C380.322 29.868 379.338 30.162 378.162 30.162C377.226 30.162 376.386 29.952 375.642 29.532C374.91 29.112 374.334 28.518 373.914 27.75C373.494 26.97 373.284 26.07 373.284 25.05C373.284 24.03 373.488 23.136 373.896 22.368C374.304 21.6 374.874 21.012 375.606 20.604C376.35 20.184 377.202 19.974 378.162 19.974C379.098 19.974 379.926 20.178 380.646 20.586C381.366 20.994 381.918 21.558 382.302 22.278C382.698 22.986 382.896 23.79 382.896 24.69ZM381.204 24.348C381.204 23.724 381.066 23.19 380.79 22.746C380.514 22.29 380.136 21.948 379.656 21.72C379.188 21.48 378.666 21.36 378.09 21.36C377.262 21.36 376.554 21.624 375.966 22.152C375.39 22.68 375.06 23.412 374.976 24.348H381.204ZM389.245 25.032C389.245 24.024 389.449 23.142 389.857 22.386C390.265 21.618 390.823 21.024 391.531 20.604C392.251 20.184 393.049 19.974 393.925 19.974C394.789 19.974 395.539 20.16 396.175 20.532C396.811 20.904 397.285 21.372 397.597 21.936V20.136H399.253V30H397.597V28.164C397.273 28.74 396.787 29.22 396.139 29.604C395.503 29.976 394.759 30.162 393.907 30.162C393.031 30.162 392.239 29.946 391.531 29.514C390.823 29.082 390.265 28.476 389.857 27.696C389.449 26.916 389.245 26.028 389.245 25.032ZM397.597 25.05C397.597 24.306 397.447 23.658 397.147 23.106C396.847 22.554 396.439 22.134 395.923 21.846C395.419 21.546 394.861 21.396 394.249 21.396C393.637 21.396 393.079 21.54 392.575 21.828C392.071 22.116 391.669 22.536 391.369 23.088C391.069 23.64 390.919 24.288 390.919 25.032C390.919 25.788 391.069 26.448 391.369 27.012C391.669 27.564 392.071 27.99 392.575 28.29C393.079 28.578 393.637 28.722 394.249 28.722C394.861 28.722 395.419 28.578 395.923 28.29C396.439 27.99 396.847 27.564 397.147 27.012C397.447 26.448 397.597 25.794 397.597 25.05ZM403.659 21.954C403.983 21.39 404.463 20.922 405.099 20.55C405.747 20.166 406.497 19.974 407.349 19.974C408.225 19.974 409.017 20.184 409.725 20.604C410.445 21.024 411.009 21.618 411.417 22.386C411.825 23.142 412.029 24.024 412.029 25.032C412.029 26.028 411.825 26.916 411.417 27.696C411.009 28.476 410.445 29.082 409.725 29.514C409.017 29.946 408.225 30.162 407.349 30.162C406.509 30.162 405.765 29.976 405.117 29.604C404.481 29.22 403.995 28.746 403.659 28.182V34.68H402.021V20.136H403.659V21.954ZM410.355 25.032C410.355 24.288 410.205 23.64 409.905 23.088C409.605 22.536 409.197 22.116 408.681 21.828C408.177 21.54 407.619 21.396 407.007 21.396C406.407 21.396 405.849 21.546 405.333 21.846C404.829 22.134 404.421 22.56 404.109 23.124C403.809 23.676 403.659 24.318 403.659 25.05C403.659 25.794 403.809 26.448 404.109 27.012C404.421 27.564 404.829 27.99 405.333 28.29C405.849 28.578 406.407 28.722 407.007 28.722C407.619 28.722 408.177 28.578 408.681 28.29C409.197 27.99 409.605 27.564 409.905 27.012C410.205 26.448 410.355 25.788 410.355 25.032ZM415.823 21.954C416.147 21.39 416.627 20.922 417.263 20.55C417.911 20.166 418.661 19.974 419.513 19.974C420.389 19.974 421.181 20.184 421.889 20.604C422.609 21.024 423.173 21.618 423.581 22.386C423.989 23.142 424.193 24.024 424.193 25.032C424.193 26.028 423.989 26.916 423.581 27.696C423.173 28.476 422.609 29.082 421.889 29.514C421.181 29.946 420.389 30.162 419.513 30.162C418.673 30.162 417.929 29.976 417.281 29.604C416.645 29.22 416.159 28.746 415.823 28.182V34.68H414.185V20.136H415.823V21.954ZM422.519 25.032C422.519 24.288 422.369 23.64 422.069 23.088C421.769 22.536 421.361 22.116 420.845 21.828C420.341 21.54 419.783 21.396 419.171 21.396C418.571 21.396 418.013 21.546 417.497 21.846C416.993 22.134 416.585 22.56 416.273 23.124C415.973 23.676 415.823 24.318 415.823 25.05C415.823 25.794 415.973 26.448 416.273 27.012C416.585 27.564 416.993 27.99 417.497 28.29C418.013 28.578 418.571 28.722 419.171 28.722C419.783 28.722 420.341 28.578 420.845 28.29C421.361 27.99 421.769 27.564 422.069 27.012C422.369 26.448 422.519 25.788 422.519 25.032Z" fill="white"/> </svg>';
                let invoiceSettingsDataArray = await primary.model(constants.MODELS.invoicesetting, invoiceSettingModel).find({}).lean();
                if (invoiceSettingsDataArray && invoiceSettingsDataArray.length > 0) {
                    let invoiceSettingsData = invoiceSettingsDataArray[0];
                    let orderData = await primary.model(constants.MODELS.order, orderModel).findById(orderid).populate([
                        { path: 'addressId', model: primary.model(constants.MODELS.address, addressModel), select: '-status -createdBy -updatedBy -createdAt -updatedAt -__v' },
                        { path: 'createBy', model: primary.model(constants.MODELS.users, userModel), select: '_id fullname country_code mobile email' },
                        { path: 'replaceorderid', model: primary.model(constants.MODELS.order, orderModel), select: 'orderId' }
                    ]).select('-is_download -status -updatedBy -updatedAt -__v').lean();
                    if (orderData && orderData != null) {
                        if (orderData.fullfill_status === 'pending') {
                            if (orderData.addressId.pincode && orderData.addressId.pincode.trim() != '') {
                                const invoiceNo = helper.generateINVOId(orderData.orderId);
                                orderData.invoiceNo = invoiceNo;
                                let replacerow = `<tr>
                                               <td style="font-size: 14px;font-weight: 500;padding: 0;"><span
                                                   style="font-weight: 600;">Replace order From : </span> ${(orderData.replaceorder) ? orderData?.replaceorderid?.orderId : ''}</td>
                                             </tr>`;
                                let order_items = [];
                                let finalvariantArray = [];
                                async.forEachSeries(orderData.variants, (variant, next_variant) => {
                                    (async () => {
                                        let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(variant.variantId).populate([
                                            { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: 'en_product_name' },
                                            { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: 'size_name' }
                                        ]).lean();
                                        let order_itemobj = {
                                            "name": variantData.productId.en_product_name,
                                            "sku": variantData.SKUID,
                                            "units": variant.quantity,
                                            "selling_price": variantData.inr_price,
                                            "discount": variantData.discount_inr_amount,
                                            "tax": "",
                                            "hsn": ""
                                        };
                                        order_items.push(order_itemobj);
                                        let Tax = parseFloat(parseFloat(parseFloat(variant.discounted_amount * 12) / 100).toFixed(2));
                                        let Taxableamount = parseFloat(parseFloat(variant.discounted_amount - Tax).toFixed(2));
                                        veriants += `
                                                        <tr>
                                                            <td style="font-size: 14px;font-weight: 500;padding: 8px 10px;border:2px solid black;border-spacing: 0;">${variantData.productId.en_product_name}</td>
                                                            <td style="font-size: 14px;font-weight: 500;padding: 8px 10px;border:2px solid black;border-spacing: 0;">${variantData.SKUID}</td>
                                                            <td style="font-size: 14px;font-weight: 500;padding: 8px 10px;border:2px solid black;border-spacing: 0;">${variantData.sizeId.size_name}</td>
                                                            <td style="font-size: 14px;font-weight: 500;padding: 8px 10px;border:2px solid black;border-spacing: 0;">${variant.quantity}</td>
                                                            <td style="font-size: 14px;font-weight: 500;padding: 8px 10px;border:2px solid black;border-spacing: 0;">${variant.gross_amount}</td>
                                                            <td style="font-size: 14px;font-weight: 500;padding: 8px 10px;border:2px solid black;border-spacing: 0;">${variant.ps_coupon_discount}</td>
                                                            <td style="font-size: 14px;font-weight: 500;padding: 8px 10px;border:2px solid black;border-spacing: 0;">${Taxableamount}</td>
                                                            <td style="font-size: 14px;font-weight: 500;padding: 8px 10px;border:2px solid black;border-spacing: 0;">
                                                            <table style="width: 100%;border: none;border-spacing: 0;">
                                                                <tbody>
                                                                    <tr><td style="border: none;font-size: 14px;font-weight: 500;padding: 0;">GST @12.0%</td></tr>
                                                                    <tr><td style="border: none;font-size: 14px;font-weight: 500;padding: 0;">${(orderData.currency == 'INR') ? '₹ ' : '$ '} ${Tax}</td></tr>
                                                                </tbody>
                                                            </table>
                                                            </td>
                                                            <td style="font-size: 14px;font-weight: 500;padding: 8px 10px;border:2px solid black;border-spacing: 0;">${(orderData.currency == 'INR') ? '₹ ' : '$ '} ${variant.discounted_amount}</td>
                                                        </tr>
                                                        `
                                        next_variant();
                                    })().catch((error) => {
                                        return responseManager.onError(error, res);
                                    });
                                }, async () => {
                                    QRcode.toDataURL(orderData.orderId, (err, code) => {
                                        (async () => {
                                            if (code) {
                                                orderData.QRcode = code;
                                                const dateObject = new Date(orderData.createdAt);
                                                const orderDate = dateObject.toLocaleDateString("en-GB");
                                                const currentdate = currentDate();
                                                let html = `
                                                                <!DOCTYPE html>
                                                                <html lang="en">
                                                                <head>
                                                                <meta charset="UTF-8">
                                                                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                                                                <title>E-commerce || Invoice</title>
                                                                <style>
                                                                    *{
                                                                    margin: 0;
                                                                    }
                                                                    /* Set padding for page breaks */
                                                                    table.page-break {
                                                                        page-break-after: always !important;
                                                                        padding-top: 20px !important; /* Adjust as needed */
                                                                    }
                                                                    @media print {
                                                                        /* Set padding for page breaks */
                                                                        table.page-break {
                                                                            page-break-after: always !important;
                                                                            padding-top: 20px !important; /* Adjust as needed */
                                                                        }
                                                                    }
                                                                </style>
                                                                </head>
                                                                <body>
                                                                    <table class="page-break" style="width: 1024px;margin: 0 auto;border: none;font-family: Arial, sans-serif;" border="1" cellspacing="10" cellpadding="0">
                                                                        <tbody>
                                                                            <tr>
                                                                                <td style="padding: 20px;border: none;">
                                                                                    <table style="width: 100%;border-spacing: 0;">
                                                                                        <tbody>
                                                                                        <tr>
                                                                                            <td>
                                                                                            <table style="width: 100%;border-spacing: 0;border-collapse: collapse;">
                                                                                                <tbody>
                                                                                                <tr>
                                                                                                    <td width="30%" style="padding: 10px;border:2px solid black;">
                                                                                                    <span style="display: block;font-size: 18px;font-weight: 600;padding-bottom: 6px;">Deliver To.</span>      
                                                                                                    <span style="display: block;width: 100%;font-size: 16px;font-weight: 500;letter-spacing: 1.1px;">${orderData.createBy.fullname} ${orderData.addressId.building}, ${orderData.addressId.sector}, ${orderData.addressId.city}, ${orderData.addressId.state}, ${orderData.addressId.country}-${orderData.addressId.pincode}</span>
                                                                                                    <span style="display: block;width: 100%;font-size: 16px;font-weight: 600;padding-top: 5px;">${orderData.createBy.country_code} ${orderData.createBy.mobile}</span>
                                                                                                    </td>
                                                                                                    <td width="70%" style="vertical-align: top;padding: 0;border:2px solid black;" rowspan="2">
                                                                                                    <table style="width: 100%;border-spacing: 0;">
                                                                                                        <tbody>
                                                                                                        <tr>
                                                                                                            <td style="padding: 0;overflow: hidden;padding-bottom: 15px;">
                                                                                                            ${orderData.financial_status === 'cod' ? codSVG : ''}
                                                                                                            </td>
                                                                                                        </tr>
                                                                                                        <tr>
                                                                                                            <td style="padding: 16px;padding-top: 0;">
                                                                                                            <table style="width: 100%;border-spacing: 0;">
                                                                                                                <tr>
                                                                                                                <td style="font-size: 14px;font-weight: 500;padding: 0;"><span style="font-weight: 600;">Order No : </span>${orderData.orderId}</td>
                                                                                                                <td rowspan=" ${orderData.replaceorder ? '6' : '5'}" style="text-align: -webkit-right; padding: 0;">
                                                                                                                    <div style="width: 200px;height: 200px;">
                                                                                                                    <img src=${orderData.QRcode} style="width: 100%;"></img>
                                                                                                                    </div>
                                                                                                                </td>
                                                                                                                </tr>
                                                                                                                <tr>
                                                                                                                <td style="font-size: 14px;font-weight: 500;padding: 0;"><span style="font-weight: 600;">Order Date : </span>${orderDate}</td>
                                                                                                                </tr>
                                                                                                                <tr>
                                                                                                                <td style="font-size: 14px;font-weight: 500;padding: 0;"><span style="font-weight: 600;">Invoice No : </span>${orderData.invoiceNo}</td>
                                                                                                                </tr>
                                                                                                                <tr>
                                                                                                                <td style="font-size: 14px;font-weight: 500;padding: 0;"><span style="font-weight: 600;">Invoice Date : </span>${currentdate}</td>
                                                                                                                </tr>
                                                                                                                <tr>
                                                                                                                <td style="font-size: 14px;font-weight: 500;padding: 0;"><span style="font-weight: 600;">GSTIN : </span> ${invoiceSettingsData.gst_no}</td>
                                                                                                                </tr>
                                                                                                                ${orderData.replaceorder ? replacerow : ''}
                                                                                                            </table>
                                                                                                            </td>
                                                                                                        </tr>
                                                                                                        </tbody>
                                                                                                    </table>
                                                                                                    </td>
                                                                                                </tr>
                                                                                                <tr>
                                                                                                    <td style="padding: 10px;border:2px solid black;">
                                                                                                    <span style="display: block;font-size: 18px;font-weight: 600;padding-bottom: 6px;">Deliver From.</span>    
                                                                                                    <span style="display: block;width: 100%;font-size: 16px;font-weight: 500;letter-spacing: 1.1px;">${invoiceSettingsData.company_name} ${invoiceSettingsData.company_address} ${invoiceSettingsData.support_email}</span>
                                                                                                    <span style="display: block;width: 100%;font-size: 16px;font-weight: 600;padding-top: 5px;">${invoiceSettingsData.support_mobile}</span>
                                                                                                    </td>
                                                                                                </tr>
                                                                                                </tbody>
                                                                                            </table>
                                                                                            </td>
                                                                                        </tr>
                                                                                        <tr>
                                                                                            <td>
                                                                                            <table style="width: 100%;border-spacing: 0;">
                                                                                                <tbody>
                                                                                                <tr>
                                                                                                    <td width="300px"><span style="display: block;border: 1px dashed black;"></span></td>
                                                                                                    <td width="70px"><span style="display: block;text-align: center;font-size: 14px;font-weight: 600;letter-spacing: 0.1em;">Fold Here</span></td>
                                                                                                    <td width="300px"><span style="display: block;border: 1px dashed black;"></span></td>
                                                                                                </tr>
                                                                                                </tbody>
                                                                                            </table>
                                                                                            </td>
                                                                                        </tr>
                                                                                        <tr>
                                                                                            <td colspan="6">
                                                                                            <table style="border-collapse: collapse;border-spacing: 0;width: 100%;">
                                                                                                <thead>
                                                                                                <th style="font-size: 14px;padding: 8px 10px;border:2px solid black;border-spacing: 0;text-align: left;text-wrap: nowrap;">Product Name</th>
                                                                                                <th style="font-size: 14px;padding: 8px 10px;border:2px solid black;border-spacing: 0;text-align: left;text-wrap: nowrap;">SKUID</th>
                                                                                                <th style="font-size: 14px;padding: 8px 10px;border:2px solid black;border-spacing: 0;text-align: left;text-wrap: nowrap;">Size</th>
                                                                                                <th style="font-size: 14px;padding: 8px 10px;border:2px solid black;border-spacing: 0;text-align: left;text-wrap: nowrap;">Qty</th>
                                                                                                <th style="font-size: 14px;padding: 8px 10px;border:2px solid black;border-spacing: 0;text-align: left;text-wrap: nowrap;">Gross Amount</th>
                                                                                                <th style="font-size: 14px;padding: 8px 10px;border:2px solid black;border-spacing: 0;text-align: left;text-wrap: nowrap;">Discount</th>
                                                                                                <th style="font-size: 14px;padding: 8px 10px;border:2px solid black;border-spacing: 0;text-align: left;text-wrap: nowrap;">Taxable Amount</th>
                                                                                                <th style="font-size: 14px;padding: 8px 10px;border:2px solid black;border-spacing: 0;text-align: left;text-wrap: nowrap;">Taxes(CGST,SGST)</th>
                                                                                                <th style="font-size: 14px;padding: 8px 10px;border:2px solid black;border-spacing: 0;text-align: left;text-wrap: nowrap;">Payable Amount</th>
                                                                                                </thead>
                                                                                                <tbody>
                                                                                                    ${veriants}
                                                                                                    <tr>
                                                                                                        <td colspan="7" style="border: 2px solid black;border-spacing: 0;padding: 20px;">
                                                                                                        <table style="width: 100%;border-collapse: collapse;border-spacing: 0;">
                                                                                                            <tbody>
                                                                                                            <tr>
                                                                                                                <td style="font-weight: 600;font-size: 18px;">Payment info&nbsp;:&nbsp;</td>
                                                                                                                <td rowspan="2" style="text-align: right;font-weight: 600;font-size: 18px;">Grand Total : &nbsp;&nbsp;</td>
                                                                                                            </tr>
                                                                                                            <tr style="">
                                                                                                                <td style="font-size: 14px;color: rgba(0,0,0,0.9);letter-spacing:0.05rem;padding-top: 5px;">${orderData.payment_type} - ${orderData.createBy.mobile}</td>
                                                                                                            </tr>
                                                                                                            </tbody>
                                                                                                        </table>
                                                                                                        </td>
                                                                                                        <td colspan="1" style="font-size: 18px;font-weight: 500;padding: 6px 10px;border: 2px solid black;border-spacing: 0;">${(orderData.currency == 'INR') ? '₹ ' : '$ '} ${orderData.total_gst}</td>
                                                                                                        <td colspan="1" style="font-size: 18px;font-weight: 500;padding: 6px 10px;border: 2px solid black;border-spacing: 0;">${(orderData.currency == 'INR') ? '₹ ' : '$ '} ${orderData.total_pay}</td>
                                                                                                    </tr>
                                                                                                </tbody>
                                                                                            </table>
                                                                                            </td>
                                                                                        </tr>
                                                                                        <tr>
                                                                                            <td style="padding:0;">
                                                                                            <div style="display: flex;align-items: center;">
        <svg xmlns="http://www.w3.org/2000/svg" width="120" height="60" viewBox="0 0 548 264" fill="none">
        <g clip-path="url(#clip0_2587_8111)">
        <path d="M57.6198 23.1104V26.7204H38.6198V89.8004H34.3398V26.7204H15.3398V23.1104H57.6198Z" fill="black"/>
        <path d="M117.18 23.1104V89.8004H112.9V57.5004H73.9597V89.8004H69.6797V23.1104H73.9597V53.8904H112.91V23.1104H117.18Z" fill="black"/>
        <path d="M172.56 72.6999H140.93L134.56 89.7999H129.91L154.42 24.6299H159.17L183.59 89.7999H178.93L172.56 72.6999ZM171.23 69.0899L156.8 30.2399L142.26 69.0999H171.23V69.0899Z" fill="black"/>
        <path d="M243.91 89.8H239.63L200.5 30.14V89.8H196.22V23.21H200.5L239.64 82.68V23.21H243.92V89.8H243.91Z" fill="black"/>
        <path d="M296.439 89.8004L265.759 58.3503V89.8004H261.479V23.1104H265.759V54.8404L296.439 23.1104H301.949L269.459 56.5504L302.049 89.8004H296.439Z" fill="black"/>
        <path d="M383.65 23.1104L362.65 62.8204V89.8004H358.38V62.8204L337.2 23.1104H342.05L360.48 58.8304L378.81 23.1104H383.65Z" fill="black"/>
        <path d="M405.499 87.3305C401.639 85.1805 398.609 82.0905 396.429 78.0705C394.249 74.0505 393.149 69.3505 393.149 63.9605C393.149 58.6405 394.259 53.9705 396.479 49.9505C398.699 45.9305 401.749 42.8605 405.649 40.7405C409.549 38.6205 413.899 37.5605 418.709 37.5605C423.519 37.5605 427.859 38.6205 431.729 40.7405C435.589 42.8605 438.619 45.9205 440.799 49.9105C442.979 53.9005 444.079 58.5905 444.079 63.9705C444.079 69.3505 442.969 74.0605 440.749 78.0805C438.529 82.1005 435.479 85.1905 431.579 87.3405C427.679 89.4905 423.329 90.5705 418.519 90.5705C413.699 90.5605 409.359 89.4905 405.499 87.3305ZM429.009 84.2405C432.269 82.5605 434.879 80.0105 436.849 76.5905C438.809 73.1705 439.799 68.9605 439.799 63.9605C439.799 59.0205 438.819 54.8405 436.849 51.4205C434.889 48.0005 432.289 45.4505 429.059 43.7705C425.829 42.0905 422.349 41.2505 418.609 41.2505C414.869 41.2505 411.399 42.0905 408.209 43.7705C405.009 45.4505 402.429 48.0005 400.469 51.4205C398.509 54.8405 397.519 59.0205 397.519 63.9605C397.519 68.9605 398.479 73.1705 400.419 76.5905C402.349 80.0105 404.919 82.5605 408.119 84.2405C411.319 85.9205 414.789 86.7605 418.519 86.7605C422.249 86.7605 425.749 85.9205 429.009 84.2405Z" fill="black"/>
        <path d="M502.59 38.2207V89.8007H498.32V78.5907C496.86 82.5207 494.44 85.5107 491.05 87.5707C487.66 89.6307 483.78 90.6607 479.41 90.6607C473.27 90.6607 468.25 88.7807 464.35 85.0107C460.46 81.2407 458.51 75.6507 458.51 68.2407V38.2207H462.69V67.9607C462.69 74.1007 464.24 78.8107 467.35 82.0707C470.45 85.3307 474.66 86.9607 479.98 86.9607C485.55 86.9607 490 85.1907 493.33 81.6407C496.65 78.0907 498.32 72.8407 498.32 65.8707V38.2207H502.59Z" fill="black"/>
        <path d="M521.59 89.0404C520.89 88.3404 520.55 87.4603 520.55 86.3803C520.55 85.3003 520.9 84.4204 521.59 83.7204C522.29 83.0204 523.17 82.6804 524.25 82.6804C525.26 82.6804 526.12 83.0304 526.82 83.7204C527.52 84.4204 527.86 85.3003 527.86 86.3803C527.86 87.4603 527.51 88.3404 526.82 89.0404C526.12 89.7404 525.27 90.0804 524.25 90.0804C523.17 90.0904 522.29 89.7404 521.59 89.0404ZM526.34 23.1104L525.87 73.5603H522.16L521.59 23.1104H526.34Z" fill="black"/>
        <path d="M47.8101 116.489V122.159H29.8101V134.659H43.8401V140.329H29.8201V158.869H22.8701V116.479H47.8101V116.489Z" fill="black"/>
        <path d="M63.9497 156.53C60.6297 154.68 58.0097 152.1 56.0797 148.78C54.1497 145.47 53.1797 141.73 53.1797 137.59C53.1797 133.45 54.1497 129.72 56.0797 126.43C58.0097 123.14 60.6297 120.56 63.9497 118.71C67.2597 116.86 70.8897 115.93 74.8397 115.93C78.8297 115.93 82.4697 116.86 85.7897 118.71C89.0997 120.56 91.7197 123.13 93.6297 126.43C95.5397 129.73 96.4997 133.45 96.4997 137.59C96.4997 141.73 95.5397 145.47 93.6297 148.78C91.7197 152.09 89.1097 154.68 85.7897 156.53C82.4797 158.38 78.8297 159.31 74.8397 159.31C70.8897 159.31 67.2597 158.38 63.9497 156.53ZM82.3397 151.35C84.5397 150.07 86.2497 148.24 87.4897 145.86C88.7297 143.48 89.3497 140.73 89.3497 137.59C89.3497 134.46 88.7297 131.71 87.4897 129.36C86.2497 127 84.5297 125.19 82.3397 123.93C80.1397 122.67 77.6397 122.04 74.8397 122.04C72.0397 122.04 69.5297 122.67 67.3397 123.93C65.1397 125.19 63.4297 127 62.1897 129.36C60.9497 131.72 60.3297 134.46 60.3297 137.59C60.3297 140.72 60.9497 143.48 62.1897 145.86C63.4297 148.24 65.1497 150.07 67.3397 151.35C69.5397 152.63 72.0397 153.27 74.8397 153.27C77.6397 153.27 80.1397 152.63 82.3397 151.35Z" fill="black"/>
        <path d="M126.56 158.879L116.8 141.919H111.49V158.879H104.54V116.489H119.18C122.43 116.489 125.19 117.059 127.44 118.199C129.7 119.339 131.38 120.859 132.5 122.769C133.62 124.679 134.18 126.819 134.18 129.169C134.18 131.939 133.38 134.449 131.77 136.699C130.16 138.959 127.69 140.489 124.36 141.309L134.85 158.879H126.56ZM111.49 136.369H119.18C121.78 136.369 123.74 135.719 125.07 134.419C126.39 133.119 127.05 131.369 127.05 129.169C127.05 126.969 126.4 125.259 125.1 124.019C123.8 122.779 121.83 122.159 119.18 122.159H111.49V136.369Z" fill="black"/>
        <path d="M192.8 116.489L178.77 143.509V158.879H171.82V143.509L157.73 116.489H165.48L175.3 137.289L185.12 116.489H192.8Z" fill="black"/>
        <path d="M207.96 156.53C204.64 154.68 202.02 152.1 200.09 148.78C198.16 145.47 197.19 141.73 197.19 137.59C197.19 133.45 198.16 129.72 200.09 126.43C202.02 123.14 204.64 120.56 207.96 118.71C211.27 116.86 214.9 115.93 218.85 115.93C222.84 115.93 226.48 116.86 229.8 118.71C233.11 120.56 235.73 123.13 237.64 126.43C239.55 129.73 240.51 133.45 240.51 137.59C240.51 141.73 239.55 145.47 237.64 148.78C235.73 152.09 233.12 154.68 229.8 156.53C226.49 158.38 222.84 159.31 218.85 159.31C214.91 159.31 211.28 158.38 207.96 156.53ZM226.35 151.35C228.55 150.07 230.26 148.24 231.5 145.86C232.74 143.48 233.36 140.73 233.36 137.59C233.36 134.46 232.74 131.71 231.5 129.36C230.26 127 228.54 125.19 226.35 123.93C224.15 122.67 221.65 122.04 218.85 122.04C216.05 122.04 213.54 122.67 211.35 123.93C209.15 125.19 207.44 127 206.2 129.36C204.96 131.72 204.34 134.46 204.34 137.59C204.34 140.72 204.96 143.48 206.2 145.86C207.44 148.24 209.16 150.07 211.35 151.35C213.55 152.63 216.05 153.27 218.85 153.27C221.65 153.27 224.16 152.63 226.35 151.35Z" fill="black"/>
        <path d="M255.45 116.489V143.509C255.45 146.719 256.29 149.139 257.98 150.769C259.67 152.399 262.02 153.209 265.02 153.209C268.07 153.209 270.44 152.399 272.13 150.769C273.82 149.139 274.66 146.719 274.66 143.509V116.489H281.61V143.389C281.61 146.849 280.86 149.769 279.35 152.169C277.85 154.569 275.83 156.359 273.31 157.539C270.79 158.719 268 159.309 264.95 159.309C261.9 159.309 259.12 158.719 256.62 157.539C254.12 156.359 252.14 154.569 250.67 152.169C249.21 149.769 248.47 146.839 248.47 143.389V116.489H255.45Z" fill="black"/>
        <path d="M313.88 158.879L304.12 141.919H298.81V158.879H291.86V116.489H306.5C309.75 116.489 312.51 117.059 314.76 118.199C317.02 119.339 318.7 120.859 319.82 122.769C320.94 124.679 321.5 126.819 321.5 129.169C321.5 131.939 320.7 134.449 319.09 136.699C317.48 138.959 315.01 140.489 311.68 141.309L322.17 158.879H313.88ZM298.82 136.369H306.51C309.11 136.369 311.07 135.719 312.4 134.419C313.72 133.119 314.38 131.369 314.38 129.169C314.38 126.969 313.73 125.259 312.43 124.019C311.13 122.779 309.16 122.159 306.51 122.159H298.82V136.369Z" fill="black"/>
        <path d="M50.9901 208.409C49.9701 210.319 48.3501 211.879 46.1101 213.079C43.8701 214.279 41.0101 214.879 37.5101 214.879H29.8201V232.079H22.8701V189.689H37.5101C40.7601 189.689 43.5201 190.249 45.7701 191.369C48.0301 192.489 49.7101 193.999 50.8301 195.909C51.9501 197.819 52.5101 199.959 52.5101 202.319C52.5101 204.469 52.0001 206.499 50.9901 208.409ZM43.4201 207.399C44.7201 206.199 45.3701 204.499 45.3701 202.309C45.3701 197.669 42.7501 195.359 37.5001 195.359H29.8101V209.209H37.5001C40.1501 209.199 42.1201 208.599 43.4201 207.399Z" fill="black"/>
        <path d="M67.27 189.68V216.7C67.27 219.91 68.11 222.33 69.8 223.96C71.49 225.59 73.84 226.4 76.84 226.4C79.89 226.4 82.26 225.59 83.95 223.96C85.64 222.33 86.48 219.91 86.48 216.7V189.68H93.43V216.58C93.43 220.04 92.68 222.96 91.17 225.36C89.67 227.76 87.65 229.55 85.13 230.73C82.61 231.91 79.82 232.5 76.77 232.5C73.72 232.5 70.94 231.91 68.44 230.73C65.94 229.55 63.96 227.76 62.49 225.36C61.03 222.96 60.29 220.03 60.29 216.58V189.68H67.27Z" fill="black"/>
        <path d="M125.71 232.079L115.95 215.119H110.64V232.079H103.69V189.689H118.33C121.58 189.689 124.34 190.259 126.59 191.399C128.85 192.539 130.53 194.059 131.65 195.979C132.77 197.889 133.33 200.029 133.33 202.379C133.33 205.149 132.53 207.659 130.92 209.909C129.31 212.169 126.84 213.699 123.51 214.519L134 232.079H125.71ZM110.64 209.569H118.33C120.93 209.569 122.89 208.919 124.22 207.619C125.54 206.319 126.2 204.569 126.2 202.369C126.2 200.169 125.55 198.459 124.25 197.219C122.95 195.979 120.98 195.359 118.33 195.359H110.64V209.569Z" fill="black"/>
        <path d="M144.04 199.63C145.97 196.34 148.59 193.76 151.91 191.91C155.22 190.06 158.85 189.13 162.8 189.13C167.31 189.13 171.33 190.24 174.85 192.45C178.37 194.67 180.92 197.81 182.51 201.87H174.15C173.05 199.63 171.53 197.97 169.57 196.87C167.62 195.77 165.36 195.22 162.8 195.22C159.99 195.22 157.49 195.85 155.3 197.11C153.1 198.37 151.39 200.18 150.15 202.54C148.91 204.9 148.29 207.64 148.29 210.77C148.29 213.9 148.91 216.65 150.15 219C151.39 221.36 153.11 223.18 155.3 224.46C157.5 225.74 160 226.38 162.8 226.38C165.36 226.38 167.62 225.83 169.57 224.73C171.52 223.63 173.05 221.97 174.15 219.73H182.51C180.92 223.8 178.37 226.93 174.85 229.12C171.33 231.32 167.32 232.41 162.8 232.41C158.81 232.41 155.18 231.49 151.88 229.63C148.58 227.77 145.97 225.21 144.04 221.91C142.11 218.62 141.14 214.89 141.14 210.75C141.14 206.61 142.1 202.92 144.04 199.63Z" fill="black"/>
        <path d="M225.68 189.68V232.07H218.73V213.53H198.78V232.07H191.83V189.68H198.78V207.86H218.73V189.68H225.68Z" fill="black"/>
        <path d="M261.61 223.42H243.86L240.81 232.08H233.55L248.74 189.63H256.79L271.98 232.08H264.66L261.61 223.42ZM259.66 217.74L252.77 198.04L245.82 217.74H259.66Z" fill="black"/>
        <path d="M286.07 231.01C283.79 230.01 282 228.6 280.7 226.77C279.4 224.94 278.75 222.81 278.75 220.37H286.19C286.35 222.2 287.07 223.7 288.36 224.88C289.64 226.06 291.44 226.65 293.76 226.65C296.16 226.65 298.03 226.07 299.37 224.91C300.71 223.75 301.38 222.26 301.38 220.43C301.38 219.01 300.96 217.85 300.13 216.95C299.3 216.06 298.26 215.36 297.02 214.88C295.78 214.39 294.06 213.86 291.87 213.29C289.1 212.56 286.86 211.82 285.13 211.06C283.4 210.31 281.93 209.14 280.71 207.55C279.49 205.96 278.88 203.85 278.88 201.21C278.88 198.77 279.49 196.64 280.71 194.81C281.93 192.98 283.64 191.58 285.83 190.6C288.03 189.62 290.57 189.14 293.45 189.14C297.56 189.14 300.92 190.17 303.55 192.22C306.17 194.27 307.63 197.09 307.91 200.67H300.22C300.1 199.13 299.37 197.8 298.02 196.71C296.68 195.61 294.91 195.06 292.71 195.06C290.72 195.06 289.09 195.57 287.83 196.58C286.57 197.6 285.94 199.06 285.94 200.97C285.94 202.27 286.34 203.34 287.13 204.17C287.92 205 288.93 205.66 290.15 206.15C291.37 206.64 293.04 207.17 295.15 207.74C297.96 208.51 300.24 209.29 302.01 210.06C303.78 210.83 305.28 212.02 306.52 213.63C307.76 215.24 308.38 217.38 308.38 220.07C308.38 222.23 307.8 224.26 306.64 226.17C305.48 228.08 303.79 229.62 301.58 230.78C299.36 231.94 296.75 232.52 293.74 232.52C290.91 232.5 288.34 232.01 286.07 231.01Z" fill="black"/>
        <path d="M324.801 195.3V207.74H339.441V213.41H324.801V226.4H341.271V232.07H317.851V189.62H341.271V195.29H324.801V195.3Z" fill="black"/>
        <path d="M494.88 137.349L478.788 159.194L453.308 121.83L427.634 159.583L412.115 138.086L360 216.07L407.703 215.691L453.974 146.521L470.936 172.389L454.004 197.511L435.23 173.28L427.184 185.349L454.004 223L480.733 184.295L500.858 216.101H547.947L494.88 137.349ZM399.678 202.946L387.107 202.015L412.648 163.832L419.291 173.403L399.678 202.946ZM488.574 173.178L495.862 163.862L522.519 202.946H508.832L488.574 173.178Z" fill="black"/>
        </g>
        <defs>
        <clipPath id="clip0_2587_8111">
        <rect width="547.96" height="263.75" fill="white"/>
        </clipPath>
        </defs>
        </svg>                                                                                       </div>
                                                                                            </td>
                                                                                        </tr>
                                                                                        <tr>
                                                                                            <td style="width: 100%;border: 2px solid black;border-spacing: 0;padding: 16px;">
                                                                                            <div style="width: 100%;">
                                                                                                <span style="font-weight: 600;display: block;padding-bottom: 10px;">Terms & Conditions:</span>
                                                                                                <div>${invoiceSettingsData.tc}</div>
                                                                                            </div>
                                                                                            </td>
                                                                                        </tr>
                                                                                        </tbody>
                                                                                    </table>
                                                                                </td>
                                                                            </tr>
                                                                        </tbody>
                                                                    </table>
                                                                </body>
                                                                </html>
                                                                `;
                                                const browser = await puppeteer.launch({
                                                    headless: 'new',
                                                    executablePath: '/usr/bin/chromium-browser',
                                                    args: ["--no-sandbox"]
                                                });
                                                // server code end...
                                                const page = await browser.newPage();
                                                await page.setContent(html, { waitUntil: 'domcontentloaded' });
                                                await page.emulateMediaType('screen');
                                                const pdf = await page.pdf({
                                                    path: 'invoice.pdf',
                                                    printBackground: true,
                                                    format: 'A4',
                                                });
                                                await browser.close();
                                                const pdffileBuffer = fs.readFileSync('invoice.pdf');
                                                if (pdffileBuffer) {
                                                    let invoiceresult = await awsCloud.saveToS3withInvoiceFileName(pdffileBuffer, 'Invoices', 'application/pdf', invoiceNo);
                                                    let html = `
                                                        <!DOCTYPE html>
<html lang="en">
   <head>
      <title>Ask for Feedback</title>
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
         letter-spacing: 0.02em;
         color: #151536;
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
                                 <tbody style="background-color: #3E6227;">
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
                                          <h1 style="margin-bottom: 12px;color: #3E6227; font-weight: 700;">We’d Love Your Feedback! 💚 How’s Your Magics Hair Care Experience?</h1>
                                          <p style="color: #000; margin-bottom: 7px; margin-top: 30px;font-size: 16px;">Hey,</p>
                                          <p style="margin-top: 0; font-size: 16px;">We hope you’re loving your journey with Magics Hair Care! Your opinion means the world to us, and we’d love to hear how your experience has been so far.</p>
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
                                          <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/Feedback-amico.png" style="max-width: 70%;" alt="conform_order"/>
                                          <h2 style="text-align: left; margin-bottom: 12px; font-weight: 500; font-size: 16px;">If you have a moment, please leave us a review or simply reply to this email with your thoughts. Your feedback helps us continue bringing the magic of Ayurveda to hair care!</h2>
                                          <a href="" style="display: block; margin-top: 10px; margin-bottom: 30px; color: #fff; font-weight: 500; letter-spacing: 1px; text-transform: uppercase; padding: 10px 25px; border-radius: 7px; background-color: #3E6227;">🌟 Leave a Review</a>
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
                                                    let mailTransporter = nodemailer.createTransport({
                                                        service: 'gmail',
                                                        auth: {
                                                            user: process.env.EMAIL,
                                                            pass: process.env.PASSWORD
                                                        }
                                                    });
                                                    let mailDetails = {
                                                        from: process.env.EMAIL,
                                                        to: orderData.createBy.email,
                                                        subject: "How's Your Magics Hair Care Experience?",
                                                        html: html
                                                    };
                                                    mailTransporter.sendMail(mailDetails, function (error, data) {
                                                        (async () => {
                                                            let headers = {
                                                                headers: {
                                                                    "Content-Type": 'application/json',
                                                                    "Access-Control-Allow-Origin": "*"
                                                                }
                                                            };
                                                            let postdata = {
                                                                "email": process.env.SHIPROCKEMAIL,
                                                                "password": process.env.SHIPROCKEMAILPASS
                                                            };
                                                            let tokenresponse = await axios.post(process.env.SHIPROCKTOKENAPIURL, postdata, headers);
                                                            if (tokenresponse && tokenresponse != '' && tokenresponse != null && tokenresponse != undefined && tokenresponse.data.token && tokenresponse.data.token != undefined) {
                                                                let token = 'Bearer ' + tokenresponse.data.token;
                                                                const dateObject = new Date(orderData.orderAtTimestamp + 19800000);
                                                                let month = ((dateObject.getMonth() + 1) <= 9) ? '0' + (dateObject.getMonth() + 1) : (dateObject.getMonth() + 1);
                                                                let day = (dateObject.getDate() <= 9) ? '0' + dateObject.getDate() : dateObject.getDate();
                                                                let hour = (dateObject.getHours() <= 9) ? '0' + dateObject.getHours() : dateObject.getHours();
                                                                let minute = (dateObject.getMinutes() <= 9) ? '0' + dateObject.getMinutes() : dateObject.getMinutes();
                                                                let orderdate = dateObject.getFullYear() + '-' + (month) + '-' + (day) + ' ' + (hour) + ':' + minute;
                                                                let orderheader = {
                                                                    headers: {
                                                                        "Content-Type": 'application/json',
                                                                        "Access-Control-Allow-Origin": "*",
                                                                        "Authorization": token
                                                                    }
                                                                };
                                                                let orderbody = {
                                                                    "order_id": orderData.orderId,
                                                                    "order_date": orderdate,
                                                                    "pickup_location": "work-1",
                                                                    "channel_id": "",
                                                                    "comment": "",
                                                                    "billing_customer_name": orderData.createBy.fullname,
                                                                    "billing_last_name": "",
                                                                    "billing_address": orderData.addressId.building + ' ' + orderData.addressId.sector,
                                                                    "billing_address_2": orderData.addressId.land_mark,
                                                                    "billing_city": orderData.addressId.city,
                                                                    "billing_pincode": orderData.addressId.pincode,
                                                                    "billing_state": orderData.addressId.state,
                                                                    "billing_country": orderData.addressId.country,
                                                                    "billing_email": orderData.createBy.email,
                                                                    "billing_phone": orderData.addressId.country_code + orderData.addressId.mobile,
                                                                    "billing_alternate_phone": (orderData.addressId.alternate_country_code && orderData.addressId.alternate_country_code != '' && orderData.addressId.alternate_phone && orderData.addressId.alternate_phone != '') ? orderData.addressId.alternate_country_code + orderData.addressId.alternate_phone : "",
                                                                    "shipping_is_billing": true,
                                                                    "shipping_customer_name": "",
                                                                    "shipping_last_name": "",
                                                                    "shipping_address": "",
                                                                    "shipping_address_2": "",
                                                                    "shipping_city": "",
                                                                    "shipping_pincode": "",
                                                                    "shipping_country": "",
                                                                    "shipping_state": "",
                                                                    "shipping_email": "",
                                                                    "shipping_phone": "",
                                                                    "billing_alternate_phone": "",
                                                                    "order_items": order_items,
                                                                    "payment_method": (orderData.payment_type == 'cod') ? "COD" : "Prepaid",
                                                                    "shipping_charges": 0,
                                                                    "giftwrap_charges": 0,
                                                                    "transaction_charges": 0,
                                                                    "total_discount": ((orderData.total_pscoupon_discount + orderData.coupon_discount) > 0) ? (orderData.total_pscoupon_discount + orderData.coupon_discount) : 0,
                                                                    "sub_total": parseFloat(orderData.total_pay),
                                                                    "length": 13,
                                                                    "breadth": 11,
                                                                    "height": 1,
                                                                    "weight": 0.1
                                                                };
                                                                let orderresponse = await axios.post(process.env.SHIPROCKORDERAPIURL, orderbody, orderheader);
                                                                if (orderresponse && orderresponse != null && orderresponse != undefined && orderresponse.data != undefined) {
                                                                    let obj = {
                                                                        invoiceNo: invoiceNo,
                                                                        invoice_path: invoiceresult.data.Key,
                                                                        is_download: true,
                                                                        fullfill_status: 'shipped',
                                                                        shippedAt: new Date(),
                                                                        shippedAtTimestamp: Date.now(),
                                                                        shippedBy: new mongoose.Types.ObjectId(adminData._id),
                                                                        delivery_type: 'Shiprocket',
                                                                        shiprocket_tracking: orderresponse.data,
                                                                        updatedBy: new mongoose.Types.ObjectId(adminData._id),
                                                                        updatedAt: new Date()
                                                                    };
                                                                    await primary.model(constants.MODELS.order, orderModel).findByIdAndUpdate(orderData._id, obj);
                                                                    let updatedorder = await primary.model(constants.MODELS.order, orderModel).findById(orderid).lean();
                                                                    return responseManager.onSuccess('Order accept successfully...', updatedorder, res);
                                                                } else {
                                                                    return responseManager.onError('Unable to create order in shiprocket, something went wrong...!', res);
                                                                }
                                                            } else {
                                                                return responseManager.onError('Unable to get shiprocket token to create order, something went wrong...!', res);
                                                            }
                                                        })().catch((error) => {
                                                            return responseManager.onError(err, res);
                                                        });
                                                    });
                                                } else {
                                                    return responseManager.onError('Unable to generate invoice, Please try again...!', res);
                                                }
                                            } else {
                                                return responseManager.onError(err, res);
                                            }
                                        })().catch((error) => {
                                            return responseManager.onError(error, res);
                                        });
                                    });
                                });

                            } else {
                                return responseManager.badrequest({ message: 'Invalid address pincode...!' }, res);
                            }
                        } else if (orderData.fullfill_status === 'ready_to_ship') {
                            return responseManager.badrequest({ message: 'Order is already accept...!' }, res);
                        } else if (orderData.fullfill_status === 'shipped') {
                            return responseManager.badrequest({ message: 'Order is shipped...!' }, res);
                        } else if (orderData.fullfill_status === 'delivered') {
                            return responseManager.badrequest({ message: 'Order is delivered...!' }, res);
                        } else if (orderData.fullfill_status === 'rto') {
                            return responseManager.badrequest({ message: 'Order is rto...!' }, res);
                        } else {
                            return responseManager.badrequest({ message: 'Order is cancelled...!' }, res);
                        }
                    } else {
                        return responseManager.badrequest({ message: 'Invalid order details...' }, res);
                    }
                } else {
                    return responseManager.onError('Unable to get invoice settings data, Please try later...!', res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid orderId...' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
};