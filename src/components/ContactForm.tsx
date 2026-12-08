"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { CircleCheck } from "lucide-react";
import { digits } from "@/lib/format";

type Field = "name" | "contact" | "message";

const fields: { id: Field; label: string; autoComplete?: string }[] = [
  { id: "name", label: "Nombre", autoComplete: "name" },
  { id: "contact", label: "Teléfono o email" },
  { id: "message", label: "Mensaje" },
];

function validate(field: Field, raw: string) {
  const value = raw.trim();
  if (field === "name") return value.length >= 2 ? "" : "Escribí tu nombre.";
  if (field === "message") return value.length >= 10 ? "" : "Contanos un poco más (mínimo 10 caracteres).";
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  const phone = /^[+()\d\s-]+$/.test(value) && digits(value).length >= 8;
  return email || phone ? "" : "Ingresá un teléfono (8 dígitos o más) o un email válido.";
}

const empty: Record<Field, string> = { name: "", contact: "", message: "" };

export function ContactForm() {
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState(empty);
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <motion.div role="status" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center justify-center gap-3 rounded-2xl box bg-white p-8 text-center">
        <CircleCheck aria-hidden className="size-14 text-secondary" />
        <p className="font-display text-xl font-medium">¡Gracias, {values.name.trim()}!</p>
        <p className="text-muted">Completaste el formulario correctamente. Como es una demo, el mensaje no se envía a ningún servidor.</p>
        <button
          type="button"
          onClick={() => {
            setValues(empty);
            setSent(false);
          }}
          className="press min-h-11 rounded-xl border-2 border-ink px-5"
        >
          Escribir otro mensaje
        </button>
      </motion.div>
    );
  }

  return (
    <form
      noValidate
      aria-label="Formulario de contacto"
      onSubmit={(event) => {
        event.preventDefault();
        const next = { name: validate("name", values.name), contact: validate("contact", values.contact), message: validate("message", values.message) };
        setErrors(next);
        const invalid = fields.find((f) => next[f.id]);
        if (invalid) document.getElementById(`contact-${invalid.id}`)?.focus();
        else setSent(true);
      }}
      className="space-y-4 rounded-2xl box bg-white p-5"
    >
      {fields.map(({ id, label, autoComplete }) => {
        const props = {
          id: `contact-${id}`,
          name: id,
          value: values[id],
          autoComplete,
          required: true,
          "aria-invalid": Boolean(errors[id]),
          "aria-describedby": errors[id] ? `contact-${id}-error` : undefined,
          onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
            setValues({ ...values, [id]: e.target.value });
            if (errors[id]) setErrors({ ...errors, [id]: validate(id, e.target.value) });
          },
          className: "field",
        };
        return (
          <div key={id}>
            <label htmlFor={props.id} className="mb-1 block">{label}</label>
            {id === "message" ? <textarea rows={4} {...props} /> : <input {...props} />}
            {errors[id] && <p id={`contact-${id}-error`} className="mt-1 text-sm font-medium text-danger">{errors[id]}</p>}
          </div>
        );
      })}
      <button type="submit" className="press min-h-12 w-full rounded-xl bg-primary text-on-primary hover:bg-primary-hover">Enviar mensaje</button>
    </form>
  );
}
