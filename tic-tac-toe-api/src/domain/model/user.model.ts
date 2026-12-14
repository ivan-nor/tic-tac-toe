export interface User {
  uuid: string;
  login: string;
  password: string | null;
  isBot: boolean;
}
