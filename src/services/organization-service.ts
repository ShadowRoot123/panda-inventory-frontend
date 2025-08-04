import ApiService from './api-service';

export interface Organization {
  id: string;
  name: string;
  created_at?: string;
  updated_at?: string;
}

const organizationApi = new ApiService<Organization>('/organizations');

export const OrganizationService = {
  create: async (name: string): Promise<Organization> => {
    return organizationApi.create({ organization: { name } } as any);
  },
  getAll: async (): Promise<Organization[]> => {
    return organizationApi.getAll();
  },
  getById: async (id: string): Promise<Organization> => {
    return organizationApi.getById(id);
  },
  update: async (id: string, name: string): Promise<Organization> => {
    return organizationApi.update(id, { organization: { name } } as any);
  },
  delete: async (id: string): Promise<void> => {
    return organizationApi.delete(id);
  },
  // Check if organization exists by name
  checkExistsByName: async (name: string): Promise<boolean> => {
    try {
      const organizations = await organizationApi.getAll({ name });
      return organizations.length > 0;
    } catch (error) {
      console.error('Error checking organization existence:', error);
      return false;
    }
  },
  // Create organization with validation
  createWithValidation: async (name: string): Promise<Organization> => {
    const exists = await OrganizationService.checkExistsByName(name);
    if (exists) {
      throw new Error(`Organization with name "${name}" already exists`);
    }
    return organizationApi.create({ name } as Omit<Organization, 'id'>);
  },
};

export default OrganizationService;
