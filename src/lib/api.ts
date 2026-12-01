import type {
  AuthenticationResponseJSON,
  PublicKeyCredentialCreationOptionsJSON,
  PublicKeyCredentialRequestOptionsJSON,
  RegistrationResponseJSON,
} from "@simplewebauthn/browser";

import { mapWithConcurrency } from "./concurrency";
import { BEACONS_ENABLED } from "./flags";

export interface TokenPair {
  token: string;
  exp: number;
}

export interface AuthTokenBundle {
  k_guid: string;
  access_token: TokenPair;
  refresh_token: TokenPair;
}

export interface AccessClaims {
  admin: boolean;
  school_admin?: boolean;
  // Enforcement officer at one or more schools: uses the parking
  // enforcement app, never this dashboard.
  enforcement_officer?: boolean;
  user_uuid: string;
  app_id?: string;
  school_id?: string;
  created: number;
  expires: number;
  env: string;
  tok: number;
}

export interface AdminSession {
  authAppId: string;
  tokens: AuthTokenBundle;
  claims: AccessClaims;
  user?: NebulaUser;
}

export type AuditOutcome = "success" | "failure" | "blocked";
export type AuditSeverity = "info" | "warning" | "high";
export interface DashboardAuditEvent {
  event_uuid: string;
  occurred_at: string;
  app_id: string;
  school_id?: string;
  actor_user_uuid?: string;
  // user, service, or anonymous; and the role the request was authorized
  // under (juise_admin, school_admin, enforcement_officer, rider, user).
  actor_type?: string;
  actor_role?: string;
  // Looked up when the log is read.
  actor_name?: string;
  actor_email?: string;
  action: string;
  resource_type?: string;
  resource_id?: string;
  outcome: AuditOutcome;
  severity: AuditSeverity;
  http_status?: number;
  source_ip?: string;
  user_agent?: string;
  source_service: string;
  correlation_id?: string;
  metadata: Record<string, unknown>;
}
export interface DashboardAuditPage {
  events: DashboardAuditEvent[];
  next_cursor?: string;
}
export interface DashboardAuditFilters {
  action?: string;
  // An action prefix, e.g. "auth." or "dashboard.parking_incident_reports".
  category?: string;
  outcome?: AuditOutcome | "";
  severity?: AuditSeverity | "";
  actor_user_uuid?: string;
  resource_type?: string;
  resource_id?: string;
  source_ip?: string;
  source_service?: string;
  // RFC 3339 times or YYYY-MM-DD dates (a "to" date covers that whole day).
  from?: string;
  to?: string;
  // Free text across action, ids, IP, user agent, actor and metadata.
  q?: string;
  sort?: "asc" | "desc";
  cursor?: string;
  limit?: number;
}
export interface DashboardAuditActionCount {
  action: string;
  count: number;
}

export interface UserMediaAsset {
  media_uuid: string;
  user_uuid: string;
  app_id: string;
  entity_type: string;
  entity_uuid: string;
  slot: string;
  object_key: string;
  content_type: string;
  size: number;
  storage_provider: string;
  active: boolean;
  created_at: number;
  updated_at: number;
}

export interface SchoolTerm {
  term_uuid: string;
  app_id: string;
  school_id: string;
  name: string;
  start_date: string;
  end_date: string;
  active: boolean;
  created_at: number;
  updated_at: number;
}

export interface SchoolPOI {
  poi_uuid: string;
  app_id: string;
  school_id: string;
  title: string;
  description: string;
  lat: number;
  lng: number;
  radius_meters: number;
  bonus_points: number;
  active: boolean;
  created_at: number;
  updated_at: number;
}

export interface SchoolZonePoint {
  lat: number;
  lng: number;
}

export interface SchoolZonePunishmentRule {
  min_count: number;
  max_count?: number | null;
  points_lost: number;
  notify_student: boolean;
  dashboard_review_required: boolean;
  punishment_action: "warning" | "points" | "admin_review" | string;
}

export interface SchoolZonePunishmentPolicy {
  rules: SchoolZonePunishmentRule[];
}

export interface SchoolZone {
  zone_uuid: string;
  app_id: string;
  school_id: string;
  title: string;
  description: string;
  zone_type: "no_go" | "speed_limit";
  speed_limit_mph?: number | null;
  polygon: SchoolZonePoint[];
  punishment_policy?: SchoolZonePunishmentPolicy | null;
  active: boolean;
  created_at: number;
  updated_at: number;
}

export type SchoolChallengeType = "route_metric" | "scavenger_hunt";

export interface SchoolChallengeCheckpoint {
  checkpoint_uuid: string;
  challenge_uuid: string;
  app_id: string;
  school_id: string;
  title: string;
  description: string;
  clue: string;
  image_url: string;
  latitude: number;
  longitude: number;
  radius_meters: number;
  prize_points: number;
  sort_order: number;
  active: boolean;
  metadata?: Record<string, unknown>;
  created_at: number;
  updated_at: number;
}

export interface SchoolChallengeCheckpointWriteInput {
  checkpoint_uuid?: string;
  title: string;
  description: string;
  clue: string;
  image_url: string;
  latitude: number;
  longitude: number;
  radius_meters: number;
  prize_points: number;
  sort_order: number;
  active?: boolean;
  metadata?: Record<string, unknown>;
}

export interface SchoolChallenge {
  challenge_uuid: string;
  app_id: string;
  school_id: string;
  challenge_type?: SchoolChallengeType;
  audience_type: "user" | "campaign_group";
  title: string;
  description: string;
  image_url: string;
  metric_type: "distance_miles" | "points";
  target_value: number;
  game_config?: Record<string, unknown>;
  checkpoints?: SchoolChallengeCheckpoint[];
  start_time: number;
  end_time: number;
  active: boolean;
  // Shared across every occurrence created by one "repeat for N weeks"
  // submission; absent/empty for a challenge created on its own (including
  // everything created before this existed).
  series_uuid?: string;
  created_at: number;
  updated_at: number;
}

export interface SchoolChallengeWriteInput {
  challenge_type?: SchoolChallengeType;
  audience_type: "user" | "campaign_group";
  title: string;
  description: string;
  image_url: string;
  metric_type: "distance_miles" | "points";
  target_value: number;
  game_config?: Record<string, unknown>;
  checkpoints?: SchoolChallengeCheckpointWriteInput[];
  start_time: number;
  end_time: number;
  active?: boolean;
  repeat?: {
    interval_value: number;
    interval_unit: "days" | "weeks";
    count: number;
  };
  // Update-only: when true and the challenge being edited belongs to a
  // series, applies the edit to every active occurrence in that series
  // instead of just this one. No-op on create, and no-op (falls back to a
  // single-challenge update) when the challenge has no series.
  apply_to_series?: boolean;
}

export interface SchoolChallengeCreateResponse {
  challenge: SchoolChallenge;
  repeated_challenges: SchoolChallenge[];
}

export interface SchoolChallengeUpdateResponse {
  challenge: SchoolChallenge;
  series_challenges?: SchoolChallenge[];
}

/** Normalized shape updateSchoolChallenge() always returns, regardless of
 * whether the server replied with a bare challenge or the series wrapper. */
export interface SchoolChallengeUpdateResult {
  challenge: SchoolChallenge;
  seriesChallenges?: SchoolChallenge[];
}

export interface SchoolChallengeImageUploadResponse {
  object_key: string;
  public_url: string;
  content_type: string;
  size: number;
}

export interface UserEntityMediaUploadInitResponse {
  object_key: string;
  put_url: string;
  content_type: string;
  public_url?: string;
  expires_in: number;
}

export interface UploadedEntityMedia {
  media: {
    media_uuid: string;
    entity_type: string;
    entity_uuid: string;
    slot: string;
    object_key: string;
    content_type: string;
    size: number;
    storage_provider: string;
    created_at: number;
    updated_at: number;
    get_url: string;
    public_url?: string;
  };
  expires_in: number;
  public_url?: string;
}

export interface SchoolChallengeParticipation {
  participation_uuid: string;
  challenge_uuid: string;
  app_id: string;
  school_id: string;
  user_uuid: string;
  membership_uuid: string;
  joined_at: number;
  left_at?: number | null;
  active: boolean;
  created_at: number;
  updated_at: number;
}

export interface SchoolChallengeParticipantProgress {
  participation_uuid: string;
  challenge_uuid: string;
  participant_type?: "user" | "campaign_group";
  user_uuid: string;
  membership_uuid: string;
  campaign_group_uuid?: string;
  campaign_group_name?: string;
  campaign_group_image_url?: string;
  owner_user_uuid?: string;
  member_count?: number;
  student_id: string;
  first_name: string;
  last_name: string;
  email: string;
  username: string;
  joined_at: number;
  left_at?: number | null;
  active: boolean;
  metric_type: "distance_miles" | "points";
  target_value: number;
  progress_value: number;
  completion_percent: number;
  completed: boolean;
  total_sessions: number;
  checkpoint_count?: number;
  visited_checkpoint_count?: number;
  game_points_awarded?: number;
  last_activity_at?: number | null;
}

export interface SchoolColorScheme {
  primary?: string;
  secondary?: string;
  accent?: string;
  background?: string;
  text?: string;
}

export interface School {
  school_id: string;
  app_id: string;
  name: string;
  title: string;
  logo_url: string;
  default_campus_id: string;
  color_scheme: SchoolColorScheme;
  terms: SchoolTerm[];
  metadata?: Record<string, unknown>;
  active: boolean;
  created_at: number;
  updated_at: number;
}

export interface SchoolEmailInvite {
  invite_uuid: string;
  app_id: string;
  school_id: string;
  campus_id?: string;
  email: string;
  inviter_user_uuid: string;
  status: "pending" | "accepted" | "expired" | "revoked";
  invited_at: number;
  expires_at?: number;
  responded_at?: number;
  redeemed_user_uuid?: string;
  created_at: number;
  updated_at: number;
}

export interface SchoolEmailInviteWriteInput {
  email: string;
  campus_id?: string;
}

export interface SchoolWriteInput {
  name: string;
  title: string;
  logo_url: string;
  default_campus_id: string;
  color_scheme: SchoolColorScheme;
  metadata: Record<string, unknown>;
  active?: boolean;
}

export interface SchoolTermWriteInput {
  term_uuid?: string;
  name: string;
  start_date: string;
  end_date: string;
}

export interface SchoolPOIWriteInput {
  poi_uuid?: string;
  title: string;
  description: string;
  lat: number;
  lng: number;
  radius_meters: number;
  bonus_points: number;
}

export interface SchoolZoneWriteInput {
  zone_uuid?: string;
  title: string;
  description: string;
  zone_type: "no_go" | "speed_limit";
  speed_limit_mph?: number | null;
  polygon: SchoolZonePoint[];
  punishment_policy?: SchoolZonePunishmentPolicy;
}

export interface UserSchoolChallengeProgress {
  challenge: SchoolChallenge;
  participation?: SchoolChallengeParticipation | null;
  progress_value: number;
  completion_percent: number;
  completed: boolean;
  total_sessions: number;
  checkpoint_count?: number;
  visited_checkpoint_count?: number;
  game_points_awarded?: number;
  last_activity_at?: number | null;
}

export interface PackLocationInput {
  lat: number;
  lng: number;
}

export interface PackSchoolOwnerInput {
  app_id: string;
  school_id: string;
  campus_id?: string;
}

export interface PackQrCode {
  qr_code_uuid: string;
  pack_uuid: string;
  bucket_key: string;
  path_do_spaces: string;
  type: string;
  updated: number;
  active: boolean;
}

export interface PackSpotQrCode {
  qr_code_uuid: string;
  spot_uuid: string;
  bucket_key: string;
  path_do_spaces: string;
  type: string;
  updated: number;
  active: boolean;
}

export interface PackSpot {
  spot_uuid: string;
  pack_uuid: string;
  spot_number: number;
  qr_code?: PackSpotQrCode;
  active: boolean;
  updated: number;
}

export interface PackPhoto {
  photo_uuid: string;
  pack_uuid: string;
  bucket_key: string;
  path_do_spaces: string;
  updated: number;
  active: boolean;
}

export interface Pack {
  pack_uuid: string;
  name: string;
  description: string;
  active: boolean;
  updated: number;
  spot_count: number;
  location?: PackLocationInput;
  school_owner?: PackSchoolOwnerInput;
  photo?: PackPhoto;
  qr_code?: PackQrCode;
  spots: PackSpot[];
}

export interface PackCreateForSchoolInput {
  name?: string;
  description?: string;
  number_of_spots: number;
  location: PackLocationInput;
  school_owner: PackSchoolOwnerInput;
}

export interface PackUpdateInput {
  name?: string;
  description?: string;
  location?: PackLocationInput;
  active?: boolean;
}

export interface PackSpotReservation {
  reservation_uuid: string;
  spot_uuid: string;
  pack_uuid: string;
  user_uuid: string;
  start_time: number;
  end_time: number;
  status: string;
  reservation_kind: string;
  membership_uuid?: string;
  term_uuid?: string;
  term_name: string;
  approved_by?: string;
  approved_at?: number;
  student_confirmed_at?: number;
  student_confirmation_qr_code_uuid?: string;
  spot_number?: number;
  pack_name?: string;
  updated: number;
  active: boolean;
}

export interface NebulaUser {
  k_guid: string;
  app_id?: string;
  first_name: string;
  last_name: string;
  email: string;
  username: string;
  phone?: string | null;
  is_admin: boolean;
  updated: number;
}

export interface UserSchoolMembershipTerm {
  term_uuid: string;
  membership_uuid: string;
  name: string;
  start_date: string;
  end_date: string;
  active: boolean;
  created_at: number;
  updated_at: number;
}

export interface UserSchoolMembership {
  membership_uuid: string;
  user_uuid: string;
  app_id: string;
  school_id: string;
  campus_id: string;
  student_id: string;
  status: string;
  active: boolean;
  created_at: number;
  updated_at: number;
  terms: UserSchoolMembershipTerm[];
  photo?: UserMediaAsset;
  front_photo?: UserMediaAsset;
  back_photo?: UserMediaAsset;
}

export interface RegisteredDevice {
  registered_device_uuid: string;
  user_uuid: string;
  app_id: string;
  membership_uuid?: string | null;
  device_type: string;
  powertrain_type: string;
  make: string;
  model: string;
  nickname: string;
  serial_number: string;
  color: string;
  metadata?: Record<string, unknown>;
  active: boolean;
  registration_status?: string;
  payment_status?: string;
  review_note?: string;
  reviewed_by_user_uuid?: string | null;
  reviewed_at?: number | null;
  registration_fee_amount_cents?: number | null;
  registration_fee_rule_uuid?: string | null;
  registration_fee_source?: string;
  registration_payment_requested_at?: number | null;
  registration_payment_collected_at?: number | null;
  registration_payment_transaction_id?: string | null;
  registration_payment_error?: string;
  qr_unlocked_at?: number | null;
  // The vehicle's active pre-printed parking pass, if any.
  parking_pass?: ParkingPassSummary | null;
  created_at: number;
  updated_at: number;
}

export interface RegisteredDeviceBeaconInfo {
  beacon_mac: string;
  beacon_mac_normalized: string;
  beacon_mac_address: string;
  frame_types: string[];
  verification_source?: string;
  observed_device_id?: string;
  observed_name?: string;
  observed_rssi?: number | null;
  observed_at?: number | null;
}

export interface SchoolRegisteredDeviceBeaconLocation {
  managed_app_id: string;
  school_id: string;
  registered_device_uuid: string;
  owner_user_uuid: string;
  membership_uuid?: string | null;
  device: RegisteredDevice;
  device_label?: string;
  owner_display_name?: string;
  beacon_mac: string;
  beacon_mac_normalized: string;
  latitude?: number | null;
  longitude?: number | null;
  radius_meters?: number | null;
  observed_at?: number | null;
  sighting_count: number;
  estimate_method?: string;
  used_observer_count?: number;
  best_accuracy_sighting_uuid?: string;
  latest_sighting_uuid?: string;
  rssi?: number | null;
  stale: boolean;
}

export interface RegisteredDeviceReviewEntry {
  managed_app_id: string;
  school_id: string;
  device: RegisteredDevice;
  device_media: UserMediaAsset[];
  student: {
    user: NebulaUser;
    membership?: UserSchoolMembership | null;
    profile_image_object_key?: string;
  };
}

export interface RegisteredDeviceFeeRule {
  fee_rule_uuid: string;
  app_id: string;
  school_id: string;
  device_type?: string | null;
  powertrain_type?: string | null;
  amount_cents: number;
  label: string;
  active: boolean;
  created_at: number;
  updated_at: number;
}

export interface RegisteredDeviceFeeRuleInput {
  device_type?: string | null;
  powertrain_type?: string | null;
  amount_cents: number;
  label: string;
  active?: boolean;
}

export interface RegisteredDeviceApprovalInput {
  fee_mode: "matched" | "manual" | "waive";
  amount_cents?: number | null;
  note?: string;
}

function apiRecord(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return {};
  }
  return value as Record<string, unknown>;
}

function apiString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function apiNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function normalizeBeaconMacForDisplay(value: string): string {
  const normalized = value.replace(/[^0-9a-f]/gi, "").toUpperCase();
  return normalized.length === 12 ? normalized : "";
}

function formatNormalizedBeaconMac(value: string): string {
  const normalized = normalizeBeaconMacForDisplay(value);
  return normalized ? normalized.match(/.{1,2}/g)!.join(":") : value.trim();
}

function beaconFrameTypes(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.map((item) => apiString(item)).filter(Boolean);
}

export function getRegisteredDeviceBeaconInfo(
  device: RegisteredDevice,
): RegisteredDeviceBeaconInfo | null {
  const metadata = apiRecord(device.metadata);
  const sections = [
    metadata,
    apiRecord(metadata.juise_beacon),
    apiRecord(metadata.beacon),
    apiRecord(metadata.tag),
  ];

  for (const section of sections) {
    const rawMac =
      apiString(section.beacon_mac) ||
      apiString(section.beacon_mac_address) ||
      apiString(section.beacon_mac_normalized) ||
      apiString(section.m2_mac) ||
      apiString(section.m2_mac_address) ||
      apiString(section.tag_mac) ||
      apiString(section.tag_mac_address) ||
      apiString(section.ble_mac) ||
      apiString(section.ble_address) ||
      apiString(section.mac) ||
      apiString(section.mac_address);
    const normalized =
      normalizeBeaconMacForDisplay(apiString(section.beacon_mac_normalized)) ||
      normalizeBeaconMacForDisplay(rawMac);
    if (!normalized) {
      continue;
    }
    return {
      beacon_mac: formatNormalizedBeaconMac(normalized),
      beacon_mac_normalized: normalized,
      beacon_mac_address: formatNormalizedBeaconMac(rawMac || normalized),
      frame_types: beaconFrameTypes(section.frame_types),
      verification_source: apiString(section.verification_source) || undefined,
      observed_device_id: apiString(section.observed_device_id) || undefined,
      observed_name: apiString(section.observed_name) || undefined,
      observed_rssi: apiNumber(section.observed_rssi),
      observed_at: apiNumber(section.observed_at),
    };
  }

  return null;
}

