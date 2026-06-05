import { create } from 'zustand';
import { Hospital, HospitalReview } from '../types/domain';
import { mockHospitalReviews, mockHospitals } from '../data/mock';

interface HospitalStore {
  hospitals: Hospital[];
  reports: HospitalReview[];
  isLoading: boolean;
  loadHospitals: () => void;
  submitHospitalReport: (report: Omit<HospitalReview, 'id' | 'createdAt'>) => void;
}

export const useHospitalStore = create<HospitalStore>((set, get) => ({
  hospitals: [],
  reports: [],
  isLoading: false,

  loadHospitals: () => {
    set({ hospitals: mockHospitals, reports: mockHospitalReviews, isLoading: false });
  },

  submitHospitalReport: (reportData) => {
    const newReport: HospitalReview = {
      ...reportData,
      id: `R-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };

    set((state) => ({
      reports: [newReport, ...state.reports],
      hospitals: state.hospitals.map((hospital) =>
        hospital.id === reportData.hospitalId
          ? {
              ...hospital,
              occupancyPct: reportData.reportedOccupancy,
              availableBeds: Math.max(
                0,
                Math.round((100 - reportData.reportedOccupancy) / 100 * 32)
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
