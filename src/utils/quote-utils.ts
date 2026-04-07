import { getAPIVersions } from './store-utils';

export function supportsNativeQuote(): boolean {
  return (getAPIVersions()?.mastodon as number) >= 7;
}

export function getPostQuoteApprovalPolicy(quoteApproval: Record<string, string[]> | undefined): string {
  const currentUser = quoteApproval?.currentUser as string | undefined;
  return currentUser ? (quoteApproval?.[currentUser]?.[0] || 'nobody') : 'nobody';
}
