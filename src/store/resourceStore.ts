import { create } from 'zustand';
import { Bed, Doctor, Equipment, ResourceSnapshot } from '../types/domain';
import {
  mockDoctors,
  mockBeds,
  mockEquipment,
  mockResourceSnapshot,
} from '../data/mock';

interface ResourceStore {
  doctors: Doctor[];
  beds: Bed[];
  equipment: Equipment[];
  snapshot: ResourceSnapshot;
  isLoading: boolean;

  /** Load all resources from mock/API */
  loadResources: () => void;

  /** Update a doctor's status */
  updateDoctor: (doctorId: string, updates: Partial<Doctor>) => void;

  /** Update a bed's status */
  updateBed: (bedId: string, updates: Partial<Bed>) => void;

  /** Update equipment status */
  updateEquipment: (equipmentId: string, updates: Partial<Equipment>) => void;

  /** Assign doctor to a patient ticket */
  assignDoctor: (doctorId: string, patientId: string) => void;

  /** Release doctor from assignment */
  releaseDoctor: (doctorId: string) => void;

  /** Assign bed to a patient */
  assignBed: (bedId: string, patientId: string) => void;

  /** Release a bed */
  releaseBed: (bedId: string) => void;

  /** Recompute snapshot counts */
  refreshSnapshot: () => void;
}

export const useResourceStore = create<ResourceStore>((set, get) => ({
  doctors: [],
  beds: [],
  equipment: [],
  snapshot: mockResourceSnapshot,
  isLoading: false,

  loadResources: () => {
    set({
      doctors: mockDoctors,
      beds: mockBeds,
      equipment: mockEquipment,
      snapshot: mockResourceSnapshot,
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

  assignDoctor: (doctorId, patientId) => {
    set((s) => ({
      doctors: s.doctors.map((d) =>
        d.id === doctorId
          ? { ...d, status: 'occupied' as const, currentPatientId: patientId, activeTickets: d.activeTickets + 1 }
          : d
      ),
    }));
    get().refreshSnapshot();
  },

  releaseDoctor: (doctorId) => {
    set((s) => ({
      doctors: s.doctors.map((d) =>
        d.id === doctorId
          ? { ...d, status: 'available' as const, currentPatientId: undefined, activeTickets: Math.max(0, d.activeTickets - 1) }
          : d
      ),
    }));
    get().refreshSnapshot();
  },

  assignBed: (bedId, patientId) => {
    set((s) => ({
      beds: s.beds.map((b) =>
        b.id === bedId
          ? { ...b, status: 'occupied' as const, currentPatientId: patientId }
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
              (icuBeds.filter((b) => b.status === 'occupied').length /
                icuBeds.length) *
                100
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
