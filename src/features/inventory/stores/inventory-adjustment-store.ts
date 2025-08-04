import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { InventoryService } from '@/services/inventory-service';
import type {
  InventoryAdjustment,
  CreateInventoryAdjustmentRequest,
  UpdateInventoryAdjustmentRequest,
  InventoryAdjustmentFilters,
  InventoryAdjustmentResponse,
} from '@/types/inventory';

interface InventoryAdjustmentState {
  // State
  adjustments: InventoryAdjustment[];
  drafts: InventoryAdjustment[];
  currentAdjustment: InventoryAdjustment | null;
  isLoading: boolean;
  isCreating: boolean;
  isUpdating: boolean;
  isDeleting: boolean;
  isAdjusting: boolean;
  isSavingDraft: boolean;
  error: string | null;
  filters: InventoryAdjustmentFilters;
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
  selectedAdjustments: string[];

  // Actions
  fetchAdjustments: (filters?: InventoryAdjustmentFilters) => Promise<void>;
  fetchDrafts: () => Promise<void>;
  fetchAdjustment: (id: string) => Promise<void>;
  createAdjustment: (data: CreateInventoryAdjustmentRequest) => Promise<InventoryAdjustment | null>;
  createDraft: (data: CreateInventoryAdjustmentRequest) => Promise<InventoryAdjustment | null>;
  updateAdjustment: (id: string, data: UpdateInventoryAdjustmentRequest) => Promise<InventoryAdjustment | null>;
  updateDraft: (id: string, data: UpdateInventoryAdjustmentRequest) => Promise<InventoryAdjustment | null>;
  convertDraftToAdjustment: (id: string) => Promise<InventoryAdjustment | null>;
  deleteAdjustment: (id: string) => Promise<void>;
  deleteDraft: (id: string) => Promise<void>;
  adjustInventory: (id: string) => Promise<InventoryAdjustment | null>;
  searchAdjustments: (query: string) => Promise<void>;
  setFilters: (filters: InventoryAdjustmentFilters) => void;
  setCurrentAdjustment: (adjustment: InventoryAdjustment | null) => void;
  setSelectedAdjustments: (ids: string[]) => void;
  toggleAdjustmentSelection: (id: string) => void;
  clearSelection: () => void;
  clearError: () => void;
  reset: () => void;
}

const initialState = {
  adjustments: [],
  drafts: [],
  currentAdjustment: null,
  isLoading: false,
  isCreating: false,
  isUpdating: false,
  isDeleting: false,
  isAdjusting: false,
  isSavingDraft: false,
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
  selectedAdjustments: [],
};

