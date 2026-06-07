import { create } from 'zustand';
import { Bed, Doctor, Equipment, ResourceSnapshot } from '../types/domain';
import {
  mockDoctors,
  mockBeds,
  mockEquipment,
  mockResourceSnapshot,
} from '../data/mock';
import { USE_LIVE_API } from '../config';
import {
  assignBed as apiAssignBed,
  assignDoctor as apiAssignDoctor,
  fetchBeds,
  fetchDoctors,
  fetchEquipment,
  fetchResources,
} from '../services/api';
import { useAuthStore } from './authStore';

interface ResourceStore {
  doctors: Doctor[];
  beds: Bed[];
  equipment: Equipment[];
  snapshot: ResourceSnapshot;
  isLoading: boolean;
  useMock: boolean;

  loadResources: () => Promise<void>;
  updateDoctor: (doctorId: string, updates: Partial<Doctor>) => void;
  updateBed: (bedId: string, updates: Partial<Bed>) => void;
  updateEquipment: (equipmentId: string, updates: Partial<Equipment>) => void;
  assignDoctor: (doctorId: string, ticketId: string) => Promise<void>;
  releaseDoctor: (doctorId: string) => void;
  assignBed: (bedId: string, ticketId: string) => Promise<void>;
  releaseBed: (bedId: string) => void;
  refreshSnapshot: () => void;
}

export const useResourceStore = create<ResourceStore>((set, get) => ({
  doctors: [],
  beds: [],
  equipment: [],
  snapshot: mockResourceSnapshot,
  isLoading: false,
  useMock: true,

  loadResources: async () => {
    set({ isLoading: true });
    const apiOk = USE_LIVE_API && useAuthStore.getState().apiAvailable;
    if (apiOk) {
      try {
        const [doctors, beds, equipment, snapshot] = await Promise.all([
          fetchDoctors(),
          fetchBeds(),
          fetchEquipment(),
          fetchResources(),
        ]);
        set({ doctors, beds, equipment, snapshot, useMock: false, isLoading: false });
        return;
      } catch {
        // fall back
      }
    }
    set({
      doctors: mockDoctors,
      beds: mockBeds,
      equipment: mockEquipment,
      snapshot: mockResourceSnapshot,
      useMock: true,
      isLoading: false,
    });
  },

  updateDoctor: (doctorId, updates) => {
    set((s) => ({
      doctors: s.doctors.map((d) =>
        d.id === doctorId ? { ...d, ...updates } : d
      ),
    }));
    get().refreshSnapshot();
  },

  updateBed: (bedId, updates) => {
    set((s) => ({
      beds: s.beds.map((b) => (b.id === bedId ? { ...b, ...updates } : b)),
    }));
    get().refreshSnapshot();
  },

  updateEquipment: (equipmentId, updates) => {
    set((s) => ({
      equipment: s.equipment.map((e) =>
        e.id === equipmentId ? { ...e, ...updates } : e
      ),
    }));
    get().refreshSnapshot();
  },

  assignDoctor: async (doctorId, ticketId) => {
    const state = get();
    if (!state.useMock && USE_LIVE_API) {
      await apiAssignDoctor(ticketId, doctorId);
      await state.loadResources();
      return;
    }
    set((s) => ({
      doctors: s.doctors.map((d) =>
        d.id === doctorId
          ? {
              ...d,
              status: 'occupied' as const,
              currentPatientId: ticketId,
              activeTickets: d.activeTickets + 1,
            }
          : d
      ),
    }));
    get().refreshSnapshot();
  },

  releaseDoctor: (doctorId) => {
    set((s) => ({
      doctors: s.doctors.map((d) =>
        d.id === doctorId
          ? {
              ...d,
              status: 'available' as const,
              currentPatientId: undefined,
              activeTickets: Math.max(0, d.activeTickets - 1),
            }
          : d
      ),
    }));
    get().refreshSnapshot();
  },

  assignBed: async (bedId, ticketId) => {
    const state = get();
    if (!state.useMock && USE_LIVE_API) {
      await apiAssignBed(ticketId, bedId);
      await state.loadResources();
      return;
    }
    set((s) => ({
      beds: s.beds.map((b) =>
        b.id === bedId
          ? { ...b, status: 'occupied' as const, currentPatientId: ticketId }
          : b
      ),
    }));
    get().refreshSnapshot();
  },

  releaseBed: (bedId) => {
    set((s) => ({
      beds: s.beds.map((b) =>
        b.id === bedId
          ? { ...b, status: 'available' as const, currentPatientId: undefined }
          : b
      ),
    }));
    get().refreshSnapshot();
  },

  refreshSnapshot: () => {
    const state = get();
    if (!state.useMock) return;
    const availableDoctors = state.doctors.filter((d) => d.status === 'available').length;
    const availableBeds = state.beds.filter((b) => b.status === 'available').length;
    const availableVentilators = state.equipment.filter(
      (e) => e.type === 'ventilator' && e.status === 'available'
    ).length;
    const icuBeds = state.beds.filter((b) => b.type === 'icu');
    const emergencyBeds = state.beds.filter((b) => b.type === 'emergency');

    set({
      snapshot: {
        availableDoctors,
        totalDoctors: state.doctors.length,
        availableBeds,
        totalBeds: state.beds.length,
        availableVentilators,
        totalVentilators: state.equipment.filter((e) => e.type === 'ventilator').length,
        icuOccupancy: icuBeds.length
          ? Math.round(
              (icuBeds.filter((b) => b.status === 'occupied').length / icuBeds.length) * 100
            )
          : 0,
        emergencyOccupancy: emergencyBeds.length
          ? Math.round(
              (emergencyBeds.filter((b) => b.status === 'occupied').length /
                emergencyBeds.length) *
                100
            )
          : 0,
      },
    });
  },
}));
