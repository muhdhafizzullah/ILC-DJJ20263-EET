/*
 * DJJ20263 - Electrical & Electronic Technology (PMM)
 * Unified Authentication & Cloud Sync Configuration
 * Note: Zero dummy accounts, zero plaintext passwords (SHA-256 hash only).
 */
window.EET_AUTH_CONFIG = {
  COURSE_CODE: 'DJJ20263',
  COURSE_TITLE: 'DJJ20263 - Electrical & Electronic Technology',
  PROFILE_KEY: 'djj20263_student_profile',
  PROGRESS_KEY: 'djj20263_progress_v2025',
  ENDPOINT_KEY: 'djj20263_google_script_url_v2',
  DEFAULT_WEB_APP_URL: 'https://script.google.com/macros/s/AKfycbzyqMinna8Q8riamGqnuskBXo4JR-19wZFWuN_zg6l734vY0aA67VH_0cldyS2kOUjA/exec',
  IDLE_LOGOUT_DEFAULT_MIN: 30,
  BROWSER_SESSION_COOKIE: 'djj20263_browser_session',
  LAST_ACTIVE_KEY: 'djj20263_last_active',
  IDLE_MIN_KEY: 'djj20263_idle_logout_min',
  MQTT_PREFIX: 'pmm/djj20263/live',
  STAFF_DIRECTORY: {
    JMHZ: {
      name: 'Muhammad Hafizzullah bin Zakaria',
      email: 'muhdhafizzullah@pmm.edu.my',
      department: 'JKM PMM',
      allowedRoles: ['admin', 'staff'],
      passHash: 'b2588f381a06d9c79597e85c1a69db54aa839b3762c931461a6ec638462bd277'
    }
  }
};
