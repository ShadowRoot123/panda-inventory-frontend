import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import InventoryService from '@/services/inventory-service';
import type {
  Inventory,
  CreateInventoryRequest,
  UpdateInventoryRequest,
  InventoryFilters,
  InventoryResponse,
  Location,
  CreateLocationRequest,
  UpdateLocationRequest,
  LocationFilters,
} from '@/types/inventory';

interface InventoryState {
  // Inventory State
  inventories: Inventory[];
  currentInventory: Inventory | null;
  isLoading: boolean;
  isCreating: boolean;
  isUpdating: boolean;
  isDeleting: boolean;
  error: string | null;
  filters: InventoryFilters;
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
  selectedInventories: string[];

  // Location State
  locations: Location[];
  currentLocation: Location | null;
  isLoadingLocations: boolean;
  isCreatingLocation: boolean;
  isUpdatingLocation: boolean;
  isDeletingLocation: boolean;
  locationError: string | null;
  locationFilters: LocationFilters;
  locationPagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
  selectedLocations: string[];

  // Inventory Actions
  fetchInventories: (filters?: InventoryFilters) => Promise<void>;
  fetchInventory: (id: string) => Promise<void>;
  createInventory: (data: CreateInventoryRequest) => Promise<Inventory | null>;
  updateInventory: (id: string, data: UpdateInventoryRequest) => Promise<Inventory | null>;
  deleteInventory: (id: string) => Promise<void>;
  searchInventories: (query: string) => Promise<void>;
  setInventoryFilters: (filters: InventoryFilters) => void;
  setCurrentInventory: (inventory: Inventory | null) => void;
  setSelectedInventories: (ids: string[]) => void;
  toggleInventorySelection: (id: string) => void;
  clearInventorySelection: () => void;
  clearInventoryError: () => void;

  // Location Actions
  fetchLocations: (filters?: LocationFilters) => Promise<void>;
  fetchLocation: (id: string) => Promise<void>;
  createLocation: (data: CreateLocationRequest) => Promise<Location | null>;
  updateLocation: (id: string, data: UpdateLocationRequest) => Promise<Location | null>;
  deleteLocation: (id: string) => Promise<void>;
  setLocationFilters: (filters: LocationFilters) => void;
  setCurrentLocation: (location: Location | null) => void;
  setSelectedLocations: (ids: string[]) => void;
  toggleLocationSelection: (id: string) => void;
  clearLocationSelection: () => void;
  clearLocationError: () => void;

  // General Actions
  reset: () => void;
}

const initialState = {
  // Inventory initial state
  inventories: [],
  currentInventory: null,
  isLoading: false,
  isCreating: false,
  isUpdating: false,
  isDeleting: false,
  error: null,
  filters: {
    page: 1,
    limit: 10,
  },
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    total_pages: 0,
  },
  selectedInventories: [],

  // Location initial state
  locations: [],
  currentLocation: null,
  isLoadingLocations: false,
  isCreatingLocation: false,
  isUpdatingLocation: false,
  isDeletingLocation: false,
  locationError: null,
  locationFilters: {
    page: 1,
    limit: 10,
  },
  locationPagination: {
    page: 1,
    limit: 10,
    total: 0,
    total_pages: 0,
  },
  selectedLocations: [],
};

