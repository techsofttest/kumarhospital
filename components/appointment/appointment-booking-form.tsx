"use client";

import { useState } from "react";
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
  wewednesday: 3,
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

const getLocalToday = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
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

  // Handle ranges such as "mon - fri" or "monday to saturday"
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

  // Handle individual day tokens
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

export function AppointmentBookingForm() {
  const { layoutData } = useLayoutData();

  const doctors: Doctor[] = layoutData?.doctor ?? [];

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    alternative_phone: "",
    gender: "",
    dob: "",
    age: "",
    doctor: DEFAULT_DOCTOR,
    appointment_date: "",
    appointment_time: "",
    message: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState("");

  const today = getLocalToday();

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

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;
    let nextError = "";

    setFormData((prev) => {
      const updated = { ...prev, [name]: value };

      if (name === "doctor") {
        updated.appointment_time = "";
        const nextDoc = doctors.find((doc) => doc.name === value);
        const nextAllowed = nextDoc ? parseAllowedDays(nextDoc.days) : new Set<number>();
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

      if (name === "dob" && value) {
        const birthDate = new Date(value + "T00:00:00");
        const currentDate = new Date();

        let age = currentDate.getFullYear() - birthDate.getFullYear();
        const monthDifference = currentDate.getMonth() - birthDate.getMonth();

        if (
          monthDifference < 0 ||
          (monthDifference === 0 &&
            currentDate.getDate() < birthDate.getDate())
        ) {
          age--;
        }

        updated.age = age >= 0 ? String(age) : "";
      }

      return updated;
    });

    setError(nextError);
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

    const slots: string[] = [];

    for (let time = start; time <= end; time += 15) {
      if (isToday && time <= currentMinutes) {
        continue;
      }

      const hours = Math.floor(time / 60);
      const minutes = time % 60;

      slots.push(
        `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`
      );
    }

    return slots;
  };

  const timeSlots =
    activeDoctor && formData.appointment_date && isSelectedDayAllowed
      ? generateTimeSlots(activeDoctor.time, formData.appointment_date)
      : [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!activeDoctor) {
      setError("Please select a preferred doctor.");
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
      setError("Please select a valid time slot for the selected doctor.");
      return;
    }

    if (formData.dob > today) {
      setError("Date of birth cannot be in the future.");
      return;
    }

    if (Number(formData.age) < 0 || Number(formData.age) > 120) {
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
        throw new Error(result.message || "Unable to submit appointment.");
      }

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
            Thank you, {formData.name}. Your appointment request has been
            received. Our team will contact you shortly.
          </p>

          <Button
            type="button"
            onClick={() => {
              setIsSubmitted(false);
              setFormData({
                name: "",
                phone: "",
                alternative_phone: "",
                gender: "",
                dob: "",
                age: "",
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

  return (
    <section className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-[850px] px-5 sm:px-8">
        <div className="mb-8 text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#CD9E57]">
            Book an Appointment
          </span>

          <h2 className="mt-3 text-2xl font-semibold text-[#061627] sm:text-3xl">
            Schedule Your Consultation
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Please provide your details to request an appointment.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-[#F4F5F7] p-5 sm:p-9">
          <form onSubmit={handleSubmit} className="space-y-7">
            {/* Patient Information */}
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
                  <label className={labelClass}>
                    Alternative Phone Number
                  </label>
                  <input
                    name="alternative_phone"
                    type="tel"
                    placeholder="Alternative contact number"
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
                  <label className={labelClass}>Date of Birth *</label>
                  <input
                    name="dob"
                    type="date"
                    required
                    max={today}
                    value={formData.dob}
                    onChange={handleChange}
                    className={inputClass}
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

                  <input
                    name="appointment_date"
                    type="date"
                    required
                    min={today}
                    value={formData.appointment_date}
                    onChange={handleChange}
                    className={inputClass}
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
                  ) : timeSlots.length === 0 ? (
                    <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                      No remaining time slots available for today. Please select
                      another date.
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
                            className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all sm:text-sm ${
                              selected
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
                disabled={isSubmitting}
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