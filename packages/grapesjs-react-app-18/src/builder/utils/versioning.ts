// Utility functions for versioning functionality
import { ProjectData } from 'grapesjs';

/**
 * Generate a new version identifier
 * @returns string - version identifier (e.g., "v1", "v2", etc.)
 */
export function generateVersionId(versionNumber: number): string {
  return `v${versionNumber}`;
}

/**
 * Get the next version number for a subdomain
 * @param versions - Array of existing version objects
 * @returns number - next version number
 */
export function getNextVersionNumber(versions: any[]): number {
  if (!versions || versions.length === 0) {
    return 1;
  }
  
  // Get the highest version number from existing versions
  const versionNumbers = versions
    .map(v => {
      const match = v.id?.match(/^v(\d+)$/);
      return match ? parseInt(match[1], 10) : 0;
    })
    .filter(num => !isNaN(num));
    
  const maxVersion = Math.max(...versionNumbers, 0);
  return maxVersion + 1;
}

/**
 * Create version metadata
 * @param subdomain - The subdomain for this version
 * @param versionId - The version identifier
 * @param projectData - The project data to store
 * @returns object - version metadata
 */
export function createVersionMetadata(
  subdomain: string, 
  versionId: string, 
  projectData: ProjectData
): any {
  return {
    id: versionId,
    subdomain: subdomain,
    timestamp: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    projectData: projectData,
    // We can add more metadata here as needed
  };
}

/**
 * Update versions.json metadata
 * @param existingVersions - Existing versions array
 * @param newVersion - New version metadata
 * @returns object - updated versions.json structure
 */
export function updateVersionsMetadata(
  existingVersions: any[], 
  newVersion: any
): any {
  // Add the new version to the array
  const updatedVersions = [...existingVersions, newVersion];
  
  // Sort versions by timestamp (newest first)
  updatedVersions.sort((a, b) => {
    return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
  });
  
  return {
    versions: updatedVersions,
    lastUpdated: new Date().toISOString(),
    latestVersion: newVersion.id
  };
}