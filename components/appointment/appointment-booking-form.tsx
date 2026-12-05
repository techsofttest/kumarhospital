"use client";

import { useEffect, useRef, useState } from "react";
import { Calendar, ChevronLeft, ChevronRight, X } from "lucide-react";
import { useLayoutData } from "@/context/LayoutContext";
import { Button } from "@/components/ui/button";

type Doctor = {
  id: number;
  name: string;
  experience: string;
  role: string;
  time: string;
  days: string;
};

type AppointmentType = "new" | "renew";
type LookupBy = "mobile" | "file";

type RawPatientRecord = {
  id?: number | string;
  file_number?: string | null;
  name?: string;
  phone?: string;
  mobile_number?: string;
  alternative_phone?: string | null;
  alternate_contact_number?: string | null;
  gender?: string | null;
  dob?: string | null;
  date_of_birth?: string | null;
  age?: string | number | null;
};

const DEFAULT_DOCTOR = "";

const DAY_NAME_TO_INDEX: Record<string, number> = {
  sun: 0,
  sunday: 0,
  mon: 1,
  monday: 1,
  tue: 2,
  tues: 2,
  tuesday: 2,
  wed: 3,
  weds: 3,
  wednesday: 3,
  thu: 4,
  thur: 4,
  thurs: 4,
  thursday: 4,
  fri: 5,
  friday: 5,
  sat: 6,
  saturday: 6,
};

const INDEX_TO_SHORT_DAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const WEEK_HEADERS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December",];

const getLocalToday = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatDisplayDate = (isoDate: string) => {
  if (!isoDate) return "";
  const [year, month, day] = isoDate.split("-");
  if (!year || !month || !day) return isoDate;
  return `${day}-${month}-${year}`;
};

const calculateAge = (dob: string): string => {
  if (!dob) return "";
  const birthDate = new Date(dob + "T00:00:00");
  if (Number.isNaN(birthDate.getTime())) return "";

  const currentDate = new Date();
  let age = currentDate.getFullYear() - birthDate.getFullYear();
  const monthDifference = currentDate.getMonth() - birthDate.getMonth();

  if (
    monthDifference < 0 ||
    (monthDifference === 0 && currentDate.getDate() < birthDate.getDate())
  ) {
    age--;
  }

  return age >= 0 ? String(age) : "";
};

const normalizeGender = (gender?: string | null): string => {
  if (!gender) return "";
  const g = gender.trim().toUpperCase();
  if (g === "M" || g === "MALE") return "Male";
  if (g === "F" || g === "FEMALE") return "Female";
  if (g === "O" || g === "OTHER") return "Other";
  return "";
};

const normalizeTimeTo24Hour = (raw: string): string => {
  const trimmed = raw.trim();
  const ampmMatch = trimmed.match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)$/i);
  if (ampmMatch) {
    let h = Number(ampmMatch[1]);
    const m = ampmMatch[2];
    const period = ampmMatch[3].toUpperCase();
    if (period === "PM" && h < 12) h += 12;
    if (period === "AM" && h === 12) h = 0;
    return `${String(h).padStart(2, "0")}:${m}`;
  }

  const match = trimmed.match(/^(\d{1,2}):(\d{2})/);
  if (!match) return "";
  return `${match[1].padStart(2, "0")}:${match[2]}`;
};

const getDayIndexFromIsoDate = (isoDate: string): number | null => {
  if (!isoDate) return null;
  const parts = isoDate.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  const [year, month, day] = parts;
  return new Date(year, month - 1, day).getDay();
};

const parseAllowedDays = (daysText?: string): Set<number> => {
  const allowed = new Set<number>();
  if (!daysText) return allowed;

  const normalized = daysText
    .toLowerCase()
    .replace(/\bwewednesday\b/g, "wednesday")
    .replace(/\b(and|&|\/)\b/g, ",");

  const rangeRegex =
    /\b(sun(?:day)?|mon(?:day)?|tue(?:s|sday)?|wed(?:s|nesday)?|thu(?:r|rs|rsday)?|fri(?:day)?|sat(?:urday)?)\s*(?:-|–|—|to)\s*(sun(?:day)?|mon(?:day)?|tue(?:s|sday)?|wed(?:s|nesday)?|thu(?:r|rs|rsday)?|fri(?:day)?|sat(?:urday)?)\b/g;

  let match: RegExpExecArray | null;
  while ((match = rangeRegex.exec(normalized)) !== null) {
    const startIdx = DAY_NAME_TO_INDEX[match[1]];
    const endIdx = DAY_NAME_TO_INDEX[match[2]];
    if (startIdx !== undefined && endIdx !== undefined) {
      let current = startIdx;
      allowed.add(current);
      while (current !== endIdx) {
        current = (current + 1) % 7;
        allowed.add(current);
      }
    }
  }

  const tokenRegex =
    /\b(sun(?:day)?|mon(?:day)?|tue(?:s|sday)?|wed(?:s|nesday)?|thu(?:r|rs|rsday)?|fri(?:day)?|sat(?:urday)?)\b/g;
  while ((match = tokenRegex.exec(normalized)) !== null) {
    const idx = DAY_NAME_TO_INDEX[match[1]];
    if (idx !== undefined) {
      allowed.add(idx);
    }
  }

  return allowed;
};

