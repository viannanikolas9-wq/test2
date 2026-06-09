export const user = {
  username: "",
  avatarUrl: "",
};

export const APP_NAME = "Instagram";

export function proxiedAvatar(url: string): string {
  if (!url) return "";
  if (url.startsWith("data:") || url.startsWith("/")) return url;
  return `/api/avatar?url=${encodeURIComponent(url)}`;
}
