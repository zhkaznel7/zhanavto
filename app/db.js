const low = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, 'data', 'db.json');
const adapter = new FileSync(dbPath);
const db = low(adapter);

// Seed the database on first run only — never overwrites existing data.
if (!fs.existsSync(dbPath) || !db.has('cars').value()) {
  const seedCars = JSON.parse(
    fs.readFileSync(path.join(__dirname, 'data', 'cars.seed.json'), 'utf-8')
  );

  db.defaults({
    cars: seedCars,
    leads: [],
    admin: {
      username: process.env.ADMIN_USER || 'admin',
      // default password: admin123 — change it after first login
      passwordHash: bcrypt.hashSync(process.env.ADMIN_PASSWORD || 'admin123', 10)
    },
    nextCarId: seedCars.length + 1,
    nextLeadId: 1
  }).write();
}

module.exports = db;
