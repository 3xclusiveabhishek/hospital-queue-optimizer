import { create } from 'zustand';
import { QueuePriority, QueueStatus, QueueTicket } from '../types/domain';
import { mockQueue } from '../data/mock';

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

  /** Load initial queue data */
  loadQueue: () => void;

  /** Search by patient name or token */
  setSearchQuery: (query: string) => void;

  /** Filter by priority level */
  setPriorityFilter: (priority: QueuePriority | 'all') => void;

  /** Filter by status */
  setStatusFilter: (status: QueueStatus | 'all') => void;

  /** Sort queue */
  setSortField: (field: SortField) => void;

  /** Toggle sort direction */
  toggleSortDirection: () => void;

  /** Add a new ticket to the queue */
  addTicket: (ticket: QueueTicket) => void;

  /** Update a ticket (status change, assignment, etc.) */
  updateTicket: (ticketId: string, updates: Partial<QueueTicket>) => void;

  /** Remove a ticket */
  removeTicket: (ticketId: string) => void;

  /** Simulate refresh */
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

  // Search
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    result = result.filter(
      (t) =>
        t.patientName.toLowerCase().includes(q) ||
        t.tokenNumber.toString().includes(q) ||
        t.symptoms.toLowerCase().includes(q)
    );
  }

  // Priority filter
  if (priorityFilter !== 'all') {
    result = result.filter((t) => t.priority === priorityFilter);
  }

  // Status filter
  if (statusFilter !== 'all') {
    result = result.filter((t) => t.status === statusFilter);
  }

  // Sort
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

export const useQueueStore = create<QueueStore>((set, get) => ({
  tickets: [],
  filteredTickets: [],
  searchQuery: '',
  priorityFilter: 'all',
  statusFilter: 'all',
  sortField: 'priority',
  sortDirection: 'asc',
  isRefreshing: false,

  loadQueue: () => {
    const tickets = mockQueue;
    const state = get();
    set({
      tickets,
      filteredTickets: applyFiltersAndSort(
        tickets,
        state.searchQuery,
        state.priorityFilter,
        state.statusFilter,
        state.sortField,
        state.sortDirection
      ),
    });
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
    const updated = [...state.tickets, ticket];
    set({
      tickets: updated,
      filteredTickets: applyFiltersAndSort(
        updated,
        state.searchQuery,
        state.priorityFilter,
        state.statusFilter,
        state.sortField,
        state.sortDirection
      ),
    });
  },

  updateTicket: (ticketId, updates) => {
    const state = get();
    const updated = state.tickets.map((t) =>
      t.id === ticketId ? { ...t, ...updates } : t
    );
    set({
      tickets: updated,
      filteredTickets: applyFiltersAndSort(
        updated,
        state.searchQuery,
        state.priorityFilter,
        state.statusFilter,
        state.sortField,
        state.sortDirection
      ),
    });
  },

  removeTicket: (ticketId) => {
    const state = get();
    const updated = state.tickets.filter((t) => t.id !== ticketId);
    set({
      tickets: updated,
      filteredTickets: applyFiltersAndSort(
        updated,
        state.searchQuery,
        state.priorityFilter,
        state.statusFilter,
        state.sortField,
        state.sortDirection
      ),
    });
  },

  refresh: async () => {
    set({ isRefreshing: true });
    // Simulate API call latency
    await new Promise((resolve) => setTimeout(resolve, 800));
    const state = get();
    set({
      isRefreshing: false,
      filteredTickets: applyFiltersAndSort(
        state.tickets,
        state.searchQuery,
        state.priorityFilter,
        state.statusFilter,
        state.sortField,
        state.sortDirection
      ),
    });
  },
}));
