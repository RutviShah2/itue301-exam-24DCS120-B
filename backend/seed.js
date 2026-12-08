// Usage: npm run seed   -> seeds 4 hubs (one non-operational), an agent and an admin account
require('dotenv').config();
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

const hubs = [
  { name: 'Vadodara Central Hub', city: 'Vadodara', pincode: '390001', isOperational: true },
  { name: 'Ahmedabad Sorting Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
  { name: 'Surat Dispatch Hub', city: 'Surat', pincode: '395003', isOperational: true },
  { name: 'Rajkot Depot (under maintenance)', city: 'Rajkot', pincode: '360001', isOperational: false },
];

const staff = [
  { name: 'Asha Agent', email: 'agent@swiftparcel.test', password: 'Agent@123', phone: '9876543210', role: 'agent' },
  { name: 'Adam Admin', email: 'admin@swiftparcel.test', password: 'Admin@123', phone: '9876500000', role: 'admin' },
  { name: 'Demo Customer', email: 'customer@swiftparcel.test', password: 'Customer@123', phone: '9898989898', role: 'customer' },
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Hub.deleteMany({});
  await Hub.insertMany(hubs);
  for (const s of staff) {
    await Customer.deleteOne({ email: s.email });
    await Customer.create({ ...s, password: await bcrypt.hash(s.password, 10) });
  }
  console.log('Seeded hubs:', hubs.length);
  console.log('Accounts: agent@swiftparcel.test / Agent@123 | admin@swiftparcel.test / Admin@123 | customer@swiftparcel.test / Customer@123');
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
