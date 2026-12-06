import type { DemoPaymentMethod, PaymentMethod } from "@/src/lib/payments";

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type ProductRow = {
  id: number;
  barcode: string;
  name: string;
  price: number;
  stock: number;
  category: string | null;
  brand: string | null;
  description: string | null;
  unit: string | null;
  size: string | null;
  image_url: string | null;
  active: boolean;
  created_at: string;
  updated_at: string;
};

export type ProductValues = Omit<ProductRow, "id" | "created_at" | "updated_at">;

type TransactionRow = {
  id: string;
  checkout_request_id: string;
  receipt_number: string;
  payment_method: PaymentMethod;
  payment_status: "paid";
  total: number;
  cash_received: number;
  change_due: number;
  is_sample: boolean;
  created_at: string;
};

type TransactionItemRow = {
  id: string;
  transaction_id: string;
  product_id: number | null;
  product_name: string;
  barcode: string;
  unit_price: number;
  quantity: number;
  subtotal: number;
};

export type Database = {
  public: {
    Tables: {
      products: {
        Row: ProductRow;
        Insert: ProductValues & {
          id?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<ProductValues>;
        Relationships: [];
      };
      admin_users: {
        Row: { user_id: string; created_at: string };
        Insert: { user_id: string; created_at?: string };
        Update: never;
        Relationships: [];
      };
      transactions: {
        Row: TransactionRow;
        Insert: Omit<TransactionRow, "id" | "created_at" | "is_sample"> & {
          id?: string;
          created_at?: string;
          is_sample?: boolean;
        };
        Update: never;
        Relationships: [];
      };
      transaction_items: {
        Row: TransactionItemRow;
        Insert: Omit<TransactionItemRow, "id"> & { id?: string };
        Update: never;
        Relationships: [
          {
            foreignKeyName: "transaction_items_transaction_id_fkey";
            columns: ["transaction_id"];
            isOneToOne: false;
            referencedRelation: "transactions";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean };
      complete_cash_sale: {
        Args: { p_checkout_id: string; p_cash_received: number; p_items: Json };
        Returns: Json;
      };
      complete_demo_sale: {
        Args: {
          p_checkout_id: string;
          p_payment_method: DemoPaymentMethod;
          p_items: Json;
        };
        Returns: Json;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
