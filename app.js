var dotenv = require('dotenv').config();
var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var mongoose = require('mongoose');
const cors = require('cors');
const CronJob = require('cron').CronJob;
const axios = require('axios');
var app = express();
// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
app.use(cors());
app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));
mongoose.set('runValidators', true);
mongoose.set('strictQuery', false);
mongoose.connect(process.env.MONGO_URI);
mongoose.connection.once('open', () => {
  console.log('mongoDb connected successfully..');
}).on('error', (error) => {
  console.log('mongoDb connection error', error);
});
const userRoutes = [
  { path: '/register', routesFile: 'register' },
  { path: '/login', routesFile: 'login' },
  { path: '/pin', routesFile: 'pin' },
  { path: '/review', routesFile: 'review' },
  { path: '/product', routesFile: 'product' },
  { path: '/cart', routesFile: 'cart' },
  { path: '/address', routesFile: 'address' },
  { path: '/wishlist', routesFile: 'wishlist' },
  { path: '/order', routesFile: 'order' },
  { path: '/profile', routesFile: 'profile' },
  { path: '/coupon', routesFile: 'coupon' },
  { path: '/searchhistory', routesFile: 'searchhistory' },
  { path: '/pincode', routesFile: 'pincode' },
  { path: '/onboarding', routesFile: 'onboarding' },
  { path: '/gallary', routesFile: 'gallary' },
  { path: '/productbenefits', routesFile: 'productbenefits' },
  { path: '/story', routesFile: 'blogs' },
  { path: '/getcountry', routesFile: 'getcountry' },
  { path: '/getlanguage', routesFile: 'getlanguage' },
  { path: '/banner', routesFile: 'banner' },
  { path: '/subscriptionplan', routesFile: 'subscriptionplan' },
  { path: '/plan', routesFile: 'plan' },
  { path: '/hairprogress', routesFile: 'hairprogress' },
  { path: '/support', routesFile: 'support' },
  { path: '/contactus', routesFile: 'contactus' },
  { path: '/notification', routesFile: 'notification' },
  { path: '/saveforlater', routesFile: 'saveforlater' },
  { path: '/advertisings', routesFile: 'advertisings' },
  { path: '/askquestion', routesFile: 'askquestion' },
  { path: '/customerreview', routesFile: 'customerreview' },
  { path: '/productcoupon', routesFile: 'productcoupon' },
  { path: '/auth', routesFile: 'auth' },
  { path: '/cron', routesFile: 'cron' },
  { path: '/sitemap', routesFile: 'sitemap' },
];
userRoutes.forEach((userPath) => {
  app.use('/user' + userPath.path, require('./routes/users/' + userPath.routesFile));
});
const adminRoutes = [
  { path: '/login', routesFile: 'login' },
  { path: '/upload', routesFile: 'upload' },
  { path: '/size', routesFile: 'size' },
  { path: '/product', routesFile: 'product' },
  { path: '/review', routesFile: 'review' },
  { path: '/paymenttype', routesFile: 'paymenttype' },
  { path: '/order', routesFile: 'order' },
  { path: '/invoicesettings', routesFile: 'invoicesettings' },
  { path: '/coupon', routesFile: 'coupon' },
  { path: '/dashboard', routesFile: 'dashboard' },
  { path: '/accounting', routesFile: 'accounting' },
  { path: '/expensecategory', routesFile: 'expensecategory' },
  { path: '/gallary', routesFile: 'gallary' },
  { path: '/productbenefits', routesFile: 'productbenefits' },
  { path: '/blogcategory', routesFile: 'blogcategories' },
  { path: '/blog', routesFile: 'blogs' },
  { path: '/staff', routesFile: 'staff' },
  { path: '/expense', routesFile: 'expense' },
  { path: '/subscriptionplan', routesFile: 'subscriptionplan' },
  { path: '/banner', routesFile: 'banner' },
  { path: '/advertisingpage', routesFile: 'advertisingpage' },
  { path: '/advertising', routesFile: 'advertising' },
  { path: '/support', routesFile: 'support' },
  { path: '/contact', routesFile: 'contact' },
  { path: '/users', routesFile: 'user' },
  { path: '/plans', routesFile: 'plan' },
  { path: '/askquestion', routesFile: 'askquestion' },
  { path: '/customerreview', routesFile: 'customerreview' },
  { path: '/productcoupon', routesFile: 'productcoupon' },
  { path: '/adduser', routesFile: 'adduser' },
  { path: '/savereview', routesFile: 'savereview' }
];
adminRoutes.forEach((adminPath) => {
  app.use('/admin' + adminPath.path, require('./routes/admin/' + adminPath.routesFile));
});
// catch 404 and forward to error handler
app.use(function (req, res, next) {
  next(createError(404));
});

// error handler
app.use(function (err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});
const reminder = new CronJob('0 0 * * *', async () => {
  const tipandofferurl = process.env.APP_URL + '/user/cron/senttipsandoffer';
  const carturl = process.env.APP_URL + '/user/cron/sentcartmail';
  await axios.get(tipandofferurl, {});
  await axios.get(carturl, {});
}, null, true, 'Asia/Kolkata');
module.exports = app;
