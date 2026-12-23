"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import {
  fetchPublicDoctors,
  formatDisplayDate,
  getClinicTodayIso,
  getDoctorPhotoSrc,
  type PublicDoctor,
} from "@/lib/booking-api";

const monthNames = [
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

const dayNames = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function toIsoDate(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(
    day
  ).padStart(2, "0")}`;
}

export function AppointmentBooking() {
  const router = useRouter();

  const [doctors, setDoctors] = useState<PublicDoctor[]>([]);
  const [workingDays, setWorkingDays] = useState<number[]>([]);
  const [isLoadingDoctors, setIsLoadingDoctors] = useState(true);
  const [doctorsError, setDoctorsError] = useState("");

  const todayIso = getClinicTodayIso();
  const [todayYear, todayMonth, todayDay] = todayIso.split("-").map(Number);

  const [currentMonth, setCurrentMonth] = useState((todayMonth || 1) - 1);
  const [currentYear, setCurrentYear] = useState(todayYear || 2026);
  const [selectedDateIso, setSelectedDateIso] = useState<string>(todayIso);
  const [validationError, setValidationError] = useState("");

  const loadDoctors = async (signal?: AbortSignal) => {
    setIsLoadingDoctors(true);
    setDoctorsError("");
    try {
      const result = await fetchPublicDoctors(signal);
      setDoctors(result.doctors);
      setWorkingDays(result.workingDays);
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      setDoctorsError(
        err instanceof Error
          ? err.message
          : "Unable to load doctors right now."
      );
    } finally {
      setIsLoadingDoctors(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    loadDoctors(controller.signal);
    return () => controller.abort();
  }, []);

  // Ensure initial selectedDateIso is not on a closed clinic day if workingDays are loaded
  useEffect(() => {
    if (!selectedDateIso || workingDays.length === 0) return;
    const [y, m, d] = selectedDateIso.split("-").map(Number);
    const dayOfWeek = new Date(y, m - 1, d).getDay();
    if (!workingDays.includes(dayOfWeek)) {
      for (let offset = 0; offset <= 14; offset++) {
        const candidate = new Date(todayYear, todayMonth - 1, todayDay + offset);
        if (workingDays.includes(candidate.getDay())) {
          const nextIso = toIsoDate(
            candidate.getFullYear(),
            candidate.getMonth(),
            candidate.getDate()
          );
          setSelectedDateIso(nextIso);
          setCurrentYear(candidate.getFullYear());
          setCurrentMonth(candidate.getMonth());
          break;
        }
      }
    }
  }, [workingDays, selectedDateIso, todayYear, todayMonth, todayDay]);

  const isAtMinMonth =
    currentYear < todayYear ||
    (currentYear === todayYear && currentMonth <= todayMonth - 1);

  const prevMonth = () => {
    if (isAtMinMonth) return;
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(currentYear, currentMonth, 1).getDay();

  const handleContinueBooking = () => {
    setValidationError("");

    if (!selectedDateIso || selectedDateIso < todayIso) {
      setValidationError("Please select today or an upcoming appointment date.");
      return;
    }

    const params = new URLSearchParams({
      date: selectedDateIso,
    });

    router.push(`/book-appointment?${params.toString()}`);
  };

  return (
    <section
      id="appointment"
      className="border-b border-gray-200 bg-white py-12 sm:py-16"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-12 lg:px-20 xl:px-24">
        <ScrollReveal
          direction="up"
          distance={20}
          duration={600}
          className="mx-auto mb-8 flex max-w-[760px] flex-col items-center text-center sm:mb-10"
        >
          <h2 className="mt-2 font-[family-name:var(--font-heading)] text-2xl font-medium leading-tight tracking-[-0.03em] text-[#061627] sm:text-3xl lg:text-4xl">
            Book an appointment now
          </h2>
        </ScrollReveal>

        <div className="mx-auto max-w-[1340px] rounded-[28px] bg-[#061627] p-6 text-white shadow-2xl sm:p-8 lg:p-10">
          <div className="grid items-start gap-8 lg:grid-cols-[1.25fr_0.75fr] lg:gap-12">
            {/* Left Column: Full-width Doctor List (Non-selectable) */}
            <div className="w-full">
              <div className="mb-4 flex items-center justify-between gap-2">
                <span className="block text-xs font-bold uppercase tracking-wider text-gray-300">
                  Our Doctors / Specialists
                </span>
                {doctors.length > 0 && (
                  <span className="text-xs text-gray-400">
                    {doctors.length} specialists
                  </span>
                )}
              </div>

              {isLoadingDoctors ? (
                <div className="flex flex-col gap-3">
                  {[1, 2, 3, 4].map((skeleton) => (
                    <div
                      key={skeleton}
                      className="flex w-full items-center gap-4 rounded-2xl border border-white/10 bg-[#0E1F35] p-3.5 animate-pulse"
                    >
                      <div className="h-14 w-14 shrink-0 rounded-xl bg-white/10" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 w-1/2 rounded bg-white/10" />
                        <div className="h-3 w-1/3 rounded bg-white/10" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : doctorsError ? (
                <div className="rounded-2xl border border-red-400/30 bg-red-500/10 p-5 text-sm text-red-200">
                  <p>{doctorsError}</p>
                  <button
                    type="button"
                    onClick={() => loadDoctors()}
                    className="mt-3 rounded-lg border border-red-300/40 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/10 cursor-pointer"
                  >
                    Retry
                  </button>
                </div>
              ) : doctors.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-[#0E1F35] p-6 text-center text-sm text-gray-300">
                  No doctors are currently available for online booking.
                </div>
              ) : (
                <div className="flex w-full flex-col gap-3">
                  {doctors.map((doc) => {
                    const photoSrc = getDoctorPhotoSrc(doc);

                    return (
                      <div
                        key={doc.id}
                        className="flex w-full items-center gap-4 rounded-2xl border border-white/10 bg-[#0E1F35] p-3.5 text-left"
                      >
                        {/* Left: Doctor Photo */}
                        <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#16304F]">
                          {photoSrc ? (
                            <Image
                              src={photoSrc}
                              alt={doc.name}
                              fill
                              unoptimized
                              sizes="56px"
                              className="object-cover object-top"
                            />
                          ) : (
                            <UserRound size={22} className="text-[#CD9E57]" />
                          )}
                        </div>

                        {/* Right: Name + Specialization */}
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-white sm:text-[15px]">
                            {doc.name}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-[#CD9E57]">
                            {doc.specialization || "Specialist Consultant"}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Column: Date Selection & Continue */}
            <div className="flex flex-col gap-4">
              <div className="rounded-2xl border border-white/10 bg-[#10243C] p-6 shadow-lg sm:p-7">
                <label className="mb-3 block text-xs font-bold uppercase tracking-wider text-gray-300">
                  Select Appointment Date
                </label>

                <div className="flex items-center justify-between border-b border-white/10 py-2">
                  <span className="text-[15px] font-bold text-white">
                    {monthNames[currentMonth]} {currentYear}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={prevMonth}
                      disabled={isAtMinMonth}
                      aria-label="Previous month"
                      className="flex h-7 w-7 items-center justify-center rounded-md text-white transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={nextMonth}
                      aria-label="Next month"
                      className="flex h-7 w-7 items-center justify-center rounded-md text-white transition-colors hover:bg-white/10 cursor-pointer"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-gray-400">
                  {dayNames.map((d) => (
                    <div key={d} className="py-1">
                      {d}
                    </div>
                  ))}
                </div>

                <div className="mt-1 grid grid-cols-7 gap-1">
                  {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                    <div key={`empty-${i}`} className="h-8" />
                  ))}

                  {Array.from({ length: daysInMonth }).map((_, i) => {
                    const dayNum = i + 1;
                    const isoDate = toIsoDate(currentYear, currentMonth, dayNum);
                    const dayOfWeek = (firstDayOfWeek + i) % 7;
                    const isPast = isoDate < todayIso;
                    const isClosedDay =
                      workingDays.length > 0 && !workingDays.includes(dayOfWeek);
                    const isDisabled = isPast || isClosedDay;
                    const isSelected = selectedDateIso === isoDate && !isDisabled;

                    return (
                      <button
                        key={isoDate}
                        type="button"
                        disabled={isDisabled}
                        onClick={() => {
                          setSelectedDateIso(isoDate);
                          setValidationError("");
                        }}
                        className={`flex h-8 w-full items-center justify-center rounded-md text-xs font-semibold transition-all ${isDisabled
                            ? "cursor-not-allowed text-gray-600"
                            : isSelected
                              ? "bg-[#CD9E57] font-bold text-[#061627] shadow-sm"
                              : "cursor-pointer text-white hover:bg-white/10"
                          }`}
                      >
                        {dayNum}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 border-t border-white/10 pt-3 text-center text-xs text-gray-300">
                  Selected Date:{" "}
                  <strong className="font-semibold text-white">
                    {selectedDateIso ? formatDisplayDate(selectedDateIso) : "None"}
                  </strong>
                </div>
              </div>

              {validationError && (
                <div className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-200">
                  {validationError}
                </div>
              )}

              <Button
                type="button"
                variant="primary"
                size="normal"
                disabled={!selectedDateIso}
                onClick={handleContinueBooking}
                className="h-12 w-full justify-center text-[14.5px]"
              >
                Book Appointment
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
