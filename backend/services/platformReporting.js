/**
 * Platform reporting service
 * Provides direct links to each platform's abuse / deepfake report forms
 * and constructs pre-filled URLs where possible.
 */

const PLATFORM_CONFIGS = {
  youtube: {
    name: 'YouTube',
    baseReportUrl: 'https://support.google.com/youtube/answer/2802268',
    // YouTube requires the video URL to be reported in-app; link goes to help page
    getReportUrl: (contentUrl) =>
      `https://www.youtube.com/reportvideo?next=${encodeURIComponent(contentUrl)}`,
    takedownUrl: 'https://support.google.com/youtube/answer/6154232',
    tipText: 'Click "More" → "Report" under the video, then select "Hateful or abusive content".',
    averageResponseDays: 3,
  },
  facebook: {
    name: 'Facebook',
    getReportUrl: (contentUrl) =>
      `https://www.facebook.com/help/contact/274459462613911`,
    takedownUrl: 'https://www.facebook.com/help/contact/1758255661104383',
    tipText: 'Use Facebook\'s dedicated deepfake/non-consensual intimate image report form.',
    averageResponseDays: 5,
  },
  instagram: {
    name: 'Instagram',
    getReportUrl: () => 'https://help.instagram.com/contact/1385818145038716',
    takedownUrl: 'https://help.instagram.com/contact/1385818145038716',
    tipText: 'Tap the three dots on the post → Report → It\'s inappropriate → Nudity or sexual activity.',
    averageResponseDays: 5,
  },
  twitter: {
    name: 'X (Twitter)',
    getReportUrl: () => 'https://help.twitter.com/forms/synthetic_manipulated_media',
    takedownUrl: 'https://help.twitter.com/forms/synthetic_manipulated_media',
    tipText: 'X has a specific form for synthetic and manipulated media (deepfakes).',
    averageResponseDays: 7,
  },
  tiktok: {
    name: 'TikTok',
    getReportUrl: () => 'https://www.tiktok.com/legal/report/privacy',
    takedownUrl: 'https://www.tiktok.com/legal/report/privacy',
    tipText: 'Long press the video → Share → Report → Non-consensual intimate image.',
    averageResponseDays: 3,
  },
  pornhub: {
    name: 'Pornhub',
    getReportUrl: () => 'https://www.pornhub.com/content-removal',
    takedownUrl: 'https://www.pornhub.com/content-removal',
    tipText: 'Use the content removal request form. Include "non-consensual deepfake" in the reason.',
    averageResponseDays: 10,
  },
  reddit: {
    name: 'Reddit',
    getReportUrl: () => 'https://www.reddit.com/report',
    takedownUrl: 'https://www.reddit.com/report',
    tipText: 'Report the post, then file a separate DMCA/non-consensual intimate image request.',
    averageResponseDays: 5,
  },
  other: {
    name: 'Other platform',
    getReportUrl: () => 'https://stopncii.org/',
    takedownUrl: 'https://stopncii.org/',
    tipText: 'StopNCII.org can help get your content removed from multiple platforms simultaneously.',
    averageResponseDays: null,
  },
};

/**
 * Returns all supported platforms with their info
 */
const getAllPlatforms = () => {
  return Object.entries(PLATFORM_CONFIGS).map(([key, config]) => ({
    id: key,
    name: config.name,
    takedownUrl: config.takedownUrl,
    tipText: config.tipText,
    averageResponseDays: config.averageResponseDays,
  }));
};

/**
 * Returns a specific platform's report URL for a given content URL
 */
const getReportUrl = (platformId, contentUrl = '') => {
  const config = PLATFORM_CONFIGS[platformId];
  if (!config) return null;
  return config.getReportUrl(contentUrl);
};

/**
 * Detects likely platform from a URL string
 */
const detectPlatformFromUrl = (url) => {
  if (!url) return 'other';
  const lower = url.toLowerCase();
  if (lower.includes('youtube.com') || lower.includes('youtu.be')) return 'youtube';
  if (lower.includes('facebook.com') || lower.includes('fb.com')) return 'facebook';
  if (lower.includes('instagram.com')) return 'instagram';
  if (lower.includes('twitter.com') || lower.includes('x.com')) return 'twitter';
  if (lower.includes('tiktok.com')) return 'tiktok';
  if (lower.includes('pornhub.com')) return 'pornhub';
  if (lower.includes('reddit.com')) return 'reddit';
  return 'other';
};

module.exports = {
  getAllPlatforms,
  getReportUrl,
  detectPlatformFromUrl,
  PLATFORM_CONFIGS,
};
