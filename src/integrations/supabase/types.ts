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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      appointment_feedback: {
        Row: {
          appointment_id: string
          created_at: string
          customer_id: string
          feedback_text: string | null
          id: string
          issue_type: string | null
          resolution_status: string | null
          resolved_at: string | null
          sentiment: string
        }
        ComputedFields: never
        Insert: {
          appointment_id: string
          created_at?: string
          customer_id: string
          feedback_text?: string | null
          id?: string
          issue_type?: string | null
          resolution_status?: string | null
          resolved_at?: string | null
          sentiment: string
        }
        Update: {
          appointment_id?: string
          created_at?: string
          customer_id?: string
          feedback_text?: string | null
          id?: string
          issue_type?: string | null
          resolution_status?: string | null
          resolved_at?: string | null
          sentiment?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointment_feedback_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: true
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointment_feedback_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      appointments: {
        Row: {
          ai_style_description: string | null
          appointment_date: string
          check_in_status: string | null
          check_in_time: string | null
          confirmation_sent_at: string | null
          created_at: string
          customer_confirmed_at: string | null
          customer_id: string
          generated_style_id: string | null
          id: string
          payment_status: string | null
          price: number
          service_id: string
          status: string
          stripe_payment_intent_id: string | null
          stylist_id: string
          stylist_instructions: string | null
          stylist_notes: string | null
          tip_amount: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ai_style_description?: string | null
          appointment_date: string
          check_in_status?: string | null
          check_in_time?: string | null
          confirmation_sent_at?: string | null
          created_at?: string
          customer_confirmed_at?: string | null
          customer_id: string
          generated_style_id?: string | null
          id?: string
          payment_status?: string | null
          price: number
          service_id: string
          status?: string
          stripe_payment_intent_id?: string | null
          stylist_id: string
          stylist_instructions?: string | null
          stylist_notes?: string | null
          tip_amount?: number | null
          updated_at?: string
        }
        Update: {
          ai_style_description?: string | null
          appointment_date?: string
          check_in_status?: string | null
          check_in_time?: string | null
          confirmation_sent_at?: string | null
          created_at?: string
          customer_confirmed_at?: string | null
          customer_id?: string
          generated_style_id?: string | null
          id?: string
          payment_status?: string | null
          price?: number
          service_id?: string
          status?: string
          stripe_payment_intent_id?: string | null
          stylist_id?: string
          stylist_instructions?: string | null
          stylist_notes?: string | null
          tip_amount?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointments_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_generated_style_id_fkey"
            columns: ["generated_style_id"]
            isOneToOne: false
            referencedRelation: "customer_generated_styles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "stylist_services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_stylist_id_fkey"
            columns: ["stylist_id"]
            isOneToOne: false
            referencedRelation: "stylists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_stylist_id_fkey"
            columns: ["stylist_id"]
            isOneToOne: false
            referencedRelation: "stylists_public"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_generated_styles: {
        Row: {
          created_at: string
          customer_id: string
          generated_image_url: string | null
          id: string
          selected: boolean | null
          style_prompt: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_id: string
          generated_image_url?: string | null
          id?: string
          selected?: boolean | null
          style_prompt: string
        }
        Update: {
          created_at?: string
          customer_id?: string
          generated_image_url?: string | null
          id?: string
          selected?: boolean | null
          style_prompt?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_generated_styles_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_no_shows: {
        Row: {
          appointment_id: string
          created_at: string
          customer_id: string
          fee_charged: number | null
          id: string
          no_show_date: string
        }
        ComputedFields: never
        Insert: {
          appointment_id: string
          created_at?: string
          customer_id: string
          fee_charged?: number | null
          id?: string
          no_show_date?: string
        }
        Update: {
          appointment_id?: string
          created_at?: string
          customer_id?: string
          fee_charged?: number | null
          id?: string
          no_show_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_no_shows_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_no_shows_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_photos: {
        Row: {
          created_at: string
          customer_id: string
          id: string
          photo_type: string
          photo_url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_id: string
          id?: string
          photo_type: string
          photo_url: string
        }
        Update: {
          created_at?: string
          customer_id?: string
          id?: string
          photo_type?: string
          photo_url?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_photos_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      customers: {
        Row: {
          age: number | null
          created_at: string
          email: string
          gender: string
          id: string
          language_preference: string | null
          latitude: number | null
          longitude: number | null
          name: string
          phone: string | null
          preferred_style_category: string | null
          preferred_style_description: string | null
          share_ai_styles_with_stylist: boolean | null
          stripe_customer_id: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          age?: number | null
          created_at?: string
          email: string
          gender: string
          id?: string
          language_preference?: string | null
          latitude?: number | null
          longitude?: number | null
          name: string
          phone?: string | null
          preferred_style_category?: string | null
          preferred_style_description?: string | null
          share_ai_styles_with_stylist?: boolean | null
          stripe_customer_id?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          age?: number | null
          created_at?: string
          email?: string
          gender?: string
          id?: string
          language_preference?: string | null
          latitude?: number | null
          longitude?: number | null
          name?: string
          phone?: string | null
          preferred_style_category?: string | null
          preferred_style_description?: string | null
          share_ai_styles_with_stylist?: boolean | null
          stripe_customer_id?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      hair_styles: {
        Row: {
          created_at: string
          description: string | null
          gender: string
          id: string
          image_url: string | null
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          gender: string
          id?: string
          image_url?: string | null
          name: string
        }
        Update: {
          created_at?: string
          description?: string | null
          gender?: string
          id?: string
          image_url?: string | null
          name?: string
        }
        Relationships: []
      }
      launch_waitlist: {
        Row: {
          created_at: string
          email: string
          id: string
          name: string | null
          referral_code: string
          referral_count: number
          referred_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          name?: string | null
          referral_code?: string
          referral_count?: number
          referred_by?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          name?: string | null
          referral_code?: string
          referral_count?: number
          referred_by?: string | null
        }
        Relationships: []
      }
      messages: {
        Row: {
          appointment_id: string | null
          content: string
          created_at: string
          from_user_id: string
          id: string
          image_url: string | null
          is_image: boolean | null
          read_at: string | null
          to_user_id: string
        }
        ComputedFields: never
        Insert: {
          appointment_id?: string | null
          content: string
          created_at?: string
          from_user_id: string
          id?: string
          image_url?: string | null
          is_image?: boolean | null
          read_at?: string | null
          to_user_id: string
        }
        Update: {
          appointment_id?: string | null
          content?: string
          created_at?: string
          from_user_id?: string
          id?: string
          image_url?: string | null
          is_image?: boolean | null
          read_at?: string | null
          to_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
        ]
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          p256dh: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          p256dh: string
          updated_at?: string
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          p256dh?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      reviews: {
        Row: {
          appointment_id: string | null
          comment: string | null
          created_at: string
          customer_id: string
          google_review_id: string | null
          id: string
          is_google_review: boolean | null
          rating: number
          stylist_id: string
        }
        ComputedFields: never
        Insert: {
          appointment_id?: string | null
          comment?: string | null
          created_at?: string
          customer_id: string
          google_review_id?: string | null
          id?: string
          is_google_review?: boolean | null
          rating: number
          stylist_id: string
        }
        Update: {
          appointment_id?: string | null
          comment?: string | null
          created_at?: string
          customer_id?: string
          google_review_id?: string | null
          id?: string
          is_google_review?: boolean | null
          rating?: number
          stylist_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_stylist_id_fkey"
            columns: ["stylist_id"]
            isOneToOne: false
            referencedRelation: "stylists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_stylist_id_fkey"
            columns: ["stylist_id"]
            isOneToOne: false
            referencedRelation: "stylists_public"
            referencedColumns: ["id"]
          },
        ]
      }
      stylist_availability: {
        Row: {
          created_at: string
          day_of_week: number
          end_time: string
          id: string
          is_available: boolean | null
          start_time: string
          stylist_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          day_of_week: number
          end_time: string
          id?: string
          is_available?: boolean | null
          start_time: string
          stylist_id: string
        }
        Update: {
          created_at?: string
          day_of_week?: number
          end_time?: string
          id?: string
          is_available?: boolean | null
          start_time?: string
          stylist_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stylist_availability_stylist_id_fkey"
            columns: ["stylist_id"]
            isOneToOne: false
            referencedRelation: "stylists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stylist_availability_stylist_id_fkey"
            columns: ["stylist_id"]
            isOneToOne: false
            referencedRelation: "stylists_public"
            referencedColumns: ["id"]
          },
        ]
      }
      stylist_portfolio: {
        Row: {
          created_at: string
          description: string | null
          hair_type: string | null
          id: string
          image_url: string
          style_type: string | null
          stylist_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          hair_type?: string | null
          id?: string
          image_url: string
          style_type?: string | null
          stylist_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          hair_type?: string | null
          id?: string
          image_url?: string
          style_type?: string | null
          stylist_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stylist_portfolio_stylist_id_fkey"
            columns: ["stylist_id"]
            isOneToOne: false
            referencedRelation: "stylists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stylist_portfolio_stylist_id_fkey"
            columns: ["stylist_id"]
            isOneToOne: false
            referencedRelation: "stylists_public"
            referencedColumns: ["id"]
          },
        ]
      }
      stylist_services: {
        Row: {
          created_at: string
          description: string | null
          duration_minutes: number
          id: string
          name: string
          price: number
          stylist_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          duration_minutes?: number
          id?: string
          name: string
          price: number
          stylist_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          duration_minutes?: number
          id?: string
          name?: string
          price?: number
          stylist_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stylist_services_stylist_id_fkey"
            columns: ["stylist_id"]
            isOneToOne: false
            referencedRelation: "stylists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stylist_services_stylist_id_fkey"
            columns: ["stylist_id"]
            isOneToOne: false
            referencedRelation: "stylists_public"
            referencedColumns: ["id"]
          },
        ]
      }
      stylists: {
        Row: {
          address: string | null
          availability_status: string | null
          bio: string | null
          business_name: string | null
          certifications: string[] | null
          created_at: string
          email: string
          google_place_id: string | null
          id: string
          language_preference: string | null
          latitude: number | null
          longitude: number | null
          name: string
          onboarding_completed: boolean | null
          onboarding_step: number | null
          phone: string | null
          photo_url: string | null
          rating: number | null
          specialties: string[] | null
          stripe_account_id: string | null
          stripe_onboarded: boolean | null
          total_reviews: number | null
          updated_at: string
          user_id: string | null
          years_experience: number | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          availability_status?: string | null
          bio?: string | null
          business_name?: string | null
          certifications?: string[] | null
          created_at?: string
          email: string
          google_place_id?: string | null
          id?: string
          language_preference?: string | null
          latitude?: number | null
          longitude?: number | null
          name: string
          onboarding_completed?: boolean | null
          onboarding_step?: number | null
          phone?: string | null
          photo_url?: string | null
          rating?: number | null
          specialties?: string[] | null
          stripe_account_id?: string | null
          stripe_onboarded?: boolean | null
          total_reviews?: number | null
          updated_at?: string
          user_id?: string | null
          years_experience?: number | null
        }
        Update: {
          address?: string | null
          availability_status?: string | null
          bio?: string | null
          business_name?: string | null
          certifications?: string[] | null
          created_at?: string
          email?: string
          google_place_id?: string | null
          id?: string
          language_preference?: string | null
          latitude?: number | null
          longitude?: number | null
          name?: string
          onboarding_completed?: boolean | null
          onboarding_step?: number | null
          phone?: string | null
          photo_url?: string | null
          rating?: number | null
          specialties?: string[] | null
          stripe_account_id?: string | null
          stripe_onboarded?: boolean | null
          total_reviews?: number | null
          updated_at?: string
          user_id?: string | null
          years_experience?: number | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      waitlist: {
        Row: {
          created_at: string
          customer_id: string
          id: string
          notified_at: string | null
          preferred_date: string
          preferred_time_end: string | null
          preferred_time_start: string | null
          service_id: string
          status: string
          stylist_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_id: string
          id?: string
          notified_at?: string | null
          preferred_date: string
          preferred_time_end?: string | null
          preferred_time_start?: string | null
          service_id: string
          status?: string
          stylist_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          customer_id?: string
          id?: string
          notified_at?: string | null
          preferred_date?: string
          preferred_time_end?: string | null
          preferred_time_start?: string | null
          service_id?: string
          status?: string
          stylist_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "waitlist_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waitlist_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "stylist_services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waitlist_stylist_id_fkey"
            columns: ["stylist_id"]
            isOneToOne: false
            referencedRelation: "stylists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waitlist_stylist_id_fkey"
            columns: ["stylist_id"]
            isOneToOne: false
            referencedRelation: "stylists_public"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      stylists_public: {
        Row: {
          address: string | null
          availability_status: string | null
          bio: string | null
          business_name: string | null
          certifications: string[] | null
          id: string | null
          latitude: number | null
          longitude: number | null
          name: string | null
          onboarding_completed: boolean | null
          photo_url: string | null
          rating: number | null
          specialties: string[] | null
          total_reviews: number | null
          years_experience: number | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          availability_status?: string | null
          bio?: string | null
          business_name?: string | null
          certifications?: string[] | null
          id?: string | null
          latitude?: never
          longitude?: never
          name?: string | null
          onboarding_completed?: boolean | null
          photo_url?: string | null
          rating?: number | null
          specialties?: string[] | null
          total_reviews?: number | null
          years_experience?: number | null
        }
        Update: {
          address?: string | null
          availability_status?: string | null
          bio?: string | null
          business_name?: string | null
          certifications?: string[] | null
          id?: string | null
          latitude?: never
          longitude?: never
          name?: string | null
          onboarding_completed?: boolean | null
          photo_url?: string | null
          rating?: number | null
          specialties?: string[] | null
          total_reviews?: number | null
          years_experience?: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      get_my_stylist_stripe_status: {
        Args: Record<PropertyKey, never>
        Returns: {
          onboarding_completed: boolean
          onboarding_step: number
          stripe_account_id: string
          stripe_onboarded: boolean
        }[]
      }
      get_stylist_busy_times: {
        Args: { _stylist_id: string }
        Returns: {
          duration_minutes: number
          starts_at: string
        }[]
      }
      get_user_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      get_waitlist_count: { Args: Record<PropertyKey, never>; Returns: number }
      get_waitlist_referral: {
        Args: { _email: string }
        Returns: {
          referral_code: string
          referral_count: number
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_customer_for_stylist: {
        Args: { _stylist_id: string }
        Returns: boolean
      }
      is_customer_owner: { Args: { _customer_id: string }; Returns: boolean }
      is_stylist_for_customer: {
        Args: { _customer_id: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "customer" | "stylist"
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
    Enums: {
      app_role: ["customer", "stylist"],
    },
  },
} as const