export const useInventoryStore = create<InventoryState>()(
  devtools(
    (set, get) => ({
      ...initialState,

      // Inventory Actions
      fetchInventories: async (filters?: InventoryFilters) => {
        set({ isLoading: true, error: null });
        try {
          const currentFilters = { ...get().filters, ...filters };
          const response = await InventoryService.getInventories(currentFilters);
          
          let inventories: Inventory[];
          let pagination = {
            page: currentFilters.page || 1,
            limit: currentFilters.limit || 10,
            total: 0,
            total_pages: 1,
          };
          
          if (Array.isArray(response)) {
            inventories = response;
            pagination.total = inventories.length;
          } else {
            inventories = response.inventories || [];
            pagination = {
              page: response.page || pagination.page,
              limit: response.limit || pagination.limit,
              total: response.total || inventories.length,
              total_pages: response.total_pages || 1,
            };
          }
          
          set({
            inventories,
            pagination,
            filters: currentFilters,
            isLoading: false,
          });
        } catch (error) {
          console.error('Error fetching inventories:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to fetch inventories',
            isLoading: false,
          });
        }
      },

      fetchInventory: async (id: string) => {
        set({ isLoading: true, error: null });
        try {
          const inventory = await InventoryService.getInventory(id);
          set({ currentInventory: inventory, isLoading: false });
        } catch (error) {
          console.error('Error fetching inventory:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to fetch inventory',
            isLoading: false,
          });
        }
      },

      createInventory: async (data: CreateInventoryRequest) => {
        set({ isCreating: true, error: null });
        try {
          const inventory = await InventoryService.createInventory(data);
          set((state) => ({
            inventories: [inventory, ...state.inventories],
            isCreating: false,
          }));
          return inventory;
        } catch (error) {
          console.error('Error creating inventory:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to create inventory',
            isCreating: false,
          });
          return null;
        }
      },

      updateInventory: async (id: string, data: UpdateInventoryRequest) => {
        set({ isUpdating: true, error: null });
        try {
          const inventory = await InventoryService.updateInventory(id, data);
          set((state) => ({
            inventories: state.inventories.map((inv) => (inv.id === id ? inventory : inv)),
            currentInventory: state.currentInventory?.id === id ? inventory : state.currentInventory,
            isUpdating: false,
          }));
          return inventory;
        } catch (error) {
          console.error('Error updating inventory:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to update inventory',
            isUpdating: false,
          });
          return null;
        }
      },

      deleteInventory: async (id: string) => {
        set({ isDeleting: true, error: null });
        try {
          await InventoryService.deleteInventory(id);
          set((state) => ({
            inventories: state.inventories.filter((inv) => inv.id !== id),
            selectedInventories: state.selectedInventories.filter((invId) => invId !== id),
            isDeleting: false,
          }));
        } catch (error) {
          console.error('Error deleting inventory:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to delete inventory',
            isDeleting: false,
          });
        }
      },

      searchInventories: async (query: string) => {
        const filters = { ...get().filters, search: query, page: 1 };
        await get().fetchInventories(filters);
      },

      setInventoryFilters: (filters: InventoryFilters) => {
        set({ filters: { ...get().filters, ...filters } });
      },

      setCurrentInventory: (inventory: Inventory | null) => {
        set({ currentInventory: inventory });
      },

      setSelectedInventories: (ids: string[]) => {
        set({ selectedInventories: ids });
      },

      toggleInventorySelection: (id: string) => {
        set((state) => ({
          selectedInventories: state.selectedInventories.includes(id)
            ? state.selectedInventories.filter((invId) => invId !== id)
            : [...state.selectedInventories, id],
        }));
      },

      clearInventorySelection: () => {
        set({ selectedInventories: [] });
      },

      clearInventoryError: () => {
        set({ error: null });
      },

      // Location Actions
      fetchLocations: async (filters?: LocationFilters) => {
        set({ isLoadingLocations: true, locationError: null });
        try {
          const currentFilters = { ...get().locationFilters, ...filters };
          const response = await InventoryService.getLocations(currentFilters);
          
          let locations: Location[];
          let pagination = {
            page: currentFilters.page || 1,
            limit: currentFilters.limit || 10,
            total: 0,
            total_pages: 1,
          };
          
          if (Array.isArray(response)) {
            locations = response;
            pagination.total = locations.length;
          } else {
            locations = response.locations || [];
            pagination = {
              page: response.page || pagination.page,
              limit: response.limit || pagination.limit,
              total: response.total || locations.length,
              total_pages: response.total_pages || 1,
            };
          }
          
          set({
            locations,
            locationPagination: pagination,
            locationFilters: currentFilters,
            isLoadingLocations: false,
          });
        } catch (error) {
          console.error('Error fetching locations:', error);
          set({
            locationError: error instanceof Error ? error.message : 'Failed to fetch locations',
            isLoadingLocations: false,
          });
        }
      },

      fetchLocation: async (id: string) => {
        set({ isLoadingLocations: true, locationError: null });
        try {
          const location = await InventoryService.getLocation(id);
          set({ currentLocation: location, isLoadingLocations: false });
        } catch (error) {
          console.error('Error fetching location:', error);
          set({
            locationError: error instanceof Error ? error.message : 'Failed to fetch location',
            isLoadingLocations: false,
          });
        }
      },

      createLocation: async (data: CreateLocationRequest) => {
        set({ isCreatingLocation: true, locationError: null });
        try {
          const location = await InventoryService.createLocation(data);
          set((state) => ({
            locations: [location, ...state.locations],
            isCreatingLocation: false,
          }));
          return location;
        } catch (error) {
          console.error('Error creating location:', error);
          set({
            locationError: error instanceof Error ? error.message : 'Failed to create location',
            isCreatingLocation: false,
          });
          return null;
        }
      },

      updateLocation: async (id: string, data: UpdateLocationRequest) => {
        set({ isUpdatingLocation: true, locationError: null });
        try {
          const location = await InventoryService.updateLocation(id, data);
          set((state) => ({
            locations: state.locations.map((loc) => (loc.id === id ? location : loc)),
            currentLocation: state.currentLocation?.id === id ? location : state.currentLocation,
            isUpdatingLocation: false,
          }));
          return location;
        } catch (error) {
          console.error('Error updating location:', error);
          set({
            locationError: error instanceof Error ? error.message : 'Failed to update location',
            isUpdatingLocation: false,
          });
          return null;
        }
      },

      deleteLocation: async (id: string) => {
        set({ isDeletingLocation: true, locationError: null });
        try {
          await InventoryService.deleteLocation(id);
          set((state) => ({
            locations: state.locations.filter((loc) => loc.id !== id),
            isDeletingLocation: false,
          }));
        } catch (error) {
          console.error('Error deleting location:', error);
          set({
            locationError: error instanceof Error ? error.message : 'Failed to delete location',
            isDeletingLocation: false,
          });
        }
      },

      setLocationFilters: (filters: LocationFilters) => {
        set({ locationFilters: { ...get().locationFilters, ...filters } });
      },

      setCurrentLocation: (location: Location | null) => {
        set({ currentLocation: location });
      },

      setSelectedLocations: (ids: string[]) => {
        set({ selectedLocations: ids });
      },

      toggleLocationSelection: (id: string) => {
        set((state) => ({
          selectedLocations: state.selectedLocations.includes(id)
            ? state.selectedLocations.filter((locId) => locId !== id)
            : [...state.selectedLocations, id],
        }));
      },

      clearLocationSelection: () => {
        set({ selectedLocations: [] });
      },

      clearLocationError: () => {
        set({ locationError: null });
      },

      reset: () => {
        set(initialState);
      },
    }),
    {
      name: 'inventory-store',
    }
  )
);

