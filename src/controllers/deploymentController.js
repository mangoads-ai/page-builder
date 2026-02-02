const { Storage } = require('@google-cloud/storage');
const fs = require('fs');
const unzipper = require('unzipper');
const path = require('path');

// Initialize GCS
const storage = new Storage({
  projectId: 'live2ai-dev',
  keyFilename: './gcs-key.json'
});

const bucketName = 'mangoads-websites'; // Use the existing bucket

// Helper function to determine content type
function getContentType(filename) {
  const ext = path.extname(filename).toLowerCase();
  const contentTypes = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.txt': 'text/plain',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2'
  };
  
  const contentType = contentTypes[ext] || 'application/octet-stream';
  console.log(`[${new Date().toISOString()}] Content type for ${filename}: ${contentType}`);
  return contentType;
}

// Function to deploy ZIP file directly to GCS for website hosting with versioning support
async function deployZipToGCSHosting(subdomain, zipFilePath, versionId = null) {
  try {
    const deploymentPath = versionId ? `${subdomain}/${versionId}` : `${subdomain}`;
    console.log(`[${new Date().toISOString()}] Deploying ${subdomain} to GCS static hosting from ZIP file ${zipFilePath} to path ${deploymentPath}`);
    
    const bucket = storage.bucket(bucketName);
    const fileName = versionId ? `${subdomain}/${versionId}.zip` : `${subdomain}.zip`;
    
    // Upload the ZIP file directly
    console.log(`[${new Date().toISOString()}] Uploading ZIP file to GCS bucket: ${bucketName}`);
    
    await bucket.upload(zipFilePath, {
      destination: fileName,
      metadata: {
        contentType: 'application/zip'
      }
    });
    
    console.log(`[${new Date().toISOString()}] Uploaded ${fileName} to GCS`);
    
    // Extract and upload individual files from ZIP in memory without creating extracted folder
    const extractedFiles = [];
    
    return new Promise((resolve, reject) => {
      fs.createReadStream(zipFilePath)
        .pipe(unzipper.Parse())
        .on('entry', async (entry) => {
          const fileName = entry.path;
          const type = entry.type; // 'Directory' or 'File'
          
          if (type === 'File') {
            console.log(`[${new Date().toISOString()}] Processing file from ZIP: ${fileName}`);
            
            // Read file content
            const chunks = [];
            for await (const chunk of entry) {
              chunks.push(chunk);
            }
            const fileContent = Buffer.concat(chunks);
            
            // Upload file to GCS with proper content type
            const destination = `${deploymentPath}/${fileName}`;
            console.log(`[${new Date().toISOString()}] Uploading extracted file: ${destination}`);
            
            const options = {
              destination: destination,
              metadata: {
                cacheControl: 'public, max-age=3600',
                contentType: getContentType(fileName)
              },
              gzip: true
            };
            
            try {
              await bucket.file(destination).save(fileContent, options);
              console.log(`[${new Date().toISOString()}] Uploaded ${destination}`);
              extractedFiles.push(fileName);
            } catch (uploadError) {
              console.error(`[${new Date().toISOString()}] Error uploading ${destination}:`, uploadError);
              entry.autodrain();
            }
          } else {
            entry.autodrain();
          }
        })
        .on('close', async () => {
          console.log(`[${new Date().toISOString()}] ZIP processing completed successfully`);
          
          // If this is a versioned deployment, also update the "latest" symlink
          if (versionId) {
            try {
              // Update the latest version pointer
              const latestDestination = `${subdomain}/latest`;
              console.log(`[${new Date().toISOString()}] Updating latest version pointer to ${versionId}`);
              
              // Create a file that points to the latest version
              await bucket.file(`${subdomain}/latest-version.txt`).save(versionId, {
                metadata: {
                  contentType: 'text/plain',
                  cacheControl: 'no-cache'
                }
              });
              
              // Also deploy to the root path to make it the active version
              console.log(`[${new Date().toISOString()}] Deploying version ${versionId} as active version`);
              
              // Re-process the ZIP to deploy to the root path as well
              fs.createReadStream(zipFilePath)
                .pipe(unzipper.Parse())
                .on('entry', async (entry) => {
                  const fileName = entry.path;
                  const type = entry.type; // 'Directory' or 'File'
                  
                  if (type === 'File') {
                    // Read file content
                    const chunks = [];
                    for await (const chunk of entry) {
                      chunks.push(chunk);
                    }
                    const fileContent = Buffer.concat(chunks);
                    
                    // Upload file to GCS with proper content type (root path)
                    const destination = `${subdomain}/${fileName}`;
                    console.log(`[${new Date().toISOString()}] Uploading file to root path: ${destination}`);
                    
                    const options = {
                      destination: destination,
                      metadata: {
                        cacheControl: 'public, max-age=3600',
                        contentType: getContentType(fileName)
                      },
                      gzip: true
                    };
                    
                    try {
                      await bucket.file(destination).save(fileContent, options);
                      console.log(`[${new Date().toISOString()}] Uploaded ${destination} to root path`);
                    } catch (uploadError) {
                      console.error(`[${new Date().toISOString()}] Error uploading ${destination} to root path:`, uploadError);
                      entry.autodrain();
                    }
                  } else {
                    entry.autodrain();
                  }
                });
            } catch (versionError) {
              console.error(`[${new Date().toISOString()}] Error updating version pointers:`, versionError);
            }
          }
          
          // Set IAM policies for public read access
          console.log(`[${new Date().toISOString()}] Setting IAM policies for public read access`);
          try {
            const [policy] = await bucket.iam.getPolicy();
            
            // Add binding for object viewer role for all users if it doesn't exist
            policy.bindings = policy.bindings || [];
            const existingBinding = policy.bindings.find(
              binding => binding.role === 'roles/storage.objectViewer' && binding.members.includes('allUsers')
            );
            
            if (!existingBinding) {
              policy.bindings.push({
                role: 'roles/storage.objectViewer',
                members: ['allUsers']
              });
              await bucket.iam.setPolicy(policy);
              console.log(`[${new Date().toISOString()}] Made bucket publicly readable`);
            } else {
              console.log(`[${new Date().toISOString()}] Bucket already configured for public read access`);
            }
            
            // Return the URL where the site will be accessible
            const url = `https://storage.googleapis.com/${bucketName}/${deploymentPath}/index.html`;
            console.log(`[${new Date().toISOString()}] Deployment completed. URL: ${url}`);
            resolve(url);
          } catch (policyError) {
            console.log(`[${new Date().toISOString()}] Could not set bucket IAM policy:`, policyError.message);
            // Still return the URL even if policy setting fails
            const url = `https://storage.googleapis.com/${bucketName}/${deploymentPath}/index.html`;
            resolve(url);
          }
        })
        .on('error', (error) => {
          console.error(`[${new Date().toISOString()}] ZIP processing failed:`, error);
          reject(error);
        });
    });
  } catch (error) {
    console.error(`[${new Date().toISOString()}] GCS hosting deployment error:`, error);
    throw error;
  }
}

