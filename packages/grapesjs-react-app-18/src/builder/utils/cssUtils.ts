// Utility to prevent duplicate CSS injection in GrapesJS plugins
const injectedStyles = new Set<string>();
const styleInstances = new Map<string, number>(); // Track instances of each plugin

/**
 * Adds editor styles only once per plugin to prevent duplication
 * @param editor - GrapesJS editor instance
 * @param css - CSS string to inject
 * @param pluginId - Unique identifier for the plugin
 */
export const addEditorStylesOnce = (editor: any, css: string, pluginId: string) => {
  // Increment instance count
  const currentInstances = styleInstances.get(pluginId) || 0;
  styleInstances.set(pluginId, currentInstances + 1);
  
  // Only inject CSS if this is the first instance
  if (!injectedStyles.has(pluginId)) {
    editor.addStyle(css);
    injectedStyles.add(pluginId);
    console.log(`Injected CSS for plugin: ${pluginId}`);
  } else {
    console.log(`CSS already injected for plugin: ${pluginId}, skipping`);
  }
};

/**
 * Removes a style instance tracker when a component is removed
 * Note: GrapesJS doesn't provide a clean way to remove injected styles,
 * so we just track instances for proper management
 * @param pluginId - Unique identifier for the plugin
 */
export const removeStyleInstance = (pluginId: string) => {
  const currentInstances = styleInstances.get(pluginId) || 0;
  const newInstances = Math.max(0, currentInstances - 1);
  styleInstances.set(pluginId, newInstances);
  
  console.log(`Removed style instance for plugin: ${pluginId}, remaining instances: ${newInstances}`);
  
  // Return whether this was the last instance
  return newInstances === 0;
};

/**
 * Clears the injected styles set - useful for hot reloading scenarios
 */
export const clearInjectedStyles = () => {
  injectedStyles.clear();
  styleInstances.clear();
};