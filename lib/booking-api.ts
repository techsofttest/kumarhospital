export type PublicAppointmentType =
  | "new_registration"
  | "review_consultation"
  | "procedure";

export interface PublicDoctor {
  id: number;
  name: string;
  specialization: string | null;
  profile_photo: string | null;
  description: string | null;
  slot_duration: number;
  working_days?: number[];
}

export interface PublicDoctorsResult {
  doctors: PublicDoctor[];
  workingDays: number[];
}

export interface PublicSlot {
  start_time: string;
  start_time_24: string;
  end_time: string;
  end_time_24: string;
  is_available: boolean;
}

export interface DoctorSlotsResponse {
  date: string;
  doctor_id: number;
  doctor_name: string;
  is_date_available: boolean;
  message?: string;
  exclusion?: {
    id: number;
    is_clinic_wide: boolean;
    reason: string | null;
  } | null;
  slots: PublicSlot[];
}

export interface PublicLookupPatient {
  name: string;
  file_number: string | null;
  mobile_number: string;
  alternate_contact_number: string | null;
  gender: string | null;
  date_of_birth: string | null;
  age: number | null;
}

export interface PatientLookupResult {
  valid: boolean;
  multiple?: boolean;
  message?: string;
  patient?: PublicLookupPatient;
}

export interface PublicBookingPayload {
  name: string;
  mobile_number: string;
  alternate_contact_number?: string;
  email?: string;
  gender?: string;
  date_of_birth?: string;
  appointment_type: PublicAppointmentType;
  file_number?: string;
  doctor_id: number;
  appointment_date: string;
  start_time: string;
  notes?: string;
}

export interface PublicBookingResponse {
  message: string;
  reference: string;
  status: string;
  status_label: string;
  appointment: {
    reference: string;
    doctor: string;
    date: string;
    start_time: string;
    type: string;
    patient_name: string;
  };
}

export class BookingApiError extends Error {
  status: number;
  errors?: Record<string, string[]>;

  constructor(
    message: string,
    status: number,
    errors?: Record<string, string[]>
  ) {
    super(message);
    this.name = "BookingApiError";
    this.status = status;
    this.errors = errors;
  }
}

export const CLINIC_TIMEZONE = "Asia/Kolkata";

export function getClinicTodayIso(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: CLINIC_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const year = parts.find((p) => p.type === "year")?.value ?? "";
  const month = parts.find((p) => p.type === "month")?.value ?? "";
  const day = parts.find((p) => p.type === "day")?.value ?? "";

  return `${year}-${month}-${day}`;
}

export function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return (
    dt.getFullYear() === y &&
    dt.getMonth() === m - 1 &&
    dt.getDate() === d
  );
}

export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return "";
  const [year, month, day] = isoDate.split("-");
  if (!year || !month || !day) return isoDate;
  return `${day}-${month}-${year}`;
}

function getBookingApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_BOOKING_API_URL?.replace(
    /\/+$/,
    ""
  );
  if (!configured) {
    throw new BookingApiError(
      "Booking API URL (NEXT_PUBLIC_BOOKING_API_URL) is not configured.",
      500
    );
  }
  return configured;
}

async function parseErrorResponse(
  response: Response,
  fallbackMessage: string
): Promise<never> {
  let payload: { message?: string; errors?: Record<string, string[]> } | null =
    null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  let message = payload?.message || fallbackMessage;
  if (payload?.errors) {
    const firstFieldErrors = Object.values(payload.errors)[0];
    if (Array.isArray(firstFieldErrors) && firstFieldErrors[0]) {
      message = firstFieldErrors[0];
    }
  }

  throw new BookingApiError(message, response.status, payload?.errors);
}

export function getDoctorPhotoSrc(doc: PublicDoctor): string | null {
  if (doc.profile_photo) {
    return doc.profile_photo;
  }

  const normalized = doc.name.toLowerCase();
  if (normalized.includes("malini")) {
    return "/doctors/DR_MALINI SASIKUMAR.png";
  }
  if (normalized.includes("sruthi")) {
    return "/doctors/DR_SRUTHI SASIKUMAR - Copy.png";
  }
  if (normalized.includes("sreenath")) {
    return "/doctors/Dr_Sreenath_P_R.png";
  }
  if (normalized.includes("sasikumar")) {
    return "/doctors/DR_ SASIKUMAR.png";
  }

  return null;
}

export async function fetchPublicDoctors(
  signal?: AbortSignal
): Promise<PublicDoctorsResult> {
  const baseUrl = getBookingApiBaseUrl();
  const response = await fetch(`${baseUrl}/public/doctors`, {
    method: "GET",
    headers: { Accept: "application/json" },
    cache: "no-store",
    signal,
  });

  if (!response.ok) {
    await parseErrorResponse(response, "Unable to load doctors.");
  }

  const result = await response.json();
  const doctors: PublicDoctor[] = Array.isArray(result?.data)
    ? result.data
    : [];
  const workingDays: number[] = Array.isArray(result?.working_days)
    ? result.working_days
    : doctors[0]?.working_days ?? [];

  return { doctors, workingDays };
}

export async function fetchDoctorSlots(
  doctorId: number,
  date: string,
  appointmentType?: PublicAppointmentType,
  signal?: AbortSignal
): Promise<DoctorSlotsResponse> {
  const baseUrl = getBookingApiBaseUrl();
  const params = new URLSearchParams({ date });
  if (appointmentType) {
    params.set("appointment_type", appointmentType);
  }

  const response = await fetch(
    `${baseUrl}/public/doctors/${doctorId}/slots?${params.toString()}`,
    {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal,
    }
  );

  if (!response.ok) {
    await parseErrorResponse(response, "Unable to load available time slots.");
  }

  return response.json();
}

export async function lookupPublicPatient(
  type: "mobile" | "file_number",
  query: string,
  signal?: AbortSignal
): Promise<PatientLookupResult> {
  const baseUrl = getBookingApiBaseUrl();
  const response = await fetch(`${baseUrl}/public/patients/lookup`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ type, query: query.trim() }),
    cache: "no-store",
    signal,
  });

  if (response.status === 404 || response.status === 409) {
    const body = await response.json();
    return {
      valid: false,
      multiple: Boolean(body?.multiple),
      message: body?.message || "Patient record not found.",
    };
  }

  if (!response.ok) {
    await parseErrorResponse(response, "Unable to verify patient record.");
  }

  return response.json();
}

export async function submitPublicBooking(
  payload: PublicBookingPayload
): Promise<PublicBookingResponse> {
  const baseUrl = getBookingApiBaseUrl();
  const response = await fetch(`${baseUrl}/public/bookings`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  if (!response.ok) {
    await parseErrorResponse(response, "Unable to submit appointment request.");
  }

  return response.json();
}