const formatAllowedDaysLabel = (allowedDays: Set<number>, rawDays?: string) => {
  if (allowedDays.size === 0) return rawDays || "Not specified";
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

  const todayIso = getLocalToday();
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
          className={`flex w-full items-center justify-between rounded-xl border bg-white px-4 py-3 text-left text-sm outline-none transition cursor-pointer ${isOpen
              ? "border-[#CD9E57] ring-2 ring-[#CD9E57]/20"
              : "border-gray-300 hover:border-gray-400"
            }`}
        >
          <span className={value ? "text-[#061627]" : "text-gray-400"}>
            {value ? formatDisplayDate(value) : placeholder}
          </span>

          <Calendar
            size={17}
            className={`shrink-0 transition-colors ${isOpen ? "text-[#CD9E57]" : "text-gray-500"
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
                  className={`flex h-9 w-full items-center justify-center rounded-lg text-xs font-medium transition ${isSelected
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

export function AppointmentBookingForm({ content }: { content: string }) {
  const { layoutData } = useLayoutData();
  const [fileNumber, setFileNumber] = useState("");
  const doctors: Doctor[] = layoutData?.doctor ?? [];

  const [appointmentType, setAppointmentType] =
    useState<AppointmentType>("new");
  const [lookupBy, setLookupBy] = useState<LookupBy>("mobile");
  const [lookupQuery, setLookupQuery] = useState("");
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [lookupStatus, setLookupStatus] = useState<
    "idle" | "found" | "not_found"
  >("idle");
  const [matchedPatientId, setMatchedPatientId] = useState<string>("");

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    alternative_phone: "",
    gender: "",
    dob: "",
    age: "",
    file_number: "",
    doctor: DEFAULT_DOCTOR,
    appointment_date: "",
    appointment_time: "",
    message: "",
  });

  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const today = getLocalToday();
  const currentYear = new Date().getFullYear();

  const activeDoctor = doctors.find((doc) => doc.name === formData.doctor);
  const allowedDays = activeDoctor
    ? parseAllowedDays(activeDoctor.days)
    : new Set<number>();

  const selectedDayIndex = getDayIndexFromIsoDate(formData.appointment_date);
  const isSelectedDayAllowed =
    !activeDoctor ||
    !formData.appointment_date ||
    allowedDays.size === 0 ||
    (selectedDayIndex !== null && allowedDays.has(selectedDayIndex));

  // Fetch already booked slots from backend whenever doctor + date changes
  useEffect(() => {
    if (!activeDoctor || !formData.appointment_date || !isSelectedDayAllowed) {
      setBookedSlots([]);
      setIsLoadingSlots(false);
      return;
    }

    const apiUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
    if (!apiUrl) return;

    const controller = new AbortController();

    const fetchBookedSlots = async () => {
      setIsLoadingSlots(true);
      try {
        const params = new URLSearchParams({
          doctor: activeDoctor.name,
          date: formData.appointment_date,
        });

        const response = await fetch(
          `${apiUrl}/booked-slots?${params.toString()}`,
          {
            signal: controller.signal,
            headers: { Accept: "application/json" },
            cache: "no-store",
          }
        );

        if (!response.ok) {
          setBookedSlots([]);
          return;
        }

        const result = await response.json();
        const rawList: string[] = Array.isArray(result)
          ? result
          : Array.isArray(result?.booked_times)
            ? result.booked_times
            : Array.isArray(result?.data)
              ? result.data
              : [];

        const normalized = rawList
          .map((t) => normalizeTimeTo24Hour(String(t)))
          .filter(Boolean);

        setBookedSlots(normalized);

        setFormData((prev) =>
          normalized.includes(prev.appointment_time)
            ? { ...prev, appointment_time: "" }
            : prev
        );
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setBookedSlots([]);
        }
      } finally {
        setIsLoadingSlots(false);
      }
    };

    fetchBookedSlots();

    return () => controller.abort();
  }, [activeDoctor?.name, formData.appointment_date, isSelectedDayAllowed]);

  const handleTypeSwitch = (type: AppointmentType) => {
    setAppointmentType(type);
    setError("");
    setLookupStatus("idle");
    setLookupQuery("");
    setMatchedPatientId("");

    if (type === "new") {
      setFormData((prev) => ({
        ...prev,
        file_number: "",
      }));
    }
  };

  // Fetch previous patient record from backend DB for Renew
  const handleCheckPreviousRecord = async () => {
    const query = lookupQuery.trim();
    if (!query) {
      setError(
        `Please enter a ${lookupBy === "mobile" ? "mobile number" : "file number"
        } to search.`
      );
      return;
    }

    setIsLookingUp(true);
    setError("");
    setLookupStatus("idle");
    setMatchedPatientId("");

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
      if (!apiUrl) {
        throw new Error("API URL is not configured.");
      }

      const params = new URLSearchParams({
        type: lookupBy,
        query,
      });

      const response = await fetch(
        `${apiUrl}/check-patient?${params.toString()}`,
        {
          method: "GET",
          headers: { Accept: "application/json" },
          cache: "no-store",
        }
      );

      if (!response.ok) {
        throw new Error("Unable to fetch previous record.");
      }

      const result = await response.json();

      // Supports both { success, patient: {...} } and { data: [...] }
      const rawPatient: RawPatientRecord | null = result?.patient
        ? result.patient
        : Array.isArray(result?.data)
          ? result.data[0] ?? null
          : result?.data ?? null;

      if (rawPatient && rawPatient.name) {
        setLookupStatus("found");
        setMatchedPatientId(rawPatient.id ? String(rawPatient.id) : "");

        const rawDob = rawPatient.dob ?? rawPatient.date_of_birth ?? "";
        const resolvedDob = rawDob ? String(rawDob).slice(0, 10) : "";

        setFormData((prev) => ({
          ...prev,
          name: rawPatient.name ?? "",
          phone:
            rawPatient.phone ??
            rawPatient.mobile_number ??
            (lookupBy === "mobile" ? query : ""),
          alternative_phone:
            rawPatient.alternative_phone ??
            rawPatient.alternate_contact_number ??
            "",
          gender: normalizeGender(rawPatient.gender),
          dob: resolvedDob,
          age:
            rawPatient.age !== undefined &&
              rawPatient.age !== null &&
              rawPatient.age !== ""
              ? String(rawPatient.age)
              : calculateAge(resolvedDob),
          file_number:
            rawPatient.file_number ?? (lookupBy === "file" ? query : ""),
        }));
      } else {
        setLookupStatus("not_found");
        setFormData((prev) => ({
          ...prev,
          name: "",
          phone: lookupBy === "mobile" ? query : "",
          alternative_phone: "",
          gender: "",
          dob: "",
          age: "",
          file_number: lookupBy === "file" ? query : "",
        }));
      }
    } catch {
      setLookupStatus("not_found");
      setFormData((prev) => ({
        ...prev,
        phone: lookupBy === "mobile" ? query : prev.phone,
        file_number: lookupBy === "file" ? query : prev.file_number,
      }));
    } finally {
      setIsLookingUp(false);
    }
  };

  const updateField = (name: string, value: string) => {
    let nextError = "";

    setFormData((prev) => {
      const updated = { ...prev, [name]: value };

      if (name === "doctor") {
        updated.appointment_time = "";
        const nextDoc = doctors.find((doc) => doc.name === value);
        const nextAllowed = nextDoc
          ? parseAllowedDays(nextDoc.days)
          : new Set<number>();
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
        const currentDoc = doctors.find((doc) => doc.name === updated.doctor);
        const currentAllowed = currentDoc
          ? parseAllowedDays(currentDoc.days)
          : new Set<number>();
        const dayIdx = getDayIndexFromIsoDate(value);

        if (
          currentDoc &&
          value &&
          currentAllowed.size > 0 &&
          dayIdx !== null &&
          !currentAllowed.has(dayIdx)
        ) {
          nextError = `${currentDoc.name} is only available on ${formatAllowedDaysLabel(
            currentAllowed,
            currentDoc.days
          )}.`;
        }
      }

      if (name === "dob") {
        updated.age = calculateAge(value);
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

  const generateTimeSlots = (timeRange: string, selectedDate: string) => {
    const times = timeRange.match(/\d{1,2}:\d{2}/g);

    if (!times || times.length < 2) return [];

    const [startHour, startMinute] = times[0].split(":").map(Number);
    const [endHour, endMinute] = times[1].split(":").map(Number);

    const start = startHour * 60 + startMinute;
    const end = endHour * 60 + endMinute;

    const now = new Date();
    const isToday = selectedDate === today;
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    const bookedSet = new Set(bookedSlots);
    const slots: string[] = [];

    for (let time = start; time <= end; time += 15) {
      if (isToday && time <= currentMinutes) {
        continue;
      }

      const hours = Math.floor(time / 60);
      const minutes = time % 60;
      const formatted = `${String(hours).padStart(2, "0")}:${String(
        minutes
      ).padStart(2, "0")}`;

      if (bookedSet.has(formatted)) {
        continue;
      }

      slots.push(formatted);
    }

    return slots;
  };

  const timeSlots =
    activeDoctor && formData.appointment_date && isSelectedDayAllowed
      ? generateTimeSlots(activeDoctor.time, formData.appointment_date)
      : [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (appointmentType === "renew" && lookupStatus === "idle") {
      setError("Please check your previous record first or switch to New Appointment.");
      return;
    }

    if (!formData.name.trim()) {
      setError("Please enter patient name.");
      return;
    }

    if (!formData.phone.trim()) {
      setError("Please enter phone number.");
      return;
    }

    if (!formData.alternative_phone.trim()) {
      setError("Please enter WhatsApp number.");
      return;
    }

    if (!formData.gender) {
      setError("Please select gender.");
      return;
    }

    if (!activeDoctor) {
      setError("Please select a preferred doctor.");
      return;
    }

    if (!formData.appointment_date) {
      setError("Please select an appointment date.");
      return;
    }

    if (!isSelectedDayAllowed) {
      setError(
        `${activeDoctor.name} is only available on ${formatAllowedDaysLabel(
          allowedDays,
          activeDoctor.days
        )}.`
      );
      return;
    }

    if (!formData.appointment_time) {
      setError("Please select an appointment time.");
      return;
    }

    if (!timeSlots.includes(formData.appointment_time)) {
      setError("Please select a valid available time slot.");
      return;
    }

    if (formData.dob && formData.dob > today) {
      setError("Date of birth cannot be in the future.");
      return;
    }

    if (
      formData.dob &&
      (Number(formData.age) < 0 || Number(formData.age) > 120)
    ) {
      setError("Please enter a valid date of birth.");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      const payload = new FormData();

      Object.entries(formData).forEach(([key, value]) => {
        payload.append(key, value);
      });

      payload.append("appointment_type", appointmentType);
      if (matchedPatientId) {
        payload.append("patient_id", matchedPatientId);
      }

      const apiUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");

      if (!apiUrl) {
        throw new Error("API URL is not configured.");
      }

      const response = await fetch(`${apiUrl}/form`, {
        method: "POST",
        body: payload,
        headers: {
          Accept: "application/json",
        },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        if (response.status === 409) {
          setBookedSlots((prev) =>
            prev.includes(formData.appointment_time)
              ? prev
              : [...prev, formData.appointment_time]
          );
          setFormData((prev) => ({ ...prev, appointment_time: "" }));
        }
        throw new Error(result.message || "Unable to submit appointment.");
      }

      setBookedSlots((prev) => [...prev, formData.appointment_time]);
      setFileNumber(result.file_number ?? result.data?.file_number ?? formData.file_number ?? "");
      setSuccessMessage(result.message);
      setFileNumber(result.file_number ?? result.data?.file_number ?? "");
      setIsSubmitted(true);
      setIsSubmitted(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-[#061627] outline-none transition focus:border-[#CD9E57] focus:ring-2 focus:ring-[#CD9E57]/20";

  const labelClass =
    "mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-700";

  if (isSubmitted) {
    return (
      <section className="bg-white py-16">
        <div className="mx-auto max-w-2xl rounded-2xl border border-gray-200 bg-[#F4F5F7] p-8 text-center sm:p-12">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-2xl text-green-700">
            ✓
          </div>

          <h2 className="mt-5 text-2xl font-semibold text-[#061627]">
            Appointment Request Received
          </h2>

          <p className="mt-3 text-sm leading-7 text-gray-600">
            {successMessage}
          </p>

          <Button
            type="button"
            onClick={() => {
              setIsSubmitted(false);
              setAppointmentType("new");
              setLookupStatus("idle");
              setLookupQuery("");
              setMatchedPatientId("");
              setBookedSlots([]);
              setFormData({
                name: "",
                phone: "",
                alternative_phone: "",
                gender: "",
                dob: "",
                age: "",
                file_number: "",
                doctor: DEFAULT_DOCTOR,
                appointment_date: "",
                appointment_time: "",
                message: "",
              });
            }}
            className="mt-7"
          >
            Book Another Appointment
          </Button>
        </div>
      </section>
    );
  }

  const showPatientFields =
    appointmentType === "new" || lookupStatus !== "idle";

  return (
    <section className="bg-white py-12 sm:py-16">
      <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-start gap-8 px-5 sm:px-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
<div className="text-left">
  {/* Eyebrow Badge */}
  <div className="mb-3 inline-flex items-center gap-2.5">
    <span className="h-px w-6 bg-[#CD9E57]" />
    <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#CD9E57]">
      Book an Appointment
    </span>
  </div>

  {/* Rich HTML Content */}
  <div
    className={[
      // Headings
      "[&_h2]:font-[family-name:var(--font-heading)] [&_h2]:text-2xl sm:[&_h2]:text-3xl lg:[&_h2]:text-[34px] [&_h2]:font-medium [&_h2]:leading-[1.2] [&_h2]:tracking-[-0.025em] [&_h2]:text-[#061627] [&_h2]:mb-4",
      "[&_h4]:font-[family-name:var(--font-heading)] [&_h4]:text-lg sm:[&_h4]:text-xl [&_h4]:font-semibold [&_h4]:text-[#061627] [&_h4]:mt-7 [&_h4]:mb-2.5",

      // Paragraphs & Inline Emphasis
      "[&_p]:text-sm sm:[&_p]:text-base [&_p]:leading-[1.75] [&_p]:text-[#4A5568] [&_p+p]:mt-4",
      "[&_strong]:font-semibold [&_strong]:text-[#061627]",
      "[&_a]:font-medium [&_a]:text-[#061627] [&_a]:underline [&_a]:decoration-[#CD9E57] [&_a]:underline-offset-4 hover:[&_a]:text-[#CD9E57] [&_a]:transition-colors",

      // Unordered List (Gold Checkmark Cards / Rows)
      "[&_ul]:mt-6 [&_ul]:space-y-3",
      "[&_ul>li]:relative [&_ul>li]:flex [&_ul>li]:items-start [&_ul>li]:gap-3.5 [&_ul>li]:rounded-xl [&_ul>li]:border [&_ul>li]:border-gray-200/80 [&_ul>li]:bg-[#F8F9FB] [&_ul>li]:px-4 [&_ul>li]:py-3 [&_ul>li]:text-sm sm:[&_ul>li]:text-[15px] [&_ul>li]:leading-relaxed [&_ul>li]:text-[#061627] [&_ul>li]:transition-colors hover:[&_ul>li]:border-[#CD9E57]/40",
      "[&_ul>li]:before:content-['✓'] [&_ul>li]:before:mt-0.5 [&_ul>li]:before:flex [&_ul>li]:before:h-5 [&_ul>li]:before:w-5 [&_ul>li]:before:shrink-0 [&_ul>li]:before:items-center [&_ul>li]:before:justify-center [&_ul>li]:before:rounded-full [&_ul>li]:before:bg-[#CD9E57]/15 [&_ul>li]:before:text-[11px] [&_ul>li]:before:font-bold [&_ul>li]:before:text-[#CD9E57]",

      // Ordered List (Clean Numbered Steps — No Checkmark Clash)
      "[&_ol]:my-6 [&_ol]:space-y-3.5 [&_ol]:pl-0 [&_ol]:list-none [counter-reset:step]",
      "[&_ol>li]:relative [&_ol>li]:flex [&_ol>li]:items-start [&_ol>li]:gap-3.5 [&_ol>li]:text-sm sm:[&_ol>li]:text-[15px] [&_ol>li]:leading-relaxed [&_ol>li]:text-[#2D3748] [counter-increment:step]",
      "[&_ol>li]:before:content-[counter(step)] [&_ol>li]:before:mt-0.5 [&_ol>li]:before:flex [&_ol>li]:before:h-6 [&_ol>li]:before:w-6 [&_ol>li]:before:shrink-0 [&_ol>li]:before:items-center [&_ol>li]:before:justify-center [&_ol>li]:before:rounded-full [&_ol>li]:before:bg-[#061627] [&_ol>li]:before:text-xs [&_ol>li]:before:font-semibold [&_ol>li]:before:text-[#CD9E57]",

      "[&_hr]:my-8 [&_hr]:border-gray-200",
    ].join(" ")}
    dangerouslySetInnerHTML={{ __html: content ?? "" }}
  />
          {/* <h2 className="mt-3 text-2xl font-semibold text-[#061627] sm:text-3xl">
            Schedule Your Consultation
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Choose New Appointment or Renew existing consultation.
          </p> */}
        </div>

        <div className="rounded-2xl border border-gray-200 bg-[#F4F5F7] p-5 sm:p-9">
          <form onSubmit={handleSubmit} className="space-y-7">
            {/* Step 1: Select New or Renew */}
            <div>
              <h3 className="mb-4 border-b border-gray-200 pb-3 text-base font-semibold text-[#061627]">
                Select Appointment Type
              </h3>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => handleTypeSwitch("new")}
                  className={`rounded-xl border p-4 text-left transition-all cursor-pointer ${appointmentType === "new"
                      ? "border-[#CD9E57] bg-white ring-2 ring-[#CD9E57]/30 shadow-xs"
                      : "border-gray-300 bg-white/70 hover:border-gray-400"
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#061627]">
                      New Appointment
                    </span>
                    <span
                      className={`h-4 w-4 rounded-full border-2 ${appointmentType === "new"
                          ? "border-[#CD9E57] bg-[#CD9E57]"
                          : "border-gray-300"
                        }`}
                    />
                  </div>
                  <p className="mt-1 text-xs text-gray-500">
                    First-time patient registration
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => handleTypeSwitch("renew")}
                  className={`rounded-xl border p-4 text-left transition-all cursor-pointer ${appointmentType === "renew"
                      ? "border-[#CD9E57] bg-white ring-2 ring-[#CD9E57]/30 shadow-xs"
                      : "border-gray-300 bg-white/70 hover:border-gray-400"
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#061627]">
                      Renew / Review Consultation
                    </span>
                    <span
                      className={`h-4 w-4 rounded-full border-2 ${appointmentType === "renew"
                          ? "border-[#CD9E57] bg-[#CD9E57]"
                          : "border-gray-300"
                        }`}
                    />
                  </div>
                  <p className="mt-1 text-xs text-gray-500">
                    Fetch your previous details from database
                  </p>
                </button>
              </div>
            </div>

            {/* Renew Lookup Box */}
            {appointmentType === "renew" && (
              <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-semibold text-[#061627]">
                      Find Previous Patient Record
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
                        setLookupStatus("idle");
                      }}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium transition cursor-pointer ${lookupBy === "mobile"
                          ? "bg-[#061627] text-white"
                          : "text-gray-600 hover:text-[#061627]"
                        }`}
                    >
                      Mobile Number
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLookupBy("file");
                        setLookupStatus("idle");
                      }}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium transition cursor-pointer ${lookupBy === "file"
                          ? "bg-[#061627] text-white"
                          : "text-gray-600 hover:text-[#061627]"
                        }`}
                    >
                      File Number
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <input
                    type="text"
                    value={lookupQuery}
                    onChange={(e) => {
                      setLookupQuery(e.target.value);
                      if (lookupStatus !== "idle") setLookupStatus("idle");
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleCheckPreviousRecord();
                      }
                    }}
                    placeholder={
                      lookupBy === "mobile"
                        ? "Enter registered mobile number"
                        : "Enter patient file number"
                    }
                    className={inputClass}
                  />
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
                    Previous record found for{" "}
                    <span className="font-semibold">{formData.name}</span>. Your
                    details have been loaded below.
                  </div>
                )}

                {lookupStatus === "not_found" && (
                  <div className="mt-3 rounded-lg border border-dashed border-red-300 bg-red-50 px-4 py-2.5 text-center text-xs font-medium text-red-700 sm:text-sm">
                    No previous record found matching &ldquo;{lookupQuery}
                    &rdquo;. Please fill your details below.
                  </div>
                )}
              </div>
            )}

            {/* Patient Information */}
            {showPatientFields && (
              <div>
                <h3 className="mb-5 border-b border-gray-200 pb-3 text-base font-semibold text-[#061627]">
                  Patient Information
                </h3>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Patient Name *</label>
                    <input
                      name="name"
                      type="text"
                      required
                      placeholder="Enter full name"
                      value={formData.name}
                      onChange={handleChange}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Phone Number *</label>
                    <input
                      name="phone"
                      type="tel"
                      required
                      placeholder="+91 98765 43210"
                      value={formData.phone}
                      onChange={handleChange}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>WhatsApp Number *</label>
                    <input
                      name="alternative_phone"
                      type="tel"
                      required
                      placeholder="WhatsApp / alternative number"
                      value={formData.alternative_phone}
                      onChange={handleChange}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Gender *</label>
                    <select
                      name="gender"
                      required
                      value={formData.gender}
                      onChange={handleChange}
                      className={inputClass}
                    >
                      <option value="">Select Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>Date of Birth</label>
                    <CustomDatePicker
                      value={formData.dob}
                      onChange={(val) => updateField("dob", val)}
                      placeholder="DD-MM-YYYY"
                      maxDate={today}
                      minYear={1920}
                      maxYear={currentYear}
                      allowClear
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Age</label>
                    <input
                      name="age"
                      type="number"
                      readOnly
                      placeholder="Auto calculated"
                      value={formData.age}
                      className={`${inputClass} bg-gray-100`}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Appointment Information */}
            <div>
              <h3 className="mb-5 border-b border-gray-200 pb-3 text-base font-semibold text-[#061627]">
                Appointment Details
              </h3>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Preferred Doctor *</label>

                  <select
                    name="doctor"
                    required
                    value={formData.doctor}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="">Select Preferred Doctor</option>
                    {doctors.map((doc) => (
                      <option key={doc.id} value={doc.name}>
                        {doc.name} ({doc.role})
                      </option>
                    ))}
                  </select>
                  {activeDoctor && (
                    <div className="mt-2 space-y-0.5 text-xs font-medium text-[#CD9E57]">
                      <p>Available Days: {activeDoctor.days}</p>
                      <p>Available Time: {activeDoctor.time}</p>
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
                      activeDoctor && allowedDays.size > 0
                        ? allowedDays
                        : undefined
                    }
                  />
                  {activeDoctor && allowedDays.size > 0 && (
                    <p className="mt-2 text-xs text-gray-600">
                      Allowed days:{" "}
                      <span className="font-semibold text-[#061627]">
                        {formatAllowedDaysLabel(allowedDays, activeDoctor.days)}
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
                      {activeDoctor.name} does not consult on this day.
                      Available on{" "}
                      <span className="font-semibold">
                        {formatAllowedDaysLabel(allowedDays, activeDoctor.days)}
                      </span>
                      .
                    </p>
                  ) : isLoadingSlots ? (
                    <p className="text-sm text-gray-500">
                      Checking available time slots...
                    </p>
                  ) : timeSlots.length === 0 ? (
                    <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                      No available time slots remaining for this date. Please
                      select another date.
                    </p>
                  ) : (
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
                      {timeSlots.map((time) => {
                        const [hour, minute] = time.split(":").map(Number);

                        const displayTime = new Date(
                          2000,
                          0,
                          1,
                          hour,
                          minute
                        ).toLocaleTimeString("en-US", {
                          hour: "2-digit",
                          minute: "2-digit",
                        });

                        const selected = formData.appointment_time === time;

                        return (
                          <button
                            key={time}
                            type="button"
                            onClick={() =>
                              setFormData((prev) => ({
                                ...prev,
                                appointment_time: time,
                              }))
                            }
                            className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all sm:text-sm cursor-pointer ${selected
                                ? "border-[#CD9E57] bg-[#CD9E57] text-white"
                                : "border-gray-200 bg-white text-[#061627] hover:border-[#CD9E57] hover:bg-[#CD9E57]/5"
                              }`}
                          >
                            {displayTime}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Message */}
            <div>
              <label className={labelClass}>Message</label>

              <textarea
                name="message"
                rows={4}
                placeholder="Describe your concerns or any specific requirements..."
                value={formData.message}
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
                disabled={isSubmitting || isLoadingSlots}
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