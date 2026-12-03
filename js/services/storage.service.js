/**
 * Storage Service
 * Handles persistence of Rooms, Tenants, Bills, and Maintenance records
 */

const APP_DATA_KEY = 'Nirnibash_RoomManagement_Data_v1';

const StorageService = {
  // Load main dataset
  load() {
    try {
      const saved = localStorage.getItem(APP_DATA_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error("Storage load error:", e);
    }
    // Initialize with default
    this.save(DEFAULT_DATA);
    return JSON.parse(JSON.stringify(DEFAULT_DATA));
  },

  // Save main dataset
  save(data) {
    try {
      localStorage.setItem(APP_DATA_KEY, JSON.stringify(data));
    } catch (e) {
      console.error("Storage save error:", e);
    }
  },

  // Export current data as JSON file
  exportJSON(data) {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(data, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `nirnibash_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  },

  // Reset to default sample data
  reset() {
    localStorage.removeItem(APP_DATA_KEY);
    return JSON.parse(JSON.stringify(DEFAULT_DATA));
  }
};
