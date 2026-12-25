const PALETTE: Array<{ bg: string; fg: string }> = [
  { bg: "#570115", fg: "#ffffff" },
  { bg: "#efb3bf", fg: "#3d000e" },
  { bg: "#b23853", fg: "#ffffff" },
  { bg: "#f8d8de", fg: "#3d000e" },
  { bg: "#7d1029", fg: "#ffffff" },
  { bg: "#d98a9b", fg: "#3d000e" },
];

export function avatarColors(userId: string): { bg: string; fg: string } {
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = (hash * 31 + userId.charCodeAt(i)) >>> 0;
  }
  return PALETTE[hash % PALETTE.length];
}
