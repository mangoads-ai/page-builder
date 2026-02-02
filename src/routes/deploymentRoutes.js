const express = require('express');
const multer = require('multer');
const fs = require('fs');
const { deployToHosting, automatedDeploy } = require('../controllers/deploymentController');

const router = express.Router();

// Configure multer for file uploads with larger limits
const upload = multer({ 
  dest: 'uploads/',
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB limit
    fieldSize: 100 * 1024 * 1024  // 100MB limit
  }
});

// Publish endpoint with versioning support
router.post('/publish/:subdomain', upload.single('zip'), async (req, res) => {
  const subdomain = req.params.subdomain;
  const zipFile = req.file;
  // Check if version ID is provided in query parameters
  const versionId = req.query.versionId || null;
  
  console.log(`[${new Date().toISOString()}] Publish request received for subdomain: ${subdomain}${versionId ? `, version: ${versionId}` : ''}`);
  console.log(`[${new Date().toISOString()}] Request headers:`, req.headers);
  console.log(`[${new Date().toISOString()}] Request body:`, req.body);
  
  if (!zipFile) {
    console.error(`[${new Date().toISOString()}] No ZIP file provided in request`);
    console.error(`[${new Date().toISOString()}] Request files:`, req.files);
    return res.status(400).json({ error: 'No ZIP file provided' });
  }
  
  console.log(`[${new Date().toISOString()}] Received ZIP file:`, {
    originalname: zipFile.originalname,
    filename: zipFile.filename,
    path: zipFile.path,
    size: zipFile.size,
    mimetype: zipFile.mimetype
  });
  
  try {
    console.log(`[${new Date().toISOString()}] Processing ZIP file: ${zipFile.originalname} (${zipFile.size} bytes)`);
    
    // Validate that we have a valid ZIP file
    if (zipFile.size === 0) {
      throw new Error('Received empty ZIP file');
    }
    
    // Deploy directly from the uploaded ZIP file without creating extracted folder
    console.log(`[${new Date().toISOString()}] Deploying ZIP file directly`);
    const deployedUrl = await deployToHosting(subdomain, zipFile.path, versionId);
    
    console.log(`[${new Date().toISOString()}] Successfully deployed to ${deployedUrl}`);
    
    // Clean up temporary file
    console.log(`[${new Date().toISOString()}] Cleaning up temporary file`);
    fs.unlinkSync(zipFile.path);
    
    // Return success response
    res.json({
      success: true,
      url: deployedUrl,
      subdomain: subdomain,
      versionId: versionId,
      instructions: {
        access: `You can access your site immediately at: ${deployedUrl}`,
        loadBalancerAccess: ` access at:https://pages.mangoads.ai/${subdomain}/index.html`,
      }
    });
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Publish error:`, error);
    res.status(500).json({ 
      error: 'Failed to publish', 
      details: error.message,
      subdomain: subdomain
    });
  }
});

// Endpoint for automated deployment (can be triggered by Cloud Functions, Cron jobs, etc.)
router.post('/deploy/:subdomain', async (req, res) => {
  const subdomain = req.params.subdomain;
  
  console.log(`[${new Date().toISOString()}] Automated deployment request for subdomain: ${subdomain}`);
  
  try {
    const deployedUrl = await automatedDeploy(subdomain);
    res.json({
      success: true,
      url: deployedUrl
    });
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Deployment error:`, error);
    res.status(500).json({ error: 'Failed to deploy' });
  }
});

module.exports = router;