export function getAmbientVariables() {
  const envBaseUrl = process.env.BASE_URL;
  if (typeof envBaseUrl === 'string' && envBaseUrl.trim().length > 0) {
    return { baseUrl: envBaseUrl };
  }
  return { baseUrl: 'https://importantly-living-shaw-platform.trycloudflare.com' };
}