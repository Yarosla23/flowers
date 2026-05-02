export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type Timestamp = string;
type UUID = string;

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: UUID;
          full_name: string | null;
          avatar_url: string | null;
          is_super_admin: boolean;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id: UUID;
          full_name?: string | null;
          avatar_url?: string | null;
          is_super_admin?: boolean;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
        Relationships: [];
      };
      shops: {
        Row: {
          id: UUID;
          name: string;
          slug: string;
          logo_url: string | null;
          city: string;
          phone: string;
          delivery_zones: Json;
          subscription_plan: "starter" | "pro" | "business";
          is_active: boolean;
          suspended_at: Timestamp | null;
          created_by: UUID;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: UUID;
          name: string;
          slug: string;
          logo_url?: string | null;
          city: string;
          phone: string;
          delivery_zones?: Json;
          subscription_plan?: "starter" | "pro" | "business";
          is_active?: boolean;
          suspended_at?: Timestamp | null;
          created_by: UUID;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["shops"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "shops_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      shop_users: {
        Row: {
          id: UUID;
          shop_id: UUID;
          user_id: UUID;
          role: "owner" | "manager" | "staff";
          created_at: Timestamp;
        };
        Insert: {
          id?: UUID;
          shop_id: UUID;
          user_id: UUID;
          role?: "owner" | "manager" | "staff";
          created_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["shop_users"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "shop_users_shop_id_fkey";
            columns: ["shop_id"];
            isOneToOne: false;
            referencedRelation: "shops";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "shop_users_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      categories: {
        Row: {
          id: UUID;
          shop_id: UUID;
          title: string;
          slug: string;
          description: string | null;
          sort_order: number;
          is_active: boolean;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: UUID;
          shop_id: UUID;
          title: string;
          slug: string;
          description?: string | null;
          sort_order?: number;
          is_active?: boolean;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["categories"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "categories_shop_id_fkey";
            columns: ["shop_id"];
            isOneToOne: false;
            referencedRelation: "shops";
            referencedColumns: ["id"];
          },
        ];
      };
      products: {
        Row: {
          id: UUID;
          shop_id: UUID;
          category_id: UUID | null;
          title: string;
          slug: string;
          description: string | null;
          short_description: string | null;
          price: number;
          old_price: number | null;
          image_url: string | null;
          gallery: Json;
          stock_status: "in_stock" | "low_stock" | "out_of_stock";
          featured: boolean;
          is_active: boolean;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: UUID;
          shop_id: UUID;
          category_id?: UUID | null;
          title: string;
          slug: string;
          description?: string | null;
          short_description?: string | null;
          price: number;
          old_price?: number | null;
          image_url?: string | null;
          gallery?: Json;
          stock_status?: "in_stock" | "low_stock" | "out_of_stock";
          featured?: boolean;
          is_active?: boolean;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["products"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "products_shop_id_fkey";
            columns: ["shop_id"];
            isOneToOne: false;
            referencedRelation: "shops";
            referencedColumns: ["id"];
          },
        ];
      };
      customers: {
        Row: {
          id: UUID;
          shop_id: UUID;
          name: string;
          phone: string;
          email: string | null;
          last_order_at: Timestamp | null;
          total_orders: number;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: UUID;
          shop_id: UUID;
          name: string;
          phone: string;
          email?: string | null;
          last_order_at?: Timestamp | null;
          total_orders?: number;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["customers"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "customers_shop_id_fkey";
            columns: ["shop_id"];
            isOneToOne: false;
            referencedRelation: "shops";
            referencedColumns: ["id"];
          },
        ];
      };
      orders: {
        Row: {
          id: UUID;
          shop_id: UUID;
          customer_id: UUID | null;
          order_number: number;
          status: "pending" | "confirmed" | "in_delivery" | "completed" | "cancelled";
          currency: string;
          subtotal: number;
          delivery_fee: number;
          total: number;
          delivery_name: string;
          delivery_phone: string;
          delivery_address: string;
          delivery_note: string | null;
          delivery_at: Timestamp | null;
          source: "telegram_webapp" | "manual";
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: UUID;
          shop_id: UUID;
          customer_id?: UUID | null;
          order_number?: number;
          status?: "pending" | "confirmed" | "in_delivery" | "completed" | "cancelled";
          currency?: string;
          subtotal: number;
          delivery_fee?: number;
          total: number;
          delivery_name: string;
          delivery_phone: string;
          delivery_address: string;
          delivery_note?: string | null;
          delivery_at?: Timestamp | null;
          source?: "telegram_webapp" | "manual";
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["orders"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "orders_customer_id_fkey";
            columns: ["customer_id"];
            isOneToOne: false;
            referencedRelation: "customers";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "orders_shop_id_fkey";
            columns: ["shop_id"];
            isOneToOne: false;
            referencedRelation: "shops";
            referencedColumns: ["id"];
          },
        ];
      };
      order_items: {
        Row: {
          id: UUID;
          order_id: UUID;
          product_id: UUID | null;
          title: string;
          quantity: number;
          unit_price: number;
          total_price: number;
          image_url: string | null;
          created_at: Timestamp;
        };
        Insert: {
          id?: UUID;
          order_id: UUID;
          product_id?: UUID | null;
          title: string;
          quantity: number;
          unit_price: number;
          total_price: number;
          image_url?: string | null;
          created_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["order_items"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_items_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      subscriptions: {
        Row: {
          id: UUID;
          shop_id: UUID;
          stripe_customer_id: string | null;
          stripe_subscription_id: string | null;
          stripe_checkout_session_id: string | null;
          plan: "starter" | "pro" | "business";
          status: "trialing" | "active" | "past_due" | "canceled" | "inactive";
          current_period_start: Timestamp | null;
          current_period_end: Timestamp | null;
          cancel_at_period_end: boolean;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: UUID;
          shop_id: UUID;
          stripe_customer_id?: string | null;
          stripe_subscription_id?: string | null;
          stripe_checkout_session_id?: string | null;
          plan?: "starter" | "pro" | "business";
          status?: "trialing" | "active" | "past_due" | "canceled" | "inactive";
          current_period_start?: Timestamp | null;
          current_period_end?: Timestamp | null;
          cancel_at_period_end?: boolean;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["subscriptions"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "subscriptions_shop_id_fkey";
            columns: ["shop_id"];
            isOneToOne: true;
            referencedRelation: "shops";
            referencedColumns: ["id"];
          },
        ];
      };
      shop_settings: {
        Row: {
          id: UUID;
          shop_id: UUID;
          telegram_chat_id: string | null;
          support_phone: string | null;
          support_url: string | null;
          telegram_handle: string | null;
          delivery_fee: number;
          currency: string;
          checkout_enabled: boolean;
          hero_title: string | null;
          hero_subtitle: string | null;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: UUID;
          shop_id: UUID;
          telegram_chat_id?: string | null;
          support_phone?: string | null;
          support_url?: string | null;
          telegram_handle?: string | null;
          delivery_fee?: number;
          currency?: string;
          checkout_enabled?: boolean;
          hero_title?: string | null;
          hero_subtitle?: string | null;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["shop_settings"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "shop_settings_shop_id_fkey";
            columns: ["shop_id"];
            isOneToOne: true;
            referencedRelation: "shops";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      app_role: "owner" | "manager" | "staff";
      order_source: "telegram_webapp" | "manual";
      order_status: "pending" | "confirmed" | "in_delivery" | "completed" | "cancelled";
      stock_status: "in_stock" | "low_stock" | "out_of_stock";
      subscription_plan: "starter" | "pro" | "business";
      subscription_status: "trialing" | "active" | "past_due" | "canceled" | "inactive";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