export const useInventoryAdjustmentStore = create<InventoryAdjustmentState>()(
  devtools(
    (set, get) => ({
      ...initialState,

      fetchAdjustments: async (filters?: InventoryAdjustmentFilters) => {
        set({ isLoading: true, error: null });
        try {
          const currentFilters = { ...get().filters, ...filters };
          const response = await InventoryService.getInventoryAdjustments(currentFilters);
          
          let adjustments: InventoryAdjustment[];
          let pagination = {
            page: currentFilters.page || 1,
            limit: currentFilters.limit || 10,
            total: 0,
            total_pages: 1,
          };
          
          if (Array.isArray(response)) {
            adjustments = response;
            pagination.total = adjustments.length;
          } else {
            adjustments = response.adjustments || [];
            pagination = {
              page: response.page || pagination.page,
              limit: response.limit || pagination.limit,
              total: response.total || adjustments.length,
              total_pages: response.total_pages || 1,
            };
          }
          
          set({
            adjustments,
            pagination,
            filters: currentFilters,
            isLoading: false,
          });
        } catch (error) {
          console.error('Error fetching inventory adjustments:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to fetch inventory adjustments',
            isLoading: false,
          });
        }
      },

      fetchDrafts: async () => {
        set({ isLoading: true, error: null });
        try {
          const response = await InventoryService.getInventoryAdjustments({ status: 'DRAFT' });
          const drafts = Array.isArray(response) ? response : response.adjustments;
          set({ drafts, isLoading: false });
        } catch (error) {
          console.error('Error fetching drafts:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to fetch drafts',
            isLoading: false,
          });
        }
      },

      fetchAdjustment: async (id: string) => {
        set({ isLoading: true, error: null });
        try {
          const adjustment = await InventoryService.getInventoryAdjustment(id);
          set({ currentAdjustment: adjustment, isLoading: false });
        } catch (error) {
          console.error('Error fetching inventory adjustment:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to fetch inventory adjustment',
            isLoading: false,
          });
        }
      },

      createAdjustment: async (data: CreateInventoryAdjustmentRequest) => {
        set({ isCreating: true, error: null });
        try {
          const adjustment = await InventoryService.createInventoryAdjustment(data);
          set((state) => ({
            adjustments: [adjustment, ...state.adjustments],
            isCreating: false,
          }));
          return adjustment;
        } catch (error) {
          console.error('Error creating inventory adjustment:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to create inventory adjustment',
            isCreating: false,
          });
          return null;
        }
      },

      createDraft: async (data: CreateInventoryAdjustmentRequest) => {
        set({ isSavingDraft: true, error: null });
        try {
          const draftData = { ...data, status: 'DRAFT' as const };
          const draft = await InventoryService.createInventoryAdjustment(draftData);
          set((state) => ({
            drafts: [draft, ...state.drafts],
            isSavingDraft: false,
          }));
          return draft;
        } catch (error) {
          console.error('Error creating draft:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to create draft',
            isSavingDraft: false,
          });
          return null;
        }
      },

      updateAdjustment: async (id: string, data: UpdateInventoryAdjustmentRequest) => {
        set({ isUpdating: true, error: null });
        try {
          const adjustment = await InventoryService.updateInventoryAdjustment(id, data);
          set((state) => ({
            adjustments: state.adjustments.map((adj) => (adj.id === id ? adjustment : adj)),
            currentAdjustment: state.currentAdjustment?.id === id ? adjustment : state.currentAdjustment,
            isUpdating: false,
          }));
          return adjustment;
        } catch (error) {
          console.error('Error updating inventory adjustment:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to update inventory adjustment',
            isUpdating: false,
          });
          return null;
        }
      },

      updateDraft: async (id: string, data: UpdateInventoryAdjustmentRequest) => {
        set({ isUpdating: true, error: null });
        try {
          const draftData = { ...data, status: 'DRAFT' as const };
          const draft = await InventoryService.updateInventoryAdjustment(id, draftData);
          set((state) => ({
            drafts: state.drafts.map((d) => (d.id === id ? draft : d)),
            currentAdjustment: state.currentAdjustment?.id === id ? draft : state.currentAdjustment,
            isUpdating: false,
          }));
          return draft;
        } catch (error) {
          console.error('Error updating draft:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to update draft',
            isUpdating: false,
          });
          return null;
        }
      },

      convertDraftToAdjustment: async (id: string) => {
        set({ isAdjusting: true, error: null });
        try {
          const adjustment = await InventoryService.updateInventoryAdjustment(id, { status: 'ADJUSTED' });
          set((state) => ({
            drafts: state.drafts.filter((d) => d.id !== id),
            adjustments: [adjustment, ...state.adjustments],
            currentAdjustment: state.currentAdjustment?.id === id ? adjustment : state.currentAdjustment,
            isAdjusting: false,
          }));
          return adjustment;
        } catch (error) {
          console.error('Error converting draft to adjustment:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to convert draft to adjustment',
            isAdjusting: false,
          });
          return null;
        }
      },

      deleteAdjustment: async (id: string) => {
        set({ isDeleting: true, error: null });
        try {
          await InventoryService.deleteInventoryAdjustment(id);
          set((state) => ({
            adjustments: state.adjustments.filter((adj) => adj.id !== id),
            selectedAdjustments: state.selectedAdjustments.filter((adjId) => adjId !== id),
            isDeleting: false,
          }));
        } catch (error) {
          console.error('Error deleting inventory adjustment:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to delete inventory adjustment',
            isDeleting: false,
          });
        }
      },

      deleteDraft: async (id: string) => {
        set({ isDeleting: true, error: null });
        try {
          await InventoryService.deleteInventoryAdjustment(id);
          set((state) => ({
            drafts: state.drafts.filter((d) => d.id !== id),
            selectedAdjustments: state.selectedAdjustments.filter((adjId) => adjId !== id),
            isDeleting: false,
          }));
        } catch (error) {
          console.error('Error deleting draft:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to delete draft',
            isDeleting: false,
          });
        }
      },

      adjustInventory: async (id: string) => {
        set({ isAdjusting: true, error: null });
        try {
          const adjustment = await InventoryService.adjustInventory(id);
          set((state) => ({
            adjustments: state.adjustments.map((adj) => (adj.id === id ? adjustment : adj)),
            currentAdjustment: state.currentAdjustment?.id === id ? adjustment : state.currentAdjustment,
            isAdjusting: false,
          }));
          return adjustment;
        } catch (error) {
          console.error('Error adjusting inventory:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to adjust inventory',
            isAdjusting: false,
          });
          return null;
        }
      },

      searchAdjustments: async (query: string) => {
        const filters = { ...get().filters, search: query, page: 1 };
        await get().fetchAdjustments(filters);
      },

      setFilters: (filters: InventoryAdjustmentFilters) => {
        set({ filters: { ...get().filters, ...filters } });
      },

      setCurrentAdjustment: (adjustment: InventoryAdjustment | null) => {
        set({ currentAdjustment: adjustment });
      },

      setSelectedAdjustments: (ids: string[]) => {
        set({ selectedAdjustments: ids });
      },

      toggleAdjustmentSelection: (id: string) => {
        set((state) => ({
          selectedAdjustments: state.selectedAdjustments.includes(id)
            ? state.selectedAdjustments.filter((adjId) => adjId !== id)
            : [...state.selectedAdjustments, id],
        }));
      },

      clearSelection: () => {
        set({ selectedAdjustments: [] });
      },

      clearError: () => {
        set({ error: null });
      },

      reset: () => {
        set(initialState);
      },
    }),
    {
      name: 'inventory-adjustment-store',
    }
  )
);

