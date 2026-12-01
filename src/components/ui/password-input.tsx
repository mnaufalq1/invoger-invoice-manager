"use client";

import * as React from "react";
import { useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";

export interface PasswordInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  showIcon?: boolean;
}

export const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ className = "", showIcon = true, disabled, ...props }, ref) => {
    const [showPassword, setShowPassword] = useState(false);

    return (
      <div className="relative w-full">
        {showIcon && (
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#94a3b8]">
            <Lock className="w-4 h-4" />
          </div>
        )}

        <input
          {...props}
          ref={ref}
          type={showPassword ? "text" : "password"}
          disabled={disabled}
          className={`w-full rounded-lg border border-[#cbd5e1] bg-white text-sm text-[#172033] placeholder-[#94a3b8] outline-none transition focus:border-[#2563eb] focus:ring-4 focus:ring-[#dbeafe] disabled:bg-slate-50 disabled:opacity-60 ${
            showIcon ? "pl-10" : "pl-3.5"
          } pr-11 py-2.5 ${className}`}
        />

        <button
          type="button"
          disabled={disabled}
          onClick={() => setShowPassword(!showPassword)}
          className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#64748b] hover:text-[#172033] focus-visible:outline-2 focus-visible:outline-[#2563eb] rounded-r-lg transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
          aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
        >
          {showPassword ? (
            <EyeOff className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Eye className="w-4 h-4" aria-hidden="true" />
          )}
        </button>
      </div>
    );
  }
);

PasswordInput.displayName = "PasswordInput";
export default PasswordInput;

