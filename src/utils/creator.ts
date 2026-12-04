import type { User } from 'firebase/auth';

export const CREATOR_EMAIL = 'trexblock51@gmail.com';
export const CREATOR_BANNER_GIF_URL =
  '/assets/aistudio/95381443-6975-4642-8C87-7D5ACA0E6609_35e4d850.gif';
export const DEFAULT_PUBLIC_USER_AVATAR_URL =
  '/assets/aistudio/IMG_4912_a41df7ea.jpeg';

/**
 * Visual-only check used strictly for presenting the creator's animated
 * profile effects in the UI. Never grants elevated database permissions.
 */
export function isCreatorAccount(user: User | null | undefined): boolean {
  if (!user || !user.emailVerified || !user.email) return false;
  return user.email.trim().toLowerCase() === CREATOR_EMAIL;
}
