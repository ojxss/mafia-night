export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      chat_messages: {
        Row: {
          body: string
          channel: string
          created_at: string
          id: number
          nickname: string
          room_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          channel: string
          created_at?: string
          id?: never
          nickname: string
          room_id?: string | null
          user_id: string
        }
        Update: {
          body?: string
          channel?: string
          created_at?: string
          id?: never
          nickname?: string
          room_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      game_actions: {
        Row: {
          kind: string
          result: string | null
          room_id: string
          round: number
          target_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          kind: string
          result?: string | null
          room_id: string
          round: number
          target_id: string
          user_id: string
        }
        Update: {
          kind?: string
          result?: string | null
          room_id?: string
          round?: number
          target_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "game_actions_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      game_events: {
        Row: {
          body: string
          created_at: string
          id: number
          kind: string
          room_id: string | null
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: never
          kind: string
          room_id?: string | null
        }
        Update: {
          body?: string
          created_at?: string
          id?: never
          kind?: string
          room_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "game_events_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      game_roles: {
        Row: {
          role: string
          room_id: string
          used: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          role: string
          room_id: string
          used?: boolean
          user_id: string
        }
        Update: {
          role?: string
          room_id?: string
          used?: boolean
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "game_roles_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      game_votes: {
        Row: {
          room_id: string
          round: number
          target_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          room_id: string
          round: number
          target_id: string
          user_id: string
        }
        Update: {
          room_id?: string
          round?: number
          target_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "game_votes_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      room_players: {
        Row: {
          alive: boolean
          avatar: number
          joined_at: string
          nickname: string
          ready: boolean
          revealed_role: string | null
          room_id: string
          spectator: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          alive?: boolean
          avatar?: number
          joined_at?: string
          nickname: string
          ready?: boolean
          revealed_role?: string | null
          room_id: string
          spectator?: boolean
          user_id: string
        }
        Update: {
          alive?: boolean
          avatar?: number
          joined_at?: string
          nickname?: string
          ready?: boolean
          revealed_role?: string | null
          room_id?: string
          spectator?: boolean
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "room_players_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      rooms: {
        Row: {
          capacity: number
          code: string
          created_at: string
          deadline: string | null
          duration: number
          host_id: string
          id: string
          mode: string
          name: string
          paused: boolean
          phase: string
          remaining: number | null
          reveal: string
          round: number
          visibility: string
          voting: string
          winner: string | null
        }
        ComputedFields: never
        Insert: {
          capacity?: number
          code?: string
          created_at?: string
          deadline?: string | null
          duration?: number
          host_id: string
          id?: string
          mode?: string
          name: string
          paused?: boolean
          phase?: string
          remaining?: number | null
          reveal?: string
          round?: number
          visibility?: string
          voting?: string
          winner?: string | null
        }
        Update: {
          capacity?: number
          code?: string
          created_at?: string
          deadline?: string | null
          duration?: number
          host_id?: string
          id?: string
          mode?: string
          name?: string
          paused?: boolean
          phase?: string
          remaining?: number | null
          reveal?: string
          round?: number
          visibility?: string
          voting?: string
          winner?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      advance_mafia: { Args: { rid: string }; Returns: undefined }
      mafia_command: {
        Args: { args?: Json; op: string; rid?: string }
        Returns: string
      }
      mafia_snapshot: { Args: { rid: string }; Returns: Json }
      my_room_ids: { Args: Record<PropertyKey, never>; Returns: string[] }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
