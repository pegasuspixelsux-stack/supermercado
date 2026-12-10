import Image from "next/image";

export function About() {
  return (
    <section id="nosotros" aria-labelledby="nosotros-titulo" className="mt-24 md:mt-32 grid grid-cols-1 gap-8 md:mx-auto md:max-w-[1200px] md:grid-cols-2 md:items-center">
      <div className="max-w-prose space-y-3">
        <h2 id="nosotros-titulo" className="text-3xl">Sobre Nosotros</h2>
        <p>Empezamos como un almacén de esquina. Crecimos sin dejar de saludar por el nombre a quien entra.</p>
        <p>Compramos frutas, verduras, huevos y panificados a proveedores de la zona, para que viajen menos y duren más en tu cocina.</p>
        <p>Cada mañana revisamos la góndola de frescos y retiramos todo lo que no compraríamos para nuestra propia casa.</p>
      </div>
      <div className="box relative aspect-[3/2] overflow-hidden rounded-2xl">
        <Image
          src="/backgrounds/mercado.jpg"
          alt="Puesto de frutas y verduras frescas: tomates, morrones, zanahorias y frutas de estación"
          fill
          sizes="(min-width: 768px) 600px, 100vw"
          className="object-cover"
        />
      </div>
    </section>
  );
}
