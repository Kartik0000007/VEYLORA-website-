import type { AdminUser } from '@veylora/shared';

export function displayName(user: AdminUser | null): string {
  if (!user) return 'Curator';
  return user.username;
}

export function roleLabel(user: AdminUser | null): string {
  if (!user?.role) return 'Admin';
  return String(user.role).charAt(0).toUpperCase() + String(user.role).slice(1);
}
