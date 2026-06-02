export interface ExchangeClientTokenResponse {
  access_token: string;
  expires_in: number;
  refresh_expires_in: number;
  token_type: string;
  'not-before-policy': number;
  scope: string;
}

export interface ExchangeUserTokenResponse extends ExchangeClientTokenResponse {
  refresh_token: string;
  session_state: string;
}
