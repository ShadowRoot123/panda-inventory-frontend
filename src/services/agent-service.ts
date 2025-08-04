import  api  from '@/lib/api';
import type { AxiosResponse } from 'axios';
import type { Agent, AgentCreateRequest, AgentFilters, AgentsResponse } from '@/types/agent';

class AgentService {
  // Get all agents
  static async getAll(organizationId: number, params?: Record<string, any>): Promise<AxiosResponse<Agent[]>> {
    return api.get(`/organizations/${organizationId}/agents`, { params });
  }

  // Get agent by ID
  static async getById(organizationId: number, agentId: number): Promise<AxiosResponse<Agent>> {
    return api.get(`/organizations/${organizationId}/agents/${agentId}`);
  }

  // Create new agent
  static async create(organizationId: number, data: AgentCreateRequest): Promise<AxiosResponse<Agent>> {
    return api.post(`/organizations/${organizationId}/agents`, { agent: data });
  }

  // Update agent
  static async update(organizationId: number, agentId: number, data: Partial<AgentCreateRequest>): Promise<AxiosResponse<Agent>> {
    return api.put(`/organizations/${organizationId}/agents/${agentId}`, { agent: data });
  }

  // Delete agent
  static async delete(organizationId: number, agentId: number): Promise<AxiosResponse<void>> {
    return api.delete(`/organizations/${organizationId}/agents/${agentId}`);
  }

  // Search agents
  static async search(organizationId: number, query: string): Promise<AxiosResponse<Agent[]>> {
    return this.getAll(organizationId, { search: query });
  }

  // Get agents by region
  static async getByRegion(organizationId: number, region: string): Promise<AxiosResponse<Agent[]>> {
    return this.getAll(organizationId, { region });
  }
}

export default AgentService;