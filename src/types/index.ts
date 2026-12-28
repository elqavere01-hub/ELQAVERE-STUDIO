export type UserRole = 'super_admin' | 'admin' | 'marketing' | 'developer';

export type LeadStatus =
  | 'New Lead'
  | 'Contacted'
  | 'Consultation'
  | 'Proposal Sent'
  | 'Negotiation'
  | 'Approved'
  | 'In Progress'
  | 'Completed'
  | 'Rejected';

export type ProjectStatus =
  | 'Discovery'
  | 'Design'
  | 'Development'
  | 'Review'
  | 'Launch'
  | 'Completed'
  | 'On Hold';

export type PortfolioCategory =
  | 'Restaurant'
  | 'Coffee Shop'
  | 'Beauty & Treatment'
  | 'Company Profile'
  | 'E-Commerce'
  | 'Custom Application';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  avatar_url?: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Lead {
  id: string;
  request_code: string;
  full_name: string;
  business_name: string;
  whatsapp_number: string;
  email: string;
  location: string;
  instagram_url?: string | null;
  website_type: string;
  objectives: string[];
  budget_range: string;
  target_completion?: string | null;
  required_features: string[];
  reference_url?: string | null;
  description: string;
  attachment_url?: string | null;
  attachment_name?: string | null;
  status: LeadStatus;
  assigned_pic?: string | null;
  internal_notes?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Client {
  id: string;
  full_name: string;
  business_name: string;
  email: string;
  whatsapp_number: string;
  location?: string | null;
  instagram_url?: string | null;
  consultation_history?: string | null;
  internal_notes?: string | null;
  source_lead_id?: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProjectRecord {
  id: string;
  project_code: string;
  title: string;
  client_id?: string | null;
  client_name?: string | null;
  service_type: string;
  status: ProjectStatus;
  progress: number;
  contract_value?: number;
  deadline?: string | null;
  assigned_developer?: string | null;
  assigned_marketing?: string | null;
  notes?: string | null;
  live_url?: string | null;
  created_at: string;
  updated_at: string;
}

export interface BusinessTransaction {
  id: string;
  transaction_date: string;
  month_key: string;
  type: 'income' | 'expense';
  category: string;
  description: string;
  amount: number;
  client_name?: string | null;
  project_id?: string | null;
  payment_status: 'paid' | 'pending';
  created_at: string;
  updated_at: string;
}

export interface MonthlySummaryReport {
  month: string;
  generated_at: string;
  metrics: {
    total_leads: number;
    approved_leads: number;
    conversion_rate: number;
    new_clients: number;
    projects_started: number;
    projects_completed: number;
    active_projects_total: number;
    project_contract_value: number;
    total_income: number;
    pending_income: number;
    total_expense: number;
    net_profit: number;
  };
  breakdowns: {
    leads_by_status: { label: string; count: number }[];
    leads_by_service: { label: string; count: number }[];
    income_by_category: { label: string; amount: number }[];
    expense_by_category: { label: string; amount: number }[];
  };
  records: {
    leads: Lead[];
    clients: Client[];
    projects_started: ProjectRecord[];
    projects_completed: ProjectRecord[];
    transactions: BusinessTransaction[];
  };
}

export interface DatabaseStats {
  storage_file: string;
  file_size_bytes: number;
  last_updated: string;
  tables: { name: string; count: number }[];
  has_custom_settings: boolean;
}

export interface ProjectUpdate {
  id: string;
  project_id: string;
  author_name: string;
  summary: string;
  progress_snapshot: number;
  created_at: string;
}

export interface ServiceItem {
  id: string;
  slug: string;
  title: string;
  short_description: string;
  description: string;
  benefits: string[];
  features: string[];
  complexity: 'Essential' | 'Standard' | 'Advanced' | 'Enterprise';
  starting_price_note: string;
  image_key?: string | null;
  image_url?: string | null;
  is_active: boolean;
  display_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface PricingPackage {
  id: string;
  code: string;
  name: string;
  audience: string;
  description: string;
  price_label: string;
  price_note: string;
  pages_included: string;
  admin_dashboard: string;
  revisions: string;
  timeline: string;
  domain_info: string;
  hosting_info: string;
  maintenance_info: string;
  additional_costs: string;
  features: string[];
  is_popular: boolean;
  is_active: boolean;
  display_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface PortfolioProject {
  id: string;
  slug: string;
  title: string;
  category: PortfolioCategory;
  project_label: 'Concept Project' | 'Demo Project' | 'Client Project';
  summary: string;
  description: string;
  challenge?: string | null;
  solution?: string | null;
  features: string[];
  tech_notes: string[];
  cover_image_key?: string | null;
  cover_image_url?: string | null;
  gallery_urls: string[];
  live_demo_url?: string | null;
  is_featured: boolean;
  is_published: boolean;
  display_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface Testimonial {
  id: string;
  client_name: string;
  client_role: string;
  company_name: string;
  quote: string;
  outcome?: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  display_order: number;
  is_published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface SiteSettings {
  id: string;
  brand_name: string;
  brand_descriptor: string;
  tagline: string;
  brand_description: string;
  whatsapp_display: string;
  whatsapp_number: string;
  instagram_handle: string;
  instagram_url: string;
  email: string;
  location: string;
  footer_note: string;
  seo_title: string;
  seo_description: string;
  logo_url?: string | null;
  updated_at?: string;
}

export interface ActivityLog {
  id: string;
  actor_id?: string | null;
  actor_email: string;
  actor_role?: string | null;
  action: string;
  entity_type: string;
  entity_id?: string | null;
  details?: string | null;
  created_at: string;
}

export interface OrderFormData {
  fullName: string;
  businessName: string;
  whatsappNumber: string;
  email: string;
  location: string;
  instagramUrl: string;
  websiteType: string;
  objectives: string[];
  budgetRange: string;
  targetCompletion: string;
  requiredFeatures: string[];
  referenceUrl: string;
  description: string;
  attachmentFile: File | null;
}
