import type { ScoreStatus, TrustLevel } from "@/components/ui/scoreBadge";

export interface DmmAiReviewSummaries {
  score_status: ScoreStatus;
  trust_level?: TrustLevel;
  review_digest?: string;
  show_score_badge: boolean;

  content_score?: number;
  emotion_score?: number;
  attraction_score?: number;
  genre_axis1_score?: number;
  genre_axis2_score?: number;

  genre_axis1_label?: string;
  genre_axis2_label?: string;

  reader_types?: string[];
  warning_points?: string[];

  current_score?: number;
  score_snapshot_date?: string;
}
