export type StaffRole = "OB" | "SM" | "Both";
export type ShopCategory = "A" | "A+" | "B" | "B+";

export type Database = {
  public: {
    Tables: {
      areas: {
        Row: {
          id: string;
          name: string;
          code: string | null;
          city: string | null;
          region: string | null;
          description: string | null;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          code?: string | null;
          city?: string | null;
          region?: string | null;
          description?: string | null;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          code?: string | null;
          city?: string | null;
          region?: string | null;
          description?: string | null;
          notes?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      sub_areas: {
        Row: {
          id: string;
          name: string;
          area_id: string | null;
          description: string | null;
          landmark: string | null;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          area_id?: string | null;
          description?: string | null;
          landmark?: string | null;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          area_id?: string | null;
          description?: string | null;
          landmark?: string | null;
          notes?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "sub_areas_area_id_fkey";
            columns: ["area_id"];
            isOneToOne: false;
            referencedRelation: "areas";
            referencedColumns: ["id"];
          },
        ];
      };
      distributors: {
        Row: {
          id: string;
          name: string;
          phone: string | null;
          phone_secondary: string | null;
          email: string | null;
          address: string | null;
          city: string | null;
          contact_person: string | null;
          notes: string | null;
          photo_path: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          phone?: string | null;
          phone_secondary?: string | null;
          email?: string | null;
          address?: string | null;
          city?: string | null;
          contact_person?: string | null;
          notes?: string | null;
          photo_path?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          phone?: string | null;
          phone_secondary?: string | null;
          email?: string | null;
          address?: string | null;
          city?: string | null;
          contact_person?: string | null;
          notes?: string | null;
          photo_path?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      staff: {
        Row: {
          id: string;
          name: string;
          role: StaffRole;
          distributor_id: string | null;
          phone: string | null;
          phone_secondary: string | null;
          email: string | null;
          address: string | null;
          city: string | null;
          cnic: string | null;
          emergency_contact: string | null;
          emergency_phone: string | null;
          notes: string | null;
          photo_path: string | null;
          former_distributor_name: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          role: StaffRole;
          distributor_id?: string | null;
          former_distributor_name?: string | null;
          phone?: string | null;
          phone_secondary?: string | null;
          email?: string | null;
          address?: string | null;
          city?: string | null;
          cnic?: string | null;
          emergency_contact?: string | null;
          emergency_phone?: string | null;
          notes?: string | null;
          photo_path?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          role?: StaffRole;
          distributor_id?: string | null;
          phone?: string | null;
          phone_secondary?: string | null;
          email?: string | null;
          address?: string | null;
          city?: string | null;
          cnic?: string | null;
          emergency_contact?: string | null;
          emergency_phone?: string | null;
          notes?: string | null;
          photo_path?: string | null;
          former_distributor_name?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "staff_distributor_id_fkey";
            columns: ["distributor_id"];
            isOneToOne: false;
            referencedRelation: "distributors";
            referencedColumns: ["id"];
          },
        ];
      };
      shops: {
        Row: {
          id: string;
          name: string | null;
          shopkeeper_name: string | null;
          phone: string | null;
          category: ShopCategory | null;
          address: string | null;
          lat: number | null;
          lng: number | null;
          hint: string | null;
          area_id: string | null;
          sub_area_id: string | null;
          distributor_id: string | null;
          is_main_point: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          name?: string | null;
          shopkeeper_name?: string | null;
          phone?: string | null;
          category?: ShopCategory | null;
          address?: string | null;
          lat?: number | null;
          lng?: number | null;
          hint?: string | null;
          area_id?: string | null;
          sub_area_id?: string | null;
          distributor_id?: string | null;
          is_main_point?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string | null;
          shopkeeper_name?: string | null;
          phone?: string | null;
          category?: ShopCategory | null;
          address?: string | null;
          lat?: number | null;
          lng?: number | null;
          hint?: string | null;
          area_id?: string | null;
          sub_area_id?: string | null;
          distributor_id?: string | null;
          is_main_point?: boolean;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "shops_area_id_fkey";
            columns: ["area_id"];
            isOneToOne: false;
            referencedRelation: "areas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "shops_sub_area_id_fkey";
            columns: ["sub_area_id"];
            isOneToOne: false;
            referencedRelation: "sub_areas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "shops_distributor_id_fkey";
            columns: ["distributor_id"];
            isOneToOne: false;
            referencedRelation: "distributors";
            referencedColumns: ["id"];
          },
        ];
      };
      shop_staff: {
        Row: {
          shop_id: string;
          staff_id: string;
          created_at: string;
        };
        Insert: {
          shop_id: string;
          staff_id: string;
          created_at?: string;
        };
        Update: {
          shop_id?: string;
          staff_id?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      shop_staff_history: {
        Row: {
          id: string;
          shop_id: string;
          staff_id: string | null;
          staff_name: string;
          staff_role: string;
          event: string;
          recorded_at: string;
        };
        Insert: {
          id?: string;
          shop_id: string;
          staff_id?: string | null;
          staff_name: string;
          staff_role: string;
          event: string;
          recorded_at?: string;
        };
        Update: {
          id?: string;
          shop_id?: string;
          staff_id?: string | null;
          staff_name?: string;
          staff_role?: string;
          event?: string;
          recorded_at?: string;
        };
        Relationships: [];
      };
      staff_distributor_history: {
        Row: {
          id: string;
          staff_id: string;
          distributor_id: string | null;
          distributor_name: string | null;
          staff_name: string;
          staff_role: string;
          assigned_at: string;
          removed_at: string | null;
        };
        Insert: {
          id?: string;
          staff_id: string;
          distributor_id?: string | null;
          distributor_name?: string | null;
          staff_name: string;
          staff_role: string;
          assigned_at?: string;
          removed_at?: string | null;
        };
        Update: {
          id?: string;
          staff_id?: string;
          distributor_id?: string | null;
          distributor_name?: string | null;
          staff_name?: string;
          staff_role?: string;
          assigned_at?: string;
          removed_at?: string | null;
        };
        Relationships: [];
      };
      shop_distributor_history: {
        Row: {
          id: string;
          shop_id: string;
          distributor_id: string | null;
          distributor_name: string | null;
          assigned_at: string;
          removed_at: string | null;
        };
        Insert: {
          id?: string;
          shop_id: string;
          distributor_id?: string | null;
          distributor_name?: string | null;
          assigned_at?: string;
          removed_at?: string | null;
        };
        Update: {
          id?: string;
          shop_id?: string;
          distributor_id?: string | null;
          distributor_name?: string | null;
          assigned_at?: string;
          removed_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "shop_distributor_history_shop_id_fkey";
            columns: ["shop_id"];
            isOneToOne: false;
            referencedRelation: "shops";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "shop_distributor_history_distributor_id_fkey";
            columns: ["distributor_id"];
            isOneToOne: false;
            referencedRelation: "distributors";
            referencedColumns: ["id"];
          },
        ];
      };
      shop_photos: {
        Row: {
          id: string;
          shop_id: string;
          storage_path: string;
          uploaded_at: string;
        };
        Insert: {
          id?: string;
          shop_id: string;
          storage_path: string;
          uploaded_at?: string;
        };
        Update: {
          id?: string;
          shop_id?: string;
          storage_path?: string;
          uploaded_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "shop_photos_shop_id_fkey";
            columns: ["shop_id"];
            isOneToOne: false;
            referencedRelation: "shops";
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
