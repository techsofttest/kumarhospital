"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Calendar, CheckCircle2, ChevronLeft, ChevronRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MobileNumberInput } from "@/components/ui/mobile-number-input";
import {
  BookingApiError,
  fetchDoctorSlots,
  fetchPublicDoctors,
  formatDisplayDate,
  getClinicTodayIso,
  isValidIsoDate,
  lookupPublicPatient,
  submitPublicBooking,
  type PublicAppointmentType,
  type PublicBookingResponse,
  type PublicDoctor,
  type PublicSlot,
} from "@/lib/booking-api";
import { validatePhoneValue } from "@/lib/phone";

type LookupBy = "mobile" | "file_number";

const INDEX_TO_SHORT_DAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const WEEK_HEADERS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const normalizeGenderDisplay = (gender?: string | null): string => {
  if (!gender) return "";
  const g = gender.trim().toUpperCase();
  if (g === "M" || g === "MALE") return "Male";
  if (g === "F" || g === "FEMALE") return "Female";
  if (g === "O" || g === "OTHER") return "Other";
  return "";
};

const getDayIndexFromIsoDate = (isoDate: string): number | null => {
  if (!isoDate) return null;
  const parts = isoDate.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  const [year, month, day] = parts;
  return new Date(year, month - 1, day).getDay();
};

const formatAllowedDaysLabel = (allowedDays: Set<number>) => {
  if (allowedDays.size === 0) return "Clinic working days";
  return Array.from(allowedDays)
    .sort((a, b) => a - b)
    .map((idx) => INDEX_TO_SHORT_DAY[idx])
    .join(", ");
};

type CustomDatePickerProps = {
  value: string;
  onChange: (isoDate: string) => void;
  placeholder?: string;
  minDate?: string;
  maxDate?: string;
  minYear?: number;
  maxYear?: number;
  allowedWeekdays?: Set<number>;
  allowClear?: boolean;
};

