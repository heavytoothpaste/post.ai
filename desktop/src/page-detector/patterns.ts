/**
 * Job application page URL patterns.
 * Reserved for future use (e.g. screen / context detection).
 */

export const JOB_PAGE_HOSTS = [
  "greenhouse.io",
  "lever.co",
  "workday.com",
  "ashbyhq.com",
  "smartrecruiters.com",
  "icims.com",
  "jobvite.com",
  "taleo.net",
  "linkedin.com",
  "indeed.com",
  "glassdoor.com",
  "angel.co",
  "wellfound.com",
  "ycombinator.com",
  "jobs.lever.co",
];

export function isJobPage(url: string): boolean {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return JOB_PAGE_HOSTS.some((h) => host === h || host.endsWith("." + h));
  } catch {
    return false;
  }
}
