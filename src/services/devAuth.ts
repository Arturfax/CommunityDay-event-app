import { DEMO_USERS } from '../data/demoData';
import type { User } from '../types';

export const DEV_LOGIN_EMAIL = 'dev@communityday.local';
export const DEV_LOGIN_PASSWORD = '12345678';
export const DEV_ADMIN_EMAIL = 'admin@communityday.local';
export const DEV_ADMIN_PASSWORD = '12345678';

const DEFAULT_DEV_USER_INDEX = 1;

function getDefaultDevUser(): User {
  const user = DEMO_USERS[DEFAULT_DEV_USER_INDEX];

  if (!user) {
    throw new Error('Default demo user is not configured.');
  }

  return {
    ...user,
    updatedAt: new Date(),
  };
}

function getDefaultAdminUser(): User {
  return {
    uid: 'demo-admin-1',
    firstName: 'Admin',
    lastName: 'Demo',
    email: DEV_ADMIN_EMAIL,
    countryCode: 'RS',
    countryName: 'Serbia',
    company: 'CommunityDay',
    position: 'Event Administrator',
    linkedinUrl: '',
    profileImageUrl: '',
    role: 'admin',
    interests: ['Event Operations', 'Agenda Management', 'Community'],
    allergies: [],
    foodPreferences: ['No special requirements'],
    foodNotes: '',
    acceptingConnections: false,
    fcmToken: '',
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

export function isDevLogin(email: string, password: string): boolean {
  const normalizedEmail = email.trim().toLowerCase();

  return (
    (normalizedEmail === DEV_LOGIN_EMAIL && password === DEV_LOGIN_PASSWORD) ||
    (normalizedEmail === DEV_ADMIN_EMAIL && password === DEV_ADMIN_PASSWORD)
  );
}

export function createDevSessionUser(email?: string): User {
  const normalizedEmail = email?.trim().toLowerCase();

  if (normalizedEmail === DEV_ADMIN_EMAIL) {
    return getDefaultAdminUser();
  }

  return getDefaultDevUser();
}
