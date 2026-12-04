export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole = 'buyer' | 'supplier' | 'admin';

export type CompanyType =
  | 'fason_atolye'
  | 'toptanci'
  | 'kumas_tedarikci'
  | 'baski_nakis';

export type RequestType = 'fason_uretim' | 'hazir_toptan' | 'kumas_tedarik';

export type RfqStatus = 'open' | 'closed';

export type OfferStatus = 'pending' | 'accepted' | 'rejected';

export type InteractionType = 'whatsapp_click' | 'phone_click' | 'offer_sent';

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string;
          email: string;
          phone: string | null;
          company_name: string | null;
          role: UserRole;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name: string;
          email: string;
          phone?: string | null;
          company_name?: string | null;
          role?: UserRole;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string;
          email?: string;
          phone?: string | null;
          company_name?: string | null;
          role?: UserRole;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      companies: {
        Row: {
          id: string;
          owner_id: string | null;
          slug: string;
          name: string;
          company_type: CompanyType;
          description: string | null;
          min_order_qty: number;
          monthly_capacity: number | null;
          lead_time_days: number;
          district: string;
          neighborhood: string | null;
          full_address: string | null;
          latitude: number | null;
          longitude: number | null;
          whatsapp_number: string;
          phone_number: string | null;
          instagram_handle: string | null;
          is_verified: boolean;
          is_featured: boolean;
          view_count: number;
          cover_image_url: string | null;
          gallery_urls: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id?: string | null;
          slug: string;
          name: string;
          company_type: CompanyType;
          description?: string | null;
          min_order_qty?: number;
          monthly_capacity?: number | null;
          lead_time_days?: number;
          district?: string;
          neighborhood?: string | null;
          full_address?: string | null;
          latitude?: number | null;
          longitude?: number | null;
          whatsapp_number: string;
          phone_number?: string | null;
          instagram_handle?: string | null;
          is_verified?: boolean;
          is_featured?: boolean;
          view_count?: number;
          cover_image_url?: string | null;
          gallery_urls?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string | null;
          slug?: string;
          name?: string;
          company_type?: CompanyType;
          description?: string | null;
          min_order_qty?: number;
          monthly_capacity?: number | null;
          lead_time_days?: number;
          district?: string;
          neighborhood?: string | null;
          full_address?: string | null;
          latitude?: number | null;
          longitude?: number | null;
          whatsapp_number?: string;
          phone_number?: string | null;
          instagram_handle?: string | null;
          is_verified?: boolean;
          is_featured?: boolean;
          view_count?: number;
          cover_image_url?: string | null;
          gallery_urls?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'companies_owner_id_fkey';
            columns: ['owner_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          }
        ];
      };
      company_specialties: {
        Row: {
          id: string;
          company_id: string;
          main_category: string;
          sub_tags: string[];
          fabric_types: string[];
        };
        Insert: {
          id?: string;
          company_id: string;
          main_category: string;
          sub_tags?: string[];
          fabric_types?: string[];
        };
        Update: {
          id?: string;
          company_id?: string;
          main_category?: string;
          sub_tags?: string[];
          fabric_types?: string[];
        };
        Relationships: [
          {
            foreignKeyName: 'company_specialties_company_id_fkey';
            columns: ['company_id'];
            isOneToOne: false;
            referencedRelation: 'companies';
            referencedColumns: ['id'];
          }
        ];
      };
      rfq_requests: {
        Row: {
          id: string;
          buyer_id: string;
          title: string;
          request_type: RequestType;
          main_category: string;
          quantity: number;
          target_unit_price: number | null;
          deadline_text: string | null;
          fabric_specs: string | null;
          description: string;
          reference_images: string[];
          status: RfqStatus;
          view_count: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          buyer_id: string;
          title: string;
          request_type: RequestType;
          main_category: string;
          quantity: number;
          target_unit_price?: number | null;
          deadline_text?: string | null;
          fabric_specs?: string | null;
          description: string;
          reference_images?: string[];
          status?: RfqStatus;
          view_count?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          buyer_id?: string;
          title?: string;
          request_type?: RequestType;
          main_category?: string;
          quantity?: number;
          target_unit_price?: number | null;
          deadline_text?: string | null;
          fabric_specs?: string | null;
          description?: string;
          reference_images?: string[];
          status?: RfqStatus;
          view_count?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'rfq_requests_buyer_id_fkey';
            columns: ['buyer_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          }
        ];
      };
      rfq_offers: {
        Row: {
          id: string;
          request_id: string;
          company_id: string;
          supplier_id: string;
          estimated_unit_price: number;
          estimated_days: number;
          message: string;
          status: OfferStatus;
          created_at: string;
        };
        Insert: {
          id?: string;
          request_id: string;
          company_id: string;
          supplier_id: string;
          estimated_unit_price: number;
          estimated_days: number;
          message: string;
          status?: OfferStatus;
          created_at?: string;
        };
        Update: {
          id?: string;
          request_id?: string;
          company_id?: string;
          supplier_id?: string;
          estimated_unit_price?: number;
          estimated_days?: number;
          message?: string;
          status?: OfferStatus;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'rfq_offers_request_id_fkey';
            columns: ['request_id'];
            isOneToOne: false;
            referencedRelation: 'rfq_requests';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'rfq_offers_company_id_fkey';
            columns: ['company_id'];
            isOneToOne: false;
            referencedRelation: 'companies';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'rfq_offers_supplier_id_fkey';
            columns: ['supplier_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          }
        ];
      };
      lead_interactions: {
        Row: {
          id: string;
          request_id: string | null;
          company_id: string;
          buyer_id: string | null;
          interaction_type: InteractionType;
          created_at: string;
        };
        Insert: {
          id?: string;
          request_id?: string | null;
          company_id: string;
          buyer_id?: string | null;
          interaction_type: InteractionType;
          created_at?: string;
        };
        Update: {
          id?: string;
          request_id?: string | null;
          company_id?: string;
          buyer_id?: string | null;
          interaction_type?: InteractionType;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'lead_interactions_request_id_fkey';
            columns: ['request_id'];
            isOneToOne: false;
            referencedRelation: 'rfq_requests';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'lead_interactions_company_id_fkey';
            columns: ['company_id'];
            isOneToOne: false;
            referencedRelation: 'companies';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'lead_interactions_buyer_id_fkey';
            columns: ['buyer_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          }
        ];
      };
      favorites: {
        Row: {
          id: string;
          user_id: string;
          company_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          company_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          company_id?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'favorites_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'favorites_company_id_fkey';
            columns: ['company_id'];
            isOneToOne: false;
            referencedRelation: 'companies';
            referencedColumns: ['id'];
          }
        ];
      };
    };
    Views: {
      public_profiles: {
        Row: {
          id: string;
          full_name: string;
          company_name: string | null;
          avatar_url: string | null;
        };
        Relationships: [];
      };
    };
    Functions: {
      current_user_role: {
        Args: Record<PropertyKey, never>;
        Returns: string | null;
      };
      is_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      increment_company_view: {
        Args: { p_company_id: string };
        Returns: undefined;
      };
      increment_rfq_view: {
        Args: { p_rfq_id: string };
        Returns: undefined;
      };
      search_company_ids: {
        Args: { p_query: string };
        Returns: Array<{ company_id: string }>;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}

// ============================================================================
// Temel Satır Tipleri
// ============================================================================
export type Profile = Database['public']['Tables']['profiles']['Row'];
export type Company = Database['public']['Tables']['companies']['Row'];
export type CompanySpecialty =
  Database['public']['Tables']['company_specialties']['Row'];
export type RfqRequest = Database['public']['Tables']['rfq_requests']['Row'];
export type RfqOffer = Database['public']['Tables']['rfq_offers']['Row'];
export type LeadInteraction =
  Database['public']['Tables']['lead_interactions']['Row'];
export type Favorite = Database['public']['Tables']['favorites']['Row'];

// ============================================================================
// İlişkili (Join) Tipler
// ============================================================================
export interface CompanyWithSpecialties extends Company {
  company_specialties: CompanySpecialty[];
}

export interface OfferWithCompany extends RfqOffer {
  company: Pick<
    Company,
    | 'id'
    | 'name'
    | 'slug'
    | 'district'
    | 'company_type'
    | 'is_verified'
    | 'whatsapp_number'
    | 'cover_image_url'
  > | null;
}

export interface OfferWithRequest extends RfqOffer {
  request: Pick<
    RfqRequest,
    | 'id'
    | 'title'
    | 'request_type'
    | 'main_category'
    | 'quantity'
    | 'target_unit_price'
    | 'deadline_text'
    | 'status'
    | 'created_at'
  > | null;
  company: Pick<Company, 'id' | 'name' | 'slug'> | null;
}

export interface RfqWithMeta extends RfqRequest {
  buyer: Pick<Profile, 'id' | 'full_name' | 'company_name'> | null;
  offers_count?: number;
}

export interface RfqWithOffers extends RfqRequest {
  buyer: Pick<Profile, 'id' | 'full_name' | 'company_name'> | null;
  rfq_offers: OfferWithCompany[];
}

export interface FavoriteWithCompany extends Favorite {
  company: CompanyWithSpecialties | null;
}

export interface ActionResponse<T = undefined> {
  success: boolean;
  message: string;
  data?: T;
  fieldErrors?: Record<string, string[]>;
}
