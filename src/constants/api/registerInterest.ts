import { VERSION } from "./version";

export const REGISTER_INTEREST_API_ENDPOINTS = {
  applicantTypes: `${VERSION}/applicant-types`,
  organizationTypes: `${VERSION}/organization-types`,
  partnershipTypes: `${VERSION}/parternes-types`,
  courses: `${VERSION}/courses/list`,
  submit: `${VERSION}/user-interests`,
} as const;
