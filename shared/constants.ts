/**
 * Shared constants.
 */

export const DEFAULT_API_PORT = 37421;
export const API_BASE = `http://127.0.0.1:${DEFAULT_API_PORT}`;

/** URL patterns for job application pages (content script / page-detector). */
export const JOB_PAGE_PATTERNS = [
  "*://*.greenhouse.io/*",
  "*://*.lever.co/*",
  "*://jobs.lever.co/*",
  "*://*.workday.com/*",
  "*://*.ashbyhq.com/*",
  "*://*.smartrecruiters.com/*",
  "*://*.icims.com/*",
  "*://*.jobvite.com/*",
  "*://*.taleo.net/*",
  "*://*.linkedin.com/jobs/*",
  "*://*.indeed.com/*",
  "*://*.glassdoor.com/*",
  "*://*.angel.co/*",
  "*://*.wellfound.com/*",
  "*://*.ycombinator.com/jobs/*",
];
