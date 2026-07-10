const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db');

const router = express.Router();

router.get('/', (req, res) => {
  const cars = db.get('cars').value();
  const featured = cars.slice(0, 8);
  res.render('index', {
    title: 'Zhana Avto — сенімді автосалон',
    featured,
    isAdmin: !!(req.session && req.session.isAdmin)
  });
});

router.get('/login', (req, res) => {
  if (req.session && req.session.isAdmin) return res.redirect('/admin');
  res.render('login', { title: 'Кіру', error: null });
});

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  const admin = db.get('admin').value();

  if (
    admin &&
    username === admin.username &&
    bcrypt.compareSync(password || '', admin.passwordHash)
  ) {
    req.session.isAdmin = true;
    req.session.username = username;
    return res.redirect('/admin');
  }

  res.render('login', { title: 'Кіру', error: 'Логин немесе құпия сөз қате' });
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/'));
});

// Contact form submission (AJAX) — stored as a lead in the database
router.post('/api/leads', (req, res) => {
  const { name, phone } = req.body;

  if (!name || !name.trim() || !phone || !phone.trim()) {
    return res.status(400).json({ ok: false, error: 'Атыңыз бен телефоныңызды толтырыңыз' });
  }

  const id = db.get('nextLeadId').value();
  db.get('leads')
    .push({
      id,
      name: name.trim(),
      phone: phone.trim(),
      createdAt: new Date().toISOString()
    })
    .write();
  db.set('nextLeadId', id + 1).write();

  res.json({ ok: true });
});

module.exports = router;
