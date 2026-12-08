const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

const publicUser = (c) => ({ id: c._id, name: c.name, email: c.email, phone: c.phone, role: c.role });

// POST /api/v1/auth/register  (role is ALWAYS customer; any client-sent role is ignored)
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body || {};
    if (typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }
    const hash = await bcrypt.hash(password, 10);
    const customer = await Customer.create({ name, email, password: hash, phone, role: 'customer' });
    res.status(201).json({ success: true, message: 'Registered successfully', data: { customer: publicUser(customer) } });
  } catch (err) {
    next(err);
  }
};

// POST /api/v1/auth/login -> JWT { id, role }, expires in 1h
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }
    const customer = await Customer.findOne({ email: String(email).toLowerCase() }).select('+password');
    const ok = customer && (await bcrypt.compare(String(password), customer.password));
    if (!ok) return res.status(401).json({ success: false, message: 'Invalid email or password' });

    const token = jwt.sign({ id: customer._id, role: customer.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
    res.status(200).json({ success: true, data: { token, customer: publicUser(customer) } });
  } catch (err) {
    next(err);
  }
};