// Inventory selectors
export const useInventories = () => useInventoryStore((state) => state.inventories);
export const useCurrentInventory = () => useInventoryStore((state) => state.currentInventory);
export const useInventoryLoading = () => useInventoryStore((state) => state.isLoading);
export const useInventoryCreating = () => useInventoryStore((state) => state.isCreating);
export const useInventoryUpdating = () => useInventoryStore((state) => state.isUpdating);
export const useInventoryDeleting = () => useInventoryStore((state) => state.isDeleting);
export const useInventoryError = () => useInventoryStore((state) => state.error);
export const useInventoryFilters = () => useInventoryStore((state) => state.filters);
export const useInventoryPagination = () => useInventoryStore((state) => state.pagination);
export const useSelectedInventories = () => useInventoryStore((state) => state.selectedInventories);

// Location selectors
export const useLocations = () => useInventoryStore((state) => state.locations);
export const useCurrentLocation = () => useInventoryStore((state) => state.currentLocation);
export const useLocationLoading = () => useInventoryStore((state) => state.isLoadingLocations);
export const useLocationCreating = () => useInventoryStore((state) => state.isCreatingLocation);
export const useLocationUpdating = () => useInventoryStore((state) => state.isUpdatingLocation);
export const useLocationDeleting = () => useInventoryStore((state) => state.isDeletingLocation);
export const useLocationError = () => useInventoryStore((state) => state.locationError);
export const useLocationFilters = () => useInventoryStore((state) => state.locationFilters);
export const useLocationPagination = () => useInventoryStore((state) => state.locationPagination);
export const useSelectedLocations = () => useInventoryStore((state) => state.selectedLocations);
export const useLocationById = (id: string) => useInventoryStore((state) => 
  state.locations.find((location) => location.id === id) || null
);