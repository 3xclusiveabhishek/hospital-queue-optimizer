import { create } from 'zustand';
import { Hospital, HospitalReview } from '../types/domain';
import { mockHospitalReviews, mockHospitals } from '../data/mock';
import { USE_LIVE_API } from '../config';
import {
  fetchHospitalReviews,
  fetchHospitals,
  submitHospitalReview,
} from '../services/api';
import { useAuthStore } from './authStore';

interface HospitalStore {
  hospitals: Hospital[];
  reports: HospitalReview[];
  isLoading: boolean;
  useMock: boolean;
  loadHospitals: () => Promise<void>;
  submitHospitalReport: (report: Omit<HospitalReview, 'id' | 'createdAt'>) => Promise<void>;
}

export const useHospitalStore = create<HospitalStore>((set, get) => ({
  hospitals: [],
  reports: [],
  isLoading: false,
  useMock: true,

  loadHospitals: async () => {
    set({ isLoading: true });
    const apiOk = USE_LIVE_API && useAuthStore.getState().apiAvailable;
    if (apiOk) {
      try {
        const [hospitals, reports] = await Promise.all([
          fetchHospitals(),
          fetchHospitalReviews(),
        ]);
        set({ hospitals, reports, useMock: false, isLoading: false });
        return;
      } catch {
        // fall back
      }
    }
    set({
      hospitals: mockHospitals,
      reports: mockHospitalReviews,
      useMock: true,
      isLoading: false,
    });
  },

  submitHospitalReport: async (reportData) => {
    const state = get();
    if (!state.useMock && USE_LIVE_API) {
      const review = await submitHospitalReview(reportData);
      set((s) => ({
        reports: [review, ...s.reports],
        hospitals: s.hospitals.map((hospital) =>
          hospital.id === reportData.hospitalId
            ? {
                ...hospital,
                occupancyPct: reportData.reportedOccupancy,
                availableBeds: Math.max(
                  0,
                  Math.round(((100 - reportData.reportedOccupancy) / 100) * 32)
                ),
                reviewCount: hospital.reviewCount + 1,
                status:
                  reportData.reportedOccupancy >= 85
                    ? 'high'
                    : reportData.reportedOccupancy >= 60
                    ? 'moderate'
                    : 'low',
              }
            : hospital
        ),
      }));
      return;
    }

    const newReport: HospitalReview = {
      ...reportData,
      id: `R-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    set((s) => ({
      reports: [newReport, ...s.reports],
      hospitals: s.hospitals.map((hospital) =>
        hospital.id === reportData.hospitalId
          ? {
              ...hospital,
              occupancyPct: reportData.reportedOccupancy,
              availableBeds: Math.max(
                0,
                Math.round(((100 - reportData.reportedOccupancy) / 100) * 32)
              ),
              reviewCount: hospital.reviewCount + 1,
              status:
                reportData.reportedOccupancy >= 85
                  ? 'high'
                  : reportData.reportedOccupancy >= 60
                  ? 'moderate'
                  : 'low',
            }
          : hospital
      ),
    }));
  },
}));