// Selectors
export const useAdjustments = () => useInventoryAdjustmentStore((state) => state.adjustments);
export const useDrafts = () => useInventoryAdjustmentStore((state) => state.drafts);
export const useCurrentAdjustment = () => useInventoryAdjustmentStore((state) => state.currentAdjustment);
export const useAdjustmentLoading = () => useInventoryAdjustmentStore((state) => state.isLoading);
export const useAdjustmentCreating = () => useInventoryAdjustmentStore((state) => state.isCreating);
export const useAdjustmentUpdating = () => useInventoryAdjustmentStore((state) => state.isUpdating);
export const useAdjustmentDeleting = () => useInventoryAdjustmentStore((state) => state.isDeleting);
export const useAdjustmentAdjusting = () => useInventoryAdjustmentStore((state) => state.isAdjusting);
export const useDraftSaving = () => useInventoryAdjustmentStore((state) => state.isSavingDraft);
export const useAdjustmentError = () => useInventoryAdjustmentStore((state) => state.error);
export const useAdjustmentFilters = () => useInventoryAdjustmentStore((state) => state.filters);
export const useAdjustmentPagination = () => useInventoryAdjustmentStore((state) => state.pagination);
export const useSelectedAdjustments = () => useInventoryAdjustmentStore((state) => state.selectedAdjustments);
export const useAdjustmentById = (id: string) => useInventoryAdjustmentStore((state) => 
  state.adjustments.find((adjustment) => adjustment.id === id) || null
);
export const useDraftById = (id: string) => useInventoryAdjustmentStore((state) => 
  state.drafts.find((draft) => draft.id === id) || null
);
export const useAllAdjustmentsAndDrafts = () => useInventoryAdjustmentStore((state) => 
  [...state.adjustments, ...state.drafts]
);