import { createContext, createElement, useContext, useState, useCallback, type ReactNode } from 'react';

export type UserRole = 'patient' | 'hospital' | 'coordinator';

export interface User {
  name: string;
  phone: string;
  role: UserRole;
  isGuest: boolean;
  hospitalName?: string;
  facilityId?: string;
  region?: string;
}

export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'] as const;
export type BloodGroup = (typeof BLOOD_GROUPS)[number];

export const CHRONIC_CONDITIONS = [
  'Diabetes',
  'Heart disease',
  'Asthma',
  'Epilepsy',
  'Hypertension',
  'Kidney disease',
  'None',
] as const;
export type ChronicCondition = (typeof CHRONIC_CONDITIONS)[number];

export interface HealthProfile {
  age: string;
  bloodGroup: string;
  allergies: string;
  medications: string;
  chronicConditions: string[];
  emergencyContactName: string;
  emergencyContactPhone: string;
  consent: boolean;
}

export interface StoreState {
  user: User | null;
  profile: HealthProfile | null;
}

export const STORAGE_KEY = 'caremesh_user';

export function getProfileStorageKey(phone: string): string {
  return `caremesh_profile_${phone.trim()}`;
}

export function getRoleHomePath(role: UserRole): string {
  switch (role) {
    case 'hospital':
      return '/hospital';
    case 'coordinator':
      return '/coordinator';
    case 'patient':
    default:
      return '/patient';
  }
}

export function calculateProfileCompleteness(profile: HealthProfile | null): number {
  if (!profile) return 0;

  let completed = 0;
  const trimmedAge = profile.age.trim();
  const ageNum = Number(trimmedAge);
  if (trimmedAge !== '' && Number.isFinite(ageNum) && ageNum >= 0 && ageNum <= 120) {
    completed += 1;
  }
  if (profile.bloodGroup.trim() !== '') {
    completed += 1;
  }
  if (profile.allergies.trim() !== '') {
    completed += 1;
  }
  if (profile.medications.trim() !== '') {
    completed += 1;
  }
  if (Array.isArray(profile.chronicConditions) && profile.chronicConditions.length > 0) {
    completed += 1;
  }
  if (profile.emergencyContactName.trim() !== '') {
    completed += 1;
  }
  if (/^\d{10}$/.test(profile.emergencyContactPhone.replace(/\D/g, ''))) {
    completed += 1;
  }
  if (profile.consent === true) {
    completed += 1;
  }

  return Math.round((completed / 8) * 100);
}

export function loadStoredUser(): User | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'name' in parsed &&
      'phone' in parsed &&
      'role' in parsed &&
      'isGuest' in parsed
    ) {
      const candidate = parsed as Record<string, unknown>;
      const validRole =
        candidate.role === 'patient' ||
        candidate.role === 'hospital' ||
        candidate.role === 'coordinator';
      if (
        typeof candidate.name === 'string' &&
        typeof candidate.phone === 'string' &&
        validRole &&
        candidate.isGuest === false
      ) {
        return {
          name: candidate.name,
          phone: candidate.phone,
          role: candidate.role as UserRole,
          isGuest: false,
          ...(typeof candidate.hospitalName === 'string'
            ? { hospitalName: candidate.hospitalName }
            : {}),
          ...(typeof candidate.facilityId === 'string'
            ? { facilityId: candidate.facilityId }
            : {}),
          ...(typeof candidate.region === 'string' ? { region: candidate.region } : {}),
        };
      }
    }
    return null;
  } catch {
    return null;
  }
}

export function loadStoredProfile(phone: string): HealthProfile | null {
  const cleanPhone = phone.trim();
  if (!cleanPhone) return null;
  try {
    const raw = window.localStorage.getItem(getProfileStorageKey(cleanPhone));
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    const c = parsed as Record<string, unknown>;
    return {
      age: typeof c.age === 'string' ? c.age : '',
      bloodGroup: typeof c.bloodGroup === 'string' ? c.bloodGroup : '',
      allergies: typeof c.allergies === 'string' ? c.allergies : '',
      medications: typeof c.medications === 'string' ? c.medications : '',
      chronicConditions: Array.isArray(c.chronicConditions)
        ? c.chronicConditions.filter((item): item is string => typeof item === 'string')
        : [],
      emergencyContactName:
        typeof c.emergencyContactName === 'string' ? c.emergencyContactName : '',
      emergencyContactPhone:
        typeof c.emergencyContactPhone === 'string' ? c.emergencyContactPhone : '',
      consent: c.consent === true,
    };
  } catch {
    return null;
  }
}

function saveStoredUser(user: User | null): void {
  try {
    if (user && !user.isGuest) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

function saveStoredProfile(phone: string, profile: HealthProfile): void {
  const cleanPhone = phone.trim();
  if (!cleanPhone) return;
  try {
    window.localStorage.setItem(getProfileStorageKey(cleanPhone), JSON.stringify(profile));
  } catch {
    // Ignore storage errors
  }
}

interface StoreContextValue extends StoreState {
  setUser: (user: User | null) => void;
  login: (name: string, phone: string, role: UserRole) => User;
  continueAsGuest: () => void;
  logout: () => void;
  clearUser: () => void;
  saveProfile: (profile: HealthProfile) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null>(() => loadStoredUser());
  const [profile, setProfileState] = useState<HealthProfile | null>(() => {
    const storedUser = loadStoredUser();
    if (storedUser && !storedUser.isGuest && storedUser.phone) {
      return loadStoredProfile(storedUser.phone);
    }
    return null;
  });

  const setUser = useCallback((nextUser: User | null) => {
    setUserState(nextUser);
    saveStoredUser(nextUser);
    if (nextUser && !nextUser.isGuest && nextUser.phone) {
      setProfileState(loadStoredProfile(nextUser.phone));
    } else {
      setProfileState(null);
    }
  }, []);

  const login = useCallback((name: string, phone: string, role: UserRole): User => {
    const nextUser: User = {
      name: name.trim(),
      phone: phone.trim(),
      role,
      isGuest: false,
    };
    setUserState(nextUser);
    saveStoredUser(nextUser);
    setProfileState(loadStoredProfile(nextUser.phone));
    return nextUser;
  }, []);

  const continueAsGuest = useCallback(() => {
    setUserState({
      name: 'Guest',
      phone: '',
      role: 'patient',
      isGuest: true,
    });
    setProfileState(null);
  }, []);

  const logout = useCallback(() => {
    setUserState(null);
    setProfileState(null);
    saveStoredUser(null);
  }, []);

  const saveProfile = useCallback(
    (nextProfile: HealthProfile) => {
      const normalized: HealthProfile = {
        age: nextProfile.age.trim(),
        bloodGroup: nextProfile.bloodGroup.trim(),
        allergies: nextProfile.allergies.trim(),
        medications: nextProfile.medications.trim(),
        chronicConditions: nextProfile.chronicConditions,
        emergencyContactName: nextProfile.emergencyContactName.trim(),
        emergencyContactPhone: nextProfile.emergencyContactPhone.replace(/\D/g, '').slice(0, 10),
        consent: nextProfile.consent,
      };
      setProfileState(normalized);
      if (user && !user.isGuest && user.phone) {
        saveStoredProfile(user.phone, normalized);
      }
    },
    [user],
  );

  return createElement(
    StoreContext.Provider,
    {
      value: {
        user,
        profile,
        setUser,
        login,
        continueAsGuest,
        logout,
        clearUser: logout,
        saveProfile,
      },
    },
    children,
  );
}

export function useStore(): StoreContextValue {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
}
