/**
 * Centralized constants for TourFlow.
 */

export const APP_NAME = "TourFlow";
export const APP_TAGLINE = "Create Stunning 3D Virtual Tours in Minutes";
export const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL ?? "https://tourflow.app";

export const STORAGE_BUCKET =
  process.env.NEXT_PUBLIC_STORAGE_BUCKET ?? "tours";

export const UPLOAD_LIMITS = {
  maxBytes: 500 * 1024 * 1024, // 500 MB
  acceptedVideoTypes: [".mp4", ".mov", ".avi", ".webm"],
  acceptedImageTypes: [".jpg", ".jpeg", ".png"],
  acceptedMimeTypes: {
    "video/*": [".mp4", ".mov", ".avi", ".webm"],
    "image/*": [".jpg", ".jpeg", ".png"],
  },
} as const;

export const PLANS = [
  {
    id: "free",
    name: "Starter",
    price: 0,
    priceLabel: "Free",
    description: "Perfect for trying TourFlow.",
    cta: "Start free",
    highlight: false,
    features: [
      "3 tours per month",
      "1 GB storage",
      "Watermarked viewer",
      "Public share link",
      "Community support",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    price: 999,
    priceLabel: "₹999",
    description: "For professional agents and creators.",
    cta: "Upgrade to Pro",
    highlight: true,
    features: [
      "Unlimited tours",
      "10 GB storage",
      "No watermark",
      "AI room labeling & staging",
      "Hotspots & branding",
      "Priority email support",
    ],
  },
  {
    id: "agency",
    name: "Agency",
    price: 2999,
    priceLabel: "₹2,999",
    description: "Built for teams and brokerages.",
    cta: "Contact sales",
    highlight: false,
    features: [
      "Everything in Pro",
      "100 GB storage",
      "White-label & custom domain",
      "Team seats (up to 10)",
      "API access",
      "Dedicated success manager",
    ],
  },
] as const;

export const TOUR_STATUSES = ["processing", "ready", "error"] as const;
export const TOUR_VISIBILITIES = ["public", "private", "password"] as const;

export const NAV_LINKS = [
  { href: "/#features", label: "Features" },
  { href: "/pricing", label: "Pricing" },
  { href: "/#demo", label: "Demo" },
  { href: "/#testimonials", label: "Customers" },
] as const;