export interface StudentProfileBundle {
  user: NebulaUser;
  memberships: UserSchoolMembership[];
  devices: RegisteredDevice[];
}

export interface StudentPublicUserSummary {
  user_uuid: string;
  first_name: string;
  last_name: string;
  email: string;
  username: string;
  school_id: string;
  campus_id: string;
  student_id: string;
  profile_image_url?: string | null;
  is_friend: boolean;
  is_pending: boolean;
  requested_by?: string;
}

export interface StudentPublicProfile {
  user: StudentPublicUserSummary;
  total_point_count: number;
  active_challenges: unknown[];
  posts: unknown[];
}

export interface StudentRouteHistoryVisitedPOI {
  poi_uuid: string;
  school_id: string;
  title: string;
  description: string;
  lat: number;
  lng: number;
  radius_meters?: number | null;
  bonus_points: number;
  visited_at: number;
  confidence_percent?: number | null;
}

export interface StudentRouteHistoryPenaltyEvent {
  zone_uuid: string;
  school_id: string;
  term_uuid?: string | null;
  title: string;
  description: string;
  zone_type: "no_go" | "speed_limit" | string;
  reason: string;
  lat: number;
  lng: number;
  speed_limit_mph?: number | null;
  max_speed_mps?: number | null;
  duration_ms: number;
  points_lost: number;
  occurred_at: number;
  violation_count?: number | null;
  punishment_action?: "warning" | "points" | "admin_review" | string | null;
  notify_student?: boolean | null;
  dashboard_review_required?: boolean | null;
  confidence_percent?: number | null;
  evidence_point_count?: number | null;
}

export interface StudentRouteHistoryPoint {
  id: string;
  latitude: number;
  longitude: number;
  speed_mps?: number | null;
  altitude?: number | null;
  accuracy?: number | null;
  heading?: number | null;
  timestamp: number;
}

export interface StudentRouteHistorySession {
  session_id: string;
  user_uuid: string;
  app_id: string;
  school_id: string;
  tracking_source: string;
  trip_mode: string;
  started_at: number;
  ended_at?: number | null;
  distance_meters: number;
  duration_seconds: number;
  top_speed_mps: number;
  average_speed_mps: number;
  bonus_points: number;
  penalty_points: number;
  shared_to_friends: boolean;
  visited_pois: StudentRouteHistoryVisitedPOI[];
  penalty_events: StudentRouteHistoryPenaltyEvent[];
  school_zones?: SchoolZone[];
  points: StudentRouteHistoryPoint[];
  created_at: number;
  updated_at: number;
}

interface RouteHistorySummary {
  total_sessions: number;
  total_distance_meters: number;
  total_duration_seconds: number;
  total_bonus_points: number;
  total_penalty_points: number;
  total_point_count: number;
}

export interface RouteHistoryPenaltyReview {
  review_uuid: string;
  event_uuid: string;
  app_id: string;
  school_id: string;
  user_uuid: string;
  session_id: string;
  zone_uuid: string;
  term_uuid?: string | null;
  violation_count: number;
  punishment_action: "warning" | "points" | "admin_review" | string;
  points_lost: number;
  reason: string;
  occurred_at: number;
  status: "open" | "resolved" | "dismissed" | string;
  notes: string;
  reviewed_by_user_uuid?: string | null;
  reviewed_at?: number | null;
  metadata?: Record<string, unknown> | null;
  created_at: number;
  updated_at: number;
}

export interface RouteHistoryPenaltyReviewUpdateInput {
  status: "open" | "resolved" | "dismissed";
  notes?: string;
}

export interface SchoolIncomeCategoryTotal {
  key: string;
  label: string;
  amount_cents: number;
}

export interface SchoolIncomeWindow {
  total_cents: number;
  categories: SchoolIncomeCategoryTotal[];
}

export interface SchoolIncomeSummary {
  app_id: string;
  school_id: string;
  currency: string;
  generated_at: number;
  windows: {
    today: SchoolIncomeWindow;
    past_week: SchoolIncomeWindow;
    lifetime: SchoolIncomeWindow;
    pending: SchoolIncomeWindow;
  };
}

const sharedManagedAppIds = ["juise-admin-app", "juise-customer-app"] as const;

function buildManagedAppCandidates(managedAppId: string): string[] {
  return Array.from(
    new Set(
      [managedAppId.trim(), ...sharedManagedAppIds].filter(
        (value): value is string => value !== "",
      ),
    ),
  );
}

function dedupeMediaAssets(
  assets: UserMediaAsset[],
  appPriority: Map<string, number>,
): UserMediaAsset[] {
  return [...assets]
    .sort((left, right) => {
      const leftPriority = appPriority.get(left.app_id?.trim() ?? "") ?? 99;
      const rightPriority = appPriority.get(right.app_id?.trim() ?? "") ?? 99;
      if (leftPriority !== rightPriority) {
        return leftPriority - rightPriority;
      }
      if (left.updated_at !== right.updated_at) {
        return right.updated_at - left.updated_at;
      }
      return right.created_at - left.created_at;
    })
    .filter((asset, index, source) => {
      const key =
        asset.media_uuid?.trim() ||
        `${asset.object_key?.trim() ?? ""}|${asset.entity_type}|${asset.entity_uuid}|${asset.slot}`;
      return (
        key !== "" &&
        source.findIndex((candidate) => {
          const candidateKey =
            candidate.media_uuid?.trim() ||
            `${candidate.object_key?.trim() ?? ""}|${candidate.entity_type}|${candidate.entity_uuid}|${candidate.slot}`;
          return candidateKey === key;
        }) === index
      );
    });
}

function dedupeRegisteredDevices(
  devices: RegisteredDevice[],
  appPriority: Map<string, number>,
): RegisteredDevice[] {
  return [...devices]
    .sort((left, right) => {
      const leftPriority = appPriority.get(left.app_id?.trim() ?? "") ?? 99;
      const rightPriority = appPriority.get(right.app_id?.trim() ?? "") ?? 99;
      if (leftPriority !== rightPriority) {
        return leftPriority - rightPriority;
      }
      if (left.updated_at !== right.updated_at) {
        return right.updated_at - left.updated_at;
      }
      return right.created_at - left.created_at;
    })
    .filter((device, index, source) => {
      const key = device.registered_device_uuid?.trim() ?? "";
      return (
        key !== "" &&
        source.findIndex(
          (candidate) => candidate.registered_device_uuid?.trim() === key,
        ) === index
      );
    });
}

function pickAvatarAsset(assets: UserMediaAsset[]): UserMediaAsset | null {
  return (
    [...assets]
      .filter((asset) => asset.slot === "avatar" && asset.object_key?.trim())
      .sort((left, right) => {
        if (left.updated_at !== right.updated_at) {
          return right.updated_at - left.updated_at;
        }
        return right.created_at - left.created_at;
      })[0] ?? null
  );
}

async function resolveSignedUserProfileImageUrl(
  managedAppId: string,
  schoolId: string,
  targetUserUUID: string,
): Promise<string | null> {
  const mediaAssets = await fetchUserMediaAssets(
    managedAppId,
    targetUserUUID,
    "user_profile",
    targetUserUUID,
  ).catch(() => [] as UserMediaAsset[]);
  const avatarAsset = pickAvatarAsset(mediaAssets);
  if (!avatarAsset?.object_key) {
    return null;
  }

  const signedAvatarUrls = await signSchoolMedia(schoolId, [
    avatarAsset.object_key,
  ]).catch(() => ({}) as Record<string, string>);
  return signedAvatarUrls[avatarAsset.object_key] ?? null;
}

export interface SchoolStudentRosterEntry {
  user: NebulaUser;
  membership: UserSchoolMembership;
}

export interface MFAChallenge {
  mfa_required: true;
  enrollment_required: boolean;
  mfa_token: string;
  exp: number;
  available_methods?: MFAMethod[];
}

export interface MFAEnrollment {
  otpauth_uri: string;
  secret: string;
  recovery_codes: string[];
}

interface MFACompletedResponse {
  tokens: AuthTokenBundle;
  trusted_device_token: string;
  trusted_device_expires: number;
}

// available_methods lists what the signed-in-but-not-yet-verified user has
// enrolled ("totp", "webauthn", or both) so the client can offer a picker
// when more than one is present. Omitted (or absent) during enrollment,
// since nothing is enrolled yet.
export type MFAMethod = "totp" | "webauthn";

export interface WebAuthnCredentialSummary {
  credential_id: string;
  label: string;
  created_at: number;
  last_used_at: number | null;
}

export interface MFAMethodsSummary {
  totp_enabled: boolean;
  webauthn_credentials: WebAuthnCredentialSummary[];
}

// The backend returns go-webauthn's *protocol.CredentialCreation /
// *protocol.CredentialAssertion verbatim, which wrap the options a client
// actually needs under a "publicKey" key (mirroring the shape of the
// navigator.credentials.create({publicKey}) / .get({publicKey}) call) —
// unwrap .publicKey before handing it to @simplewebauthn/browser, which
// expects the inner options object directly.
interface WebAuthnCreationOptionsResponse {
  publicKey: PublicKeyCredentialCreationOptionsJSON;
}
interface WebAuthnRequestOptionsResponse {
  publicKey: PublicKeyCredentialRequestOptionsJSON;
}
interface WebAuthnManagementBeginResponse
  extends WebAuthnCreationOptionsResponse {
  challenge_id: string;
}

const trustedDeviceStorageKey =
  "juise-rider-admin-dashboard.mfa-trusted-device";

function readTrustedDeviceToken(): string {
  try {
    const stored = JSON.parse(
      window.localStorage.getItem(trustedDeviceStorageKey) ?? "null",
    ) as { token?: string; expires?: number } | null;
    if (
      !stored?.token ||
      !stored.expires ||
      stored.expires * 1000 <= Date.now()
    ) {
      window.localStorage.removeItem(trustedDeviceStorageKey);
      return "";
    }
    return stored.token;
  } catch {
    window.localStorage.removeItem(trustedDeviceStorageKey);
    return "";
  }
}

function saveTrustedDevice(response: MFACompletedResponse) {
  window.localStorage.setItem(
    trustedDeviceStorageKey,
    JSON.stringify({
      token: response.trusted_device_token,
      expires: response.trusted_device_expires,
    }),
  );
}

export interface SignedSchoolMediaItem {
  object_key: string;
  get_url: string;
}

type ServiceName = "auth" | "nebula" | "hubStore" | "kcaProxy";

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  authRequired?: boolean;
  appIdHeader?: string;
  retryOnUnauthorized?: boolean;
  accessToken?: string;
  // Sets the `Challenge: Bearer <token>` header global-auth-service's
  // ChallengeShieldMiddleware reads for the account-recovery flow (request
  // code -> verify code -> set new password). Distinct from `accessToken`
  // (Authorization bearer) - a challenge token proves possession of a
  // delivered/consumed recovery credential, not a signed-in session.
  challengeToken?: string;
  // A POST that doesn't change data (signing media URLs, writing an audit
  // event). Unlike other writes it leaves shared reads in place - see
  // request().
  readOnly?: boolean;
}

function normalizeBaseUrl(value: string | undefined): string {
  return (value?.trim() ?? "").replace(/\/+$/, "");
}

function resolveServiceBaseUrl(
  developmentBase: string,
  configuredBase: string | undefined,
): string {
  const normalizedConfiguredBase = normalizeBaseUrl(configuredBase);
  if (!normalizedConfiguredBase) {
    // Always use the proxy path — the Vite dev and preview servers both
    // forward these paths to the real backends via the proxy config.
    return developmentBase;
  }

  return normalizedConfiguredBase;
}

const kcaEdgeBase = resolveServiceBaseUrl(
  "https://kca-proxy-tzzr64nf2a-ul.a.run.app",
  import.meta.env.VITE_API_BASE ?? import.meta.env.VITE_KCA_PROXY_API_BASE,
);

const serviceBase: Record<ServiceName, string> = {
  auth: `${kcaEdgeBase}/api/v1/dashboard/auth`,
  nebula: `${kcaEdgeBase}/api/v1/dashboard/nebula`,
  hubStore: `${kcaEdgeBase}/api/v1/dashboard/hub-store`,
  kcaProxy: kcaEdgeBase,
};

let currentSession: AdminSession | null = null;
let sessionObserver: ((session: AdminSession | null) => void) | null = null;
// Bumped by updateSession whenever the account actually changes (a login,
// a logout, or a different account signing in) - see there and
// performRefresh. An account marker alone (see sessionIdentity) can't
// distinguish two separate logins to the SAME account: if a refresh is
// still in flight when the user logs out and immediately signs back into
// that same account, an account-only comparison sees no difference and
// treats the stale refresh as still current - letting its failure path
// clear the brand-new session, or its success path overwrite the new
// session's tokens with old ones and let the original (pre-logout)
// request retry using them.
let sessionGeneration = 0;

// An account marker, not an object reference: `session` itself gets
// replaced with a new object on every hydration (the profile-image/user
// spread in createAdminSession, or App.tsx's own re-spread when it attaches
// `user` after the fact) even when it's still the exact same login. Only
// used to detect a genuine account change for sessionGeneration above -
// comparing this directly (as an earlier version of this guard did) is not
// enough on its own, since it can't tell two logins to the same account
// apart.
function sessionIdentity(session: AdminSession | null): string | null {
  return session ? `${session.authAppId}:${session.claims.user_uuid}` : null;
}

// Shared by updateSession and setApiSession - both assign currentSession
// directly and must bump the generation counter identically. setApiSession
// deliberately doesn't call the sessionObserver (App.tsx's own effect calls
// it to mirror React's `session` state into this module on every change,
// including a logout/expiry setting it to null - routing that through the
// observer would call setSession again and re-trigger the same effect).
// But skipping the observer must NOT mean skipping the generation bump: a
// refresh already in flight has to see logout/expiry as a new generation
// either way, or its still-pending hydration can complete afterward and
// resurrect the session it belonged to.
function advanceSessionGeneration(nextSession: AdminSession | null) {
  if (sessionIdentity(nextSession) !== sessionIdentity(currentSession)) {
    sessionGeneration += 1;
  }
}
// See the 403 branch in request() below — rate-limits 403-triggered
// refresh recovery so a genuinely persistent 403 (not just a stale token)
// can't loop forever via effect-driven requests. A per-request flag that's
// cleared on ANY successful request isn't enough: if one endpoint keeps
// genuinely 403ing while unrelated requests nearby succeed, each success
// clears the flag and the failing endpoint's next 403 trips it again,
// still refreshing (and republishing the session, rerendering everything
// that depends on it) every time. A time-based cooldown bounds the rate
// regardless of what else is succeeding or failing around it.
let lastForbiddenRecoveryAt = 0;
const forbiddenRecoveryCooldownMs = 5_000;
function forbiddenRecoveryIsOnCooldown(): boolean {
  return Date.now() - lastForbiddenRecoveryAt < forbiddenRecoveryCooldownMs;
}
const tokenExpirySkewMs = 30_000;

function updateSession(session: AdminSession | null) {
  advanceSessionGeneration(session);
  currentSession = session;
  if (sessionObserver) {
    sessionObserver(session);
  }
}

function tokenExpiryToMs(exp: number): number {
  return exp > 1_000_000_000_000 ? exp : exp * 1000;
}

function isTokenExpired(token: TokenPair, skewMs = tokenExpirySkewMs): boolean {
  return tokenExpiryToMs(token.exp) <= Date.now() + skewMs;
}

async function parseResponse<T>(response: Response): Promise<T> {
  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

interface ApiErrorPayload {
  message: string;
  blocked_until?: string;
  retry_after_seconds?: number;
}

// A failed API response, with its HTTP status for callers that need to tell
// an expected denial from a real failure.
export class ApiRequestError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
  }
}

export class DashboardLoginLockedError extends Error {
  readonly blockedUntil: string;
  readonly retryAfterSeconds?: number;

  constructor(payload: ApiErrorPayload) {
    super(payload.message);
    this.name = "DashboardLoginLockedError";
    this.blockedUntil = payload.blocked_until ?? "";
    this.retryAfterSeconds = payload.retry_after_seconds;
  }
}

async function parseErrorPayload(response: Response): Promise<ApiErrorPayload> {
  const contentType = response.headers.get("content-type") ?? "";
  const text = await response.text();
  if (contentType.includes("application/json") && text.trim() !== "") {
    try {
      const payload = JSON.parse(text) as {
        message?: string;
        error?: string;
        blocked_until?: string;
        retry_after_seconds?: number;
      };
      return {
        message:
          payload.message ??
          payload.error ??
          `Request failed with status ${response.status}`,
        blocked_until: payload.blocked_until,
        retry_after_seconds: payload.retry_after_seconds,
      };
    } catch {
      // Fall through to raw text handling.
    }
  }
  return {
    message:
      text.trim() !== ""
        ? text
        : `Request failed with status ${response.status}`,
  };
}

async function parseErrorMessage(response: Response): Promise<string> {
  return (await parseErrorPayload(response)).message;
}

// Many concurrent requests can 401/403 around the same time (e.g. every
// panel on a page load hitting a stale token together). Each one calling
// refreshSession() independently races the others against the same refresh
// token, producing inconsistent results depending on which response lands
// last. Sharing one in-flight refresh across all concurrent callers makes
// the outcome deterministic.
let inFlightRefresh: Promise<AdminSession> | null = null;

function refreshSession(): Promise<AdminSession> {
  if (!inFlightRefresh) {
    inFlightRefresh = performRefresh().finally(() => {
      inFlightRefresh = null;
    });
  }
  return inFlightRefresh;
}

// Thrown by performRefresh when the account currentSession belongs to
// changed out from under it - see there. request()/requestBlob() must let
// this propagate as a genuine failure (not retry the original call with
// whatever token currentSession happens to hold now), since that token may
// belong to a different login than the one that made the original request.
class StaleSessionRefreshError extends Error {}