function CustomDatePicker({
  value,
  onChange,
  placeholder = "DD-MM-YYYY",
  minDate,
  maxDate,
  minYear = 1920,
  maxYear = new Date().getFullYear() + 2,
  allowedWeekdays,
  allowClear = false,
}: CustomDatePickerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  const todayIso = getClinicTodayIso();
  const initialDateParts = (value || todayIso).split("-").map(Number);
  const [viewYear, setViewYear] = useState<number>(
    initialDateParts[0] || new Date().getFullYear()
  );
  const [viewMonth, setViewMonth] = useState<number>(
    (initialDateParts[1] || new Date().getMonth() + 1) - 1
  );

  useEffect(() => {
    if (value) {
      const [y, m] = value.split("-").map(Number);
      if (y && m) {
        setViewYear(y);
        setViewMonth(m - 1);
      }
    }
  }, [value]);

  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const years: number[] = [];
  for (let y = maxYear; y >= minYear; y--) {
    years.push(y);
  }

  const isDateDisabled = (iso: string, dayOfWeek: number) => {
    if (minDate && iso < minDate) return true;
    if (maxDate && iso > maxDate) return true;
    if (allowedWeekdays && allowedWeekdays.size > 0) {
      if (!allowedWeekdays.has(dayOfWeek)) return true;
    }
    return false;
  };

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      if (viewYear > minYear) {
        setViewYear((y) => y - 1);
        setViewMonth(11);
      }
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      if (viewYear < maxYear) {
        setViewYear((y) => y + 1);
        setViewMonth(0);
      }
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const todayDisabled = isDateDisabled(
    todayIso,
    getDayIndexFromIsoDate(todayIso) ?? 0
  );

  return (
    <div ref={containerRef} className="relative">
      <div className="relative flex items-center">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          className={`flex w-full items-center justify-between rounded-xl border bg-white px-4 py-3 text-left text-sm outline-none transition cursor-pointer ${
            isOpen
              ? "border-[#CD9E57] ring-2 ring-[#CD9E57]/20"
              : "border-gray-300 hover:border-gray-400"
          }`}
        >
          <span className={value ? "text-[#061627]" : "text-gray-400"}>
            {value ? formatDisplayDate(value) : placeholder}
          </span>

          <Calendar
            size={17}
            className={`shrink-0 transition-colors ${
              isOpen ? "text-[#CD9E57]" : "text-gray-500"
            } ${allowClear && value ? "mr-6" : ""}`}
          />
        </button>

        {allowClear && value && (
          <button
            type="button"
            aria-label="Clear date"
            onClick={(e) => {
              e.stopPropagation();
              onChange("");
            }}
            className="absolute right-10 rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700 cursor-pointer"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {isOpen && (
        <div className="absolute left-0 top-full z-40 mt-2 w-[300px] max-w-[calc(100vw-2.5rem)] rounded-2xl border border-gray-200 bg-white p-4 shadow-xl sm:w-[320px]">
          <div className="mb-3 flex items-center justify-between gap-1.5">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="Previous month"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-gray-200 text-[#061627] transition hover:border-[#CD9E57] hover:bg-[#CD9E57]/10 cursor-pointer"
            >
              <ChevronLeft size={16} />
            </button>

            <div className="flex items-center gap-1.5">
              <select
                aria-label="Select month"
                value={viewMonth}
                onChange={(e) => setViewMonth(Number(e.target.value))}
                className="rounded-lg border border-gray-200 bg-[#F4F5F7] px-2 py-1 text-xs font-semibold text-[#061627] outline-none focus:border-[#CD9E57] cursor-pointer"
              >
                {MONTH_NAMES.map((name, index) => (
                  <option key={name} value={index}>
                    {name.slice(0, 3)}
                  </option>
                ))}
              </select>

              <select
                aria-label="Select year"
                value={viewYear}
                onChange={(e) => setViewYear(Number(e.target.value))}
                className="rounded-lg border border-gray-200 bg-[#F4F5F7] px-2 py-1 text-xs font-semibold text-[#061627] outline-none focus:border-[#CD9E57] cursor-pointer"
              >
                {years.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Next month"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-gray-200 text-[#061627] transition hover:border-[#CD9E57] hover:bg-[#CD9E57]/10 cursor-pointer"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="mb-1 grid grid-cols-7 text-center">
            {WEEK_HEADERS.map((dayLabel) => (
              <span
                key={dayLabel}
                className="py-1 text-[11px] font-semibold uppercase text-gray-400"
              >
                {dayLabel}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {Array.from({ length: firstDayOfMonth }).map((_, idx) => (
              <span key={`empty-${idx}`} />
            ))}

            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const dayNumber = idx + 1;
              const iso = `${viewYear}-${String(viewMonth + 1).padStart(
                2,
                "0"
              )}-${String(dayNumber).padStart(2, "0")}`;
              const dayOfWeek = new Date(
                viewYear,
                viewMonth,
                dayNumber
              ).getDay();
              const disabled = isDateDisabled(iso, dayOfWeek);
              const isSelected = value === iso;
              const isToday = iso === todayIso;

              return (
                <button
                  key={iso}
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    onChange(iso);
                    setIsOpen(false);
                  }}
                  className={`flex h-9 w-full items-center justify-center rounded-lg text-xs font-medium transition ${
                    isSelected
                      ? "bg-[#CD9E57] font-semibold text-white shadow-xs"
                      : disabled
                        ? "cursor-not-allowed text-gray-300 line-through"
                        : isToday
                          ? "border border-[#CD9E57] bg-[#CD9E57]/10 font-semibold text-[#061627] hover:bg-[#CD9E57]/20 cursor-pointer"
                          : "text-[#061627] hover:bg-[#F4F5F7] cursor-pointer"
                  }`}
                >
                  {dayNumber}
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-2.5 text-xs">
            <button
              type="button"
              disabled={todayDisabled}
              onClick={() => {
                onChange(todayIso);
                setIsOpen(false);
              }}
              className="font-semibold text-[#CD9E57] hover:underline disabled:cursor-not-allowed disabled:text-gray-300 cursor-pointer"
            >
              Select Today
            </button>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="font-medium text-gray-500 hover:text-[#061627] cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const APPOINTMENT_TYPE_OPTIONS: {
  value: Extract<PublicAppointmentType, "new_registration" | "review_consultation">;
  label: string;
  description: string;
}[] = [
  {
    value: "new_registration",
    label: "New Registration",
    description: "First visit",
  },
  {
    value: "review_consultation",
    label: "Review Consultation",
    description: "Existing patient consultation",
  },
];

export function AppointmentBookingForm({ content }: { content: string }) {
  const searchParams = useSearchParams();
  const queryDoctorId = searchParams.get("doctor_id");
  const queryDate = searchParams.get("date");

  const today = getClinicTodayIso();
  const currentYear = Number(today.slice(0, 4)) || new Date().getFullYear();

  const [doctors, setDoctors] = useState<PublicDoctor[]>([]);
  const [workingDays, setWorkingDays] = useState<number[]>([]);
  const [isLoadingDoctors, setIsLoadingDoctors] = useState(true);
  const [doctorsError, setDoctorsError] = useState("");
  const [preselectionNotice, setPreselectionNotice] = useState("");
  const appliedQueryRef = useRef(false);

  const [appointmentType, setAppointmentType] =
    useState<PublicAppointmentType>("new_registration");
  const [lookupBy, setLookupBy] = useState<LookupBy>("mobile");
  const [lookupQuery, setLookupQuery] = useState("");
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [lookupStatus, setLookupStatus] = useState<
    "idle" | "found" | "not_found" | "multiple"
  >("idle");
  const [lookupMessage, setLookupMessage] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    mobile_number: "",
    alternate_contact_number: "",
    gender: "",
    date_of_birth: "",
    file_number: "",
    doctor_id: "",
    appointment_date: "",
    appointment_time: "",
    notes: "",
  });

  const [slots, setSlots] = useState<PublicSlot[]>([]);
  const [isDateAvailable, setIsDateAvailable] = useState<boolean>(true);
  const [slotsMessage, setSlotsMessage] = useState("");
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);
  const [slotRefreshNonce, setSlotRefreshNonce] = useState(0);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<PublicBookingResponse | null>(null);
  const [error, setError] = useState("");
  const receiptRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (receipt) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      receiptRef.current?.focus({ preventScroll: true });
    }
  }, [receipt]);

  // Load doctors once from Laravel public doctors API
  useEffect(() => {
    const controller = new AbortController();
    setIsLoadingDoctors(true);
    setDoctorsError("");

    fetchPublicDoctors(controller.signal)
      .then((res) => {
        setDoctors(res.doctors);
        setWorkingDays(res.workingDays);
      })
      .catch((err) => {
        if ((err as Error).name === "AbortError") return;
        setDoctorsError(
          err instanceof Error
            ? err.message
            : "Unable to load doctors. Please refresh."
        );
      })
      .finally(() => {
        setIsLoadingDoctors(false);
      });

    return () => controller.abort();
  }, []);

  // Apply URL query parameters (?doctor_id=...&date=YYYY-MM-DD) once doctors load
  useEffect(() => {
    if (isLoadingDoctors || appliedQueryRef.current) return;
    appliedQueryRef.current = true;

    const notices: string[] = [];
    let resolvedDoctorId = "";
    let resolvedDate = "";

    if (queryDoctorId) {
      const parsedId = Number(queryDoctorId);
      const matched = doctors.find((d) => d.id === parsedId);
      if (matched) {
        resolvedDoctorId = String(matched.id);
      } else {
        notices.push(
          "The pre-selected doctor is currently unavailable for online booking. Please select another doctor."
        );
      }
    }

    if (queryDate) {
      if (isValidIsoDate(queryDate) && queryDate >= today) {
        resolvedDate = queryDate;
      } else {
        notices.push(
          "The pre-selected date is invalid or in the past. Please choose an upcoming date."
        );
      }
    }

    if (resolvedDoctorId || resolvedDate) {
      setFormData((prev) => ({
        ...prev,
        doctor_id: resolvedDoctorId || prev.doctor_id,
        appointment_date: resolvedDate || prev.appointment_date,
      }));
    }

    if (notices.length > 0) {
      setPreselectionNotice(notices.join(" "));
    }
  }, [isLoadingDoctors, doctors, queryDoctorId, queryDate, today]);

  const activeDoctor = useMemo(
    () => doctors.find((doc) => String(doc.id) === formData.doctor_id) ?? null,
    [doctors, formData.doctor_id]
  );

  const allowedDays = useMemo(() => {
    const docDays = activeDoctor?.working_days?.length
      ? activeDoctor.working_days
      : workingDays;
    return new Set<number>(docDays);
  }, [activeDoctor, workingDays]);

  const selectedDayIndex = getDayIndexFromIsoDate(formData.appointment_date);
  const isSelectedDayAllowed =
    !activeDoctor ||
    !formData.appointment_date ||
    allowedDays.size === 0 ||
    (selectedDayIndex !== null && allowedDays.has(selectedDayIndex));

  // Fetch available slots from Laravel whenever doctor, date, or appointment type changes
  useEffect(() => {
    if (!activeDoctor || !formData.appointment_date) {
      setSlots([]);
      setIsDateAvailable(true);
      setSlotsMessage("");
      setIsLoadingSlots(false);
      return;
    }

    const controller = new AbortController();
    setIsLoadingSlots(true);
    setSlotsMessage("");

    fetchDoctorSlots(
      activeDoctor.id,
      formData.appointment_date,
      appointmentType,
      controller.signal
    )
      .then((res) => {
        setIsDateAvailable(res.is_date_available);
        setSlots(res.slots ?? []);
        setSlotsMessage(res.message ?? "");

        setFormData((prev) => {
          const stillAvailable = (res.slots ?? []).some(
            (s) => s.start_time_24 === prev.appointment_time && s.is_available
          );
          return prev.appointment_time && !stillAvailable
            ? { ...prev, appointment_time: "" }
            : prev;
        });
      })
      .catch((err) => {
        if ((err as Error).name === "AbortError") return;
        setSlots([]);
        setIsDateAvailable(false);
        setSlotsMessage(
          err instanceof Error
            ? err.message
            : "Unable to load available time slots."
        );
      })
      .finally(() => {
        setIsLoadingSlots(false);
      });

    return () => controller.abort();
  }, [activeDoctor, formData.appointment_date, appointmentType, slotRefreshNonce]);

  const requiresExistingPatient = appointmentType !== "new_registration";

  const handleTypeSwitch = (nextType: PublicAppointmentType) => {
    setAppointmentType(nextType);
    setError("");
    setLookupStatus("idle");
    setLookupMessage("");
    setLookupQuery("");

    if (nextType === "new_registration") {
      setFormData((prev) => ({
        ...prev,
        file_number: "",
        appointment_time: "",
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        name: "",
        mobile_number: "",
        alternate_contact_number: "",
        gender: "",
        date_of_birth: "",
        file_number: "",
        appointment_time: "",
      }));
    }
  };

  const handleCheckPreviousRecord = async () => {
    const query = lookupQuery.trim();
    if (!query) {
      setError(
        `Please enter your ${
          lookupBy === "mobile" ? "mobile number" : "file number"
        } to look up your record.`
      );
      return;
    }

    if (lookupBy === "mobile") {
      const mobileErr = validatePhoneValue(query, {
        required: true,
        label: "Mobile number",
      });
      if (mobileErr) {
        setError(mobileErr);
        return;
      }
    }

    setIsLookingUp(true);
    setError("");
    setLookupStatus("idle");
    setLookupMessage("");

    try {
      const result = await lookupPublicPatient(lookupBy, query);

      if (result.valid && result.patient) {
        const p = result.patient;
        const resolvedDob = p.date_of_birth ? p.date_of_birth.slice(0, 10) : "";

        setLookupStatus("found");
        setLookupMessage(
          `Patient record verified for ${p.name}${
            p.file_number ? ` (File: ${p.file_number})` : ""
          }.`
        );

        setFormData((prev) => ({
          ...prev,
          name: p.name ?? "",
          mobile_number: p.mobile_number ?? "",
          alternate_contact_number: p.alternate_contact_number ?? "",
          gender: normalizeGenderDisplay(p.gender),
          date_of_birth: resolvedDob,
          file_number: p.file_number ?? "",
        }));
      } else if (result.multiple) {
        setLookupStatus("multiple");
        setLookupMessage(
          result.message ||
            "Multiple patient records share this mobile number. Please switch to File Number lookup."
        );
        setLookupBy("file_number");
        setFormData((prev) => ({
          ...prev,
          name: "",
          mobile_number: "",
          alternate_contact_number: "",
          gender: "",
          date_of_birth: "",
          file_number: "",
        }));
      } else {
        setLookupStatus("not_found");
        setLookupMessage(
          result.message ||
            "No patient record found. Please check your details or select New Registration."
        );
        setFormData((prev) => ({
          ...prev,
          name: "",
          mobile_number: "",
          alternate_contact_number: "",
          gender: "",
          date_of_birth: "",
          file_number: "",
        }));
      }
    } catch (err) {
      setLookupStatus("not_found");
      setLookupMessage(
        err instanceof Error
          ? err.message
          : "Unable to verify patient record. Please try again."
      );
    } finally {
      setIsLookingUp(false);
    }
  };

  const updateField = (name: string, value: string) => {
    let nextError = "";
    setPreselectionNotice("");

    setFormData((prev) => {
      const updated = { ...prev, [name]: value };

      if (name === "doctor_id") {
        updated.appointment_time = "";
        const nextDoc = doctors.find((doc) => String(doc.id) === value);
        const nextAllowed = new Set<number>(
          nextDoc?.working_days?.length ? nextDoc.working_days : workingDays
        );
        const currentDayIdx = getDayIndexFromIsoDate(prev.appointment_date);

        if (
          prev.appointment_date &&
          nextAllowed.size > 0 &&
          currentDayIdx !== null &&
          !nextAllowed.has(currentDayIdx)
        ) {
          updated.appointment_date = "";
        }
      }

      if (name === "appointment_date") {
        updated.appointment_time = "";
        const dayIdx = getDayIndexFromIsoDate(value);

        if (
          value &&
          allowedDays.size > 0 &&
          dayIdx !== null &&
          !allowedDays.has(dayIdx)
        ) {
          nextError = `Consultations are only available on ${formatAllowedDaysLabel(
            allowedDays
          )}.`;
        }
      }

      return updated;
    });

    setError(nextError);
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    updateField(e.target.name, e.target.value);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (requiresExistingPatient && (lookupStatus !== "found" || !formData.file_number.trim())) {
      setError(
        "Please verify your existing patient record using Mobile Number or File Number before submitting."
      );
      return;
    }

    if (!formData.name.trim()) {
      setError("Please enter patient name.");
      return;
    }

    const mobileErr = validatePhoneValue(formData.mobile_number, {
      required: true,
      label: "Mobile number",
    });
    if (mobileErr) {
      setError(mobileErr);
      return;
    }

    const altErr = validatePhoneValue(formData.alternate_contact_number, {
      required: false,
      label: "Alternate contact",
    });
    if (altErr) {
      setError(altErr);
      return;
    }

    if (!activeDoctor) {
      setError("Please select a preferred doctor.");
      return;
    }

    if (!formData.appointment_date || formData.appointment_date < today) {
      setError("Please select today or an upcoming appointment date.");
      return;
    }

    if (!isSelectedDayAllowed) {
      setError(
        `Consultations are only available on ${formatAllowedDaysLabel(allowedDays)}.`
      );
      return;
    }

    if (!formData.appointment_time) {
      setError("Please select an available time slot.");
      return;
    }

    const chosenSlot = slots.find(
      (s) => s.start_time_24 === formData.appointment_time && s.is_available
    );
    if (!chosenSlot) {
      setError("Please select an available time slot.");
      return;
    }

    if (formData.date_of_birth && formData.date_of_birth > today) {
      setError("Date of birth cannot be in the future.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await submitPublicBooking({
        name: formData.name.trim(),
        mobile_number: formData.mobile_number.trim(),
        alternate_contact_number:
          formData.alternate_contact_number.trim() || undefined,
        gender: formData.gender || undefined,
        date_of_birth: formData.date_of_birth || undefined,
        appointment_type: appointmentType,
        file_number: requiresExistingPatient
          ? formData.file_number.trim()
          : undefined,
        doctor_id: activeDoctor.id,
        appointment_date: formData.appointment_date,
        start_time: formData.appointment_time,
        notes: formData.notes.trim() || undefined,
      });

      setReceipt(response);
    } catch (err) {
      if (err instanceof BookingApiError && err.status === 422) {
        setError(err.message);
        // Refresh slots in case the selected slot was just booked concurrently
        setSlotRefreshNonce((n) => n + 1);
      } else {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong. Please try again."
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-[#061627] outline-none transition focus:border-[#CD9E57] focus:ring-2 focus:ring-[#CD9E57]/20";

  const labelClass =
    "mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-700";

  if (receipt) {
    return (
      <section
        ref={receiptRef}
        tabIndex={-1}
        className="bg-white py-16 px-4 outline-none"
      >
        <div className="mx-auto max-w-2xl rounded-2xl border border-gray-200 bg-[#F4F5F7] p-8 sm:p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-xl font-bold text-emerald-700">
            <CheckCircle2 size={28} />
          </div>

          <div className="mt-5 text-center">
            <span className="inline-flex items-center rounded-full border border-emerald-300 bg-emerald-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-800">
              Appointment Submitted
            </span>

            <h2 className="mt-3 text-2xl font-semibold text-[#061627]">
              Appointment Request Submitted
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-600">
              {receipt.message}
            </p>
          </div>

          <div className="mt-7 rounded-xl border border-gray-200 bg-white p-5 text-sm">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Appointment Reference
                </p>
                <p className="mt-1 font-mono text-base font-bold text-[#061627]">
                  {receipt.appointment?.reference || receipt.reference}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Booking Status
                </p>
                <p className="mt-1 font-semibold text-emerald-700">
                  Appointment Submitted
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Patient Name
                </p>
                <p className="mt-1 font-semibold text-[#061627]">
                  {receipt.appointment?.patient_name}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Doctor
                </p>
                <p className="mt-1 font-semibold text-[#061627]">
                  {receipt.appointment?.doctor}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Appointment Date
                </p>
                <p className="mt-1 font-semibold text-[#061627]">
                  {formatDisplayDate(receipt.appointment?.date)}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Appointment Time
                </p>
                <p className="mt-1 font-semibold text-[#061627]">
                  {receipt.appointment?.start_time}
                </p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Appointment Type
                </p>
                <p className="mt-1 font-semibold text-[#061627]">
                  {receipt.appointment?.type}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-7 text-center">
            <Button
              type="button"
              onClick={() => {
                setReceipt(null);
                setAppointmentType("new_registration");
                setLookupStatus("idle");
                setLookupMessage("");
                setLookupQuery("");
                setSlots([]);
                setFormData({
                  name: "",
                  mobile_number: "",
                  alternate_contact_number: "",
                  gender: "",
                  date_of_birth: "",
                  file_number: "",
                  doctor_id: "",
                  appointment_date: "",
                  appointment_time: "",
                  notes: "",
                });
              }}
            >
              Book Another Appointment
            </Button>
          </div>
        </div>
      </section>
    );
  }

  const showPatientFields =
    appointmentType === "new_registration" || lookupStatus === "found";

  return (
    <section className="bg-white py-12 sm:py-16">
      <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-start gap-8 px-5 sm:px-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <div className="text-left">
          <div className="mb-3 inline-flex items-center gap-2.5">
            <span className="h-px w-6 bg-[#CD9E57]" />
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#CD9E57]">
              Book an Appointment
            </span>
          </div>

          <div
            className={[
              "[&_h2]:font-[family-name:var(--font-heading)] [&_h2]:text-2xl sm:[&_h2]:text-3xl lg:[&_h2]:text-[34px] [&_h2]:font-medium [&_h2]:leading-[1.2] [&_h2]:tracking-[-0.025em] [&_h2]:text-[#061627] [&_h2]:mb-4",
              "[&_h4]:font-[family-name:var(--font-heading)] [&_h4]:text-lg sm:[&_h4]:text-xl [&_h4]:font-semibold [&_h4]:text-[#061627] [&_h4]:mt-7 [&_h4]:mb-2.5",
              "[&_p]:text-sm sm:[&_p]:text-base [&_p]:leading-[1.75] [&_p]:text-[#4A5568] [&_p+p]:mt-4",
              "[&_strong]:font-semibold [&_strong]:text-[#061627]",
              "[&_a]:font-medium [&_a]:text-[#061627] [&_a]:underline [&_a]:decoration-[#CD9E57] [&_a]:underline-offset-4 hover:[&_a]:text-[#CD9E57] [&_a]:transition-colors",
              "[&_ul]:mt-6 [&_ul]:space-y-3",
              "[&_ul>li]:relative [&_ul>li]:flex [&_ul>li]:items-start [&_ul>li]:gap-3.5 [&_ul>li]:rounded-xl [&_ul>li]:border [&_ul>li]:border-gray-200/80 [&_ul>li]:bg-[#F8F9FB] [&_ul>li]:px-4 [&_ul>li]:py-3 [&_ul>li]:text-sm sm:[&_ul>li]:text-[15px] [&_ul>li]:leading-relaxed [&_ul>li]:text-[#061627] [&_ul>li]:transition-colors hover:[&_ul>li]:border-[#CD9E57]/40",
              "[&_ul>li]:before:content-['✓'] [&_ul>li]:before:mt-0.5 [&_ul>li]:before:flex [&_ul>li]:before:h-5 [&_ul>li]:before:w-5 [&_ul>li]:before:shrink-0 [&_ul>li]:before:items-center [&_ul>li]:before:justify-center [&_ul>li]:before:rounded-full [&_ul>li]:before:bg-[#CD9E57]/15 [&_ul>li]:before:text-[11px] [&_ul>li]:before:font-bold [&_ul>li]:before:text-[#CD9E57]",
              "[&_ol]:my-6 [&_ol]:space-y-3.5 [&_ol]:pl-0 [&_ol]:list-none [counter-reset:step]",
              "[&_ol>li]:relative [&_ol>li]:flex [&_ol>li]:items-start [&_ol>li]:gap-3.5 [&_ol>li]:text-sm sm:[&_ol>li]:text-[15px] [&_ol>li]:leading-relaxed [&_ol>li]:text-[#2D3748] [counter-increment:step]",
              "[&_ol>li]:before:content-[counter(step)] [&_ol>li]:before:mt-0.5 [&_ol>li]:before:flex [&_ol>li]:before:h-6 [&_ol>li]:before:w-6 [&_ol>li]:before:shrink-0 [&_ol>li]:before:items-center [&_ol>li]:before:justify-center [&_ol>li]:before:rounded-full [&_ol>li]:before:bg-[#061627] [&_ol>li]:before:text-xs [&_ol>li]:before:font-semibold [&_ol>li]:before:text-[#CD9E57]",
              "[&_hr]:my-8 [&_hr]:border-gray-200",
            ].join(" ")}
            dangerouslySetInnerHTML={{ __html: content ?? "" }}
          />
        </div>

        <div className="rounded-2xl border border-gray-200 bg-[#F4F5F7] p-5 sm:p-9">
          <form onSubmit={handleSubmit} className="space-y-7">
            {preselectionNotice && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-800 sm:text-sm">
                {preselectionNotice}
              </div>
            )}

            {doctorsError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700 sm:text-sm">
                {doctorsError}
              </div>
            )}

            {/* Step 1: Appointment Type */}
            <div>
              <h3 className="mb-4 border-b border-gray-200 pb-3 text-base font-semibold text-[#061627]">
                Select Appointment Type
              </h3>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {APPOINTMENT_TYPE_OPTIONS.map((opt) => {
                  const selected = appointmentType === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleTypeSwitch(opt.value)}
                      className={`rounded-xl border p-4 text-left transition-all cursor-pointer ${
                        selected
                          ? "border-[#CD9E57] bg-white ring-2 ring-[#CD9E57]/30 shadow-xs"
                          : "border-gray-300 bg-white/70 hover:border-gray-400"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[#061627]">
                          {opt.label}
                        </span>
                        <span
                          className={`h-4 w-4 shrink-0 rounded-full border-2 ${
                            selected
                              ? "border-[#CD9E57] bg-[#CD9E57]"
                              : "border-gray-300"
                          }`}
                        />
                      </div>
                      <p className="mt-1 text-xs text-gray-500">
                        {opt.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Patient Identification for Review / Procedure */}
            {requiresExistingPatient && (
              <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-semibold text-[#061627]">
                      Verify Existing Patient Record
                    </h4>
                    <p className="text-xs text-gray-500">
                      Search using your registered mobile number or file number
                    </p>
                  </div>

                  <div className="inline-flex rounded-lg border border-gray-200 bg-[#F4F5F7] p-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setLookupBy("mobile");
                        setLookupQuery("");
                        setLookupStatus("idle");
                        setLookupMessage("");
                      }}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                        lookupBy === "mobile"
                          ? "bg-[#061627] text-white"
                          : "text-gray-600 hover:text-[#061627]"
                      }`}
                    >
                      Mobile Number
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLookupBy("file_number");
                        setLookupQuery("");
                        setLookupStatus("idle");
                        setLookupMessage("");
                      }}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                        lookupBy === "file_number"
                          ? "bg-[#061627] text-white"
                          : "text-gray-600 hover:text-[#061627]"
                      }`}
                    >
                      File Number
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5 sm:flex-row">
                  {lookupBy === "mobile" ? (
                    <MobileNumberInput
                      value={lookupQuery}
                      onChange={(val) => {
                        setLookupQuery(val);
                        if (lookupStatus !== "idle") {
                          setLookupStatus("idle");
                          setLookupMessage("");
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleCheckPreviousRecord();
                        }
                      }}
                      label="Mobile number"
                      placeholder="Enter registered mobile number"
                      className="flex-1"
                    />
                  ) : (
                    <input
                      type="text"
                      value={lookupQuery}
                      onChange={(e) => {
                        setLookupQuery(e.target.value);
                        if (lookupStatus !== "idle") {
                          setLookupStatus("idle");
                          setLookupMessage("");
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleCheckPreviousRecord();
                        }
                      }}
                      placeholder="Enter patient file number (e.g., FILE-1001)"
                      className={inputClass}
                    />
                  )}
                  <Button
                    type="button"
                    onClick={handleCheckPreviousRecord}
                    disabled={isLookingUp}
                    className="h-[46px] shrink-0 justify-center px-6 text-sm"
                  >
                    {isLookingUp ? "Checking..." : "Check Record"}
                  </Button>
                </div>

                {lookupStatus === "found" && (
                  <div className="mt-3 rounded-lg border border-green-200 bg-green-50 px-4 py-2.5 text-xs font-medium text-green-800 sm:text-sm">
                    {lookupMessage}
                  </div>
                )}

                {lookupStatus === "multiple" && (
                  <div className="mt-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-800 sm:text-sm">
                    {lookupMessage}
                  </div>
                )}

                {lookupStatus === "not_found" && (
                  <div className="mt-3 rounded-lg border border-dashed border-red-300 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700 sm:text-sm">
                    {lookupMessage}
                  </div>
                )}
              </div>
            )}

            {/* Step 3: Patient Information */}
            {showPatientFields && (
              <div>
                <h3 className="mb-5 border-b border-gray-200 pb-3 text-base font-semibold text-[#061627]">
                  Patient Information
                </h3>

                <div className="grid gap-5 sm:grid-cols-2">
                  {requiresExistingPatient && formData.file_number && (
                    <div className="sm:col-span-2">
                      <label className={labelClass}>Patient File Number</label>
                      <input
                        name="file_number"
                        type="text"
                        readOnly
                        value={formData.file_number}
                        className={`${inputClass} bg-gray-100 font-semibold`}
                      />
                    </div>
                  )}

                  <div className="sm:col-span-2">
                    <label className={labelClass}>Patient Name *</label>
                    <input
                      name="name"
                      type="text"
                      required
                      readOnly={requiresExistingPatient}
                      placeholder="Enter full name"
                      value={formData.name}
                      onChange={handleChange}
                      className={`${inputClass} ${
                        requiresExistingPatient ? "bg-gray-100" : ""
                      }`}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Mobile Number *</label>
                    <MobileNumberInput
                      name="mobile_number"
                      required
                      readOnly={requiresExistingPatient}
                      label="Mobile number"
                      placeholder="Enter digits only"
                      value={formData.mobile_number}
                      onChange={(val) => updateField("mobile_number", val)}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Alternate Contact</label>
                    <MobileNumberInput
                      name="alternate_contact_number"
                      readOnly={requiresExistingPatient}
                      label="Alternate contact"
                      placeholder={
                        requiresExistingPatient
                          ? "Not provided"
                          : "Alternate contact number"
                      }
                      value={formData.alternate_contact_number}
                      onChange={(val) =>
                        updateField("alternate_contact_number", val)
                      }
                    />
                  </div>

                  {requiresExistingPatient ? (
                    <>
                      {formData.gender && (
                        <div>
                          <label className={labelClass}>Gender</label>
                          <input
                            name="gender"
                            type="text"
                            readOnly
                            value={formData.gender}
                            className={`${inputClass} bg-gray-100`}
                          />
                        </div>
                      )}
                      {formData.date_of_birth && (
                        <div>
                          <label className={labelClass}>Date of Birth</label>
                          <input
                            name="date_of_birth"
                            type="text"
                            readOnly
                            value={formatDisplayDate(formData.date_of_birth)}
                            className={`${inputClass} bg-gray-100`}
                          />
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <div>
                        <label className={labelClass}>
                          Gender (M, F, O)
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                          {(
                            [
                              { value: "Male", label: "Male (M)" },
                              { value: "Female", label: "Female (F)" },
                              { value: "Other", label: "Other (O)" },
                            ] as const
                          ).map((g) => {
                            const selected = formData.gender === g.value;
                            return (
                              <button
                                key={g.value}
                                type="button"
                                onClick={() =>
                                  updateField(
                                    "gender",
                                    selected ? "" : g.value
                                  )
                                }
                                className={`rounded-xl border py-3 text-xs font-semibold transition-all cursor-pointer ${
                                  selected
                                    ? "border-[#CD9E57] bg-[#CD9E57]/15 text-[#061627] ring-1 ring-[#CD9E57]"
                                    : "border-gray-300 bg-white text-gray-600 hover:border-gray-400"
                                }`}
                              >
                                {g.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <label className={labelClass}>
                          Date of Birth (DD-MM-YYYY)
                        </label>
                        <CustomDatePicker
                          value={formData.date_of_birth}
                          onChange={(val) => updateField("date_of_birth", val)}
                          placeholder="DD-MM-YYYY"
                          maxDate={today}
                          minYear={1920}
                          maxYear={currentYear}
                          allowClear
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Step 4 & 5: Appointment Details */}
            <div>
              <h3 className="mb-5 border-b border-gray-200 pb-3 text-base font-semibold text-[#061627]">
                Appointment Details
              </h3>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Preferred Doctor *</label>

                  <select
                    name="doctor_id"
                    required
                    disabled={isLoadingDoctors}
                    value={formData.doctor_id}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="">
                      {isLoadingDoctors
                        ? "Loading doctors..."
                        : "Select Preferred Doctor"}
                    </option>
                    {doctors.map((doc) => (
                      <option key={doc.id} value={String(doc.id)}>
                        {doc.name}
                        {doc.specialization ? ` (${doc.specialization})` : ""}
                      </option>
                    ))}
                  </select>
                  {activeDoctor && (
                    <div className="mt-2 space-y-0.5 text-xs font-medium text-[#CD9E57]">
                      <p>
                        Consultation Duration: {activeDoctor.slot_duration} mins
                      </p>
                      {allowedDays.size > 0 && (
                        <p>Clinic Days: {formatAllowedDaysLabel(allowedDays)}</p>
                      )}
                    </div>
                  )}
                </div>

                <div>
                  <label className={labelClass}>Appointment Date *</label>
                  <CustomDatePicker
                    value={formData.appointment_date}
                    onChange={(val) => updateField("appointment_date", val)}
                    placeholder="DD-MM-YYYY"
                    minDate={today}
                    minYear={currentYear}
                    maxYear={currentYear + 1}
                    allowedWeekdays={
                      allowedDays.size > 0 ? allowedDays : undefined
                    }
                  />
                  {allowedDays.size > 0 && (
                    <p className="mt-2 text-xs text-gray-600">
                      Available days:{" "}
                      <span className="font-semibold text-[#061627]">
                        {formatAllowedDaysLabel(allowedDays)}
                      </span>
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-[#061627]">
                    Available Time Slots
                  </label>

                  {!activeDoctor ? (
                    <p className="text-sm text-gray-500">
                      Please select a doctor to view available time slots.
                    </p>
                  ) : !formData.appointment_date ? (
                    <p className="text-sm text-gray-500">
                      Please select an appointment date to view available time
                      slots.
                    </p>
                  ) : !isSelectedDayAllowed ? (
                    <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                      Clinic is closed on this day. Available days:{" "}
                      <span className="font-semibold">
                        {formatAllowedDaysLabel(allowedDays)}
                      </span>
                      .
                    </p>
                  ) : isLoadingSlots ? (
                    <p className="text-sm text-gray-500">
                      Checking available time slots...
                    </p>
                  ) : !isDateAvailable || slots.length === 0 ? (
                    <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                      {slotsMessage ||
                        "No available time slots remaining for this date. Please select another date."}
                    </p>
                  ) : (
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
                      {slots.map((slot) => {
                        const selected =
                          formData.appointment_time === slot.start_time_24;
                        const disabled = !slot.is_available;

                        return (
                          <button
                            key={slot.start_time_24}
                            type="button"
                            disabled={disabled}
                            onClick={() =>
                              setFormData((prev) => ({
                                ...prev,
                                appointment_time: slot.start_time_24,
                              }))
                            }
                            className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all sm:text-sm ${
                              disabled
                                ? "cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400 line-through"
                                : selected
                                  ? "cursor-pointer border-[#CD9E57] bg-[#CD9E57] text-white"
                                  : "cursor-pointer border-gray-200 bg-white text-[#061627] hover:border-[#CD9E57] hover:bg-[#CD9E57]/5"
                            }`}
                          >
                            {slot.start_time}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className={labelClass}>Notes</label>

              <textarea
                name="notes"
                rows={4}
                placeholder="Describe your symptoms or any specific requirements..."
                value={formData.notes}
                onChange={handleChange}
                className={`${inputClass} resize-none`}
              />
            </div>

            {/* Submit */}
            <div className="pt-2">
              {error && (
                <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}
              <Button
                type="submit"
                disabled={isSubmitting || isLoadingSlots || isLoadingDoctors}
                className="h-12 w-full justify-center text-sm font-semibold sm:w-auto sm:min-w-[220px]"
              >
                {isSubmitting
                  ? "Submitting..."
                  : "Submit Appointment Request"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
