"use client";

import { useState } from "react";
import { useData } from "@/context/DataContext";
import { money, when } from "@/lib/format";
import { deliveryLabel, itemsTotal, orderTotal } from "@/lib/order";
import { orderStatuses, type Order, type OrderStatus } from "@/lib/types";
import { Drawer } from "@/components/Drawer";
import { PhoneOrder } from "@/components/admin/PhoneOrder";
import { statusTone } from "@/components/StatusBadge";
import { button, TabHeader } from "@/components/admin/ui";

function StatusSelect({ order }: { order: Order }) {
  const { setStatus } = useData();
  return (
    <select
      aria-label={`Estado del pedido ${order.id}`}
      value={order.status}
      onChange={(e) => setStatus(order.id, e.target.value as OrderStatus)}
      className={`min-h-11 rounded-xl px-3 text-sm ${statusTone[order.status]}`}
    >
      {orderStatuses.map((s) => <option key={s}>{s}</option>)}
    </select>
  );
}

export function OrdersTab() {
  const { orders } = useData();
  const [openId, setOpenId] = useState("");
  const [phoneOpen, setPhoneOpen] = useState(false);
  const detail = orders.find((o) => o.id === openId);

  return (
    <section>
      <TabHeader title="Pedidos">
        <button type="button" onClick={() => setPhoneOpen(true)} className={`${button} bg-(--brand-deep) text-white hover:brightness-110`}>Pedido telefónico</button>
      </TabHeader>
      <ul className="grid gap-2 min-[85rem]:grid-cols-2">
        {orders.map((o) => (
          <li key={o.id} data-testid={`order-${o.id}`} className="rounded-2xl box bg-white p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p><span className="font-display text-lg font-medium">{o.id}</span> <span className="text-sm text-muted">{when(o.createdAt)}</span></p>
              <p className="price text-lg">{money(orderTotal(o))}</p>
            </div>
            <p className="">{o.customer} <span className="font-normal text-muted">{o.phone}</span></p>
            {o.wholesale && <p className="text-sm text-secondary">Mayorista: {o.wholesale.name}, {o.wholesale.tierName}{o.channel === "phone" ? ", por teléfono" : ""}</p>}
            <p className="truncate text-sm text-muted">{o.items.map((i) => `${i.quantity} x ${i.name}`).join(", ")}</p>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <StatusSelect order={o} />
              <button type="button" onClick={() => setOpenId(o.id)} className={`${button} box`}>Ver detalle</button>
            </div>
          </li>
        ))}
      </ul>

      <Drawer open={phoneOpen} onClose={() => setPhoneOpen(false)} title="Pedido telefónico">
        {phoneOpen && <PhoneOrder onDone={() => setPhoneOpen(false)} />}
      </Drawer>

      <Drawer open={Boolean(detail)} onClose={() => setOpenId("")} title={`Pedido ${openId}`}>
        {detail && (
          <div className="space-y-4 overflow-y-auto p-5">
            <StatusSelect order={detail} />
            {detail.wholesale && <p className=" text-secondary">Mayorista: {detail.wholesale.name}, {detail.wholesale.tierName}</p>}
            <div>
              <p className="">{detail.customer}</p>
              <p className="text-muted">{detail.phone}</p>
              <p className="text-muted">{detail.address}</p>
              <p className="text-sm text-muted">{when(detail.createdAt)}</p>
            </div>
            <ul className="divide-y divide-line border-y border-line">
              {detail.items.map((i) => (
                <li key={i.id} className="flex justify-between gap-3 py-2">
                  <span>{i.quantity} x {i.name} <span className="text-muted">({i.unit})</span></span>
                  <span className="price shrink-0">{money(i.price * i.quantity)}</span>
                </li>
              ))}
            </ul>
            {detail.notes && <p><span className="">Notas:</span> {detail.notes}</p>}
            <dl className="tabular-nums">
              <div className="price flex justify-between"><dt>Subtotal</dt><dd>{money(itemsTotal(detail.items))}</dd></div>
              {detail.tax ? <div className="price flex justify-between"><dt>IVA ({detail.taxRate}%)</dt><dd>{money(detail.tax)}</dd></div> : null}
              <div className="price flex justify-between"><dt>Envío</dt><dd>{deliveryLabel(detail)}</dd></div>
              <div className="price flex justify-between font-display text-xl font-medium"><dt>Total</dt><dd>{money(orderTotal(detail))}</dd></div>
              {detail.payment && <div className="flex justify-between"><dt>Forma de pago</dt><dd>{detail.payment}</dd></div>}
            </dl>
          </div>
        )}
      </Drawer>
    </section>
  );
}