async function performRefresh(): Promise<AdminSession> {
  const previousSession = currentSession;
  if (!previousSession) {
    throw new Error("Login required");
  }
  const previousGeneration = sessionGeneration;

  if (isTokenExpired(previousSession.tokens.refresh_token)) {
    if (sessionGeneration === previousGeneration) {
      updateSession(null);
    }
    throw new Error("Your session has expired. Please sign in again.");
  }

  const response = await fetch(`${serviceBase.auth}/api/v1/auth/refresh`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "X-App-Id": previousSession.authAppId,
    },
    body: JSON.stringify(previousSession.tokens),
  });

  if (!response.ok) {
    const message = await parseErrorMessage(response);
    // Only clear the session this failure is actually about - see the
    // generation check below for why the session may have moved on by the
    // time this await resolves.
    if (sessionGeneration === previousGeneration) {
      updateSession(null);
    }
    throw new Error(message);
  }

  const tokens = await parseResponse<AuthTokenBundle>(response);
  const claims = await inspectAccessToken(tokens, previousSession.authAppId);

  // The session can move on to a new generation while this request was in
  // flight - an explicit logout, a session expiring, a different account
  // signing in, or even a logout immediately followed by signing back into
  // this SAME account (sessionGeneration, unlike an account-only marker,
  // treats that as a distinct generation too - see there). This refresh's
  // tokens are for whichever login previousSession was, not whatever's
  // current now, so from here on this is a stale-refresh failure, not a
  // success: silently publishing it would revive a session that was
  // deliberately ended, clobber a different account's session that has
  // since logged in, or overwrite a fresh same-account login's tokens with
  // stale ones; and letting it resolve as if it succeeded would let
  // request()/requestBlob() retry the ORIGINAL caller's request using
  // currentSession's token instead, executing it under whatever login
  // happens to be current now.
  if (sessionGeneration !== previousGeneration) {
    throw new StaleSessionRefreshError("Session changed during refresh");
  }

  const refreshedSession: AdminSession = {
    ...previousSession,
    tokens,
    claims,
  };
  updateSession(refreshedSession);

  try {
    const user = await fetchNebulaUser(claims.user_uuid, {
      accessToken: tokens.access_token.token,
      retryOnUnauthorized: false,
    });
    if (sessionGeneration !== previousGeneration) {
      throw new StaleSessionRefreshError("Session changed during refresh");
    }
    const hydratedSession: AdminSession = {
      ...refreshedSession,
      user,
    };
    updateSession(hydratedSession);
    return hydratedSession;
  } catch (error) {
    if (error instanceof StaleSessionRefreshError) {
      throw error;
    }
    // fetchNebulaUser failing is a soft failure - the refresh itself
    // already succeeded and published above, just without the profile
    // hydration.
    return refreshedSession;
  }
}

// True when the stored access token is still good for at least
// `minRemainingMs`, so a page load can reuse it instead of refreshing first
// (three sequential auth requests before anything else can load). An expired
// or revoked token still gets refreshed by request()'s 401 handling.
export function hasFreshAccessToken(
  session: AdminSession,
  minRemainingMs = 60_000,
): boolean {
  return (
    Boolean(session.tokens?.access_token?.token) &&
    Boolean(session.claims?.user_uuid) &&
    !isTokenExpired(session.tokens.access_token, minRemainingMs)
  );
}

export async function refreshDashboardSession(): Promise<AdminSession> {
  return refreshSession();
}

export function getSessionRefreshExpiryMs(session: AdminSession): number {
  return tokenExpiryToMs(session.tokens.refresh_token.exp);
}

// Identical GETs that overlap share one network call. On first load the
// App shell and the Dashboard screen ask for the same roster, violations,
// devices and reservations at the same moment; React StrictMode (dev) runs
// every mount effect twice. A read is also reused for a few seconds after it
// settles, which covers effects that fire right after one another. Any write
// (non-GET, or a request with a body) clears everything, so a screen never
// reads back data from before its own change. Errors are never reused.
// Each caller gets its own copy, so a caller sorting or mutating its result
// in place can't affect another's.
const sharedReadReuseMs = 3_000;
interface SharedRead {
  promise: Promise<unknown>;
  settledAt: number | null;
}
const sharedReads = new Map<string, SharedRead>();
let sharedReadsGeneration = -1;

function cloneSharedRead<T>(value: T): T {
  if (value === null || typeof value !== "object") {
    return value;
  }
  return structuredClone(value);
}

export function clearSharedReads() {
  sharedReads.clear();
}

async function request<T>(
  service: ServiceName,
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const method = options.method ?? "GET";
  if (method !== "GET" || options.body !== undefined) {
    try {
      return await requestUncached<T>(service, path, options);
    } finally {
      if (!options.readOnly) {
        sharedReads.clear();
      }
    }
  }

  if (sharedReadsGeneration !== sessionGeneration) {
    sharedReads.clear();
    sharedReadsGeneration = sessionGeneration;
  }
  const now = Date.now();
  for (const [key, entry] of sharedReads) {
    if (entry.settledAt !== null && now - entry.settledAt >= sharedReadReuseMs) {
      sharedReads.delete(key);
    }
  }

  const key = [
    service,
    path,
    options.appIdHeader ?? "",
    options.authRequired === false ? "public" : "auth",
    options.accessToken ?? "",
    options.challengeToken ?? "",
    options.retryOnUnauthorized === false ? "no-retry" : "retry",
  ].join("\u0000");
  const existing = sharedReads.get(key);
  if (existing) {
    return cloneSharedRead((await existing.promise) as T);
  }

  const entry: SharedRead = { promise: Promise.resolve(), settledAt: null };
  entry.promise = requestUncached<T>(service, path, options).then(
    (value) => {
      entry.settledAt = Date.now();
      return value;
    },
    (error: unknown) => {
      if (sharedReads.get(key) === entry) {
        sharedReads.delete(key);
      }
      throw error;
    },
  );
  sharedReads.set(key, entry);
  return cloneSharedRead((await entry.promise) as T);
}

async function requestUncached<T>(
  service: ServiceName,
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const {
    method = "GET",
    body,
    authRequired = true,
    appIdHeader,
    retryOnUnauthorized = true,
    accessToken,
    challengeToken,
  } = options;

  const headers = new Headers();
  const isFormDataBody =
    typeof FormData !== "undefined" && body instanceof FormData;

  if (body !== undefined && !isFormDataBody) {
    headers.set("Content-Type", "application/json");
  }
  if (appIdHeader) {
    headers.set("X-App-Id", appIdHeader);
  }
  if (challengeToken) {
    headers.set("Challenge", `Bearer ${challengeToken}`);
  }
  if (authRequired) {
    const bearerToken =
      accessToken ?? currentSession?.tokens.access_token.token;
    if (!bearerToken) {
      throw new Error("Login required");
    }
    headers.set("Authorization", `Bearer ${bearerToken}`);
  }

  const response = await fetch(`${serviceBase[service]}${path}`, {
    method,
    headers,
    body: isFormDataBody
      ? body
      : body !== undefined
        ? JSON.stringify(body)
        : undefined,
  });

  if (
    response.status === 401 &&
    authRequired &&
    retryOnUnauthorized
  ) {
    await refreshSession();
    return requestUncached<T>(service, path, {
      ...options,
      retryOnUnauthorized: false,
    });
  }

  if (
    response.status === 403 &&
    authRequired &&
    retryOnUnauthorized &&
    !forbiddenRecoveryIsOnCooldown()
  ) {
    // A 403 can mean the access token is still valid but was minted before a
    // permission-model change (e.g. an admin grants a school_admin membership
    // out of band while the dashboard is open) — a refresh re-mints it from
    // current account state so the newly-accessible data loads. This applies
    // to reads too, not just mutations.
    //
    // But refreshSession() republishes the session through the observer,
    // which reruns every effect that depends on `session` — including
    // whatever fired this request. If the 403 is a genuine denial that effect
    // refires and 403s again, so the recovery is rate-limited: at most one
    // 403-triggered refresh per `forbiddenRecoveryCooldownMs`. That bounds
    // the loop while still letting a later, real permission change recover
    // once the window passes. A failed refresh clears the cooldown so it can
    // be retried sooner than the full window.
    lastForbiddenRecoveryAt = Date.now();
    try {
      await refreshSession();
    } catch (refreshError) {
      lastForbiddenRecoveryAt = 0;
      throw refreshError;
    }
    return requestUncached<T>(service, path, {
      ...options,
      retryOnUnauthorized: false,
    });
  }

  if (!response.ok) {
    if (authRequired && service !== "nebula" && method !== "GET") {
      void emitDashboardAudit({
        action: "dashboard.external.request",
        resource_type: service,
        resource_id: path,
        outcome: "failure",
        severity: "warning",
        metadata: { method, path },
      }).catch(() => undefined);
    }
    const errorPayload = await parseErrorPayload(response);
    if (errorPayload.blocked_until) {
      throw new DashboardLoginLockedError(errorPayload);
    }
    throw new ApiRequestError(errorPayload.message, response.status);
  }

  if (authRequired && service !== "nebula" && method !== "GET") {
    void emitDashboardAudit({
      action: "dashboard.external.request",
      resource_type: service,
      resource_id: path,
      metadata: { method, path },
    }).catch(() => undefined);
  }

  return parseResponse<T>(response);
}

async function requestBlob(
  service: ServiceName,
  path: string,
  appIdHeader: string,
): Promise<Blob> {
  return (await requestDownload(service, path, appIdHeader)).blob;
}

async function requestDownload(
  service: ServiceName,
  path: string,
  appIdHeader: string,
  retryOnUnauthorized = true,
): Promise<{ blob: Blob; headers: Headers }> {
  const bearerToken = currentSession?.tokens.access_token.token;
  if (!bearerToken) {
    throw new Error("Login required");
  }

  const response = await fetch(`${serviceBase[service]}${path}`, {
    headers: {
      Authorization: `Bearer ${bearerToken}`,
      "X-App-Id": appIdHeader,
    },
  });

  if (response.status === 401 && retryOnUnauthorized) {
    await refreshSession();
    return requestDownload(service, path, appIdHeader, false);
  }
  if (
    response.status === 403 &&
    retryOnUnauthorized &&
    !forbiddenRecoveryIsOnCooldown()
  ) {
    lastForbiddenRecoveryAt = Date.now();
    await refreshSession();
    return requestDownload(service, path, appIdHeader, false);
  }
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
  return { blob: await response.blob(), headers: response.headers };
}

export function setApiSession(session: AdminSession | null) {
  advanceSessionGeneration(session);
  currentSession = session;
}

export async function emitDashboardAudit(input: {
  action: string;
  resource_type?: string;
  resource_id?: string;
  outcome?: AuditOutcome;
  severity?: AuditSeverity;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  const appId = currentSession?.authAppId ?? "juise_rider_admin_dashboard";
  await request(
    "nebula",
    `/api/v1/apps/${encodeURIComponent(appId)}/audit-events/client`,
    { method: "POST", body: input, appIdHeader: appId, readOnly: true },
  );
}

export type FeedbackCategory = "feedback" | "suggestion" | "bug_report";

export async function submitFeedback(input: {
  category: FeedbackCategory;
  message: string;
  attachment_object_key?: string;
  attachment_content_type?: string;
  client_info?: Record<string, string>;
}): Promise<void> {
  const appId = currentSession?.authAppId ?? "juise_rider_admin_dashboard";
  await request("nebula", `/api/v1/apps/${encodeURIComponent(appId)}/feedback`, {
    method: "POST",
    body: input,
    appIdHeader: appId,
  });
}

function auditQuery(filters: DashboardAuditFilters): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(filters))
    if (value !== undefined && value !== "") query.set(key, String(value));
  return query.toString();
}

function schoolAuditPath(managedAppId: string, schoolId: string): string {
  return `/api/v1/apps/${encodeURIComponent(managedAppId)}/schools/${encodeURIComponent(schoolId)}/audit-events`;
}

// The school's audit log: events at the school plus sign-in and security
// events by its admins and officers. School admins only.
export async function fetchSchoolAuditEvents(
  managedAppId: string,
  schoolId: string,
  filters: DashboardAuditFilters = {},
): Promise<DashboardAuditPage> {
  return request<DashboardAuditPage>(
    "nebula",
    `${schoolAuditPath(managedAppId, schoolId)}?${auditQuery(filters)}`,
    { appIdHeader: managedAppId },
  );
}

export async function fetchSchoolAuditEvent(
  managedAppId: string,
  schoolId: string,
  eventUUID: string,
): Promise<DashboardAuditEvent> {
  return request<DashboardAuditEvent>(
    "nebula",
    `${schoolAuditPath(managedAppId, schoolId)}/${encodeURIComponent(eventUUID)}`,
    { appIdHeader: managedAppId },
  );
}

export async function fetchSchoolAuditActions(
  managedAppId: string,
  schoolId: string,
): Promise<DashboardAuditActionCount[]> {
  const response = await request<{ actions?: DashboardAuditActionCount[] }>(
    "nebula",
    `${schoolAuditPath(managedAppId, schoolId)}/actions`,
    { appIdHeader: managedAppId },
  );
  return response.actions ?? [];
}

// Downloads the filtered log. The server records the export itself as an
// audit event, so no client-side event is sent.
export async function exportSchoolAuditEvents(
  managedAppId: string,
  schoolId: string,
  filters: DashboardAuditFilters,
  format: "csv" | "json",
): Promise<{ blob: Blob; filename: string; count: number | null; truncated: boolean }> {
  const { cursor: _cursor, limit: _limit, ...exportFilters } = filters;
  void _cursor;
  void _limit;
  const { blob, headers } = await requestDownload(
    "nebula",
    `${schoolAuditPath(managedAppId, schoolId)}/export?${auditQuery({ ...exportFilters })}&format=${format}`,
    managedAppId,
  );
  const disposition = headers.get("Content-Disposition") ?? "";
  const match = /filename="([^"]+)"/.exec(disposition);
  const countHeader = headers.get("X-Audit-Export-Count");
  return {
    blob,
    filename: match?.[1] ?? `audit-log.${format}`,
    count: countHeader ? Number(countHeader) : null,
    truncated: headers.get("X-Audit-Export-Truncated") === "true",
  };
}

export function setSessionObserver(
  observer: ((session: AdminSession | null) => void) | null,
) {
  sessionObserver = observer;
}

export async function inspectAccessToken(
  tokens: AuthTokenBundle,
  authAppId: string,
): Promise<AccessClaims> {
  return request<AccessClaims>("auth", "/api/v1/token/access", {
    method: "PUT",
    body: tokens,
    authRequired: false,
    appIdHeader: authAppId,
    retryOnUnauthorized: false,
  });
}

export async function fetchNebulaUser(
  userUUID: string,
  options: Pick<RequestOptions, "accessToken" | "retryOnUnauthorized"> = {},
): Promise<NebulaUser> {
  return request<NebulaUser>(
    "nebula",
    `/api/v1/user/${encodeURIComponent(userUUID)}`,
    options,
  );
}

export async function loginWithIdentifier(
  identifier: string,
  password: string,
  authAppId: string,
): Promise<MFAChallenge | AdminSession> {
  const response = await request<MFAChallenge | AuthTokenBundle>(
    "auth",
    "/api/v1/auth/login",
    {
      method: "POST",
      body: {
        identifier,
        password,
        app_id: authAppId,
        trusted_device_token: readTrustedDeviceToken(),
      },
      authRequired: false,
      appIdHeader: authAppId,
      retryOnUnauthorized: false,
    },
  );
  if ("mfa_required" in response) {
    return response;
  }
  return createAdminSession(response, authAppId);
}

export async function createAdminSession(
  tokens: AuthTokenBundle,
  authAppId: string,
): Promise<AdminSession> {
  // Dashboard access is no longer gated on the legacy is_admin claim — a
  // brand new signup legitimately has is_admin=false and no school
  // memberships yet, and still needs a session to reach the "join a
  // school" screen. Per-school authorization is enforced server-side via
  // the school_admin claim on every actual data request.
  const claims = await inspectAccessToken(tokens, authAppId);

  const session: AdminSession = {
    authAppId,
    tokens,
    claims,
  };
  updateSession(session);

  try {
    const user = await fetchNebulaUser(claims.user_uuid, {
      accessToken: tokens.access_token.token,
      retryOnUnauthorized: false,
    });
    const hydratedSession: AdminSession = {
      ...session,
      user,
    };
    updateSession(hydratedSession);
    return hydratedSession;
  } catch {
    return session;
  }
}

// --- Forgot password — request/request/reset/{email,sms,recovery-code} on
// global-auth-service, none of which require an existing session. The
// email/SMS path is a two-step challenge (request a code, submit the code)
// producing a token that authorizes the final password-set call; the
// recovery-code path collapses the first two steps into one, since a TOTP
// recovery code already in hand is itself the whole credential - there's
// nothing to "request." All three converge on completePasswordReset, after
// which the admin signs in with the new password: global-auth gives
// dashboard accounts no session from a reset, so MFA still applies. ---

export interface PasswordResetChallengeToken {
  token: string;
  exp: number;
}

// Mirrors resolveLoginIdentifier's server-side classification (auth.go) so
// only the correctly-typed field is sent - ResetLostAccount takes
// username/email/phone as three separate fields with no sniffing of its
// own, unlike /auth/login's identifier-based handlers.
function classifyIdentifier(
  identifier: string,
): { username?: string; email?: string; phone?: string } {
  const trimmed = identifier.trim();
  if (trimmed.includes("@")) {
    return { email: trimmed.toLowerCase() };
  }
  const digitCount = (trimmed.match(/\d/g) ?? []).length;
  if (digitCount >= 10 && !/[a-zA-Z]/.test(trimmed)) {
    return { phone: trimmed };
  }
  return { username: trimmed.toLowerCase() };
}

export async function requestPasswordReset(
  identifier: string,
  deliveryMethod: "email" | "sms",
  authAppId: string,
): Promise<PasswordResetChallengeToken> {
  return request<PasswordResetChallengeToken>(
    "auth",
    "/api/v1/request/password/reset",
    {
      method: "POST",
      body: {
        ...classifyIdentifier(identifier),
        delivery_method: deliveryMethod,
        app_id: authAppId,
      },
      authRequired: false,
      appIdHeader: authAppId,
      retryOnUnauthorized: false,
    },
  );
}

export async function submitPasswordResetCode(
  challengeToken: string,
  code: string,
  authAppId: string,
): Promise<PasswordResetChallengeToken> {
  return request<PasswordResetChallengeToken>("auth", "/api/v1/auth/challenge", {
    method: "PUT",
    body: { code },
    authRequired: false,
    appIdHeader: authAppId,
    retryOnUnauthorized: false,
    challengeToken,
  });
}

export async function requestRecoveryCodePasswordReset(
  identifier: string,
  recoveryCode: string,
  authAppId: string,
): Promise<PasswordResetChallengeToken> {
  return request<PasswordResetChallengeToken>(
    "auth",
    "/api/v1/request/password/reset/recovery-code",
    {
      method: "POST",
      body: { identifier, recovery_code: recoveryCode, app_id: authAppId },
      authRequired: false,
      appIdHeader: authAppId,
      retryOnUnauthorized: false,
    },
  );
}

export async function completePasswordReset(
  challengeToken: string,
  password: string,
  authAppId: string,
): Promise<void> {
  // Any tokens in the response (older global-auth revisions sent them) are
  // ignored, so the new password always goes through sign-in and MFA.
  await request<unknown>("auth", "/api/v1/password/reset", {
    method: "POST",
    body: { password },
    authRequired: false,
    appIdHeader: authAppId,
    retryOnUnauthorized: false,
    challengeToken,
  });
}

export async function beginMFAEnrollment(
  authAppId: string,
  mfaToken: string,
): Promise<MFAEnrollment> {
  return request<MFAEnrollment>("auth", "/api/v1/auth/mfa/enroll", {
    method: "POST",
    body: { mfa_token: mfaToken },
    authRequired: false,
    appIdHeader: authAppId,
    retryOnUnauthorized: false,
  });
}

async function establishMfaSession(
  response: MFACompletedResponse,
  authAppId: string,
): Promise<AdminSession> {
  saveTrustedDevice(response);
  return createAdminSession(response.tokens, authAppId);
}

