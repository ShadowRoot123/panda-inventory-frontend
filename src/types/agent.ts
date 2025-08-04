// Agent types

export interface Agent {
  id: number;
  name: string;
  phone_number: string;
  region: string;
  organization_id: number;
  created_at: string;
  updated_at: string;
}

export interface AgentCreateRequest {
  name: string;
  phone_number: string;
  region: string;
}

export interface AgentFilters {
  search?: string;
  region?: string;
  page?: number;
  per_page?: number;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

export interface AgentsResponse {
  agents: Agent[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}