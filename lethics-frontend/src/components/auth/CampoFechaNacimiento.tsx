"use client";

import React, { useRef } from "react";
import { FieldErrors, UseFormRegister, UseFormSetValue } from "react-hook-form";
import { RegistroCompletoFormData } from "@/lib/validations";

type CampoParteFecha = "diaNacimiento" | "mesNacimiento" | "anioNacimiento";

interface CampoFechaNacimientoProps {
  register: UseFormRegister<RegistroCompletoFormData>;
  setValue: UseFormSetValue<RegistroCompletoFormData>;
  errors: FieldErrors<RegistroCompletoFormData>;
  disabled?: boolean;
}

export function CampoFechaNacimiento({
  register,
  setValue,
  errors,
  disabled = false
}: CampoFechaNacimientoProps) {
  const diaInputRef = useRef<HTMLInputElement | null>(null);
  const mesInputRef = useRef<HTMLInputElement | null>(null);
  const anioInputRef = useRef<HTMLInputElement | null>(null);

  const errorFecha =
    errors.diaNacimiento?.message ||
    errors.mesNacimiento?.message ||
    errors.anioNacimiento?.message;

  const tieneError = Boolean(errorFecha);
  const errorId = "reg-fecha-error";

  const manejarCambioNumerico = (
    campo: CampoParteFecha,
    valorBruto: string,
    maxLen: number,
    siguienteRef?: React.RefObject<HTMLInputElement | null>
  ) => {
    const soloDigitos = valorBruto.replace(/\D/g, "").slice(0, maxLen);
    setValue(campo, soloDigitos, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: tieneError
    });

    if (soloDigitos.length === maxLen && siguienteRef?.current) {
      siguienteRef.current.focus();
      siguienteRef.current.select();
    }
  };

  const manejarBlurConCero = (campo: "diaNacimiento" | "mesNacimiento", valor: string) => {
    const limpio = valor.replace(/\D/g, "");
    if (limpio.length === 1 && limpio !== "0") {
      setValue(campo, limpio.padStart(2, "0"), {
        shouldDirty: true,
        shouldTouch: true,
        shouldValidate: tieneError
      });
    }
  };

  const manejarKeyDownRetroceso = (
    e: React.KeyboardEvent<HTMLInputElement>,
    anteriorRef?: React.RefObject<HTMLInputElement | null>
  ) => {
    if (e.key === "Backspace" && e.currentTarget.value === "" && anteriorRef?.current) {
      anteriorRef.current.focus();
    }
  };

  const manejarPegadoFecha = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const texto = e.clipboardData.getData("text").trim();
    const matchSeparado = texto.match(/^(\d{1,2})\s*[/\-.\s]\s*(\d{1,2})\s*[/\-.\s]\s*(\d{4})$/);
    const matchCompacto = texto.match(/^(\d{2})(\d{2})(\d{4})$/);
    const match = matchSeparado || matchCompacto;

    if (!match) return;

    e.preventDefault();
    const [, d, m, a] = match;
    setValue("diaNacimiento", d.padStart(2, "0"), {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: tieneError
    });
    setValue("mesNacimiento", m.padStart(2, "0"), {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: tieneError
    });
    setValue("anioNacimiento", a, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true
    });
    anioInputRef.current?.focus();
  };

  const diaReg = register("diaNacimiento");
  const mesReg = register("mesNacimiento");
  const anioReg = register("anioNacimiento");

  const claseBaseInput =
    "type-body min-h-[50px] w-full rounded-full border bg-white px-3 text-center text-[#1E1E1E] placeholder:text-[#595959] focus:outline-none focus:ring-2 focus:ring-[#3E4B8F]/30 disabled:opacity-60";

  return (
    <fieldset className="space-y-1 border-0 p-0 m-0">
      <legend className="type-label block text-[#1E1E1E] mb-1">Fecha de nacimiento</legend>
      <div className="grid grid-cols-[1fr_auto_1fr_auto_1.45fr] items-center gap-2">
        <input
          id="reg-fecha-dia"
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={2}
          autoComplete="bday-day"
          placeholder="DD"
          aria-label="Día de nacimiento"
          aria-invalid={Boolean(errors.diaNacimiento)}
          aria-describedby={tieneError ? errorId : undefined}
          disabled={disabled}
          className={`${claseBaseInput} ${
            errors.diaNacimiento ? "border-[#C83E00]" : "border-[#767676]"
          }`}
          {...diaReg}
          ref={(el) => {
            diaReg.ref(el);
            diaInputRef.current = el;
          }}
          onChange={(e) => manejarCambioNumerico("diaNacimiento", e.target.value, 2, mesInputRef)}
          onBlur={(e) => {
            diaReg.onBlur(e);
            manejarBlurConCero("diaNacimiento", e.target.value);
          }}
          onPaste={manejarPegadoFecha}
        />

        <span aria-hidden="true" className="type-body font-semibold text-[#595959] select-none">
          /
        </span>

        <input
          id="reg-fecha-mes"
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={2}
          autoComplete="bday-month"
          placeholder="MM"
          aria-label="Mes de nacimiento"
          aria-invalid={Boolean(errors.mesNacimiento)}
          aria-describedby={tieneError ? errorId : undefined}
          disabled={disabled}
          className={`${claseBaseInput} ${
            errors.mesNacimiento ? "border-[#C83E00]" : "border-[#767676]"
          }`}
          {...mesReg}
          ref={(el) => {
            mesReg.ref(el);
            mesInputRef.current = el;
          }}
          onChange={(e) => manejarCambioNumerico("mesNacimiento", e.target.value, 2, anioInputRef)}
          onBlur={(e) => {
            mesReg.onBlur(e);
            manejarBlurConCero("mesNacimiento", e.target.value);
          }}
          onKeyDown={(e) => manejarKeyDownRetroceso(e, diaInputRef)}
          onPaste={manejarPegadoFecha}
        />

        <span aria-hidden="true" className="type-body font-semibold text-[#595959] select-none">
          /
        </span>

        <input
          id="reg-fecha-anio"
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={4}
          autoComplete="bday-year"
          placeholder="AAAA"
          aria-label="Año de nacimiento"
          aria-invalid={Boolean(errors.anioNacimiento)}
          aria-describedby={tieneError ? errorId : undefined}
          disabled={disabled}
          className={`${claseBaseInput} ${
            errors.anioNacimiento ? "border-[#C83E00]" : "border-[#767676]"
          }`}
          {...anioReg}
          ref={(el) => {
            anioReg.ref(el);
            anioInputRef.current = el;
          }}
          onChange={(e) => manejarCambioNumerico("anioNacimiento", e.target.value, 4)}
          onKeyDown={(e) => manejarKeyDownRetroceso(e, mesInputRef)}
          onPaste={manejarPegadoFecha}
        />
      </div>

      {errorFecha && (
        <p id={errorId} role="alert" className="type-small pl-4 font-medium text-[#C83E00]">
          {errorFecha}
        </p>
      )}
    </fieldset>
  );
}
