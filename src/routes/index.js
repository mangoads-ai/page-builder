const express = require('express');
const deploymentRoutes = require('./deploymentRoutes');
const siteRoutes = require('./siteRoutes');
const galleryRoutes = require('./galleryRoutes');
const mongodbRoutes = require('./mongodbRoutes');

const router = express.Router();

console.log('Registering routes...');

// Use all routes
router.use('/', deploymentRoutes);
router.use('/', siteRoutes);
router.use('/', galleryRoutes);
router.use('/api', mongodbRoutes);

console.log('Routes registered successfully');

module.exports = router;