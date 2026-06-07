const express = require('express');
const morgan = require('morgan');
const dotenv = require('dotenv');
dotenv.config();
const userRouter = require('./routes/user.routes');
const connect = require('./db/db');
connect();
const app = express();
const cookieParser = require('cookie-parser');

app.use(express.json());
app.use(express.urlencoded({extended : true}))
app.use(cookieParser())

app.use(morgan('dev'))
app.use('/', userRouter)

module.exports = app
