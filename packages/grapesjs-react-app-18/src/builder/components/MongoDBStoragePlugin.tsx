import React from 'react';

// MongoDB Storage Plugin for GrapesJS
export const mongodbStoragePlugin = (editor: any) => {
  console.log('Configuring MongoDB storage for GrapesJS');

  // Store the last saved data to compare changes
  let lastSavedData: any = null;
  
  // Debounce function for store operations
  let storeTimeout: any = null;
  
  const debouncedStore = (func: Function, delay: number) => {
    return function (...args: any[]) {
      clearTimeout(storeTimeout);
      storeTimeout = setTimeout(() => func.apply(null, args), delay);
    };
  };

  // Function to compare if data has actually changed
  const hasDataChanged = (currentData: any, previousData: any): boolean => {
    // If there's no previous data, it's a change
    if (!previousData) return true;
    
    // Compare stringified versions for deep equality check
    try {
      const currentStr = JSON.stringify(currentData);
      const previousStr = JSON.stringify(previousData);
      return currentStr !== previousStr;
    } catch (e) {
      // If there's an error in stringifying, assume there's a change
      console.warn('Error comparing data, assuming change:', e);
      return true;
    }
  };

  // Configure the storage manager directly
  editor.Storage.add('mongodb', {
    async load() {
      try {
        console.log('Loading from MongoDB...');
        const subdomain = 'grapesjs-editor-data'; // Default subdomain
        
        // Call our backend API to load data
        const response = await fetch(
          `${import.meta.env.VITE_BACKEND_URL || 'http://localhost:3002'}/api/projects/${subdomain}`,
          {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
            },
          }
        );
        
        if (!response.ok) {
          if (response.status === 404) {
            console.log('No project found in MongoDB, starting with empty project');
            return {};
          }
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        console.log('Loaded project data from MongoDB:', result);
        
        // Store the loaded data as the baseline
        lastSavedData = result.data || {};
        
        // Return the project data
        return lastSavedData;
      } catch (error) {
        console.error('Error loading from MongoDB:', error);
        // Return empty object to start with a blank project
        return {};
      }
    },
    
    // Store method that only saves when data actually changes
    store: debouncedStore(async function (data: any) {
      try {
        // Check if data has actually changed
        if (!hasDataChanged(data, lastSavedData)) {
          console.log('No significant changes detected, skipping save to MongoDB');
          return;
        }
        
        console.log('Saving to MongoDB...', data);
        const subdomain = 'grapesjs-editor-data'; // Default subdomain
        
        // Call our backend API to save data
        const response = await fetch(
          `${import.meta.env.VITE_BACKEND_URL || 'http://localhost:3002'}/api/projects/${subdomain}`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ data }),
          }
        );
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        console.log('Successfully saved to MongoDB:', result);
        
        // Update last saved data
        lastSavedData = JSON.parse(JSON.stringify(data));
      } catch (error) {
        console.error('Error saving to MongoDB:', error);
      }
    }, 1000), // 1 second delay
    
    // New method for versioned storage
    async storeVersion(subdomain: string, projectData: any) {
      try {
        console.log(`Saving version for subdomain: ${subdomain}`, projectData);
        
        // Call our backend API to save versioned data
        const response = await fetch(
          `${import.meta.env.VITE_BACKEND_URL || 'http://localhost:3002'}/api/projects/${subdomain}/versions`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ data: projectData }),
          }
        );
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        console.log(`Version successfully written for subdomain ${subdomain}!`, result);
      } catch (error) {
        console.error('Error saving version to MongoDB:', error);
        throw error;
      }
    },
    
    // New method for getting version list
    async getVersionList(subdomain: string) {
      try {
        console.log(`Getting version list for subdomain: ${subdomain}`);
        
        // Call our backend API to get version list
        const response = await fetch(
          `${import.meta.env.VITE_BACKEND_URL || 'http://localhost:3002'}/api/projects/${subdomain}/versions`,
          {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
            },
          }
        );
        
        if (!response.ok) {
          if (response.status === 404) {
            console.log('No versions found!');
            return [];
          }
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        console.log('Versions list:', result);
        return result.versions || [];
      } catch (error) {
        console.error('Error getting version list from MongoDB:', error);
        return [];
      }
    },
    
    // New method for loading a specific version
    async loadVersion(subdomain: string, versionId: string) {
      try {
        console.log(`Loading version ${versionId} for subdomain: ${subdomain}`);
        
        // Call our backend API to load specific version
        const response = await fetch(
          `${import.meta.env.VITE_BACKEND_URL || 'http://localhost:3002'}/api/projects/${subdomain}/versions/${versionId}`,
          {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
            },
          }
        );
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        console.log(`Version ${versionId} data:`, result);
        return result.data || {};
      } catch (error) {
        console.error('Error loading version from MongoDB:', error);
        return {};
      }
    },
    
    // New method for rollback to a specific version
    async rollbackToVersion(subdomain: string, versionId: string) {
      try {
        console.log(`Rolling back to version ${versionId} for subdomain: ${subdomain}`);
        
        // Call our backend API to rollback to specific version
        const response = await fetch(
          `${import.meta.env.VITE_BACKEND_URL || 'http://localhost:3002'}/api/projects/${subdomain}/rollback/${versionId}`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
          }
        );
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        console.log(`Successfully rolled back to version ${versionId} for subdomain ${subdomain}!`, result);
        return result.data || {};
      } catch (error) {
        console.error('Error rolling back to version in MongoDB:', error);
        throw error;
      }
    }
  });

  console.log('Custom MongoDB plugin added to GrapesJS editor');
};

export default mongodbStoragePlugin;