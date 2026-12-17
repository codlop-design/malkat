import { VERSION } from "./version";

export const CONTENT_API_ENDPOINTS = {
  about: `${VERSION}/about-us`,
  contact: `${VERSION}/contact-us`,
  contactTypes: `${VERSION}/contact-us/types`,
  home: `${VERSION}/home`,
  news: `${VERSION}/news`,
  newsMain: `${VERSION}/news/main`,
  newsBySlug: (slug: string) => `${VERSION}/news/${encodeURIComponent(slug)}`,
  newsPage: (page: number, perPage = 8) => `${VERSION}/news?page=${page}&per_page=${perPage}`,
  partnershipPage: `${VERSION}/partnership-page`,
  partnershipRequests: `${VERSION}/partnership-requests`,
  servicePage: `${VERSION}/service-page`,
  services: `${VERSION}/services`,
  serviceTypes: `${VERSION}/services-types`,
  serviceRequests: `${VERSION}/service-requests`,
  serviceRequestPage: `${VERSION}/service-request-page`,
  serviceRequestTargets: `${VERSION}/service-request-target-groups`,
  settings: `${VERSION}/settings`,
  settingsMeta: `${VERSION}/settings/meta`,
} as const;
