import { ogImage, ogSize } from "@/components/media/og";
import { profile } from "@/content/profile";

export const alt = `${profile.name}: ${profile.positioning.text}`;
export const size = ogSize;
export const contentType = "image/png";

export default async function Image() {
  return ogImage({
    eyebrow: profile.location.text,
    title: profile.name,
    body: profile.positioning.text,
  });
}