async function completeMFAWithBody(
  path: string,
  authAppId: string,
  body: Record<string, unknown>,
): Promise<AdminSession> {
  const response = await request<MFACompletedResponse>("auth", path, {
    method: "POST",
    body,
    authRequired: false,
    appIdHeader: authAppId,
    retryOnUnauthorized: false,
  });
  return establishMfaSession(response, authAppId);
}

function completeMFA(
  path: string,
  authAppId: string,
  mfaToken: string,
  code: string,
) {
  return completeMFAWithBody(path, authAppId, { mfa_token: mfaToken, code });
}

export function confirmMFAEnrollment(
  authAppId: string,
  mfaToken: string,
  code: string,
) {
  return completeMFA("/api/v1/auth/mfa/confirm", authAppId, mfaToken, code);
}

export function verifyMFA(authAppId: string, mfaToken: string, code: string) {
  return completeMFA("/api/v1/auth/mfa/verify", authAppId, mfaToken, code);
}

// --- Passkeys (WebAuthn), as an alternative or additional MFA method ---

export async function beginWebAuthnEnrollment(
  authAppId: string,
  mfaToken: string,
): Promise<PublicKeyCredentialCreationOptionsJSON> {
  const response = await request<WebAuthnCreationOptionsResponse>(
    "auth",
    "/api/v1/auth/mfa/webauthn/enroll/begin",
    {
      method: "POST",
      body: { mfa_token: mfaToken },
      authRequired: false,
      appIdHeader: authAppId,
      retryOnUnauthorized: false,
    },
  );
  return response.publicKey;
}

export function finishWebAuthnEnrollment(
  authAppId: string,
  mfaToken: string,
  credential: RegistrationResponseJSON,
  label?: string,
): Promise<AdminSession> {
  return completeMFAWithBody(
    "/api/v1/auth/mfa/webauthn/enroll/finish",
    authAppId,
    { mfa_token: mfaToken, credential, label: label ?? "" },
  );
}

export async function beginWebAuthnVerification(
  authAppId: string,
  mfaToken: string,
): Promise<PublicKeyCredentialRequestOptionsJSON> {
  const response = await request<WebAuthnRequestOptionsResponse>(
    "auth",
    "/api/v1/auth/mfa/webauthn/verify/begin",
    {
      method: "POST",
      body: { mfa_token: mfaToken },
      authRequired: false,
      appIdHeader: authAppId,
      retryOnUnauthorized: false,
    },
  );
  return response.publicKey;
}

export function finishWebAuthnVerification(
  authAppId: string,
  mfaToken: string,
  credential: AuthenticationResponseJSON,
): Promise<AdminSession> {
  return completeMFAWithBody(
    "/api/v1/auth/mfa/webauthn/verify/finish",
    authAppId,
    { mfa_token: mfaToken, credential },
  );
}

// --- Passwordless passkey sign-in — no password step at all, just an
// identifier. Unlike beginWebAuthnVerification above (which assumes an
// mfa_token already exists from a completed password login), begin here
// mints a brand new "passwordless"-purpose mfa_token and hands it back
// alongside the assertion options, since the caller has no session/token of
// any kind yet. Finish reuses completeMFAWithBody exactly like the other
// completion calls - the backend's finish handler returns the same
// MFACompletedResponse shape. ---

interface PasswordlessLoginBeginResponse extends WebAuthnRequestOptionsResponse {
  mfa_token: string;
  exp: number;
}

export async function beginPasswordlessWebAuthnLogin(
  identifier: string,
  authAppId: string,
): Promise<{ mfaToken: string; options: PublicKeyCredentialRequestOptionsJSON }> {
  const response = await request<PasswordlessLoginBeginResponse>(
    "auth",
    "/api/v1/auth/webauthn/login/begin",
    {
      method: "POST",
      body: { identifier, app_id: authAppId },
      authRequired: false,
      appIdHeader: authAppId,
      retryOnUnauthorized: false,
    },
  );
  return { mfaToken: response.mfa_token, options: response.publicKey };
}

export function finishPasswordlessWebAuthnLogin(
  authAppId: string,
  mfaToken: string,
  credential: AuthenticationResponseJSON,
): Promise<AdminSession> {
  return completeMFAWithBody("/api/v1/auth/webauthn/login/finish", authAppId, {
    mfa_token: mfaToken,
    credential,
  });
}

// --- MFA method management (Security Settings) — requires a signed-in session ---

export async function listMFAMethods(
  authAppId: string,
): Promise<MFAMethodsSummary> {
  return request<MFAMethodsSummary>("auth", "/api/v1/auth/mfa/methods", {
    method: "GET",
    appIdHeader: authAppId,
  });
}

export async function beginWebAuthnRegistration(
  authAppId: string,
): Promise<{ challengeId: string; options: PublicKeyCredentialCreationOptionsJSON }> {
  const response = await request<WebAuthnManagementBeginResponse>(
    "auth",
    "/api/v1/auth/mfa/webauthn/register/begin",
    { method: "POST", body: {}, appIdHeader: authAppId },
  );
  return { challengeId: response.challenge_id, options: response.publicKey };
}

export function finishWebAuthnRegistration(
  authAppId: string,
  challengeId: string,
  credential: RegistrationResponseJSON,
  label?: string,
): Promise<MFAMethodsSummary> {
  return request<MFAMethodsSummary>(
    "auth",
    "/api/v1/auth/mfa/webauthn/register/finish",
    {
      method: "POST",
      body: { challenge_id: challengeId, credential, label: label ?? "" },
      appIdHeader: authAppId,
    },
  );
}

interface TOTPManagementBeginResponse extends MFAEnrollment {
  challenge_id: string;
}

export async function beginTOTPRegistration(
  authAppId: string,
): Promise<{ challengeId: string; enrollment: MFAEnrollment }> {
  const response = await request<TOTPManagementBeginResponse>(
    "auth",
    "/api/v1/auth/mfa/totp/register/begin",
    { method: "POST", body: {}, appIdHeader: authAppId },
  );
  const { challenge_id, ...enrollment } = response;
  return { challengeId: challenge_id, enrollment };
}

export function finishTOTPRegistration(
  authAppId: string,
  challengeId: string,
  code: string,
): Promise<MFAMethodsSummary> {
  return request<MFAMethodsSummary>(
    "auth",
    "/api/v1/auth/mfa/totp/register/finish",
    {
      method: "POST",
      body: { challenge_id: challengeId, code },
      appIdHeader: authAppId,
    },
  );
}

export async function removeTOTPMethod(
  authAppId: string,
): Promise<MFAMethodsSummary> {
  return request<MFAMethodsSummary>("auth", "/api/v1/auth/mfa/methods/totp", {
    method: "DELETE",
    appIdHeader: authAppId,
  });
}

export async function removeWebAuthnCredential(
  authAppId: string,
  credentialId: string,
): Promise<MFAMethodsSummary> {
  return request<MFAMethodsSummary>(
    "auth",
    `/api/v1/auth/mfa/methods/webauthn/${encodeURIComponent(credentialId)}`,
    { method: "DELETE", appIdHeader: authAppId },
  );
}

export async function createSchoolAdminAccount(
  authAppId: string,
  input: {
    school_id?: string;
    school_name?: string;
    join_code?: string;
    first?: string;
    last?: string;
    username: string;
    email: string;
    phone?: string;
    password: string;
  },
): Promise<MFAChallenge> {
  const payload: Record<string, unknown> = {
    app_id: authAppId,
    username: input.username,
    email: input.email,
    password: input.password,
  };

  const trimmedSchoolId = input.school_id?.trim();
  if (trimmedSchoolId) {
    payload.school_id = trimmedSchoolId;
  }

  const trimmedSchoolName = input.school_name?.trim();
  if (trimmedSchoolName) {
    payload.school_name = trimmedSchoolName;
  }

  const trimmedJoinCode = input.join_code?.trim();
  if (trimmedJoinCode) {
    payload.join_code = trimmedJoinCode;
  }

  const trimmedFirst = input.first?.trim();
  if (trimmedFirst) {
    payload.first = trimmedFirst;
  }
  const trimmedLast = input.last?.trim();
  if (trimmedLast) {
    payload.last = trimmedLast;
  }
  const trimmedPhone = input.phone?.trim();
  if (trimmedPhone) {
    payload.phone = trimmedPhone;
  }

  return request<MFAChallenge>("auth", "/api/v1/user/create-school-admin", {
    method: "POST",
    body: payload,
    authRequired: false,
    appIdHeader: authAppId,
    retryOnUnauthorized: false,
  });
}

export interface AdminSchoolMembership {
  membership_uuid: string;
  user_uuid: string;
  app_id: string;
  school_id: string;
  role: string;
  active: boolean;
  created_at: number;
  updated_at: number;
}

export async function fetchMySchoolMemberships(
  authAppId: string,
): Promise<AdminSchoolMembership[]> {
  return request<AdminSchoolMembership[]>(
    "auth",
    "/api/v1/user/school-memberships",
    {
      method: "GET",
      appIdHeader: authAppId,
    },
  );
}

export interface SchoolMembershipChange {
  membership: AdminSchoolMembership;
  session: AdminSession;
}

// The backend wraps the membership in { membership, tokens } — it reissues
// tokens on every join/leave so the caller's school_admin claim reflects
// the change immediately, without waiting on the old token to expire.
async function schoolMembershipChangeToSession(
  response: { membership: AdminSchoolMembership; tokens: AuthTokenBundle },
  authAppId: string,
): Promise<SchoolMembershipChange> {
  const session = await createAdminSession(response.tokens, authAppId);
  return { membership: response.membership, session };
}

export async function joinSchool(
  authAppId: string,
  schoolId: string,
  joinCode?: string,
): Promise<SchoolMembershipChange> {
  const response = await request<{
    membership: AdminSchoolMembership;
    tokens: AuthTokenBundle;
  }>("auth", "/api/v1/user/school-memberships", {
    method: "POST",
    body: { school_id: schoolId, join_code: joinCode ?? "" },
    appIdHeader: authAppId,
  });
  return schoolMembershipChangeToSession(response, authAppId);
}

export async function leaveSchool(
  authAppId: string,
  membershipUuid: string,
): Promise<SchoolMembershipChange> {
  const response = await request<{
    membership: AdminSchoolMembership;
    tokens: AuthTokenBundle;
  }>("auth", `/api/v1/user/school-memberships/${encodeURIComponent(membershipUuid)}`, {
    method: "DELETE",
    appIdHeader: authAppId,
  });
  return schoolMembershipChangeToSession(response, authAppId);
}

export async function fetchSchoolJoinCode(
  managedAppId: string,
  schoolId: string,
): Promise<string> {
  const response = await request<{ join_code: string }>(
    "nebula",
    `/api/v1/apps/${encodeURIComponent(managedAppId)}/schools/${encodeURIComponent(schoolId)}/join-code`,
    {
      appIdHeader: managedAppId,
    },
  );
  return response.join_code;
}

export async function fetchSchoolInvites(
  managedAppId: string,
  schoolId: string,
): Promise<SchoolEmailInvite[]> {
  return request<SchoolEmailInvite[]>(
    "nebula",
    `/api/v1/apps/${encodeURIComponent(managedAppId)}/schools/${encodeURIComponent(schoolId)}/invites`,
    {
      appIdHeader: managedAppId,
    },
  );
}

export async function createSchoolInvite(
  managedAppId: string,
  schoolId: string,
  input: SchoolEmailInviteWriteInput,
): Promise<SchoolEmailInvite> {
  return request<SchoolEmailInvite>(
    "nebula",
    `/api/v1/apps/${encodeURIComponent(managedAppId)}/schools/${encodeURIComponent(schoolId)}/invites`,
    {
      method: "POST",
      body: input,
      appIdHeader: managedAppId,
    },
  );
}

export async function revokeSchoolInvite(
  managedAppId: string,
  schoolId: string,
  inviteUuid: string,
): Promise<SchoolEmailInvite> {
  return request<SchoolEmailInvite>(
    "nebula",
    `/api/v1/apps/${encodeURIComponent(managedAppId)}/schools/${encodeURIComponent(schoolId)}/invites/${encodeURIComponent(inviteUuid)}`,
    {
      method: "DELETE",
      appIdHeader: managedAppId,
    },
  );
}

export interface EnforcementOfficerMembership {
  membership_uuid: string;
  user_uuid: string;
  app_id: string;
  school_id: string;
  active: boolean;
}

// The schools the signed-in user is an enforcement officer at.
export async function fetchMyEnforcementOfficerMemberships(
  managedAppId: string,
  userUuid: string,
): Promise<EnforcementOfficerMembership[]> {
  return request<EnforcementOfficerMembership[]>(
    "nebula",
    `/api/v1/apps/${encodeURIComponent(managedAppId)}/user/${encodeURIComponent(userUuid)}/enforcement-officer-memberships`,
    {
      appIdHeader: managedAppId,
    },
  );
}

export type SchoolStaffLevel = "admin" | "enforcement_officer";

export interface SchoolStaffMember {
  user_uuid: string;
  first_name: string;
  last_name: string;
  email: string;
  username: string;
  level: SchoolStaffLevel;
  created_at: number;
  updated_at: number;
}

export async function fetchSchoolStaff(
  managedAppId: string,
  schoolId: string,
): Promise<SchoolStaffMember[]> {
  return request<SchoolStaffMember[]>(
    "nebula",
    `/api/v1/apps/${encodeURIComponent(managedAppId)}/schools/${encodeURIComponent(schoolId)}/staff`,
    {
      appIdHeader: managedAppId,
    },
  );
}

// Adds an existing Dashboard account, found by email, at the given level.
export async function addSchoolStaff(
  managedAppId: string,
  schoolId: string,
  input: { email: string; level: SchoolStaffLevel },
): Promise<SchoolStaffMember> {
  return request<SchoolStaffMember>(
    "nebula",
    `/api/v1/apps/${encodeURIComponent(managedAppId)}/schools/${encodeURIComponent(schoolId)}/staff`,
    {
      method: "POST",
      body: input,
      appIdHeader: managedAppId,
    },
  );
}

export async function updateSchoolStaffLevel(
  managedAppId: string,
  schoolId: string,
  staffUuid: string,
  level: SchoolStaffLevel,
): Promise<SchoolStaffMember> {
  return request<SchoolStaffMember>(
    "nebula",
    `/api/v1/apps/${encodeURIComponent(managedAppId)}/schools/${encodeURIComponent(schoolId)}/staff/${encodeURIComponent(staffUuid)}`,
    {
      method: "PUT",
      body: { level },
      appIdHeader: managedAppId,
    },
  );
}

export async function removeSchoolStaff(
  managedAppId: string,
  schoolId: string,
  staffUuid: string,
): Promise<void> {
  await request<unknown>(
    "nebula",
    `/api/v1/apps/${encodeURIComponent(managedAppId)}/schools/${encodeURIComponent(schoolId)}/staff/${encodeURIComponent(staffUuid)}`,
    {
      method: "DELETE",
      appIdHeader: managedAppId,
    },
  );
}

// Pre-printed parking passes. A pass's QR code is its pass_uuid; students
// activate passes on their vehicles in the Rider App.
export type ParkingPassStatus = "unassigned" | "active" | "inactive";
export type ParkingPassDeactivatedReason = "replaced" | "lost" | "admin" | "device_deleted";

export interface ParkingPassSummary {
  pass_uuid: string;
  status: ParkingPassStatus;
  activated_at: number | null;
}

export interface SchoolParkingPass {
  pass_uuid: string;
  app_id: string;
  school_id: string;
  batch_uuid: string;
  status: ParkingPassStatus;
  registered_device_uuid: string | null;
  user_uuid: string | null;
  tags: string[];
  created_at: number;
  activated_at: number | null;
  deactivated_at: number | null;
  deactivated_reason: ParkingPassDeactivatedReason | null;
  replaced_by_pass_uuid: string | null;
  updated_at: number;
  student_name: string;
  student_email: string;
  student_membership_uuid: string | null;
  vehicle_name: string;
}

export type ParkingPassEventType =
  | "created"
  | "activated"
  | "replaced"
  | "reported_lost"
  | "deactivated"
  | "device_deleted";

export interface ParkingPassEvent {
  event_uuid: string;
  pass_uuid: string;
  school_id: string;
  user_uuid: string | null;
  registered_device_uuid: string | null;
  event_type: ParkingPassEventType;
  actor_user_uuid: string;
  note: string;
  created_at: number;
}

export interface SchoolParkingPassDetail {
  pass: SchoolParkingPass;
  events: ParkingPassEvent[];
}

function schoolParkingPassesPath(managedAppId: string, schoolId: string): string {
  return `/api/v1/apps/${encodeURIComponent(managedAppId)}/schools/${encodeURIComponent(schoolId)}/parking-passes`;
}

export async function fetchSchoolParkingPasses(
  managedAppId: string,
  schoolId: string,
): Promise<SchoolParkingPass[]> {
  return request<SchoolParkingPass[]>("nebula", schoolParkingPassesPath(managedAppId, schoolId), {
    appIdHeader: managedAppId,
  });
}

export async function fetchSchoolParkingPass(
  managedAppId: string,
  schoolId: string,
  passUuid: string,
): Promise<SchoolParkingPassDetail> {
  return request<SchoolParkingPassDetail>(
    "nebula",
    `${schoolParkingPassesPath(managedAppId, schoolId)}/${encodeURIComponent(passUuid)}`,
    { appIdHeader: managedAppId },
  );
}

export async function updateParkingPassTags(
  managedAppId: string,
  schoolId: string,
  input: { pass_uuids: string[]; add: string[]; remove: string[] },
): Promise<{ updated: number }> {
  return request<{ updated: number }>("nebula", `${schoolParkingPassesPath(managedAppId, schoolId)}/tags`, {
    method: "PUT",
    body: input,
    appIdHeader: managedAppId,
  });
}

export async function deactivateParkingPass(
  managedAppId: string,
  schoolId: string,
  passUuid: string,
  note: string,
): Promise<SchoolParkingPass> {
  return request<SchoolParkingPass>(
    "nebula",
    `${schoolParkingPassesPath(managedAppId, schoolId)}/${encodeURIComponent(passUuid)}/deactivate`,
    { method: "POST", body: { note }, appIdHeader: managedAppId },
  );
}

// A student's parking pass history at one school (student activity tab).
export async function fetchStudentParkingPassEvents(
  managedAppId: string,
  userUuid: string,
  schoolId: string,
): Promise<ParkingPassEvent[]> {
  return request<ParkingPassEvent[]>(
    "nebula",
    `/api/v1/apps/${encodeURIComponent(managedAppId)}/user/${encodeURIComponent(userUuid)}/parking-pass-events?school_id=${encodeURIComponent(schoolId)}`,
    { appIdHeader: managedAppId },
  );
}

export async function fetchSchools(managedAppId: string): Promise<School[]> {
  // Genuinely public route (no auth at all) - the authenticated
  // /api/v1/apps/{app_id}/schools path requires an admin JWT, which a
  // pre-signup caller doesn't have yet.
  return request<School[]>(
    "kcaProxy",
    `/api/v1/public/apps/${encodeURIComponent(managedAppId)}/schools`,
    {
      authRequired: false,
      retryOnUnauthorized: false,
    },
  );
}

