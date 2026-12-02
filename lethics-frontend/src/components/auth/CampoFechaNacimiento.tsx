"use client";

import React, { useRef } from "react";
import { FieldErrors, UseFormRegister, UseFormSetValue } from "react-hook-form";
import { ChevronDown } from "lucide-react";
import { RegistroCompletoFormData } from "@/lib/validations";

type CampoParteFecha = "diaNacimiento" | "mesNacimiento" | "anioNacimiento";

const MESES_NACIMIENTO = [
  { valor: "01", nombre: "Enero" },
  { valor: "02", nombre: "Febrero" },
  { valor: "03", nombre: "Marzo" },
  { valor: "04", nombre: "Abril" },
  { valor: "05", nombre: "Mayo" },
  { valor: "06", nombre: "Junio" },
  { valor: "07", nombre: "Julio" },
  { valor: "08", nombre: "Agosto" },
  { valor: "09", nombre: "Septiembre" },
  { valor: "10", nombre: "Octubre" },
  { valor: "11", nombre: "Noviembre" },
  { valor: "12", nombre: "Diciembre" }
] as const;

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
  const mesSelectRef = useRef<HTMLSelectElement | null>(null);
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
    siguienteRef?: React.RefObject<HTMLInputElement | HTMLSelectElement | null>
  ) => {
    const soloDigitos = valorBruto.replace(/\D/g, "").slice(0, maxLen);
    setValue(campo, soloDigitos, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: tieneError
    });

    if (soloDigitos.length === maxLen && siguienteRef?.current) {
      siguienteRef.current.focus();
      if ("select" in siguienteRef.current && typeof siguienteRef.current.select === "function") {
        siguienteRef.current.select();
      }
    }
  };

  const manejarBlurConCero = (campo: "diaNacimiento", valor: string) => {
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
    anteriorRef?: React.RefObject<HTMLInputElement | HTMLSelectElement | null>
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
      <div className="grid grid-cols-[0.75fr_auto_1.5fr_auto_1fr] items-center gap-2">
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
          onChange={(e) => manejarCambioNumerico("diaNacimiento", e.target.value, 2, mesSelectRef)}
          onBlur={(e) => {
            diaReg.onBlur(e);
            manejarBlurConCero("diaNacimiento", e.target.value);
          }}
          onPaste={manejarPegadoFecha}
        />

        <span aria-hidden="true" className="type-body font-semibold text-[#595959] select-none">
          /
        </span>

        <div className="relative">
          <select
            id="reg-fecha-mes"
            autoComplete="bday-month"
            aria-label="Mes de nacimiento"
            aria-invalid={Boolean(errors.mesNacimiento)}
            aria-describedby={tieneError ? errorId : undefined}
            disabled={disabled}
            defaultValue=""
            className={`type-body min-h-[50px] w-full appearance-none rounded-full border bg-white pl-4 pr-9 text-[#1E1E1E] has-[option:checked[value=""]]:text-[#595959] focus:outline-none focus:ring-2 focus:ring-[#3E4B8F]/30 disabled:opacity-60 cursor-pointer ${
              errors.mesNacimiento ? "border-[#C83E00]" : "border-[#767676]"
            }`}
            {...mesReg}
            ref={(el) => {
              mesReg.ref(el);
              mesSelectRef.current = el;
            }}
            onChange={(e) => {
              setValue("mesNacimiento", e.target.value, {
                shouldDirty: true,
                shouldTouch: true,
                shouldValidate: tieneError
              });
            }}
          >
            <option value="">Mes</option>
            {MESES_NACIMIENTO.map((mes) => (
              <option key={mes.valor} value={mes.valor} className="text-[#1E1E1E]">
                {mes.nombre}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#595959]"
            aria-hidden="true"
          />
        </div>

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
          onKeyDown={(e) => manejarKeyDownRetroceso(e, mesSelectRef)}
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
