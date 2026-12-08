"use client";

import { useState } from "react";
import { UserPlus } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import { digits } from "@/lib/format";
import { roles, type Role } from "@/lib/types";
import { Drawer } from "@/components/Drawer";
import { primaryButton, TabHeader, Toggle } from "@/components/admin/ui";

export function UsersTab() {
  const { users, orders, toggleUser } = useData();
  const { session } = useAuth();
  const [adding, setAdding] = useState(false);

  return (
    <section>
      <TabHeader title="Usuarios">
        <button type="button" onClick={() => setAdding(true)} className={`${primaryButton} flex items-center gap-2`}>
          <UserPlus aria-hidden className="size-4" /> Agregar Usuario
        </button>
      </TabHeader>
      <ul className="space-y-2">
        {users.map((u) => {
          const count = orders.filter((o) => digits(o.phone) === digits(u.phone)).length;
          return (
            <li key={u.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-2xl box bg-white p-4">
              <div className="min-w-0 flex-1 basis-40">
                <p className="">{u.name}</p>
                <p className="text-sm break-all text-muted">{u.phone}{u.email && `, ${u.email}`}</p>
              </div>
              <p className="rounded-2xl bg-surface px-3 py-1 text-sm">{u.role}</p>
              <p className="text-sm tabular-nums">{count} {count === 1 ? "pedido" : "pedidos"}</p>
              {u.id === session?.userId ? (
                <p className="w-[7.5rem] text-sm text-secondary">Tu cuenta</p>
              ) : (
                <Toggle checked={u.active} onChange={() => toggleUser(u.id)} label={`Estado de ${u.name}`} on="Activo" off="Inactivo" />
              )}
            </li>
          );
        })}
      </ul>
      <Drawer open={adding} onClose={() => setAdding(false)} title="Agregar usuario">
        <UserForm onDone={() => setAdding(false)} />
      </Drawer>
    </section>
  );
}

function UserForm({ onDone }: { onDone: () => void }) {
  const { users, addUser } = useData();
  const [form, setForm] = useState({ name: "", phone: "", email: "", role: "Cliente" as Role, pin: "" });
  const [error, setError] = useState("");
  const admin = form.role === "Admin";

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const phone = digits(form.phone);
    if (form.name.trim().length < 2) return setError("Escribí el nombre.");
    if (phone.length < 8) return setError("Ingresá un teléfono de 8 dígitos o más.");
    if (users.some((u) => digits(u.phone) === phone)) return setError("Ya hay un usuario con ese teléfono.");
    if (admin && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return setError("Un Admin necesita un email válido.");
    if (!admin && !/^\d{4}$/.test(form.pin)) return setError("El PIN tiene 4 dígitos.");
    addUser({
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim().toLowerCase() || undefined,
      role: form.role,
      pin: admin ? undefined : form.pin,
      active: true,
    });
    onDone();
  }

  const text = (key: "name" | "phone" | "email" | "pin", label: string, type = "text") => (
    <div>
      <label htmlFor={`user-${key}`} className="mb-1 block">{label}</label>
      <input id={`user-${key}`} type={type} autoComplete="off" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="field" />
    </div>
  );

  return (
    <form noValidate onSubmit={submit} className="space-y-4 overflow-y-auto p-5">
      {text("name", "Nombre")}
      {text("phone", "Teléfono", "tel")}
      <div>
        <label htmlFor="user-role" className="mb-1 block">Rol</label>
        <select id="user-role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Role })} className="field">
          {roles.map((r) => <option key={r}>{r}</option>)}
        </select>
      </div>
      {text("email", admin ? "Email" : "Email (opcional)", "email")}
      {!admin && text("pin", "PIN de 4 dígitos")}
      {error && <p role="alert" className="text-sm font-medium text-danger">{error}</p>}
      <button type="submit" className={`${primaryButton} w-full`}>Guardar usuario</button>
    </form>
  );
}