export async function fetchSchool(
  managedAppId: string,
  schoolId: string,
): Promise<School> {
  return request<School>(
    "nebula",
    `/api/v1/apps/${encodeURIComponent(managedAppId)}/schools/${encodeURIComponent(schoolId)}`,
    {
      appIdHeader: managedAppId,
    },
  );
}

export async function saveSchool(
  managedAppId: string,
  schoolId: string,
  input: SchoolWriteInput,
): Promise<School> {
  return request<School>(
    "nebula",
    `/api/v1/apps/${encodeURIComponent(managedAppId)}/schools/${encodeURIComponent(schoolId)}`,
    {
      method: "PUT",
      body: input,
      appIdHeader: managedAppId,
    },
  );
}

export async function saveSchoolTerms(
  managedAppId: string,
  schoolId: string,
  terms: SchoolTermWriteInput[],
): Promise<SchoolTerm[]> {
  return request<SchoolTerm[]>(
    "nebula",
    `/api/v1/apps/${encodeURIComponent(managedAppId)}/schools/${encodeURIComponent(schoolId)}/terms`,
    {
      method: "PUT",
      body: { terms },
      appIdHeader: managedAppId,
    },
  );
}

export async function fetchSchoolPOIs(
  managedAppId: string,
  schoolId: string,
): Promise<SchoolPOI[]> {
  return request<SchoolPOI[]>(
    "nebula",
    `/api/v1/apps/${encodeURIComponent(managedAppId)}/schools/${encodeURIComponent(schoolId)}/pois`,
    {
      appIdHeader: managedAppId,
    },
  );
}

export async function saveSchoolPOIs(
  managedAppId: string,
  schoolId: string,
  pois: SchoolPOIWriteInput[],
): Promise<SchoolPOI[]> {
  return request<SchoolPOI[]>(
    "nebula",
    `/api/v1/apps/${encodeURIComponent(managedAppId)}/schools/${encodeURIComponent(schoolId)}/pois`,
    {
      method: "PUT",
      body: { pois },
      appIdHeader: managedAppId,
    },
  );
}

export async function fetchSchoolZones(
  managedAppId: string,
  schoolId: string,
): Promise<SchoolZone[]> {
  return request<SchoolZone[]>(
    "nebula",
    `/api/v1/apps/${encodeURIComponent(managedAppId)}/schools/${encodeURIComponent(schoolId)}/zones`,
    {
      appIdHeader: managedAppId,
    },
  );
}

export async function saveSchoolZones(
  managedAppId: string,
  schoolId: string,
  zones: SchoolZoneWriteInput[],
): Promise<SchoolZone[]> {
  return request<SchoolZone[]>(
    "nebula",
    `/api/v1/apps/${encodeURIComponent(managedAppId)}/schools/${encodeURIComponent(schoolId)}/zones`,
    {
      method: "PUT",
      body: { zones },
      appIdHeader: managedAppId,
    },
  );
}

export async function fetchSchoolChallenges(
  managedAppId: string,
  schoolId: string,
): Promise<SchoolChallenge[]> {
  return request<SchoolChallenge[]>(
    "nebula",
    `/api/v1/apps/${encodeURIComponent(managedAppId)}/schools/${encodeURIComponent(schoolId)}/challenges`,
    {
      appIdHeader: managedAppId,
    },
  );
}

export async function createSchoolChallenge(
  managedAppId: string,
  schoolId: string,
  input: SchoolChallengeWriteInput,
): Promise<SchoolChallenge | SchoolChallengeCreateResponse> {
  return request<SchoolChallenge | SchoolChallengeCreateResponse>(
    "nebula",
    `/api/v1/apps/${encodeURIComponent(managedAppId)}/schools/${encodeURIComponent(schoolId)}/challenges`,
    {
      method: "POST",
      body: input,
      appIdHeader: managedAppId,
    },
  );
}

function isSchoolChallengeUpdateResponse(
  value: SchoolChallenge | SchoolChallengeUpdateResponse,
): value is SchoolChallengeUpdateResponse {
  return (
    typeof (value as SchoolChallengeUpdateResponse).challenge === "object" &&
    (value as SchoolChallengeUpdateResponse).challenge !== null
  );
}

export async function updateSchoolChallenge(
  managedAppId: string,
  schoolId: string,
  challengeUUID: string,
  input: SchoolChallengeWriteInput,
): Promise<SchoolChallengeUpdateResult> {
  const response = await request<SchoolChallenge | SchoolChallengeUpdateResponse>(
    "nebula",
    `/api/v1/apps/${encodeURIComponent(managedAppId)}/schools/${encodeURIComponent(schoolId)}/challenges/${encodeURIComponent(challengeUUID)}`,
    {
      method: "PUT",
      body: input,
      appIdHeader: managedAppId,
    },
  );

  if (isSchoolChallengeUpdateResponse(response)) {
    return {
      challenge: response.challenge,
      seriesChallenges: response.series_challenges,
    };
  }
  return { challenge: response };
}

/** Always returns the challenge_uuids that were deactivated. For a plain
 * delete that's just `[challengeUUID]`; with `applyToSeries` the server
 * responds with the full list of occurrences it removed. */
export async function deleteSchoolChallenge(
  managedAppId: string,
  schoolId: string,
  challengeUUID: string,
  applyToSeries = false,
): Promise<string[]> {
  const query = applyToSeries ? "?apply_to_series=true" : "";
  const response = await request<
    { deleted_challenge_uuids?: string[] } | undefined
  >(
    "nebula",
    `/api/v1/apps/${encodeURIComponent(managedAppId)}/schools/${encodeURIComponent(schoolId)}/challenges/${encodeURIComponent(challengeUUID)}${query}`,
    {
      method: "DELETE",
      appIdHeader: managedAppId,
    },
  );

  if (response && Array.isArray(response.deleted_challenge_uuids)) {
    return response.deleted_challenge_uuids;
  }
  return [challengeUUID];
}

export async function fetchSchoolChallengeParticipants(
  managedAppId: string,
  schoolId: string,
  challengeUUID: string,
): Promise<SchoolChallengeParticipantProgress[]> {
  return request<SchoolChallengeParticipantProgress[]>(
    "nebula",
    `/api/v1/apps/${encodeURIComponent(managedAppId)}/schools/${encodeURIComponent(schoolId)}/challenges/${encodeURIComponent(challengeUUID)}/participants`,
    {
      appIdHeader: managedAppId,
    },
  );
}

export async function uploadSchoolChallengeImage(
  managedAppId: string,
  schoolId: string,
  file: File,
): Promise<SchoolChallengeImageUploadResponse> {
  // Challenge and scavenger-hunt-stop images share the same public
  // campaign_group storage path as school logos and notification images,
  // so they go through the shared KCA proxy's Cloud Storage helper. The
  // browser uploads once to KCA, which streams straight to the public
  // bucket — no second hop through nebula, and no DigitalOcean Spaces.
  const uploaded = await uploadUserEntityMediaViaProxy(
    managedAppId,
    {
      entityType: "campaign_group",
      entityUUID: buildSchoolChallengeEntityUUID(managedAppId, schoolId),
      slot: "challenge_image",
      file,
    },
    currentSession?.authAppId ?? managedAppId,
  );

  const publicUrl =
    uploaded.public_url?.trim() || uploaded.media.public_url?.trim() || "";
  if (!publicUrl) {
    throw new Error("Challenge image upload did not return a public URL.");
  }

  return {
    object_key: uploaded.media.object_key,
    public_url: publicUrl,
    content_type: uploaded.media.content_type,
    size: uploaded.media.size,
  };
}

