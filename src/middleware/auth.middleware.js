const jwt = require("jsonwebtoken");
const userModel = require("../models/user.model");

const JWT_SECRET = process.env.JWT_SECRET;
const safeMiddleware = async (req, res, next) => {
const token = req.cookies.accessToken || req.headers.authorization?.split(' ')?.[1];
if (!token) {
  return res.status(401).json({message: 'Access denied. No token provided.'});
}
try {
  const decoded = jwt.verify(token, JWT_SECRET);
  req.user = decoded;
  next();
} catch (error) {
  return res.status(400).json({message: 'Invalid token.'});
}

};
module.exports = safeMiddleware;