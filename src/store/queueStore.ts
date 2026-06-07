import { create } from 'zustand';
import { QueuePriority, QueueStatus, QueueTicket } from '../types/domain';
import { mockQueue } from '../data/mock';
import { USE_LIVE_API } from '../config';
import { fetchQueueTickets, updateTicket as apiUpdateTicket } from '../services/api';
import { useAuthStore } from './authStore';

type SortField = 'priority' | 'waitTime' | 'tokenNumber' | 'checkedInAt';
type SortDirection = 'asc' | 'desc';

interface QueueStore {
  tickets: QueueTicket[];
  filteredTickets: QueueTicket[];
  searchQuery: string;
  priorityFilter: QueuePriority | 'all';
  statusFilter: QueueStatus | 'all';
  sortField: SortField;
  sortDirection: SortDirection;
  isRefreshing: boolean;
  useMock: boolean;

  loadQueue: () => Promise<void>;
  setSearchQuery: (query: string) => void;
  setPriorityFilter: (priority: QueuePriority | 'all') => void;
  setStatusFilter: (status: QueueStatus | 'all') => void;
  setSortField: (field: SortField) => void;
  toggleSortDirection: () => void;
  addTicket: (ticket: QueueTicket) => void;
  updateTicket: (ticketId: string, updates: Partial<QueueTicket>) => Promise<void>;
  removeTicket: (ticketId: string) => void;
  refresh: () => Promise<void>;
}

const priorityOrder: Record<QueuePriority, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};

function applyFiltersAndSort(
  tickets: QueueTicket[],
  searchQuery: string,
  priorityFilter: QueuePriority | 'all',
  statusFilter: QueueStatus | 'all',
  sortField: SortField,
  sortDirection: SortDirection
): QueueTicket[] {
  let result = [...tickets];

  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    result = result.filter(
      (t) =>
        t.patientName.toLowerCase().includes(q) ||
        t.tokenNumber.toString().includes(q) ||
        t.symptoms.toLowerCase().includes(q)
    );
  }

  if (priorityFilter !== 'all') {
    result = result.filter((t) => t.priority === priorityFilter);
  }

  if (statusFilter !== 'all') {
    result = result.filter((t) => t.status === statusFilter);
  }

  result.sort((a, b) => {
    let cmp = 0;
    switch (sortField) {
      case 'priority':
        cmp = priorityOrder[a.priority] - priorityOrder[b.priority];
        break;
      case 'waitTime':
        cmp = b.estimatedWaitMinutes - a.estimatedWaitMinutes;
        break;
      case 'tokenNumber':
        cmp = a.tokenNumber - b.tokenNumber;
        break;
      case 'checkedInAt':
        cmp = new Date(a.checkedInAt).getTime() - new Date(b.checkedInAt).getTime();
        break;
    }
    return sortDirection === 'asc' ? cmp : -cmp;
  });

  return result;
}

function setTickets(state: QueueStore, tickets: QueueTicket[]) {
  return {
    tickets,
    filteredTickets: applyFiltersAndSort(
      tickets,
      state.searchQuery,
      state.priorityFilter,
      state.statusFilter,
      state.sortField,
      state.sortDirection
    ),
  };
}

export const useQueueStore = create<QueueStore>((set, get) => ({
  tickets: [],
  filteredTickets: [],
  searchQuery: '',
  priorityFilter: 'all',
  statusFilter: 'all',
  sortField: 'priority',
  sortDirection: 'asc',
  isRefreshing: false,
  useMock: true,

  loadQueue: async () => {
    const apiOk = USE_LIVE_API && useAuthStore.getState().apiAvailable;
    if (apiOk) {
      try {
        const tickets = await fetchQueueTickets();
        set({ ...setTickets(get(), tickets), useMock: false });
        return;
      } catch {
        // fall back to mock
      }
    }
    set({ ...setTickets(get(), mockQueue), useMock: true });
  },

  setSearchQuery: (query) => {
    const state = get();
    set({
      searchQuery: query,
      filteredTickets: applyFiltersAndSort(
        state.tickets,
        query,
        state.priorityFilter,
        state.statusFilter,
        state.sortField,
        state.sortDirection
      ),
    });
  },

  setPriorityFilter: (priority) => {
    const state = get();
    set({
      priorityFilter: priority,
      filteredTickets: applyFiltersAndSort(
        state.tickets,
        state.searchQuery,
        priority,
        state.statusFilter,
        state.sortField,
        state.sortDirection
      ),
    });
  },

  setStatusFilter: (status) => {
    const state = get();
    set({
      statusFilter: status,
      filteredTickets: applyFiltersAndSort(
        state.tickets,
        state.searchQuery,
        state.priorityFilter,
        status,
        state.sortField,
        state.sortDirection
      ),
    });
  },

  setSortField: (field) => {
    const state = get();
    set({
      sortField: field,
      filteredTickets: applyFiltersAndSort(
        state.tickets,
        state.searchQuery,
        state.priorityFilter,
        state.statusFilter,
        field,
        state.sortDirection
      ),
    });
  },

  toggleSortDirection: () => {
    const state = get();
    const newDir = state.sortDirection === 'asc' ? 'desc' : 'asc';
    set({
      sortDirection: newDir,
      filteredTickets: applyFiltersAndSort(
        state.tickets,
        state.searchQuery,
        state.priorityFilter,
        state.statusFilter,
        state.sortField,
        newDir
      ),
    });
  },

  addTicket: (ticket) => {
    const state = get();
    set(setTickets(state, [...state.tickets, ticket]));
  },

  updateTicket: async (ticketId, updates) => {
    const state = get();
    if (!state.useMock && USE_LIVE_API) {
      try {
        const updated = await apiUpdateTicket(ticketId, updates);
        const tickets = state.tickets.map((t) => (t.id === ticketId ? updated : t));
        set(setTickets(state, tickets));
        return;
      } catch {
        // local fallback
      }
    }
    const tickets = state.tickets.map((t) =>
      t.id === ticketId ? { ...t, ...updates } : t
    );
    set(setTickets(state, tickets));
  },

  removeTicket: (ticketId) => {
    const state = get();
    set(setTickets(state, state.tickets.filter((t) => t.id !== ticketId)));
  },

  refresh: async () => {
    set({ isRefreshing: true });
    await get().loadQueue();
    set({ isRefreshing: false });
  },
}));
