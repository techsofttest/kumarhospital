"use client";

import React, { useState } from "react";
import {
  DEFAULT_COUNTRY_CODE,
  SUPPORTED_COUNTRY_CODES,
  formatFullPhoneNumber,
  sanitizeNationalDigits,
  splitPhoneNumber,
  validatePhoneValue,
  type CountryCodeOption,
} from "@/lib/phone";

export interface MobileNumberInputProps {
  value: string;
  onChange: (fullNumber: string) => void;
  countryCode?: string;
  onCountryCodeChange?: (code: string) => void;
  countryCodes?: CountryCodeOption[];
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  placeholder?: string;
  label?: string;
  id?: string;
  name?: string;
  className?: string;
  error?: string | null;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
}

export function MobileNumberInput({
  value,
  onChange,
  countryCode: controlledCountryCode,
  onCountryCodeChange,
  countryCodes = SUPPORTED_COUNTRY_CODES,
  required = false,
  disabled = false,
  readOnly = false,
  placeholder = "Enter mobile number",
  label = "Mobile number",
  id,
  name,
  className = "",
  error: externalError,
  onKeyDown,
}: MobileNumberInputProps) {
  const [touched, setTouched] = useState(false);

  const parsed = splitPhoneNumber(
    value,
    controlledCountryCode || DEFAULT_COUNTRY_CODE
  );
  const activeCountryCode = controlledCountryCode || parsed.countryCode;
  const nationalDigits = parsed.nationalNumber;

  const internalError = touched
    ? validatePhoneValue(value, { required, label })
    : null;
  const displayedError = externalError || internalError;

  const handleDigitsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = sanitizeNationalDigits(e.target.value);
    onChange(formatFullPhoneNumber(activeCountryCode, digitsOnly));
  };

  const handleCountryChange = (nextCode: string) => {
    onCountryCodeChange?.(nextCode);
    if (nationalDigits) {
      onChange(formatFullPhoneNumber(nextCode, nationalDigits));
    }
  };

  const hasMultipleCodes = countryCodes.length > 1 && Boolean(onCountryCodeChange);

  return (
    <div className={className}>
      <div
        className={`flex items-stretch overflow-hidden rounded-xl border transition ${
          readOnly ? "bg-gray-100" : "bg-white"
        } ${
          displayedError
            ? "border-red-400 focus-within:border-red-500 focus-within:ring-2 focus-within:ring-red-200"
            : "border-gray-300 focus-within:border-[#CD9E57] focus-within:ring-2 focus-within:ring-[#CD9E57]/20"
        } ${disabled ? "opacity-60" : ""}`}
      >
        {hasMultipleCodes ? (
          <select
            aria-label="Country code"
            value={activeCountryCode}
            disabled={disabled || readOnly}
            onChange={(e) => handleCountryChange(e.target.value)}
            className="border-r border-gray-300 bg-[#F4F5F7] px-3 text-sm font-semibold text-[#061627] focus:outline-none"
          >
            {countryCodes.map((cc) => (
              <option key={cc.code} value={cc.code}>
                {cc.code}
              </option>
            ))}
          </select>
        ) : (
          <span
            aria-hidden="true"
            className="inline-flex items-center border-r border-gray-300 bg-[#F4F5F7] px-3.5 text-sm font-semibold text-[#061627] select-none"
          >
            {activeCountryCode}
          </span>
        )}

        <input
          id={id}
          name={name}
          type="tel"
          inputMode="numeric"
          pattern="[0-9]*"
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          value={nationalDigits}
          onChange={handleDigitsChange}
          onBlur={() => setTouched(true)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          className="w-full bg-transparent px-4 py-3 text-sm text-[#061627] outline-none placeholder:text-gray-400"
        />
      </div>

      {displayedError && (
        <p className="mt-1.5 text-xs font-medium text-red-600">
          {displayedError}
        </p>
      )}
    </div>
  );
}
