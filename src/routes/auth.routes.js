const express  =  require('express');
const authrouter =  express.Router();
const {register} = require('../controllers/auth.controller');
const safeMiddleware = require('../middleware/auth.middleware');
const {getMe} = require('../controllers/auth.controller');

authrouter.post('/register', register);
authrouter.get('/me', safeMiddleware, getMe);
 module.exports = authrouter;