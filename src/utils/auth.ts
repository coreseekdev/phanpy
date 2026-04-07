import { generateCodeChallenge, verifier } from './oauth-pkce.js';
import { getInstanceURL } from './protocol';

const {
  DEV,
  PHANPY_CLIENT_NAME: CLIENT_NAME,
  PHANPY_WEBSITE: WEBSITE,
} = import.meta.env;

const SCOPES = 'read write follow push';

/*
  PHANPY_WEBSITE is set to the default official site.
  It's used in pre-built releases, so there's no way to change it dynamically
  without rebuilding.
  Therefore, we can't use it as redirect_uri.
  We only use PHANPY_WEBSITE if it's "same" as current location URL.

  Very basic check based on location.hostname for now
*/
const sameSite: boolean = WEBSITE
  ? WEBSITE.toLowerCase().includes(location.hostname)
  : false;
const currentLocation = location.origin + location.pathname;
const REDIRECT_URI: string = DEV || !sameSite ? currentLocation : WEBSITE as string;

interface RegisterParams {
  instanceURL: string;
}

interface RegistrationResponse {
  client_id?: string;
  client_secret?: string;
  [key: string]: unknown;
}

export async function registerApplication({ instanceURL }: RegisterParams): Promise<RegistrationResponse> {
  const registrationParams = new URLSearchParams({
    client_name: CLIENT_NAME as string,
    redirect_uris: REDIRECT_URI,
    scopes: SCOPES,
    website: (WEBSITE || REDIRECT_URI) as string,
  });
  const registrationResponse = await fetch(
    getInstanceURL(instanceURL, '/api/v1/apps'),
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: registrationParams.toString(),
    },
  );
  const registrationJSON = await registrationResponse.json();
  if (DEV) console.log({ registrationJSON });
  return registrationJSON;
}

interface PKCEAuthParams {
  instanceURL: string;
  client_id: string;
  forceLogin?: boolean;
}

export async function getPKCEAuthorizationURL({
  instanceURL,
  client_id,
  forceLogin = false,
}: PKCEAuthParams): Promise<[string, string]> {
  const codeVerifier = verifier();
  const codeChallenge = await generateCodeChallenge(codeVerifier);
  const params = new URLSearchParams({
    client_id,
    code_challenge_method: 'S256',
    code_challenge: codeChallenge,
    redirect_uri: REDIRECT_URI,
    response_type: 'code',
    scope: SCOPES,
  });
  if (forceLogin) params.append('force_login', 'true');
  const authorizationURL = `${getInstanceURL(instanceURL)}/oauth/authorize?${params.toString()}`;
  return [authorizationURL, codeVerifier];
}

interface AuthParams {
  instanceURL: string;
  client_id: string;
  forceLogin?: boolean;
}

export async function getAuthorizationURL({
  instanceURL,
  client_id,
  forceLogin = false,
}: AuthParams): Promise<string> {
  const authorizationParams = new URLSearchParams({
    client_id,
    scope: SCOPES,
    redirect_uri: REDIRECT_URI,
    // redirect_uri: 'urn:ietf:wg:oauth:2.0:oob',
    response_type: 'code',
  });
  if (forceLogin) authorizationParams.append('force_login', 'true');
  const authorizationURL = `${getInstanceURL(instanceURL)}/oauth/authorize?${authorizationParams.toString()}`;
  return authorizationURL;
}

interface TokenParams {
  instanceURL: string;
  client_id: string;
  client_secret?: string;
  code: string;
  code_verifier?: string;
}

interface TokenResponse {
  access_token?: string;
  [key: string]: unknown;
}

export async function getAccessToken({
  instanceURL,
  client_id,
  client_secret,
  code,
  code_verifier,
}: TokenParams): Promise<TokenResponse> {
  const params = new URLSearchParams({
    client_id,
    redirect_uri: REDIRECT_URI,
    grant_type: 'authorization_code',
    code,
    // scope: SCOPES, // Not needed
    // client_secret,
    // code_verifier,
  });
  if (client_secret) {
    params.append('client_secret', client_secret);
  }
  if (code_verifier) {
    params.append('code_verifier', code_verifier);
  }
  const tokenResponse = await fetch(`${getInstanceURL(instanceURL)}/oauth/token`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: params.toString(),
  });
  const tokenJSON = await tokenResponse.json();
  if (DEV) console.log({ tokenJSON });
  return tokenJSON;
}

interface RevokeParams {
  instanceURL: string;
  client_id: string;
  client_secret: string;
  token: string;
}

export async function revokeAccessToken({
  instanceURL,
  client_id,
  client_secret,
  token,
}: RevokeParams): Promise<boolean> {
  try {
    const params = new URLSearchParams({
      client_id,
      client_secret,
      token,
    });

    const revokeResponse = await fetch(`${getInstanceURL(instanceURL)}/oauth/revoke`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
      keepalive: true,
    });

    return revokeResponse.ok;
  } catch (error) {
    console.error('Error revoking token', error);
    return false;
  }
}
