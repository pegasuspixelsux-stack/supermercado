const metrics = [
  { value: "18 años", label: "atendiendo al barrio" },
  { value: "35", label: "productores locales" },
  { value: "En el día", label: "entregas pidiendo antes de las 15:00" },
];

export function About() {
  return (
    <section id="nosotros" aria-labelledby="nosotros-titulo" className="mt-16 grid grid-cols-1 gap-8 md:mx-auto md:max-w-[1200px] md:grid-cols-2 md:items-center">
      <div className="max-w-prose space-y-3">
        <h2 id="nosotros-titulo" className="text-3xl">Sobre Nosotros</h2>
        <p>Empezamos como un almacén de esquina. Crecimos sin dejar de saludar por el nombre a quien entra.</p>
        <p>Compramos frutas, verduras, huevos y panificados a proveedores de la zona, para que viajen menos y duren más en tu cocina.</p>
        <p>Cada mañana revisamos la góndola de frescos y retiramos todo lo que no compraríamos para nuestra propia casa.</p>
      </div>
      <div className="rounded-2xl box bg-surface p-6">
        <h3 className="text-lg">Nuestro local en números</h3>
        <dl className="mt-2 divide-y divide-line">
          {metrics.map((m) => (
            <div key={m.label} className="flex flex-col-reverse py-4">
              <dt className="text-muted">{m.label}</dt>
              <dd className="price text-4xl text-secondary">{m.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
