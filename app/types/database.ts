export type BeachStatus = "Excelente" | "Regular" | "Evitar";

export type Beach = {
  id: string;
  slug: string;
  name: string;
  location: string | null;
  lat: number | null;
  lng: number | null;
  is_active: boolean;
  created_at: string | null;
  updated_at: string | null;
};

export type BeachCondition = {
  id: string;
  beach_id: string;
  status: BeachStatus;
  score: number;
  wave_height: number | null;
  wave_period: number | null;
  wind_speed: number | null;
  precipitation: number | null;
  water_temp: number | null;
  uv_index: number | null;
  visibility: number | null;
  reasons: string[];
  observed_at: string | null;
  updated_at: string | null;
};

export type Report = {
  id: string;
  beach_id: string;
  rating: number | null;
  water_quality: string;
  wave_condition: string;
  crowd_level: string;
  tags: string[];
  comment: string | null;
  created_at: string | null;
};

export type NewReport = {
  beach_id: string;
  rating?: number | null;
  water_quality: string;
  wave_condition: string;
  crowd_level: string;
  tags?: string[];
  comment?: string | null;
};

export type BeachWithCondition = Beach & {
  latest_condition: BeachCondition | null;
  latest_reports: Report[];
};

export type Database = {
  public: {
    Tables: {
      beaches: {
        Row: Beach;
        Insert: Omit<Beach, "id" | "created_at" | "updated_at"> & {
          id?: string;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Update: Partial<Beach>;
        Relationships: [];
      };
      beach_conditions: {
        Row: BeachCondition;
        Insert: Omit<BeachCondition, "id" | "updated_at"> & {
          id?: string;
          updated_at?: string | null;
        };
        Update: Partial<BeachCondition>;
        Relationships: [
          {
            foreignKeyName: "beach_conditions_beach_id_fkey";
            columns: ["beach_id"];
            isOneToOne: false;
            referencedRelation: "beaches";
            referencedColumns: ["id"];
          },
        ];
      };
      reports: {
        Row: Report;
        Insert: Omit<Report, "id" | "created_at"> & {
          id?: string;
          created_at?: string | null;
        };
        Update: Partial<Report>;
        Relationships: [
          {
            foreignKeyName: "reports_beach_id_fkey";
            columns: ["beach_id"];
            isOneToOne: false;
            referencedRelation: "beaches";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
