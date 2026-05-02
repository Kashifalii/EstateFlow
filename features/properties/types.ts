export type PropertyType =
  | "apartment"
  | "house"
  | "villa"
  | "commercial"
  | "plot";

export type PropertyStatus = "draft" | "published" | "archived";

export type Property = {
  id: string;
  agent_id: string;
  title: string;
  description: string | null;
  price: number;
  currency: string;
  type: PropertyType;
  bedrooms: number | null;
  bathrooms: number | null;
  area_sqft: number | null;
  address_line1: string | null;
  city: string;
  country: string;
  lat: number | null;
  lng: number | null;
  status: PropertyStatus;
  created_at: string;
  updated_at: string;
};

export type PropertyImage = {
  id: string;
  property_id: string;
  path: string;
  is_cover: boolean;
  created_at: string;
};

export type PropertyListItem = Property & {
  cover_image_path: string | null;
};

