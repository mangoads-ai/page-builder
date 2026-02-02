const express = require('express');
const { Storage } = require('@google-cloud/storage');

const router = express.Router();

// Initialize GCS
const storage = new Storage({
  projectId: 'live2ai-dev',
  keyFilename: './gcs-key.json'
});

const bucketName = 'mangoads-websites'; // Use the existing bucket

// Endpoint to list all deployed sites
router.get('/sites', async (req, res) => {
  console.log(`[${new Date().toISOString()}] Sites list request received`);
  
  try {
    const bucket = storage.bucket(bucketName);
    const [files] = await bucket.getFiles();
    
    const sites = files
      .filter(file => file.name.endsWith('.zip'))
      .map(file => ({
        name: file.name.replace('.zip', ''),
        updated: file.metadata.updated
      }));
    
    console.log(`[${new Date().toISOString()}] Found ${sites.length} sites`);
    res.json({ sites });
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Error listing sites:`, error);
    res.status(500).json({ error: 'Failed to list sites' });
  }
});

module.exports = router;