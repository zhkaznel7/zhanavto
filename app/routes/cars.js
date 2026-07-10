const express = require('express');
const db = require('../db');

const router = express.Router();

router.get('/cars', (req, res) => {
  const { brand } = req.query;
  let cars = db.get('cars').value();
  const brands = [...new Set(cars.map(c => c.brand))];

  if (brand && brands.includes(brand)) {
    cars = cars.filter(c => c.brand === brand);
  }

  res.render('cars', {
    title: 'Көліктер каталогы',
    cars,
    brands,
    activeBrand: brand || null,
    isAdmin: !!(req.session && req.session.isAdmin)
  });
});

router.get('/cars/:slug', (req, res) => {
  const car = db.get('cars').find({ slug: req.params.slug }).value();
  if (!car) return res.status(404).render('404', { title: 'Табылмады' });

  const related = db
    .get('cars')
    .filter(c => c.brand === car.brand && c.slug !== car.slug)
    .value()
    .slice(0, 3);

  res.render('car-detail', {
    title: car.title,
    car,
    related,
    isAdmin: !!(req.session && req.session.isAdmin)
  });
});

module.exports = router;
