import ApiService from './api-service';
import { useAuthStore } from '@/features/auth/stores/auth-store';

export interface Agent {
  id: string;
  name: string;
  phone_number: string;
  region: string;
  organization_id: string;
  created_at: string;
  updated_at: string;
}

export interface CreateAgentRequest {
  name: string;
  phone_number: string;
  region: string;
}

export interface UpdateAgentRequest {
  name?: string;
  phone_number?: string;
  region?: string;
}

class AgentService {
  private getEndpoint(): string {
    const organization = useAuthStore.getState().organization;
    if (!organization) {
      throw new Error('No organization found. Please ensure you are logged in.');
    }
    return `/organizations/${organization.id}/agents`;
  }

  private getApiService(): ApiService<Agent> {
    return new ApiService<Agent>(this.getEndpoint());
  }

  // Get all agents
  async getAgents(params?: Record<string, any>): Promise<Agent[]> {
    try {
      const apiService = this.getApiService();
      return await apiService.getAll(params);
    } catch (error) {
      throw error;
    }
  }

  // Get agent by ID
  async getAgent(id: string): Promise<Agent> {
    try {
      const apiService = this.getApiService();
      return await apiService.getById(id);
    } catch (error) {
      throw error;
    }
  }

  // Create new agent
  async createAgent(data: CreateAgentRequest): Promise<Agent> {
    try {
      const apiService = this.getApiService();
      return await apiService.create({ agent: data } as any);
    } catch (error) {
      throw error;
    }
  }

  // Update agent
  async updateAgent(id: string, data: UpdateAgentRequest): Promise<Agent> {
    try {
      const apiService = this.getApiService();
      return await apiService.update(id, { agent: data } as any);
    } catch (error) {
      throw error;
    }
  }

  // Delete agent
  async deleteAgent(id: string): Promise<void> {
    try {
      const apiService = this.getApiService();
      await apiService.delete(id);
    } catch (error) {
      throw error;
    }
  }

  // Search agents
  async searchAgents(query: string): Promise<Agent[]> {
    try {
      const apiService = this.getApiService();
      return await apiService.getAll({ search: query });
    } catch (error) {
      throw error;
    }
  }

  // Get agents by region
  async getAgentsByRegion(region: string): Promise<Agent[]> {
    try {
      const apiService = this.getApiService();
      return await apiService.getAll({ region });
    } catch (error) {
      throw error;
    }
  }
}

export default new AgentService();