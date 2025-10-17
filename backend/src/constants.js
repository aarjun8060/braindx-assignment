export const DB_NAME = "braindx";

export const USER_TYPES = {
  User: 1,
  ADMIN: 2,
  MANAGER: 3,
};

export const PLATFORM = {
  USERAPP: 1,
  ADMIN: 2,
  MANAGER: 3,
};

export let LOGIN_ACCESS = {
  [USER_TYPES.User]: [PLATFORM.USERAPP],
  [USER_TYPES.ADMIN]: [PLATFORM.USERAPP, PLATFORM.ADMIN],
  [USER_TYPES.MANAGER]: [PLATFORM.MANAGER],
};

// Auth Constants
export const MAX_LOGIN_RETRY_LIMIT = 5;
export const LOGIN_REACTIVE_TIME = 2;

export const JWT = {
  USERAPP_SECRET: "myjwtuserappsecret",
  EXPIRES_IN: 10000,
};

const ROOT_KEY = "@brainydx";
export const LS_KEY = {
  auth_token: `${ROOT_KEY}:auth`,
  user_type: `${ROOT_KEY}:type`,
};