// Update the deployToHosting function to work with ZIP file directly and support versioning
async function deployToHosting(subdomain, zipFilePath, versionId = null) {
  try {
    console.log(`[${new Date().toISOString()}] Starting deployment for ${subdomain} from ZIP file`);
    // Deploy to GCS static hosting directly from ZIP
    const deployedUrl = await deployZipToGCSHosting(subdomain, zipFilePath, versionId);
    console.log(`[${new Date().toISOString()}] Successfully deployed to GCS hosting at ${deployedUrl}`);
    
    // Also provide the custom domain URL
    const customDomainUrl = `https://${subdomain}.mangoads.ai`;
    console.log(`[${new Date().toISOString()}] To access via custom domain, ensure you have:`);
    console.log(`[${new Date().toISOString()}] 1. A CNAME record for *.mangoads.ai pointing to c.storage.googleapis.com`);
    console.log(`[${new Date().toISOString()}] 2. Wait for DNS propagation (can take up to 48 hours)`);
    console.log(`[${new Date().toISOString()}] 3. Access your site at: ${customDomainUrl}`);
    
    // For now, return the direct GCS URL since we can't guarantee the custom domain is set up
    return deployedUrl;
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Deployment error:`, error);
    throw error;
  }
}

// Automated deployment function
async function automatedDeploy(subdomain) {
  // This is a placeholder for automated deployment logic
  // In a real implementation, this might pull from a repository or other source
  console.log(`[${new Date().toISOString()}] Automated deployment for subdomain: ${subdomain}`);
  // Return a placeholder URL
  return `https://storage.googleapis.com/${bucketName}/${subdomain}/index.html`;
}

module.exports = {
  deployToHosting,
  automatedDeploy,
  deployZipToGCSHosting
};