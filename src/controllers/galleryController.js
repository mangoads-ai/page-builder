const { Storage } = require('@google-cloud/storage');
const multer = require('multer');
const path = require('path');

// Initialize GCS
const storage = new Storage({
  projectId: 'live2ai-dev',
  keyFilename: './gcs-key.json'
});

const bucketName = 'mangoads-websites'; // Use the existing bucket

// Configure multer for file uploads
const upload = multer({ dest: 'uploads/' });

// Helper function to determine content type
function getFileType(filename) {
  const ext = path.extname(filename).toLowerCase();
  const imageTypes = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp', '.svg'];
  const videoTypes = ['.mp4', '.avi', '.mov', '.wmv', '.flv', '.webm'];
  
  if (imageTypes.includes(ext)) {
    return 'image';
  } else if (videoTypes.includes(ext)) {
    return 'video';
  } else {
    return 'document';
  }
}

// Upload gallery file
async function uploadGalleryFile(req, res) {
  try {
    const file = req.file;
    const teamId = req.body.teamId;
    const fileName = req.body.fileName;
    
    if (!file) {
      return res.status(400).json({ error: 'No file provided' });
    }
    
    if (!teamId) {
      return res.status(400).json({ error: 'Team ID is required' });
    }
    
    // Generate GCS path for the file
    const gcsFileName = `gallery/${teamId}/${Date.now()}-${fileName}`;
    
    // Upload file to GCS
    const bucket = storage.bucket(bucketName);
    await bucket.upload(file.path, {
      destination: gcsFileName,
      metadata: {
        contentType: file.mimetype
      }
    });
    
    // Get the public URL
    const publicUrl = `https://storage.googleapis.com/${bucketName}/${gcsFileName}`;
    
    // Clean up temporary file
    const fs = require('fs');
    fs.unlinkSync(file.path);
    
    // Return success response
    res.json({
      success: true,
      url: publicUrl,
      fileName: fileName,
      fileType: getFileType(fileName),
      fileSize: file.size
    });
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Gallery upload error:`, error);
    res.status(500).json({ error: 'Failed to upload file' });
  }
}

// List gallery items for a team
async function listGalleryItems(req, res) {
  try {
    const teamId = req.params.teamId;
    
    if (!teamId) {
      return res.status(400).json({ error: 'Team ID is required' });
    }
    
    // List files in the gallery folder for this team
    const bucket = storage.bucket(bucketName);
    const [files] = await bucket.getFiles({
      prefix: `gallery/${teamId}/`
    });
    
    // Map files to gallery items
    const items = files
      .filter(file => !file.name.endsWith('/')) // Exclude directories
      .map(file => {
        const fileName = path.basename(file.name);
        return {
          id: fileName, // Use filename as ID
          name: fileName,
          url: `https://storage.googleapis.com/${bucketName}/${file.name}`,
          type: getFileType(fileName),
          size: file.metadata.size,
          uploadedAt: file.metadata.updated
        };
      });
    
    res.json({
      success: true,
      items: items
    });
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Gallery list error:`, error);
    res.status(500).json({ error: 'Failed to list gallery items' });
  }
}

module.exports = {
  uploadGalleryFile,
  listGalleryItems
};