function normalizeEntityMediaSegment(value: string, fallback: string): string {
  const normalized = value
    .trim()
    .replace(/[^a-zA-Z0-9._-]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return normalized || fallback;
}

function buildSchoolLogoEntityUUID(
  managedAppId: string,
  schoolId: string,
): string {
  const appSegment = normalizeEntityMediaSegment(managedAppId, "app");
  const schoolSegment = normalizeEntityMediaSegment(schoolId, "school");
  return `school_logo.${appSegment}.${schoolSegment}`.slice(0, 128);
}

function buildSchoolNotificationEntityUUID(
  managedAppId: string,
  schoolId: string,
): string {
  const appSegment = normalizeEntityMediaSegment(managedAppId, "app");
  const schoolSegment = normalizeEntityMediaSegment(schoolId, "school");
  return `school_notification.${appSegment}.${schoolSegment}`.slice(0, 128);
}

function buildSchoolChallengeEntityUUID(
  managedAppId: string,
  schoolId: string,
): string {
  const appSegment = normalizeEntityMediaSegment(managedAppId, "app");
  const schoolSegment = normalizeEntityMediaSegment(schoolId, "school");
  return `school_challenge.${appSegment}.${schoolSegment}`.slice(0, 128);
}

function buildPackPhotoEntityUUID(managedAppId: string, packRef: string): string {
  const appSegment = normalizeEntityMediaSegment(managedAppId, "app");
  const packSegment = normalizeEntityMediaSegment(packRef, "pack");
  return `pack_photo.${appSegment}.${packSegment}`.slice(0, 128);
}

// crypto.randomUUID is unavailable on non-secure-context origins and in
// some older browsers/webviews - same fallback App.tsx's makeDraftId uses,
// since this only needs to be unique, not a real UUID.
export function generateClientId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

// Juise Pack cover photos upload through kca-proxy's Cloud Storage helper,
// same as school logos/notification/challenge images - hub-store-service
// never talks to GCS directly, it just gets told the resulting object key
// and public URL to store on the pack record.
export async function uploadPackCoverPhoto(
  managedAppId: string,
  packRef: string,
  file: File,
): Promise<{ object_key: string; public_url: string }> {
  const uploaded = await uploadUserEntityMediaViaProxy(
    managedAppId,
    {
      entityType: "campaign_group",
      entityUUID: buildPackPhotoEntityUUID(managedAppId, packRef),
      slot: "pack_photo",
      file,
    },
    currentSession?.authAppId ?? managedAppId,
  );

  const publicUrl =
    uploaded.public_url?.trim() || uploaded.media.public_url?.trim() || "";
  if (!publicUrl) {
    throw new Error("Pack photo upload did not return a public URL.");
  }

  return { object_key: uploaded.media.object_key, public_url: publicUrl };
}

export async function initUserEntityMediaUpload(
  managedAppId: string,
  input: {
    entity_type: string;
    entity_uuid: string;
    slot: string;
    file_ext?: string;
    content_type?: string;
  },
  appIdHeader = managedAppId,
): Promise<UserEntityMediaUploadInitResponse> {
  return request<UserEntityMediaUploadInitResponse>(
    "kcaProxy",
    "/api/v1/user/media/entity/upload/init",
    {
      method: "POST",
      body: input,
      appIdHeader,
    },
  );
}

export async function completeUserEntityMediaUpload(
  managedAppId: string,
  input: {
    object_key: string;
    entity_type: string;
    entity_uuid: string;
    slot: string;
    content_type?: string;
    storage_provider?: string;
  },
  appIdHeader = managedAppId,
): Promise<UploadedEntityMedia> {
  return request<UploadedEntityMedia>(
    "kcaProxy",
    "/api/v1/user/media/entity/upload/complete",
    {
      method: "POST",
      body: input,
      appIdHeader,
    },
  );
}

export async function uploadUserEntityMedia(
  managedAppId: string,
  input: {
    entityType: string;
    entityUUID: string;
    slot: string;
    file: File;
  },
  appIdHeader = managedAppId,
): Promise<UploadedEntityMedia> {
  const fileExt = input.file.name.split(".").pop()?.trim() ?? "";
  const contentType = input.file.type?.trim() ?? "";
  const initUpload = await initUserEntityMediaUpload(
    managedAppId,
    {
      entity_type: input.entityType,
      entity_uuid: input.entityUUID,
      slot: input.slot,
      file_ext: fileExt,
      content_type: contentType,
    },
    appIdHeader,
  );

  await uploadFileToSignedUrl(
    initUpload.put_url,
    input.file,
    initUpload.content_type || contentType,
    {
      "x-amz-acl":
        input.entityType.trim().toLowerCase() === "campaign_group"
          ? "public-read"
          : "private",
    },
  );

  return completeUserEntityMediaUpload(
    managedAppId,
    {
      object_key: initUpload.object_key,
      entity_type: input.entityType,
      entity_uuid: input.entityUUID,
      slot: input.slot,
      content_type: initUpload.content_type || contentType,
      storage_provider: "do_spaces",
    },
    appIdHeader,
  );
}

export async function uploadUserEntityMediaViaProxy(
  managedAppId: string,
  input: {
    entityType: string;
    entityUUID: string;
    slot: string;
    file: File;
  },
  appIdHeader = managedAppId,
): Promise<UploadedEntityMedia> {
  const formData = new FormData();
  formData.append("file", input.file);
  formData.append("entity_type", input.entityType);
  formData.append("entity_uuid", input.entityUUID);
  formData.append("slot", input.slot);
  formData.append("file_ext", input.file.name.split(".").pop()?.trim() ?? "");
  formData.append("content_type", input.file.type?.trim() ?? "");

  return request<UploadedEntityMedia>(
    "kcaProxy",
    "/api/v1/user/media/entity/upload",
    {
      method: "POST",
      body: formData,
      appIdHeader,
    },
  );
}

export async function uploadSchoolLogoImage(
  managedAppId: string,
  schoolId: string,
  file: File,
): Promise<{
  logo_url: string;
  media: UploadedEntityMedia["media"];
}> {
  // The shared KCA proxy currently emits durable public URLs for
  // campaign-group entity uploads, so school logos use a dedicated
  // school_logo.* namespace within that public helper path.
  const uploaded = await uploadUserEntityMediaViaProxy(
    managedAppId,
    {
      entityType: "campaign_group",
      entityUUID: buildSchoolLogoEntityUUID(managedAppId, schoolId),
      slot: "logo",
      file,
    },
    currentSession?.authAppId ?? managedAppId,
  );

  const publicUrl =
    uploaded.public_url?.trim() || uploaded.media.public_url?.trim() || "";
  if (!publicUrl) {
    throw new Error("School logo upload did not return a public URL.");
  }

  return {
    logo_url: publicUrl,
    media: uploaded.media,
  };
}

export async function uploadSchoolNotificationImage(
  managedAppId: string,
  schoolId: string,
  file: File,
): Promise<{
  image_url: string;
  media: UploadedEntityMedia["media"];
}> {
  const uploaded = await uploadUserEntityMediaViaProxy(
    managedAppId,
    {
      entityType: "campaign_group",
      entityUUID: buildSchoolNotificationEntityUUID(managedAppId, schoolId),
      slot: "notification_image",
      file,
    },
    currentSession?.authAppId ?? managedAppId,
  );

  const publicUrl =
    uploaded.public_url?.trim() || uploaded.media.public_url?.trim() || "";
  if (!publicUrl) {
    throw new Error("Notification image upload did not return a public URL.");
  }

  return {
    image_url: publicUrl,
    media: uploaded.media,
  };
}

export async function uploadFileToSignedUrl(
  putUrl: string,
  file: Blob,
  contentType?: string,
  extraHeaders?: Record<string, string>,
): Promise<void> {
  const headers = new Headers();
  if (contentType) {
    headers.set("Content-Type", contentType);
  }
  Object.entries(extraHeaders ?? {}).forEach(([key, value]) => {
    const normalizedValue = value.trim();
    if (normalizedValue) {
      headers.set(key, normalizedValue);
    }
  });

  const response = await fetch(putUrl, {
    method: "PUT",
    headers,
    body: file,
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(
      text.trim() || `Upload failed with status ${response.status}`,
    );
  }
}

export async function createSchoolPack(
  adminUser: string,
  input: PackCreateForSchoolInput,
  // The caller uploads the photo (via uploadPackCoverPhoto) and passes the
  // result in, rather than this function uploading it - that way a failed
  // create can be retried without re-uploading (and orphaning) the photo,
  // the same way FeedbackScreen caches an attachment upload across retries.
  uploadedPhoto?: { object_key: string; public_url: string } | null,
): Promise<Pack> {
  const formData = new FormData();
  if (input.name !== undefined) {
    formData.append("name", input.name);
  }
  if (input.description !== undefined) {
    formData.append("description", input.description);
  }
  formData.append("number_of_spots", String(input.number_of_spots));
  formData.append("location_lat", String(input.location.lat));
  formData.append("location_lng", String(input.location.lng));
  formData.append("school_owner_app_id", input.school_owner.app_id);
  formData.append("school_owner_school_id", input.school_owner.school_id);
  if (input.school_owner.campus_id) {
    formData.append("school_owner_campus_id", input.school_owner.campus_id);
  }
  if (uploadedPhoto) {
    formData.append("photo_object_key", uploadedPhoto.object_key);
    formData.append("photo_public_url", uploadedPhoto.public_url);
  }

  return request<Pack>(
    "hubStore",
    `/api/v1/admin/${encodeURIComponent(adminUser)}/school-pack`,
    {
      method: "POST",
      body: formData,
      appIdHeader: input.school_owner.app_id,
    },
  );
}

export async function updateSchoolPack(
  adminUser: string,
  managedAppId: string,
  packUUID: string,
  input: PackUpdateInput,
  photoFile?: File | null,
): Promise<Pack> {
  const formData = new FormData();
  if (input.name !== undefined) {
    formData.append("name", input.name);
  }
  if (input.description !== undefined) {
    formData.append("description", input.description);
  }
  if (input.active !== undefined) {
    formData.append("active", String(input.active));
  }
  if (input.location) {
    formData.append("location_lat", String(input.location.lat));
    formData.append("location_lng", String(input.location.lng));
  }
  if (photoFile) {
    const uploaded = await uploadPackCoverPhoto(managedAppId, packUUID, photoFile);
    formData.append("photo_object_key", uploaded.object_key);
    formData.append("photo_public_url", uploaded.public_url);
  }

  return request<Pack>(
    "hubStore",
    `/api/v1/admin/${encodeURIComponent(adminUser)}/pack/${encodeURIComponent(packUUID)}`,
    {
      method: "PUT",
      body: formData,
      appIdHeader: managedAppId,
    },
  );
}

export async function fetchAdminSchoolPacks(
  adminUser: string,
  managedAppId: string,
  schoolId: string,
): Promise<Pack[]> {
  const search = new URLSearchParams({
    app_id: managedAppId,
    school_id: schoolId,
  });

  return request<Pack[]>(
    "hubStore",
    `/api/v1/admin/${encodeURIComponent(adminUser)}/school-packs?${search.toString()}`,
    {
      appIdHeader: managedAppId,
    },
  );
}

export function downloadAdminPackQrCode(
  adminUser: string,
  managedAppId: string,
  packUUID: string,
): Promise<Blob> {
  return requestBlob(
    "hubStore",
    `/api/v1/admin/${encodeURIComponent(adminUser)}/pack/${encodeURIComponent(packUUID)}/qr-code/download`,
    managedAppId,
  );
}

export function downloadAdminPackSpotQrCode(
  adminUser: string,
  managedAppId: string,
  spotUUID: string,
): Promise<Blob> {
  return requestBlob(
    "hubStore",
    `/api/v1/admin/${encodeURIComponent(adminUser)}/pack/spot/${encodeURIComponent(spotUUID)}/qr-code/download`,
    managedAppId,
  );
}

export async function generateAdminPackQrCode(
  adminUser: string,
  managedAppId: string,
  packUUID: string,
): Promise<Pack> {
  return request<Pack>(
    "hubStore",
    `/api/v1/admin/${encodeURIComponent(adminUser)}/pack/${encodeURIComponent(packUUID)}/qr-code`,
    {
      method: "POST",
      appIdHeader: managedAppId,
    },
  );
}

export async function generateAdminPackSpotQrCode(
  adminUser: string,
  managedAppId: string,
  spotUUID: string,
): Promise<PackSpot> {
  return request<PackSpot>(
    "hubStore",
    `/api/v1/admin/${encodeURIComponent(adminUser)}/pack/spot/${encodeURIComponent(spotUUID)}/qr-code`,
    {
      method: "POST",
      appIdHeader: managedAppId,
    },
  );
}

export async function fetchPendingReservations(
  adminUser: string,
  managedAppId: string,
  schoolId: string,
): Promise<PackSpotReservation[]> {
  return fetchSchoolTermReservations(
    adminUser,
    managedAppId,
    schoolId,
    "PendingApproval",
  );
}

export async function fetchSchoolTermReservations(
  adminUser: string,
  managedAppId: string,
  schoolId: string,
  status?: string,
): Promise<PackSpotReservation[]> {
  const search = new URLSearchParams({
    app_id: managedAppId,
    school_id: schoolId,
  });
  if (status && status.trim() !== "") {
    search.set("status", status);
  }

  return request<PackSpotReservation[]>(
    "hubStore",
    `/api/v1/admin/${encodeURIComponent(adminUser)}/pack/term-reservations?${search.toString()}`,
    {
      appIdHeader: managedAppId,
    },
  );
}

export async function fetchSchoolStudentRoster(
  managedAppId: string,
  schoolId: string,
): Promise<SchoolStudentRosterEntry[]> {
  return request<SchoolStudentRosterEntry[]>(
    "nebula",
    `/api/v1/apps/${encodeURIComponent(managedAppId)}/schools/${encodeURIComponent(schoolId)}/students`,
    {
      appIdHeader: managedAppId,
    },
  );
}

export async function fetchUserMediaAssets(
  managedAppId: string,
  userUUID: string,
  entityType: string,
  entityUUID: string,
): Promise<UserMediaAsset[]> {
  const search = new URLSearchParams({
    entity_type: entityType,
    entity_uuid: entityUUID,
  });
  const appCandidates = buildManagedAppCandidates(managedAppId);
  const appPriority = new Map(
    appCandidates.map((value, index) => [value, index] as const),
  );

  const results = await Promise.allSettled(
    appCandidates.map((appId) =>
      request<UserMediaAsset[]>(
        "nebula",
        `/api/v1/apps/${encodeURIComponent(appId)}/user/${encodeURIComponent(userUUID)}/media?${search.toString()}`,
        {
          appIdHeader: appId,
          // Racing multiple app_id candidates for backward compatibility —
          // at least one is expected not to match, so its 403 shouldn't
          // trigger a session refresh on the caller's behalf.
          retryOnUnauthorized: false,
        },
      ),
    ),
  );

  const mergedAssets = results.flatMap((result) =>
    result.status === "fulfilled" ? result.value : [],
  );
  if (mergedAssets.length > 0) {
    return dedupeMediaAssets(mergedAssets, appPriority);
  }

  const firstRejected = results.find(
    (result): result is PromiseRejectedResult => result.status === "rejected",
  );
  if (firstRejected) {
    throw firstRejected.reason;
  }

  return [];
}

export async function signSchoolMedia(
  schoolId: string,
  objectKeys: string[],
): Promise<Record<string, string>> {
  const uniqueObjectKeys = Array.from(
    new Set(
      objectKeys.map((value) => value.trim()).filter((value) => value !== ""),
    ),
  );

  if (uniqueObjectKeys.length === 0) {
    return {};
  }
  const signedUrls: Record<string, string> = {};
  const chunks: string[][] = [];
  for (let index = 0; index < uniqueObjectKeys.length; index += 50) {
    chunks.push(uniqueObjectKeys.slice(index, index + 50));
  }

  // Chunks were signed one after another; a few at a time cuts the wait for
  // big rosters without flooding kca-proxy.
  const responses = await mapWithConcurrency(chunks, 4, (chunk) =>
    request<{
      items: SignedSchoolMediaItem[];
    }>(
      "kcaProxy",
      `/api/v1/admin/school/${encodeURIComponent(schoolId)}/media/sign`,
      {
        method: "POST",
        retryOnUnauthorized: false,
        readOnly: true,
        body: {
          object_keys: chunk,
        },
      },
    ),
  );

  for (const response of responses) {
    Object.assign(
      signedUrls,
      Object.fromEntries(
        (response.items ?? []).map((item) => [item.object_key, item.get_url]),
      ),
    );
  }

  return signedUrls;
}

export async function approveReservation(
  adminUser: string,
  managedAppId: string,
  reservationUUID: string,
): Promise<PackSpotReservation> {
  return request<PackSpotReservation>(
    "hubStore",
    `/api/v1/admin/${encodeURIComponent(adminUser)}/pack/term-reservation/${encodeURIComponent(reservationUUID)}/approve`,
    {
      method: "POST",
      appIdHeader: managedAppId,
    },
  );
}

export async function denyReservation(
  adminUser: string,
  managedAppId: string,
  reservationUUID: string,
): Promise<PackSpotReservation> {
  return request<PackSpotReservation>(
    "hubStore",
    `/api/v1/admin/${encodeURIComponent(adminUser)}/pack/term-reservation/${encodeURIComponent(reservationUUID)}/deny`,
    {
      method: "POST",
      appIdHeader: managedAppId,
    },
  );
}

export async function fetchStudentProfile(
  managedAppId: string,
  userUUID: string,
): Promise<StudentProfileBundle> {
  const primaryAppId = managedAppId.trim();
  const encodedAppId = encodeURIComponent(primaryAppId);
  const encodedUserUUID = encodeURIComponent(userUUID);
  const appCandidates = buildManagedAppCandidates(primaryAppId);
  const appPriority = new Map(
    appCandidates.map((value, index) => [value, index] as const),
  );

  const [user, memberships, deviceResults] = await Promise.all([
    request<NebulaUser>(
      "nebula",
      `/api/v1/apps/${encodedAppId}/user/${encodedUserUUID}`,
      {
        appIdHeader: primaryAppId,
      },
    ),
    request<UserSchoolMembership[]>(
      "nebula",
      `/api/v1/apps/${encodedAppId}/user/${encodedUserUUID}/school-memberships`,
      {
        appIdHeader: primaryAppId,
      },
    ),
    Promise.allSettled(
      appCandidates.map((appId) =>
        request<RegisteredDevice[]>(
          "nebula",
          `/api/v1/apps/${encodeURIComponent(appId)}/user/${encodedUserUUID}/registered-devices`,
          {
            appIdHeader: appId,
            // Racing multiple app_id candidates for backward compatibility
            // — at least one is expected not to match.
            retryOnUnauthorized: false,
          },
        ),
      ),
    ),
  ]);

  const mergedDevices = deviceResults.flatMap((result) =>
    result.status === "fulfilled" ? result.value : [],
  );

  return {
    user,
    memberships,
    devices: dedupeRegisteredDevices(mergedDevices, appPriority),
  };
}

export async function fetchStudentPublicProfile(
  managedAppId: string,
  schoolId: string,
  targetUserUUID: string,
): Promise<StudentPublicProfile> {
  const search = new URLSearchParams({
    school_id: schoolId,
    posts_limit: "1",
  });
  try {
    const profile = await request<StudentPublicProfile>(
      "kcaProxy",
      `/api/v1/user/social/profiles/${encodeURIComponent(targetUserUUID)}?${search.toString()}`,
      {
        appIdHeader: managedAppId,
        // Called once per student while hydrating a whole roster — a 403
        // here (e.g. no visible public profile for this student) is
        // routine and expected, not a signal the caller's own session is
        // stale. Letting each of these independently trigger a session
        // refresh caused a refresh-and-rerender storm on rosters where
        // many students hit this at once.
        retryOnUnauthorized: false,
      },
    );
    if (profile.user.profile_image_url?.trim()) {
      return profile;
    }

    const signedAvatarUrl = await resolveSignedUserProfileImageUrl(
      managedAppId,
      schoolId,
      targetUserUUID,
    ).catch(() => null);
    if (!signedAvatarUrl) {
      return profile;
    }

    return {
      ...profile,
      user: {
        ...profile.user,
        profile_image_url: signedAvatarUrl,
      },
    };
  } catch {
    const [summary, mediaAssets] = await Promise.all([
      request<RouteHistorySummary>(
        "nebula",
        `/api/v1/apps/${encodeURIComponent(managedAppId)}/user/${encodeURIComponent(targetUserUUID)}/route-history/summary?${new URLSearchParams(
          {
            school_id: schoolId,
          },
        ).toString()}`,
        {
          appIdHeader: managedAppId,
        },
      ),
      fetchUserMediaAssets(
        managedAppId,
        targetUserUUID,
        "user_profile",
        targetUserUUID,
      ).catch(() => [] as UserMediaAsset[]),
    ]);

    const avatarAsset = pickAvatarAsset(mediaAssets);
    const signedAvatarUrls: Record<string, string> = avatarAsset?.object_key
      ? await signSchoolMedia(schoolId, [avatarAsset.object_key]).catch(
          () => ({}) as Record<string, string>,
        )
      : {};
    const signedAvatarUrl = avatarAsset?.object_key
      ? (signedAvatarUrls[avatarAsset.object_key] ?? null)
      : null;

    return {
      user: {
        user_uuid: targetUserUUID,
        first_name: "",
        last_name: "",
        email: "",
        username: "",
        school_id: schoolId,
        campus_id: "",
        student_id: "",
        profile_image_url: signedAvatarUrl,
        is_friend: false,
        is_pending: false,
      },
      total_point_count: summary.total_point_count ?? 0,
      active_challenges: [],
      posts: [],
    };
  }
}

export async function fetchStudentRouteHistory(
  managedAppId: string,
  schoolId: string,
  targetUserUUID: string,
): Promise<StudentRouteHistorySession[]> {
  const search = new URLSearchParams({
    school_id: schoolId,
  });

  const sessions = await request<StudentRouteHistorySession[]>(
    "nebula",
    `/api/v1/apps/${encodeURIComponent(managedAppId)}/user/${encodeURIComponent(targetUserUUID)}/route-history?${search.toString()}`,
    {
      appIdHeader: managedAppId,
    },
  );

  return normalizeStudentRouteHistorySessions(sessions);
}

// Every student's route history for a school in one paginated sweep, for the
// dashboard's aggregate views. The server strips the GPS trail from each row
// (the dashboard only aggregates summary fields / visited POIs / penalty
// events), so this stays small even for large schools.
//
// Runaway guard only — not a data cap. At pageSize 500 this is 5,000,000
// sessions, and it throws rather than silently returning a truncated result,
// because the dashboard's totals/leaderboards would otherwise be wrong.
const SCHOOL_ROUTE_HISTORY_MAX_PAGES = 10_000;

export async function fetchSchoolRouteHistory(
  managedAppId: string,
  schoolId: string,
  options: {
    from?: number;
    to?: number;
    pageSize?: number;
    onPage?: (loaded: number) => void;
  } = {},
): Promise<StudentRouteHistorySession[]> {
  const pageSize = Math.max(1, Math.min(1000, options.pageSize ?? 500));
  const collected: StudentRouteHistorySession[] = [];
  let offset = 0;

  for (let page = 0; ; page += 1) {
    if (page >= SCHOOL_ROUTE_HISTORY_MAX_PAGES) {
      throw new Error(
        "School route history did not finish paginating; aborting to avoid a runaway request.",
      );
    }

    const search = new URLSearchParams({
      limit: String(pageSize),
      offset: String(offset),
    });
    if (typeof options.from === "number") {
      search.set("from", String(Math.trunc(options.from)));
    }
    if (typeof options.to === "number") {
      search.set("to", String(Math.trunc(options.to)));
    }

    const payload = await request<{
      items?: StudentRouteHistorySession[];
      has_more?: boolean;
    }>(
      "nebula",
      `/api/v1/apps/${encodeURIComponent(managedAppId)}/schools/${encodeURIComponent(schoolId)}/route-history?${search.toString()}`,
      { appIdHeader: managedAppId },
    );

    const items = Array.isArray(payload?.items) ? payload.items : [];
    collected.push(...items);
    options.onPage?.(collected.length);

    if (!payload?.has_more || items.length === 0) {
      break;
    }
    offset += items.length;
  }

  return normalizeStudentRouteHistorySessions(collected);
}

export async function fetchRouteHistoryPenaltyReviews(
  managedAppId: string,
  schoolId: string,
  options: { status?: string; limit?: number; offset?: number } = {},
): Promise<RouteHistoryPenaltyReview[]> {
  const search = new URLSearchParams();
  if (options.status?.trim()) {
    search.set("status", options.status.trim());
  }
  search.set("limit", String(options.limit ?? 50));
  search.set("offset", String(options.offset ?? 0));

  return request<RouteHistoryPenaltyReview[]>(
    "nebula",
    `/api/v1/apps/${encodeURIComponent(managedAppId)}/schools/${encodeURIComponent(schoolId)}/route-history-penalty-reviews?${search.toString()}`,
    {
      appIdHeader: managedAppId,
    },
  );
}

export async function updateRouteHistoryPenaltyReview(
  managedAppId: string,
  schoolId: string,
  reviewUUID: string,
  input: RouteHistoryPenaltyReviewUpdateInput,
): Promise<RouteHistoryPenaltyReview> {
  return request<RouteHistoryPenaltyReview>(
    "nebula",
    `/api/v1/apps/${encodeURIComponent(managedAppId)}/schools/${encodeURIComponent(schoolId)}/route-history-penalty-reviews/${encodeURIComponent(reviewUUID)}`,
    {
      method: "PATCH",
      body: input,
      appIdHeader: managedAppId,
    },
  );
}

function normalizeRouteUnixSeconds(value?: number | null): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
    return 0;
  }
  return value > 9_999_999_999 ? Math.floor(value / 1000) : value;
}

function getRoutePointUnixSeconds(
  point?: StudentRouteHistoryPoint | null,
): number {
  return normalizeRouteUnixSeconds(point?.timestamp);
}

function normalizeStudentRouteHistorySessions(
  sessions: StudentRouteHistorySession[],
): StudentRouteHistorySession[] {
  return [...sessions]
    .map((session) => {
      const sortedPoints = [...(session.points ?? [])].sort(
        (left, right) => left.timestamp - right.timestamp,
      );
      const firstPointStartedAt = getRoutePointUnixSeconds(sortedPoints[0]);
      const lastPointEndedAt = getRoutePointUnixSeconds(
        sortedPoints[sortedPoints.length - 1],
      );
      const startedAt =
        firstPointStartedAt || normalizeRouteUnixSeconds(session.started_at);
      const endedAt =
        lastPointEndedAt || normalizeRouteUnixSeconds(session.ended_at);

      return {
        ...session,
        started_at: startedAt,
        ended_at: endedAt || session.ended_at,
        duration_seconds:
          startedAt && endedAt && endedAt >= startedAt
            ? endedAt - startedAt
            : session.duration_seconds,
        points: sortedPoints,
      };
    })
    .sort((left, right) => right.started_at - left.started_at);
}

export interface StudentParkingViolation {
  violation_uuid: string;
  app_id: string;
  school_id: string;
  user_uuid: string;
  membership_uuid?: string | null;
  registered_device_uuid?: string | null;
  reported_by_user_uuid: string;
  violation_type: string;
  // The admin's or officer's own title when violation_type is "other".
  violation_title?: string;
  description: string;
  admin_notes: string;
  appeal_description: string;
  status: string;
  appealed_at?: number | null;
  payment_amount_cents?: number | null;
  fee_rule_uuid?: string | null;
  payment_amount_source?: string | null;
  payment_requested_at?: number | null;
  payment_collected_at?: number | null;
  payment_transaction_id?: string | null;
  source_incident_report_uuid?: string | null;
  payment_charge_error?: string | null;
  payment_charge_status?: number | null;
  violation_latitude?: number | null;
  violation_longitude?: number | null;
  location_accuracy_meters?: number | null;
  location_captured_at?: number | null;
  active: boolean;
  created_at: number;
  updated_at: number;
}

export interface StudentParkingViolationHistoryEvent {
  history_uuid: string;
  app_id: string;
  school_id: string;
  violation_uuid: string;
  user_uuid: string;
  event_type: string;
  status?: string | null;
  note: string;
  actor_user_uuid?: string | null;
  media_uuid?: string | null;
  created_at: number;
  updated_at: number;
}

export interface StudentParkingViolationUpdateInput {
  status?: string;
  admin_notes?: string;
  description?: string;
  violation_type?: string;
  violation_title?: string;
  payment_amount_cents?: number | null;
  payment_requested_at?: number | null;
  payment_collected_at?: number | null;
  active?: boolean;
}

export type ParkingIncidentReportType =
  "reserved_spot_occupied" | "improper_parking" | "blocking_access" | "other";

export type ParkingIncidentReportStatus =
  "submitted" | "under_review" | "resolved" | "dismissed";

export type ParkingIncidentResponsibilityConsequence =
  "none" | "points" | "fine";

export interface StudentParkingIncidentReport {
  report_uuid: string;
  app_id: string;
  school_id: string;
  reporter_user_uuid: string;
  reporter_membership_uuid?: string | null;
  report_type: ParkingIncidentReportType;
  pack_uuid?: string | null;
  spot_uuid?: string | null;
  reservation_uuid?: string | null;
  description: string;
  violation_latitude?: number | null;
  violation_longitude?: number | null;
  location_accuracy_meters?: number | null;
  location_captured_at?: number | null;
  status: ParkingIncidentReportStatus;
  student_visible_note?: string;
  admin_notes?: string;
  reviewed_by_user_uuid?: string | null;
  reviewed_at?: number | null;
  assigned_user_uuid?: string | null;
  assigned_membership_uuid?: string | null;
  assigned_registered_device_uuid?: string | null;
  assigned_by_user_uuid?: string | null;
  assigned_at?: number | null;
  assignment_note?: string;
  // "tag" while the responsible student is an unconfirmed match from the
  // scanned identification tag (the student can't see the report yet);
  // "admin" or unset once an admin assigned or confirmed them.
  assignment_source?: "tag" | "admin" | string | null;
  // The device identification tag the reporter scanned, if any.
  scanned_pass_uuid?: string | null;
  flagged_for_enforcement?: boolean;
  flag_priority?: "normal" | "urgent" | string;
  flag_note?: string;
  flagged_by_user_uuid?: string | null;
  flagged_at?: number | null;
  flag_resolved_at?: number | null;
  linked_violation_uuid?: string | null;
  violation_issued_at?: number | null;
  responsibility_consequence?:
    ParkingIncidentResponsibilityConsequence | string;
  responsibility_points_lost?: number;
  responsibility_fine_cents?: number | null;
  responsibility_note?: string;
  responsibility_decided_by_user_uuid?: string | null;
  responsibility_decided_at?: number | null;
  active: boolean;
  created_at: number;
  updated_at: number;
  media_assets?: UserMediaAsset[];
}

