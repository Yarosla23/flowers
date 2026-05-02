import type { Database } from "@/types/database";

export type Json = Database["public"]["Tables"]["shops"]["Row"]["delivery_zones"];
export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Shop = Database["public"]["Tables"]["shops"]["Row"];
export type ShopUser = Database["public"]["Tables"]["shop_users"]["Row"];
export type Category = Database["public"]["Tables"]["categories"]["Row"];
export type Product = Database["public"]["Tables"]["products"]["Row"];
export type Customer = Database["public"]["Tables"]["customers"]["Row"];
export type Order = Database["public"]["Tables"]["orders"]["Row"];
export type OrderItem = Database["public"]["Tables"]["order_items"]["Row"];
export type Subscription = Database["public"]["Tables"]["subscriptions"]["Row"];
export type ShopSettings = Database["public"]["Tables"]["shop_settings"]["Row"];

export type ProductWithCategory = Product & {
  category: Pick<Category, "id" | "title" | "slug"> | null;
};

export type OrderWithRelations = Order & {
  customer: Customer | null;
  order_items: Array<
    OrderItem & {
      product: Pick<Product, "id" | "title" | "slug" | "image_url"> | null;
    }
  >;
};

export type ShopWithSettings = Shop & {
  shop_settings: ShopSettings | null;
  subscriptions: Subscription | null;
};
