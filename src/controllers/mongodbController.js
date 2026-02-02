const { PrismaClient } = require('@prisma/client');

console.log('Initializing Prisma client...');

const prisma = new PrismaClient();

console.log('Prisma client initialized successfully');

// Get project data
async function getProject(req, res) {
  console.log('GET /api/projects/:subdomain called');
  try {
    const { subdomain } = req.params;
    console.log(`[${new Date().toISOString()}] GET project request for subdomain: ${subdomain}`);
    
    // Find or create project
    let project = await prisma.project.findUnique({
      where: { name: subdomain }
    });
    
    if (!project) {
      // Create new project if it doesn't exist
      project = await prisma.project.create({
        data: {
          name: subdomain,
          data: {}
        }
      });
      console.log(`[${new Date().toISOString()}] Created new project for subdomain: ${subdomain}`);
      return res.json({ data: {} });
    }
    
    console.log(`[${new Date().toISOString()}] Found project for subdomain: ${subdomain}`);
    res.json({ data: project.data });
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Error getting project:`, error);
    res.status(500).json({ error: 'Failed to get project data' });
  }
}

// Save project data
async function saveProject(req, res) {
  console.log('POST /api/projects/:subdomain called');
  try {
    const { subdomain } = req.params;
    const { data } = req.body;
    
    console.log(`[${new Date().toISOString()}] POST project request for subdomain: ${subdomain}`);
    
    // Find or create project
    let project = await prisma.project.findUnique({
      where: { name: subdomain }
    });
    
    if (!project) {
      // Create new project if it doesn't exist
      project = await prisma.project.create({
        data: {
          name: subdomain,
          data: data
        }
      });
      console.log(`[${new Date().toISOString()}] Created new project for subdomain: ${subdomain}`);
    } else {
      // Update existing project
      project = await prisma.project.update({
        where: { id: project.id },
        data: { data: data }
      });
      console.log(`[${new Date().toISOString()}] Updated project for subdomain: ${subdomain}`);
    }
    
    res.json({ success: true, project });
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Error saving project:`, error);
    res.status(500).json({ error: 'Failed to save project data' });
  }
}

// Save versioned project data
async function saveVersion(req, res) {
  console.log('POST /api/projects/:subdomain/versions called');
  try {
    const { subdomain } = req.params;
    const { data } = req.body;
    
    console.log(`[${new Date().toISOString()}] POST version request for subdomain: ${subdomain}`);
    
    // Find or create project
    let project = await prisma.project.findUnique({
      where: { name: subdomain }
    });
    
    if (!project) {
      // Create new project if it doesn't exist
      project = await prisma.project.create({
        data: {
          name: subdomain,
          data: {}
        }
      });
      console.log(`[${new Date().toISOString()}] Created new project for subdomain: ${subdomain}`);
    }
    
    // Get the latest version number
    const versions = await prisma.version.findMany({
      where: { projectId: project.id },
      orderBy: { versionNumber: 'desc' },
      take: 1
    });
    
    const nextVersionNumber = versions.length > 0 ? versions[0].versionNumber + 1 : 1;
    
    // Create new version
    const version = await prisma.version.create({
      data: {
        projectId: project.id,
        versionNumber: nextVersionNumber,
        data: data,
        isLatest: true
      }
    });
    
    // Mark previous versions as not latest
    await prisma.version.updateMany({
      where: {
        projectId: project.id,
        id: { not: version.id }
      },
      data: { isLatest: false }
    });
    
    console.log(`[${new Date().toISOString()}] Created version ${nextVersionNumber} for subdomain: ${subdomain}`);
    res.json({ success: true, version });
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Error saving version:`, error);
    res.status(500).json({ error: 'Failed to save version data' });
  }
}

// Get version list
async function getVersions(req, res) {
  console.log('GET /api/projects/:subdomain/versions called');
  try {
    const { subdomain } = req.params;
    console.log(`[${new Date().toISOString()}] GET versions request for subdomain: ${subdomain}`);
    
    // Find project
    const project = await prisma.project.findUnique({
      where: { name: subdomain }
    });
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    // Get all versions for this project
    const versions = await prisma.version.findMany({
      where: { projectId: project.id },
      orderBy: { versionNumber: 'desc' }
    });
    
    console.log(`[${new Date().toISOString()}] Found ${versions.length} versions for subdomain: ${subdomain}`);
    res.json({ versions });
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Error getting versions:`, error);
    res.status(500).json({ error: 'Failed to get versions' });
  }
}

// Get specific version
async function getVersion(req, res) {
  console.log('GET /api/projects/:subdomain/versions/:versionId called');
  try {
    const { subdomain, versionId } = req.params;
    console.log(`[${new Date().toISOString()}] GET version ${versionId} request for subdomain: ${subdomain}`);
    
    // Find project
    const project = await prisma.project.findUnique({
      where: { name: subdomain }
    });
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    // Find specific version
    const version = await prisma.version.findUnique({
      where: { 
        id: versionId 
      }
    });
    
    if (!version || version.projectId !== project.id) {
      return res.status(404).json({ error: 'Version not found' });
    }
    
    console.log(`[${new Date().toISOString()}] Found version ${versionId} for subdomain: ${subdomain}`);
    res.json({ data: version.data });
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Error getting version:`, error);
    res.status(500).json({ error: 'Failed to get version' });
  }
}

// Rollback to specific version
async function rollbackToVersion(req, res) {
  console.log('POST /api/projects/:subdomain/rollback/:versionId called');
  try {
    const { subdomain, versionId } = req.params;
    console.log(`[${new Date().toISOString()}] POST rollback to version ${versionId} request for subdomain: ${subdomain}`);
    
    // Find project
    const project = await prisma.project.findUnique({
      where: { name: subdomain }
    });
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    // Find specific version
    const version = await prisma.version.findUnique({
      where: { 
        id: versionId 
      }
    });
    
    if (!version || version.projectId !== project.id) {
      return res.status(404).json({ error: 'Version not found' });
    }
    
    // Update project data with version data
    const updatedProject = await prisma.project.update({
      where: { id: project.id },
      data: { data: version.data }
    });
    
    // Mark this version as latest
    await prisma.version.update({
      where: { id: version.id },
      data: { isLatest: true }
    });
    
    // Mark other versions as not latest
    await prisma.version.updateMany({
      where: {
        projectId: project.id,
        id: { not: version.id }
      },
      data: { isLatest: false }
    });
    
    console.log(`[${new Date().toISOString()}] Rolled back to version ${versionId} for subdomain: ${subdomain}`);
    res.json({ success: true, data: version.data });
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Error rolling back to version:`, error);
    res.status(500).json({ error: 'Failed to rollback to version' });
  }
}

module.exports = {
  getProject,
  saveProject,
  saveVersion,
  getVersions,
  getVersion,
  rollbackToVersion
};