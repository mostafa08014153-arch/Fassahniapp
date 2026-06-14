/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum PlaceCategory {
  CAFES = "كافيهات",
  WORKSPACES = "Workspaces",
  RESTAURANTS = "مطاعم",
  OPEN_PLACES = "أماكن مفتوحة",
  ON_THE_ROAD = "على الطريق"
}

export enum BudgetRange {
  ECONOMIC = "economic",  // $, 50-150 EGP
  MODERATE = "moderate",  // $$, 150-450 EGP
  PREMIUM = "premium"     // $$$, 450+ EGP
}

export interface PlaceAttributes {
  parkingAvailable: boolean;
  familyFriendly: boolean;
  suitableForWork: boolean;
  smokingArea: boolean;
  nonSmokingArea: boolean;
  wifiAvailable: boolean;
  outdoorSeating: boolean;
  petFriendly: boolean;
  deliveryAvailable: boolean;
}

export interface Review {
  id: string;
  authorName: string;
  authorAvatar?: string;
  rating: number; // 1 to 5
  text: string;
  date: string;
  likesCount: number;
  likedByList: string[]; // List of user IDs who liked it
  photos?: string[];
  isReported?: boolean;
}

export interface Place {
  id: string;
  name: string;
  nameEn: string;
  category: PlaceCategory;
  governorate: string;
  governorateEn: string;
  area: string;
  areaEn: string;
  rating: number;
  googleMapsUrl: string;
  description: string;
  descriptionEn: string;
  address: string;
  addressEn: string;
  openingHours: string;
  openingHoursEn: string;
  contactNumber: string;
  coverImage: string;
  images: string[];
  priceRange: BudgetRange;
  attributes: PlaceAttributes;
  reviews: Review[];
  isFeatured?: boolean;
  isSponsored?: boolean;
  authorId?: string;
  approved?: boolean;
  likesCount?: number;
  likedByList?: string[];
}

export interface UserProfile {
  uid: string;
  username: string;
  email: string;
  profilePic: string;
  bio: string;
  savedPlaceIds: string[];
  contributionsCount: number;
  likesReceived: number;
  customLists: {
    id: string;
    name: string;
    nameEn: string;
    icon: string;
    savedPlaceIds: string[];
  }[];
}

export interface OutingGeneratorInput {
  budget: BudgetRange | "any";
  area: string | "any";
  category: PlaceCategory | "any";
  companionType: "solo" | "friends" | "family" | "any";
  indoorOutdoor: "indoor" | "outdoor" | "any";
  prompt?: string;
}

export interface OutingResult {
  name: string;
  description: string;
  itinerary: string[];
  tips: string;
  estimatedCost: string;
}
