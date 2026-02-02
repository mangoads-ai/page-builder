const express = require('express');
const router = express.Router();
const { 
  getProject,
  saveProject,
  saveVersion,
  getVersions,
  getVersion,
  rollbackToVersion
} = require('../controllers/mongodbController');

console.log('Registering MongoDB routes...');

// MongoDB API routes for GrapesJS persistence
router.get('/projects/:subdomain', getProject);
router.post('/projects/:subdomain', saveProject);
router.post('/projects/:subdomain/versions', saveVersion);
router.get('/projects/:subdomain/versions', getVersions);
router.get('/projects/:subdomain/versions/:versionId', getVersion);
router.post('/projects/:subdomain/rollback/:versionId', rollbackToVersion);

console.log('MongoDB routes registered successfully');

module.exports = router;