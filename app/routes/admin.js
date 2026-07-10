const express = require('express');
const db = require('../db');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();
router.use(requireAdmin);

router.get('/', (req, res) => {
  const leads = db.get('leads').value().slice().reverse();
  const cars = db.get('cars').value();
  res.render('admin/dashboard', {
    title: 'Басқару тақтасы',
    leads,
    carCount: cars.length,
    username: req.session.username
  });
});

router.get('/cars', (req, res) => {
  const cars = db.get('cars').value();
  res.render('admin/cars', { title: 'Көліктерді басқару', cars });
});

router.get('/cars/new', (req, res) => {
  res.render('admin/car-form', { title: 'Жаңа көлік қосу', car: null });
});

router.post('/cars', (req, res) => {
  const id = db.get('nextCarId').value();
  const body = req.body;

  const car = {
    id,
    brand: (body.brand || '').toLowerCase().trim(),
    brandLabel: (body.brand || '').trim(),
    model: (body.model || '').trim(),
    slug: (body.slug || body.model || `car-${id}`).toLowerCase().trim().replace(/\s+/g, '-'),
    title: `${(body.brand || '').trim()} ${(body.model || '').trim()}`,
    price: parseInt(body.price) || 0,
    year: (body.year || '').trim(),
    bodyColor: (body.bodyColor || '').trim(),
    image: (body.image || '').trim(),
    equipment: (body.equipment || '').trim(),
    driveType: (body.driveType || '').trim(),
    transmission: (body.transmission || '').trim(),
    power: (body.power || '').trim(),
    features: [],
    gallery: []
  };

  db.get('cars').push(car).write();
  db.set('nextCarId', id + 1).write();
  res.redirect('/admin/cars');
});

router.get('/cars/:id/edit', (req, res) => {
  const car = db.get('cars').find({ id: parseInt(req.params.id) }).value();
  if (!car) return res.redirect('/admin/cars');
  res.render('admin/car-form', { title: 'Көлікті өзгерту', car });
});

router.put('/cars/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const body = req.body;

  db.get('cars')
    .find({ id })
    .assign({
      brand: (body.brand || '').toLowerCase().trim(),
      brandLabel: (body.brand || '').trim(),
      model: (body.model || '').trim(),
      title: `${(body.brand || '').trim()} ${(body.model || '').trim()}`,
      price: parseInt(body.price) || 0,
      year: (body.year || '').trim(),
      bodyColor: (body.bodyColor || '').trim(),
      image: (body.image || '').trim(),
      equipment: (body.equipment || '').trim(),
      driveType: (body.driveType || '').trim(),
      transmission: (body.transmission || '').trim(),
      power: (body.power || '').trim()
    })
    .write();

  res.redirect('/admin/cars');
});

router.delete('/cars/:id', (req, res) => {
  const id = parseInt(req.params.id);
  db.get('cars').remove({ id }).write();
  res.redirect('/admin/cars');
});

router.delete('/leads/:id', (req, res) => {
  const id = parseInt(req.params.id);
  db.get('leads').remove({ id }).write();
  res.redirect('/admin');
});

module.exports = router;
