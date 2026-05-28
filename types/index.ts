/**
 * Shared TypeScript types for TourFlow.
 */

export type Plan = "free" | "pro" | "agency";
export type TourStatus = "processing" | "ready" | "error";
export type TourVisibility = "public" | "private" | "password";
export type HotspotType = "info" | "link" | "video" | "image";
export type DeviceType = "mobile" | "desktop" | "tablet";

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  plan: Plan;
  storage_used: number;
  storage_limit: number;
  tours_count: number;
  created_at: string;
  updated_at: string;
}

export interface Tour {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  slug: string;
  splat_url: string;
  thumbnail_url: string | null;
  status: TourStatus;
  visibility: TourVisibility;
  password_hash: string | null;
  view_count: number;
  metadata: Record<string, unknown>;
  processing_progress: number;
  error_message: string | null;
  created_at: string;
  updated_at: string;
}

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface Room {
  id: string;
  tour_id: string;
  name: string;
  description: string | null;
  position: Vec3 | null;
  rotation: Vec3 | null;
  thumbnail_url: string | null;
  order_index: number;
  created_at: string;
}

export interface Hotspot {
  id: string;
  tour_id: string;
  room_id: string | null;
  title: string | null;
  description: string | null;
  position: Vec3;
  type: HotspotType;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface AnalyticsEvent {
  id: string;
  tour_id: string;
  event_type: "view" | "click" | "share" | "lead";
  user_agent: string | null;
  ip_address: string | null;
  country: string | null;
  city: string | null;
  device_type: DeviceType | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

/** Wizard step definitions. */
export type WizardStep = "upload" | "processing" | "customize" | "preview";