// Another report or violation at the school that shares this report's
// student, vehicle, or scanned tag.
export interface ParkingIncidentRelatedRecord {
  uuid: string;
  type: string;
  status: string;
  created_at: number;
  matched_on: Array<"student" | "vehicle" | "tag">;
}

export interface ParkingIncidentScannedPass {
  pass_uuid: string;
  school_id: string;
  status: ParkingPassStatus;
  registered_device_uuid?: string | null;
  user_uuid?: string | null;
  deactivated_reason?: ParkingPassDeactivatedReason | null;
}

export interface ParkingIncidentReportContext {
  report_uuid: string;
  scanned_pass?: ParkingIncidentScannedPass | null;
  // The assigned student and vehicle, else the scanned tag's.
  student_user_uuid?: string | null;
  registered_device_uuid?: string | null;
  related_reports: ParkingIncidentRelatedRecord[];
  related_violations: ParkingIncidentRelatedRecord[];
}

export interface StudentParkingIncidentReportUpdateInput {
  status?: ParkingIncidentReportStatus;
  admin_notes?: string;
  student_visible_note?: string;
  active?: boolean;
}

export interface StudentParkingIncidentReportAssignmentInput {
  assigned_user_uuid: string;
  assigned_membership_uuid?: string | null;
  assigned_registered_device_uuid?: string | null;
  assignment_note?: string;
  responsibility_consequence?: ParkingIncidentResponsibilityConsequence;
  responsibility_points_lost?: number | null;
  responsibility_fine_cents?: number | null;
  responsibility_note?: string;
}

export interface StudentParkingIncidentReportFlagInput {
  priority?: "normal" | "urgent";
  note?: string;
}

export interface StudentParkingIncidentReportIssueViolationInput {
  user_uuid: string;
  membership_uuid?: string | null;
  registered_device_uuid?: string | null;
  violation_type?: string;
  violation_title?: string;
  description: string;
  status?: string;
  admin_notes?: string;
  student_visible_note?: string;
  payment_amount_cents?: number | null;
  payment_requested_at?: number | null;
  violation_latitude?: number | null;
  violation_longitude?: number | null;
  location_accuracy_meters?: number | null;
  location_captured_at?: number | null;
}

export interface StudentParkingIncidentReportIssueViolationResponse {
  report: StudentParkingIncidentReport;
  violation: StudentParkingViolation;
}

function mergeParkingIncidentReportResults(
  results: PromiseSettledResult<StudentParkingIncidentReport[]>[],
  appPriority: Map<string, number>,
): StudentParkingIncidentReport[] {
  const mergedReports = results.flatMap((result) =>
    result.status === "fulfilled" ? result.value : [],
  );
  if (mergedReports.length === 0) {
    return [];
  }
  return Array.from(
    new Map(
      mergedReports
        .sort((left, right) => {
          const appDelta =
            (appPriority.get(left.app_id) ?? appPriority.size) -
            (appPriority.get(right.app_id) ?? appPriority.size);
          if (appDelta !== 0) {
            return appDelta;
          }
          return (right.created_at ?? 0) - (left.created_at ?? 0);
        })
        .map((report) => [report.report_uuid, report]),
    ).values(),
  ).sort((left, right) => (right.created_at ?? 0) - (left.created_at ?? 0));
}

export interface ParkingViolationFeeRule {
  fee_rule_uuid: string;
  app_id: string;
  school_id: string;
  campus_id?: string | null;
  violation_type: string;
  device_type?: string | null;
  powertrain_type?: string | null;
  amount_cents: number;
  label: string;
  active: boolean;
  created_at: number;
  updated_at: number;
}

export interface ParkingViolationFeeRuleInput {
  campus_id?: string | null;
  violation_type: string;
  device_type?: string | null;
  powertrain_type?: string | null;
  amount_cents: number;
  label: string;
  active?: boolean;
}

export interface AdminParkingViolationMediaUploadInitResponse {
  object_key: string;
  put_url: string;
  content_type: string;
  expires_in: number;
}

export interface AdminParkingViolationMediaUploadResponse {
  media: UploadedEntityMedia["media"];
  expires_in: number;
}

export type CustomNotificationAudience =
  | "school"
  | "student"
  | "external_ids"
  | "student_tags"
  | "onesignal"
  | "subscription";

export interface SchoolCustomNotificationInput {
  audience: CustomNotificationAudience;
  target_label?: string;
  title: string;
  message: string;
  url?: string;
  image_url?: string;
  large_icon?: string;
  small_icon?: string;
  user_uuids?: string[];
  external_ids?: string[];
  target_tags?: Array<{
    key: "user_uuid" | "membership_uuid" | "student_id";
    value: string;
  }>;
  onesignal_ids?: string[];
  subscription_ids?: string[];
  data?: Record<string, unknown>;
}

export interface SchoolCustomNotificationResponse {
  app_id: string;
  school_id: string;
  audience: string;
  provider: string;
  message?: string;
  provider_message_id?: string;
  provider_recipients?: unknown;
  provider_response?: Record<string, unknown>;
  provider_targeting?: Record<string, unknown>;
}

export interface SchoolDashboardNotificationHistoryEntry {
  notification_uuid: string;
  app_id: string;
  school_id: string;
  actor_user_uuid?: string;
  audience: CustomNotificationAudience | string;
  target_label: string;
  target_user_uuids: string[];
  target_external_ids: string[];
  target_tags: Array<{
    key: "user_uuid" | "membership_uuid" | "student_id";
    value: string;
  }>;
  target_onesignal_ids: string[];
  target_subscription_ids: string[];
  title: string;
  message: string;
  url: string;
  image_url: string;
  large_icon: string;
  small_icon: string;
  status: "sent" | "failed" | string;
  error_message?: string;
  provider?: string;
  provider_message_id?: string;
  provider_recipients?: unknown;
  provider_response?: Record<string, unknown>;
  provider_targeting?: Record<string, unknown>;
  recipient_count?: number | null;
  data: Record<string, unknown>;
  created_at: number;
}

export async function sendSchoolCustomNotification(
  managedAppId: string,
  schoolId: string,
  input: SchoolCustomNotificationInput,
): Promise<SchoolCustomNotificationResponse> {
  return request<SchoolCustomNotificationResponse>(
    "kcaProxy",
    `/api/v1/admin/school/${encodeURIComponent(schoolId)}/notifications/custom`,
    {
      method: "POST",
      body: {
        managed_app_id: managedAppId,
        audience: input.audience,
        target_label: input.target_label ?? "",
        title: input.title,
        message: input.message,
        url: input.url ?? "",
        image_url: input.image_url ?? "",
        large_icon: input.large_icon ?? "",
        small_icon: input.small_icon ?? "",
        user_uuids: input.user_uuids ?? [],
        external_ids: input.external_ids ?? [],
        target_tags: input.target_tags ?? [],
        onesignal_ids: input.onesignal_ids ?? [],
        subscription_ids: input.subscription_ids ?? [],
        data: input.data ?? {},
      },
      appIdHeader: currentSession?.authAppId ?? managedAppId,
    },
  );
}

export async function fetchSchoolDashboardNotificationHistory(
  managedAppId: string,
  schoolId: string,
  limit = 50,
): Promise<SchoolDashboardNotificationHistoryEntry[]> {
  const query = new URLSearchParams({
    managed_app_id: managedAppId,
    limit: String(limit),
  });
  return request<SchoolDashboardNotificationHistoryEntry[]>(
    "kcaProxy",
    `/api/v1/admin/school/${encodeURIComponent(schoolId)}/notifications/history?${query.toString()}`,
    {
      appIdHeader: currentSession?.authAppId ?? managedAppId,
    },
  );
}

export async function fetchStudentParkingViolations(
  managedAppId: string,
  schoolId: string,
  targetUserUUID: string,
): Promise<StudentParkingViolation[]> {
  const search = new URLSearchParams({
    managed_app_id: managedAppId,
    user_uuid: targetUserUUID,
  });

  return request<StudentParkingViolation[]>(
    "kcaProxy",
    `/api/v1/admin/school/${encodeURIComponent(schoolId)}/violations?${search.toString()}`,
    {
      appIdHeader: currentSession?.authAppId ?? managedAppId,
    },
  );
}

export async function fetchSchoolParkingViolations(
  managedAppId: string,
  schoolId: string,
  options: {
    userUUID?: string;
    membershipUUID?: string;
    includeInactive?: boolean;
  } = {},
): Promise<StudentParkingViolation[]> {
  // Like parking reports, violations can live under a compatibility app ID
  // (a violation issued from such a report keeps the report's app), so
  // query every candidate and merge.
  const appCandidates = buildManagedAppCandidates(managedAppId);
  const appPriority = new Map(
    appCandidates.map((value, index) => [value, index] as const),
  );
  const buildSearch = (appId: string) => {
    const search = new URLSearchParams({
      managed_app_id: appId,
    });
    if (options.userUUID?.trim()) {
      search.set("user_uuid", options.userUUID.trim());
    }
    if (options.membershipUUID?.trim()) {
      search.set("membership_uuid", options.membershipUUID.trim());
    }
    if (options.includeInactive) {
      search.set("include_inactive", "true");
    }
    return search;
  };

  const results = await Promise.allSettled(
    appCandidates.map((appId, index) =>
      request<StudentParkingViolation[]>(
        "kcaProxy",
        `/api/v1/admin/school/${encodeURIComponent(schoolId)}/violations?${buildSearch(appId).toString()}`,
        {
          appIdHeader: currentSession?.authAppId ?? appId,
          // The managed app's request keeps the usual session recovery (an
          // expired token is refreshed). Compatibility candidates are
          // expected not to match, and a 403 from one isn't a sign the
          // session is stale.
          retryOnUnauthorized: index === 0,
        },
      ),
    ),
  );
  // A candidate app the school doesn't use answers 403 or 404; that's
  // expected. Any other failure (including the managed app's own request
  // failing at all) means the list would be incomplete, so it's thrown
  // rather than returned as a short list.
  results.forEach((result, index) => {
    if (result.status !== "rejected") {
      return;
    }
    const status =
      result.reason instanceof ApiRequestError ? result.reason.status : 0;
    if (index === 0 || (status !== 403 && status !== 404)) {
      throw result.reason;
    }
  });
  const merged = results.flatMap((result) =>
    result.status === "fulfilled" ? (result.value ?? []) : [],
  );
  return Array.from(
    new Map(
      merged
        .sort(
          (left, right) =>
            (appPriority.get(right.app_id) ?? appPriority.size) -
            (appPriority.get(left.app_id) ?? appPriority.size),
        )
        .map((violation) => [violation.violation_uuid, violation]),
    ).values(),
  ).sort((left, right) => (right.created_at ?? 0) - (left.created_at ?? 0));
}

export async function fetchSchoolParkingIncidentReports(
  managedAppId: string,
  schoolId: string,
  options: {
    status?: string;
    reportType?: string;
    includeInactive?: boolean;
    limit?: number;
    offset?: number;
  } = {},
): Promise<StudentParkingIncidentReport[]> {
  const appCandidates = buildManagedAppCandidates(managedAppId);
  const appPriority = new Map(
    appCandidates.map((value, index) => [value, index] as const),
  );

  const buildSearch = (appId: string) => {
    const search = new URLSearchParams({
      managed_app_id: appId,
    });
    if (options.status?.trim()) {
      search.set("status", options.status.trim());
    }
    if (options.reportType?.trim()) {
      search.set("report_type", options.reportType.trim());
    }
    if (options.includeInactive) {
      search.set("include_inactive", "true");
    }
    if (options.limit) {
      search.set("limit", String(options.limit));
    }
    if (options.offset) {
      search.set("offset", String(options.offset));
    }
    return search;
  };

  const results = await Promise.allSettled(
    appCandidates.map((appId) =>
      request<StudentParkingIncidentReport[]>(
        "kcaProxy",
        `/api/v1/admin/school/${encodeURIComponent(schoolId)}/parking-incident-reports?${buildSearch(appId).toString()}`,
        {
          appIdHeader: currentSession?.authAppId ?? appId,
          // Racing multiple app_id candidates for backward compatibility —
          // at least one (typically the legacy juise-admin-app one) is
          // expected not to match and 403, which isn't a signal the
          // session itself is stale.
          retryOnUnauthorized: false,
        },
      ),
    ),
  );

  const reports = mergeParkingIncidentReportResults(results, appPriority);
  if (reports.length > 0) {
    return reports;
  }

  const firstRejected = results.find(
    (result): result is PromiseRejectedResult => result.status === "rejected",
  );
  if (firstRejected) {
    throw firstRejected.reason;
  }

  return [];
}

export async function fetchSchoolParkingIncidentReport(
  managedAppId: string,
  schoolId: string,
  reportUUID: string,
): Promise<StudentParkingIncidentReport> {
  const search = new URLSearchParams({
    managed_app_id: managedAppId,
  });

  return request<StudentParkingIncidentReport>(
    "kcaProxy",
    `/api/v1/admin/school/${encodeURIComponent(schoolId)}/parking-incident-reports/${encodeURIComponent(reportUUID)}?${search.toString()}`,
    {
      appIdHeader: currentSession?.authAppId ?? managedAppId,
    },
  );
}

