export const AVATAR_COLORS = [
  { bg: 'var(--avatar-blue-bg)', text: 'var(--avatar-blue-text)' },
  { bg: 'var(--avatar-teal-bg)', text: 'var(--avatar-teal-text)' },
  { bg: 'var(--avatar-rose-bg)', text: 'var(--avatar-rose-text)' },
  { bg: 'var(--avatar-gold-bg)', text: 'var(--avatar-gold-text)' },
  { bg: 'var(--avatar-purple-bg)', text: 'var(--avatar-purple-text)' },
];

export function getAvatarColor(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}
