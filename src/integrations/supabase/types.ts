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
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      achievements: {
        Row: {
          code: string
          emoji: string
          id: string
          student_id: string
          title: string
          unlocked_at: string
        }
        Insert: {
          code: string
          emoji?: string
          id?: string
          student_id: string
          title: string
          unlocked_at?: string
        }
        Update: {
          code?: string
          emoji?: string
          id?: string
          student_id?: string
          title?: string
          unlocked_at?: string
        }
        Relationships: []
      }
      activities: {
        Row: {
          category: string
          created_at: string
          description: string
          difficulty: number
          emoji: string
          id: string
          kind: string
          questions: Json
          slug: string
          title: string
        }
        Insert: {
          category: string
          created_at?: string
          description?: string
          difficulty?: number
          emoji?: string
          id?: string
          kind: string
          questions?: Json
          slug: string
          title: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string
          difficulty?: number
          emoji?: string
          id?: string
          kind?: string
          questions?: Json
          slug?: string
          title?: string
        }
        Relationships: []
      }
      ai_conversations: {
        Row: {
          channel: string
          content: string
          created_at: string
          id: string
          role: string
          user_id: string
        }
        Insert: {
          channel?: string
          content: string
          created_at?: string
          id?: string
          role: string
          user_id: string
        }
        Update: {
          channel?: string
          content?: string
          created_at?: string
          id?: string
          role?: string
          user_id?: string
        }
        Relationships: []
      }
      assessment_results: {
        Row: {
          assessment_slug: string
          category: string
          created_at: string
          details: Json
          id: string
          percent: number
          score: number
          student_id: string
          title: string
          total: number
        }
        Insert: {
          assessment_slug: string
          category: string
          created_at?: string
          details?: Json
          id?: string
          percent?: number
          score?: number
          student_id: string
          title?: string
          total?: number
        }
        Update: {
          assessment_slug?: string
          category?: string
          created_at?: string
          details?: Json
          id?: string
          percent?: number
          score?: number
          student_id?: string
          title?: string
          total?: number
        }
        Relationships: []
      }
      assessments: {
        Row: {
          category: string
          created_at: string
          description: string
          emoji: string
          id: string
          questions: Json
          slug: string
          title: string
        }
        Insert: {
          category: string
          created_at?: string
          description?: string
          emoji?: string
          id?: string
          questions?: Json
          slug: string
          title: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string
          emoji?: string
          id?: string
          questions?: Json
          slug?: string
          title?: string
        }
        Relationships: []
      }
      assignments: {
        Row: {
          assigned_by: string
          created_at: string
          id: string
          kind: string
          note: string
          ref_slug: string
          status: string
          student_id: string
          title: string
        }
        Insert: {
          assigned_by: string
          created_at?: string
          id?: string
          kind?: string
          note?: string
          ref_slug: string
          status?: string
          student_id: string
          title: string
        }
        Update: {
          assigned_by?: string
          created_at?: string
          id?: string
          kind?: string
          note?: string
          ref_slug?: string
          status?: string
          student_id?: string
          title?: string
        }
        Relationships: []
      }
      certificates: {
        Row: {
          certificate_code: string
          description: string
          id: string
          issued_at: string
          issuer_name: string
          kind: string
          learning_path: string
          student_id: string
          title: string
        }
        Insert: {
          certificate_code: string
          description?: string
          id?: string
          issued_at?: string
          issuer_name?: string
          kind?: string
          learning_path?: string
          student_id: string
          title: string
        }
        Update: {
          certificate_code?: string
          description?: string
          id?: string
          issued_at?: string
          issuer_name?: string
          kind?: string
          learning_path?: string
          student_id?: string
          title?: string
        }
        Relationships: []
      }
      classes: {
        Row: {
          created_at: string
          id: string
          name: string
          subject: string
          teacher_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          subject?: string
          teacher_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          subject?: string
          teacher_id?: string
        }
        Relationships: []
      }
      collaboration_notes: {
        Row: {
          author_id: string
          author_name: string
          author_role: string
          category: string
          created_at: string
          id: string
          note: string
          student_id: string
          visible_to_parent: boolean
        }
        Insert: {
          author_id: string
          author_name?: string
          author_role?: string
          category?: string
          created_at?: string
          id?: string
          note: string
          student_id: string
          visible_to_parent?: boolean
        }
        Update: {
          author_id?: string
          author_name?: string
          author_role?: string
          category?: string
          created_at?: string
          id?: string
          note?: string
          student_id?: string
          visible_to_parent?: boolean
        }
        Relationships: []
      }
      custom_activities: {
        Row: {
          activity_type: string
          created_at: string
          difficulty: number
          due_date: string | null
          id: string
          instructions: string
          questions: Json
          resources: Json
          score: number | null
          status: string
          student_answers: Json
          student_id: string
          submitted_at: string | null
          teacher_feedback: string
          teacher_id: string
          title: string
        }
        Insert: {
          activity_type?: string
          created_at?: string
          difficulty?: number
          due_date?: string | null
          id?: string
          instructions?: string
          questions?: Json
          resources?: Json
          score?: number | null
          status?: string
          student_answers?: Json
          student_id: string
          submitted_at?: string | null
          teacher_feedback?: string
          teacher_id: string
          title: string
        }
        Update: {
          activity_type?: string
          created_at?: string
          difficulty?: number
          due_date?: string | null
          id?: string
          instructions?: string
          questions?: Json
          resources?: Json
          score?: number | null
          status?: string
          student_answers?: Json
          student_id?: string
          submitted_at?: string | null
          teacher_feedback?: string
          teacher_id?: string
          title?: string
        }
        Relationships: []
      }
      educator_student_links: {
        Row: {
          created_at: string
          educator_id: string
          id: string
          notes: string
          staff_role: string
          student_id: string
        }
        Insert: {
          created_at?: string
          educator_id: string
          id?: string
          notes?: string
          staff_role?: string
          student_id: string
        }
        Update: {
          created_at?: string
          educator_id?: string
          id?: string
          notes?: string
          staff_role?: string
          student_id?: string
        }
        Relationships: []
      }
      families: {
        Row: {
          created_at: string
          family_code: string
          id: string
          qr_value: string
          student_id: string
        }
        Insert: {
          created_at?: string
          family_code: string
          id?: string
          qr_value?: string
          student_id: string
        }
        Update: {
          created_at?: string
          family_code?: string
          id?: string
          qr_value?: string
          student_id?: string
        }
        Relationships: []
      }
      family_connections: {
        Row: {
          connected_at: string | null
          created_at: string
          family_id: string | null
          id: string
          parent_id: string
          responded_at: string | null
          status: string
          student_id: string
        }
        Insert: {
          connected_at?: string | null
          created_at?: string
          family_id?: string | null
          id?: string
          parent_id: string
          responded_at?: string | null
          status?: string
          student_id: string
        }
        Update: {
          connected_at?: string | null
          created_at?: string
          family_id?: string | null
          id?: string
          parent_id?: string
          responded_at?: string | null
          status?: string
          student_id?: string
        }
        Relationships: []
      }
      feature_interest: {
        Row: {
          created_at: string
          feature: string
          id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          feature: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          feature?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      learning_goals: {
        Row: {
          created_at: string
          created_by: string
          done: boolean
          id: string
          student_id: string
          target: string
          title: string
        }
        Insert: {
          created_at?: string
          created_by: string
          done?: boolean
          id?: string
          student_id: string
          target?: string
          title: string
        }
        Update: {
          created_at?: string
          created_by?: string
          done?: boolean
          id?: string
          student_id?: string
          target?: string
          title?: string
        }
        Relationships: []
      }
      messages: {
        Row: {
          body: string
          created_at: string
          id: string
          recipient_id: string
          sender_id: string
        }
        Insert: {
          body: string
          created_at?: string
          id?: string
          recipient_id: string
          sender_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          recipient_id?: string
          sender_id?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: string
          created_at: string
          id: string
          kind: string
          read: boolean
          title: string
          user_id: string
        }
        Insert: {
          body?: string
          created_at?: string
          id?: string
          kind?: string
          read?: boolean
          title: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          kind?: string
          read?: boolean
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      parent_profiles: {
        Row: {
          created_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      practice_results: {
        Row: {
          accuracy: number
          activity_slug: string
          activity_title: string
          attempts: number
          category: string
          created_at: string
          difficulty: number
          duration_seconds: number
          id: string
          score: number
          student_id: string
          total: number
        }
        Insert: {
          accuracy?: number
          activity_slug: string
          activity_title?: string
          attempts?: number
          category?: string
          created_at?: string
          difficulty?: number
          duration_seconds?: number
          id?: string
          score?: number
          student_id: string
          total?: number
        }
        Update: {
          accuracy?: number
          activity_slug?: string
          activity_title?: string
          attempts?: number
          category?: string
          created_at?: string
          difficulty?: number
          duration_seconds?: number
          id?: string
          score?: number
          student_id?: string
          total?: number
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar: string | null
          child_name: string | null
          created_at: string
          email: string
          family_code: string | null
          full_name: string
          id: string
          role: string | null
          updated_at: string
        }
        Insert: {
          avatar?: string | null
          child_name?: string | null
          created_at?: string
          email?: string
          family_code?: string | null
          full_name?: string
          id: string
          role?: string | null
          updated_at?: string
        }
        Update: {
          avatar?: string | null
          child_name?: string | null
          created_at?: string
          email?: string
          family_code?: string | null
          full_name?: string
          id?: string
          role?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      pronunciation_attempts: {
        Row: {
          created_at: string
          heard_text: string
          id: string
          match_percent: number
          student_id: string
          target_word: string
        }
        Insert: {
          created_at?: string
          heard_text?: string
          id?: string
          match_percent?: number
          student_id: string
          target_word: string
        }
        Update: {
          created_at?: string
          heard_text?: string
          id?: string
          match_percent?: number
          student_id?: string
          target_word?: string
        }
        Relationships: []
      }
      student_profiles: {
        Row: {
          accessibility: Json
          age: number | null
          completed_modules: string[]
          connection_code: string
          created_at: string
          current_level: number
          interests: string[]
          last_active_date: string | null
          learning_preferences: string[]
          onboarded: boolean
          preferred_language: string
          rainbow_points: number
          stars: number
          streak_days: number
          support_needs: string[]
          user_id: string
          xp: number
        }
        Insert: {
          accessibility?: Json
          age?: number | null
          completed_modules?: string[]
          connection_code: string
          created_at?: string
          current_level?: number
          interests?: string[]
          last_active_date?: string | null
          learning_preferences?: string[]
          onboarded?: boolean
          preferred_language?: string
          rainbow_points?: number
          stars?: number
          streak_days?: number
          support_needs?: string[]
          user_id: string
          xp?: number
        }
        Update: {
          accessibility?: Json
          age?: number | null
          completed_modules?: string[]
          connection_code?: string
          created_at?: string
          current_level?: number
          interests?: string[]
          last_active_date?: string | null
          learning_preferences?: string[]
          onboarded?: boolean
          preferred_language?: string
          rainbow_points?: number
          stars?: number
          streak_days?: number
          support_needs?: string[]
          user_id?: string
          xp?: number
        }
        Relationships: []
      }
      study_materials: {
        Row: {
          age_group: string
          category: string
          completion_criteria: string
          content: Json
          created_at: string
          created_by: string | null
          description: string
          difficulty: string
          emoji: string
          id: string
          illustration: string
          language: string
          learning_mode: string
          minutes: number
          slug: string
          title: string
          title_ml: string
        }
        Insert: {
          age_group?: string
          category: string
          completion_criteria?: string
          content?: Json
          created_at?: string
          created_by?: string | null
          description: string
          difficulty?: string
          emoji?: string
          id?: string
          illustration?: string
          language?: string
          learning_mode?: string
          minutes?: number
          slug: string
          title: string
          title_ml?: string
        }
        Update: {
          age_group?: string
          category?: string
          completion_criteria?: string
          content?: Json
          created_at?: string
          created_by?: string | null
          description?: string
          difficulty?: string
          emoji?: string
          id?: string
          illustration?: string
          language?: string
          learning_mode?: string
          minutes?: number
          slug?: string
          title?: string
          title_ml?: string
        }
        Relationships: []
      }
      teacher_profiles: {
        Row: {
          age_groups: string[]
          availability: string
          bio: string
          created_at: string
          display_name: string
          experience_years: number
          institution: string
          is_public: boolean
          qualifications: string
          specialization: string
          subjects: string[]
          supported_needs: string[]
          teacher_code: string
          user_id: string
        }
        Insert: {
          age_groups?: string[]
          availability?: string
          bio?: string
          created_at?: string
          display_name?: string
          experience_years?: number
          institution?: string
          is_public?: boolean
          qualifications?: string
          specialization?: string
          subjects?: string[]
          supported_needs?: string[]
          teacher_code: string
          user_id: string
        }
        Update: {
          age_groups?: string[]
          availability?: string
          bio?: string
          created_at?: string
          display_name?: string
          experience_years?: number
          institution?: string
          is_public?: boolean
          qualifications?: string
          specialization?: string
          subjects?: string[]
          supported_needs?: string[]
          teacher_code?: string
          user_id?: string
        }
        Relationships: []
      }
      teacher_student_requests: {
        Row: {
          created_at: string
          id: string
          message: string
          responded_at: string | null
          status: string
          student_id: string
          support_focus: string[]
          teacher_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          message?: string
          responded_at?: string | null
          status?: string
          student_id: string
          support_focus?: string[]
          teacher_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          responded_at?: string | null
          status?: string
          student_id?: string
          support_focus?: string[]
          teacher_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      find_family_by_code: {
        Args: { _code: string }
        Returns: {
          family_id: string
          full_name: string
          student_id: string
        }[]
      }
      find_student_by_code: {
        Args: { _code: string }
        Returns: {
          full_name: string
          student_id: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_parent_of: { Args: { _student_id: string }; Returns: boolean }
      is_staff_for: { Args: { _student_id: string }; Returns: boolean }
      is_teacher_of: { Args: { _student_id: string }; Returns: boolean }
    }
    Enums: {
      app_role:
        | "student"
        | "parent"
        | "teacher"
        | "special_educator"
        | "speech_specialist"
        | "sign_instructor"
        | "occupational_therapist"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["student", "parent", "teacher"],
    },
  },
} as const