// Finds one report by UUID under any of the managed app's IDs (some reports
// live under a compatibility app ID, as the list call accounts for).
export async function findSchoolParkingIncidentReport(
  managedAppId: string,
  schoolId: string,
  reportUUID: string,
): Promise<StudentParkingIncidentReport> {
  let lastError: unknown = new Error("Parking report not found");
  for (const appId of buildManagedAppCandidates(managedAppId)) {
    try {
      return await fetchSchoolParkingIncidentReport(appId, schoolId, reportUUID);
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}

export async function fetchSchoolParkingIncidentReportContext(
  managedAppId: string,
  schoolId: string,
  reportUUID: string,
): Promise<ParkingIncidentReportContext> {
  const search = new URLSearchParams({
    managed_app_id: managedAppId,
  });

  const context = await request<ParkingIncidentReportContext>(
    "kcaProxy",
    `/api/v1/admin/school/${encodeURIComponent(schoolId)}/parking-incident-reports/${encodeURIComponent(reportUUID)}/context?${search.toString()}`,
    {
      appIdHeader: currentSession?.authAppId ?? managedAppId,
    },
  );
  return {
    ...context,
    related_reports: context.related_reports ?? [],
    related_violations: context.related_violations ?? [],
  };
}

export async function updateSchoolParkingIncidentReport(
  managedAppId: string,
  schoolId: string,
  reportUUID: string,
  input: StudentParkingIncidentReportUpdateInput,
): Promise<StudentParkingIncidentReport> {
  const search = new URLSearchParams({
    managed_app_id: managedAppId,
  });

  return request<StudentParkingIncidentReport>(
    "kcaProxy",
    `/api/v1/admin/school/${encodeURIComponent(schoolId)}/parking-incident-reports/${encodeURIComponent(reportUUID)}?${search.toString()}`,
    {
      method: "PATCH",
      body: input,
      appIdHeader: currentSession?.authAppId ?? managedAppId,
    },
  );
}

export async function deleteSchoolParkingIncidentReport(
  managedAppId: string,
  schoolId: string,
  reportUUID: string,
): Promise<StudentParkingIncidentReport> {
  const search = new URLSearchParams({
    managed_app_id: managedAppId,
  });

  return request<StudentParkingIncidentReport>(
    "kcaProxy",
    `/api/v1/admin/school/${encodeURIComponent(schoolId)}/parking-incident-reports/${encodeURIComponent(reportUUID)}?${search.toString()}`,
    {
      method: "DELETE",
      appIdHeader: currentSession?.authAppId ?? managedAppId,
    },
  );
}

export async function assignSchoolParkingIncidentReport(
  managedAppId: string,
  schoolId: string,
  reportUUID: string,
  input: StudentParkingIncidentReportAssignmentInput,
): Promise<StudentParkingIncidentReport> {
  const search = new URLSearchParams({ managed_app_id: managedAppId });
  return request<StudentParkingIncidentReport>(
    "kcaProxy",
    `/api/v1/admin/school/${encodeURIComponent(schoolId)}/parking-incident-reports/${encodeURIComponent(reportUUID)}/assignment?${search.toString()}`,
    {
      method: "PATCH",
      body: input,
      appIdHeader: currentSession?.authAppId ?? managedAppId,
    },
  );
}

export async function flagSchoolParkingIncidentReport(
  managedAppId: string,
  schoolId: string,
  reportUUID: string,
  input: StudentParkingIncidentReportFlagInput,
): Promise<StudentParkingIncidentReport> {
  const search = new URLSearchParams({ managed_app_id: managedAppId });
  return request<StudentParkingIncidentReport>(
    "kcaProxy",
    `/api/v1/admin/school/${encodeURIComponent(schoolId)}/parking-incident-reports/${encodeURIComponent(reportUUID)}/flag?${search.toString()}`,
    {
      method: "POST",
      body: input,
      appIdHeader: currentSession?.authAppId ?? managedAppId,
    },
  );
}

export async function clearSchoolParkingIncidentReportFlag(
  managedAppId: string,
  schoolId: string,
  reportUUID: string,
): Promise<StudentParkingIncidentReport> {
  const search = new URLSearchParams({ managed_app_id: managedAppId });
  return request<StudentParkingIncidentReport>(
    "kcaProxy",
    `/api/v1/admin/school/${encodeURIComponent(schoolId)}/parking-incident-reports/${encodeURIComponent(reportUUID)}/clear-flag?${search.toString()}`,
    {
      method: "POST",
      appIdHeader: currentSession?.authAppId ?? managedAppId,
    },
  );
}

export async function issueSchoolParkingIncidentReportViolation(
  managedAppId: string,
  schoolId: string,
  reportUUID: string,
  input: StudentParkingIncidentReportIssueViolationInput,
): Promise<StudentParkingIncidentReportIssueViolationResponse> {
  const search = new URLSearchParams({ managed_app_id: managedAppId });
  return request<StudentParkingIncidentReportIssueViolationResponse>(
    "kcaProxy",
    `/api/v1/admin/school/${encodeURIComponent(schoolId)}/parking-incident-reports/${encodeURIComponent(reportUUID)}/issue-violation?${search.toString()}`,
    {
      method: "POST",
      body: input,
      appIdHeader: currentSession?.authAppId ?? managedAppId,
    },
  );
}

// ── Social post reports (content moderation) ────────────────────────────────

export interface SocialModerationUser {
  user_uuid: string;
  first_name: string;
  last_name: string;
  username: string;
  email: string;
  student_id: string;
  profile_image_object_key?: string;
}

export interface SocialPostReport {
  report_uuid: string;
  app_id: string;
  school_id: string;
  activity_uuid: string;
  reported_user_uuid: string;
  reporter_user_uuid: string;
  reason: string;
  details?: string;
  /** Post text captured when this report was filed (edit-proof evidence). */
  reported_post_text?: string;
  status: "open" | "actioned" | "dismissed";
  resolution?: "" | "post_removed" | "user_banned" | "dismissed";
  resolved_by_user_uuid?: string;
  resolved_at?: number;
  created_at: number;
  updated_at: number;
}

export interface SocialPostReportSummary {
  report: SocialPostReport;
  report_count: number;
  post_active: boolean;
  post_hidden: boolean;
  post_text: string;
  post_created_at: number;
  reported_user?: SocialModerationUser;
  latest_reporter?: SocialModerationUser;
}

export interface SocialPostReportDetail {
  activity_uuid: string;
  school_id: string;
  post_text: string;
  /** Post text as it read when the anchor report was filed. */
  reported_post_text?: string;
  post_active: boolean;
  post_hidden: boolean;
  post_created_at: number;
  report_count: number;
  reported_user?: SocialModerationUser;
  reported_user_banned: boolean;
  reports: SocialPostReport[];
  reporters: SocialModerationUser[];
}

export type SocialPostReportAction = "remove_post" | "dismiss" | "ban_user";

export async function fetchSchoolSocialPostReports(
  managedAppId: string,
  schoolId: string,
  options: { status?: string; limit?: number; offset?: number } = {},
): Promise<SocialPostReportSummary[]> {
  const query = new URLSearchParams();
  if (options.status?.trim()) {
    query.set("status", options.status.trim());
  }
  if (options.limit && options.limit > 0) {
    query.set("limit", String(options.limit));
  }
  if (options.offset && options.offset > 0) {
    query.set("offset", String(options.offset));
  }
  const suffix = query.toString() ? `?${query.toString()}` : "";
  return request<SocialPostReportSummary[]>(
    "nebula",
    `/api/v1/apps/${encodeURIComponent(managedAppId)}/schools/${encodeURIComponent(schoolId)}/social-post-reports${suffix}`,
    { appIdHeader: managedAppId },
  );
}

export async function fetchSchoolSocialPostReport(
  managedAppId: string,
  schoolId: string,
  reportUUID: string,
): Promise<SocialPostReportDetail> {
  return request<SocialPostReportDetail>(
    "nebula",
    `/api/v1/apps/${encodeURIComponent(managedAppId)}/schools/${encodeURIComponent(schoolId)}/social-post-reports/${encodeURIComponent(reportUUID)}`,
    { appIdHeader: managedAppId },
  );
}

export async function resolveSchoolSocialPostReport(
  managedAppId: string,
  schoolId: string,
  reportUUID: string,
  action: SocialPostReportAction,
): Promise<SocialPostReportDetail> {
  return request<SocialPostReportDetail>(
    "nebula",
    `/api/v1/apps/${encodeURIComponent(managedAppId)}/schools/${encodeURIComponent(schoolId)}/social-post-reports/${encodeURIComponent(reportUUID)}/resolve`,
    { method: "POST", body: { action }, appIdHeader: managedAppId },
  );
}

// ── Social comment reports (content moderation) ─────────────────────────────

export interface SocialCommentReport {
  report_uuid: string;
  app_id: string;
  school_id: string;
  activity_uuid: string;
  comment_uuid: string;
  reported_user_uuid: string;
  reporter_user_uuid: string;
  reason: string;
  details?: string;
  /** Comment text captured when this report was filed. */
  reported_comment_text?: string;
  status: "open" | "actioned" | "dismissed";
  resolution?: "" | "comment_removed" | "user_banned" | "dismissed";
  resolved_by_user_uuid?: string;
  resolved_at?: number;
  created_at: number;
  updated_at: number;
}

export interface SocialCommentReportSummary {
  report: SocialCommentReport;
  report_count: number;
  comment_active: boolean;
  comment_hidden: boolean;
  comment_text: string;
  comment_created_at: number;
  reported_user?: SocialModerationUser;
  latest_reporter?: SocialModerationUser;
}

export interface SocialCommentReportDetail {
  comment_uuid: string;
  activity_uuid: string;
  school_id: string;
  comment_text: string;
  reported_comment_text?: string;
  comment_active: boolean;
  comment_hidden: boolean;
  comment_created_at: number;
  /** The post the comment was left on, for context. */
  post_text: string;
  post_author?: SocialModerationUser;
  /** For a reported reply: the comment it was answering. */
  parent_comment_text?: string;
  report_count: number;
  reported_user?: SocialModerationUser;
  reported_user_banned: boolean;
  reports: SocialCommentReport[];
  reporters: SocialModerationUser[];
}

export type SocialCommentReportAction = "remove_comment" | "dismiss" | "ban_user";

export async function fetchSchoolSocialCommentReports(
  managedAppId: string,
  schoolId: string,
  options: { status?: string; limit?: number; offset?: number } = {},
): Promise<SocialCommentReportSummary[]> {
  const query = new URLSearchParams();
  if (options.status?.trim()) {
    query.set("status", options.status.trim());
  }
  if (options.limit && options.limit > 0) {
    query.set("limit", String(options.limit));
  }
  if (options.offset && options.offset > 0) {
    query.set("offset", String(options.offset));
  }
  const suffix = query.toString() ? `?${query.toString()}` : "";
  return request<SocialCommentReportSummary[]>(
    "nebula",
    `/api/v1/apps/${encodeURIComponent(managedAppId)}/schools/${encodeURIComponent(schoolId)}/social-comment-reports${suffix}`,
    { appIdHeader: managedAppId },
  );
}

export async function fetchSchoolSocialCommentReport(
  managedAppId: string,
  schoolId: string,
  reportUUID: string,
): Promise<SocialCommentReportDetail> {
  return request<SocialCommentReportDetail>(
    "nebula",
    `/api/v1/apps/${encodeURIComponent(managedAppId)}/schools/${encodeURIComponent(schoolId)}/social-comment-reports/${encodeURIComponent(reportUUID)}`,
    { appIdHeader: managedAppId },
  );
}

export async function resolveSchoolSocialCommentReport(
  managedAppId: string,
  schoolId: string,
  reportUUID: string,
  action: SocialCommentReportAction,
): Promise<SocialCommentReportDetail> {
  return request<SocialCommentReportDetail>(
    "nebula",
    `/api/v1/apps/${encodeURIComponent(managedAppId)}/schools/${encodeURIComponent(schoolId)}/social-comment-reports/${encodeURIComponent(reportUUID)}/resolve`,
    { method: "POST", body: { action }, appIdHeader: managedAppId },
  );
}

export async function fetchSchoolParkingViolationHistory(
  managedAppId: string,
  schoolId: string,
  violationUUID: string,
): Promise<StudentParkingViolationHistoryEvent[]> {
  const search = new URLSearchParams({
    managed_app_id: managedAppId,
  });

  return request<StudentParkingViolationHistoryEvent[]>(
    "kcaProxy",
    `/api/v1/admin/school/${encodeURIComponent(schoolId)}/violations/${encodeURIComponent(violationUUID)}/history?${search.toString()}`,
    {
      appIdHeader: currentSession?.authAppId ?? managedAppId,
    },
  );
}

export async function updateSchoolParkingViolation(
  managedAppId: string,
  schoolId: string,
  violationUUID: string,
  input: StudentParkingViolationUpdateInput,
): Promise<StudentParkingViolation> {
  const search = new URLSearchParams({
    managed_app_id: managedAppId,
  });

  return request<StudentParkingViolation>(
    "kcaProxy",
    `/api/v1/admin/school/${encodeURIComponent(schoolId)}/violations/${encodeURIComponent(violationUUID)}?${search.toString()}`,
    {
      method: "PUT",
      body: input,
      appIdHeader: currentSession?.authAppId ?? managedAppId,
    },
  );
}

export async function fetchParkingViolationFeeRules(
  managedAppId: string,
  schoolId: string,
  options: { includeInactive?: boolean } = {},
): Promise<ParkingViolationFeeRule[]> {
  const search = new URLSearchParams({
    managed_app_id: managedAppId,
  });
  if (options.includeInactive) {
    search.set("include_inactive", "true");
  }

  return request<ParkingViolationFeeRule[]>(
    "kcaProxy",
    `/api/v1/admin/school/${encodeURIComponent(schoolId)}/violation-fee-rules?${search.toString()}`,
    {
      appIdHeader: currentSession?.authAppId ?? managedAppId,
    },
  );
}

export async function createParkingViolationFeeRule(
  managedAppId: string,
  schoolId: string,
  input: ParkingViolationFeeRuleInput,
): Promise<ParkingViolationFeeRule> {
  const search = new URLSearchParams({
    managed_app_id: managedAppId,
  });

  return request<ParkingViolationFeeRule>(
    "kcaProxy",
    `/api/v1/admin/school/${encodeURIComponent(schoolId)}/violation-fee-rules?${search.toString()}`,
    {
      method: "POST",
      body: input,
      appIdHeader: currentSession?.authAppId ?? managedAppId,
    },
  );
}

export async function updateParkingViolationFeeRule(
  managedAppId: string,
  schoolId: string,
  feeRuleUUID: string,
  input: ParkingViolationFeeRuleInput,
): Promise<ParkingViolationFeeRule> {
  const search = new URLSearchParams({
    managed_app_id: managedAppId,
  });

  return request<ParkingViolationFeeRule>(
    "kcaProxy",
    `/api/v1/admin/school/${encodeURIComponent(schoolId)}/violation-fee-rules/${encodeURIComponent(feeRuleUUID)}?${search.toString()}`,
    {
      method: "PUT",
      body: input,
      appIdHeader: currentSession?.authAppId ?? managedAppId,
    },
  );
}

export async function deleteParkingViolationFeeRule(
  managedAppId: string,
  schoolId: string,
  feeRuleUUID: string,
): Promise<ParkingViolationFeeRule> {
  const search = new URLSearchParams({
    managed_app_id: managedAppId,
  });

  return request<ParkingViolationFeeRule>(
    "kcaProxy",
    `/api/v1/admin/school/${encodeURIComponent(schoolId)}/violation-fee-rules/${encodeURIComponent(feeRuleUUID)}?${search.toString()}`,
    {
      method: "DELETE",
      appIdHeader: currentSession?.authAppId ?? managedAppId,
    },
  );
}

function buildManagedSchoolSearch(
  managedAppId: string,
  options?: Record<string, string | undefined>,
) {
  const search = new URLSearchParams({
    managed_app_id: managedAppId,
  });
  Object.entries(options ?? {}).forEach(([key, value]) => {
    if (value?.trim()) {
      search.set(key, value.trim());
    }
  });
  return search.toString();
}

export async function fetchSchoolIncomeSummary(
  managedAppId: string,
  schoolId: string,
  options: { todayStart?: number; pastWeekStart?: number } = {},
): Promise<SchoolIncomeSummary> {
  const search = buildManagedSchoolSearch(managedAppId, {
    today_start:
      typeof options.todayStart === "number"
        ? String(Math.floor(options.todayStart))
        : undefined,
    past_week_start:
      typeof options.pastWeekStart === "number"
        ? String(Math.floor(options.pastWeekStart))
        : undefined,
  });
  return request<SchoolIncomeSummary>(
    "kcaProxy",
    `/api/v1/admin/school/${encodeURIComponent(schoolId)}/income-summary?${search}`,
    {
      appIdHeader: currentSession?.authAppId ?? managedAppId,
    },
  );
}

export async function fetchRegisteredDeviceFeeRules(
  managedAppId: string,
  schoolId: string,
  options: { includeInactive?: boolean } = {},
): Promise<RegisteredDeviceFeeRule[]> {
  const search = buildManagedSchoolSearch(managedAppId, {
    include_inactive: options.includeInactive ? "true" : undefined,
  });
  return request<RegisteredDeviceFeeRule[]>(
    "kcaProxy",
    `/api/v1/admin/school/${encodeURIComponent(schoolId)}/registered-device-fee-rules?${search}`,
    {
      appIdHeader: currentSession?.authAppId ?? managedAppId,
    },
  );
}

export async function createRegisteredDeviceFeeRule(
  managedAppId: string,
  schoolId: string,
  input: RegisteredDeviceFeeRuleInput,
): Promise<RegisteredDeviceFeeRule> {
  const search = buildManagedSchoolSearch(managedAppId);
  return request<RegisteredDeviceFeeRule>(
    "kcaProxy",
    `/api/v1/admin/school/${encodeURIComponent(schoolId)}/registered-device-fee-rules?${search}`,
    {
      method: "POST",
      body: input,
      appIdHeader: currentSession?.authAppId ?? managedAppId,
    },
  );
}

export async function updateRegisteredDeviceFeeRule(
  managedAppId: string,
  schoolId: string,
  feeRuleUUID: string,
  input: RegisteredDeviceFeeRuleInput,
): Promise<RegisteredDeviceFeeRule> {
  const search = buildManagedSchoolSearch(managedAppId);
  return request<RegisteredDeviceFeeRule>(
    "kcaProxy",
    `/api/v1/admin/school/${encodeURIComponent(schoolId)}/registered-device-fee-rules/${encodeURIComponent(feeRuleUUID)}?${search}`,
    {
      method: "PUT",
      body: input,
      appIdHeader: currentSession?.authAppId ?? managedAppId,
    },
  );
}

export async function deleteRegisteredDeviceFeeRule(
  managedAppId: string,
  schoolId: string,
  feeRuleUUID: string,
): Promise<RegisteredDeviceFeeRule> {
  const search = buildManagedSchoolSearch(managedAppId);
  return request<RegisteredDeviceFeeRule>(
    "kcaProxy",
    `/api/v1/admin/school/${encodeURIComponent(schoolId)}/registered-device-fee-rules/${encodeURIComponent(feeRuleUUID)}?${search}`,
    {
      method: "DELETE",
      appIdHeader: currentSession?.authAppId ?? managedAppId,
    },
  );
}

export async function fetchSchoolRegisteredDevices(
  managedAppId: string,
  schoolId: string,
  status?: string,
): Promise<RegisteredDeviceReviewEntry[]> {
  const search = buildManagedSchoolSearch(managedAppId, {
    status,
  });
  return request<RegisteredDeviceReviewEntry[]>(
    "kcaProxy",
    `/api/v1/admin/school/${encodeURIComponent(schoolId)}/registered-devices?${search}`,
    {
      appIdHeader: currentSession?.authAppId ?? managedAppId,
    },
  );
}

export async function fetchSchoolBeaconLocations(
  managedAppId: string,
  schoolId: string,
  options: {
    maxAgeSeconds?: number;
    staleAfterSeconds?: number;
    limit?: number;
  } = {},
): Promise<SchoolRegisteredDeviceBeaconLocation[]> {
  // Temporarily disabled — see src/lib/flags.ts. Resolve empty so the Map
  // Overview / Campus Devices screens render without the beacon layer and
  // without hitting the endpoint.
  if (!BEACONS_ENABLED) {
    return [];
  }
  const search = buildManagedSchoolSearch(managedAppId, {
    max_age_seconds: options.maxAgeSeconds?.toString(),
    stale_after_seconds: options.staleAfterSeconds?.toString(),
    limit: options.limit?.toString(),
  });
  return request<SchoolRegisteredDeviceBeaconLocation[]>(
    "kcaProxy",
    `/api/v1/admin/school/${encodeURIComponent(schoolId)}/registered-devices/beacon-locations?${search}`,
    {
      appIdHeader: currentSession?.authAppId ?? managedAppId,
    },
  );
}

export async function approveSchoolRegisteredDevice(
  managedAppId: string,
  schoolId: string,
  registeredDeviceUUID: string,
  input: RegisteredDeviceApprovalInput,
): Promise<RegisteredDevice> {
  const search = buildManagedSchoolSearch(managedAppId);
  return request<RegisteredDevice>(
    "kcaProxy",
    `/api/v1/admin/school/${encodeURIComponent(schoolId)}/registered-devices/${encodeURIComponent(registeredDeviceUUID)}/approve?${search}`,
    {
      method: "POST",
      body: input,
      appIdHeader: currentSession?.authAppId ?? managedAppId,
    },
  );
}

export async function declineSchoolRegisteredDevice(
  managedAppId: string,
  schoolId: string,
  registeredDeviceUUID: string,
  note: string,
): Promise<RegisteredDevice> {
  const search = buildManagedSchoolSearch(managedAppId);
  return request<RegisteredDevice>(
    "kcaProxy",
    `/api/v1/admin/school/${encodeURIComponent(schoolId)}/registered-devices/${encodeURIComponent(registeredDeviceUUID)}/decline?${search}`,
    {
      method: "POST",
      body: { note },
      appIdHeader: currentSession?.authAppId ?? managedAppId,
    },
  );
}

export async function fetchSchoolParkingViolationMedia(
  managedAppId: string,
  schoolId: string,
  violationUUID: string,
  targetUserUUID: string,
): Promise<UploadedEntityMedia["media"][]> {
  const search = new URLSearchParams({
    managed_app_id: managedAppId,
    target_user_uuid: targetUserUUID,
  });

  return request<UploadedEntityMedia["media"][]>(
    "kcaProxy",
    `/api/v1/admin/school/${encodeURIComponent(schoolId)}/violations/${encodeURIComponent(violationUUID)}/media?${search.toString()}`,
    {
      appIdHeader: currentSession?.authAppId ?? managedAppId,
    },
  );
}

export async function uploadSchoolParkingViolationMedia(
  managedAppId: string,
  schoolId: string,
  violation: Pick<StudentParkingViolation, "violation_uuid" | "user_uuid">,
  file: File,
  slot = "admin_note",
): Promise<AdminParkingViolationMediaUploadResponse> {
  const authAppId = currentSession?.authAppId ?? managedAppId;
  const bearerToken = currentSession?.tokens.access_token.token;
  if (!bearerToken) {
    throw new Error("Login required");
  }

  const fileExt = file.name.split(".").pop()?.trim() ?? "";
  const contentType = file.type?.trim() || "application/octet-stream";
  const init = await request<AdminParkingViolationMediaUploadInitResponse>(
    "kcaProxy",
    `/api/v1/admin/school/${encodeURIComponent(schoolId)}/violations/${encodeURIComponent(violation.violation_uuid)}/media/upload/init`,
    {
      method: "POST",
      body: {
        target_user_uuid: violation.user_uuid,
        slot,
        file_ext: fileExt,
        content_type: contentType,
        managed_app_id: managedAppId,
      },
      appIdHeader: authAppId,
    },
  );

  const uploadResponse = await fetch(init.put_url, {
    method: "PUT",
    headers: {
      "Content-Type": init.content_type || contentType,
    },
    body: file,
  });
  if (!uploadResponse.ok) {
    const text = await uploadResponse.text();
    throw new Error(
      text.trim() || `Upload failed with status ${uploadResponse.status}`,
    );
  }

  return request<AdminParkingViolationMediaUploadResponse>(
    "kcaProxy",
    `/api/v1/admin/school/${encodeURIComponent(schoolId)}/violations/${encodeURIComponent(violation.violation_uuid)}/media/upload/complete`,
    {
      method: "POST",
      body: {
        target_user_uuid: violation.user_uuid,
        slot,
        object_key: init.object_key,
        content_type: init.content_type || contentType,
        managed_app_id: managedAppId,
      },
      appIdHeader: authAppId,
    },
  );
}
