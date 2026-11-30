# Producto: Toluca Altas Montañas

## Qué es
Sitio de una academia de fútbol filial de Club Toluca en la región Altas Montañas (Veracruz). Tiene dos superficies:

1. **Landing pública** (modo Persuade). Presenta la academia, muestra categorías y horarios por sede y recibe el registro de jugadores.
2. **Panel admin** (modo Operate). Un administrador revisa registros, los filtra, exporta CSV y gestiona sedes, categorías y horarios.

## Mecanismo
El padre o tutor escribe la fecha de nacimiento del niño y el sitio lo ubica solo en su categoría. La academia confirma por WhatsApp.

## Audiencia y escena de uso
- **Padres y tutores**, desde el celular, con datos móviles, muchas veces al aire libre y con luz fuerte. Quieren saber qué día, dónde y a qué hora entrena su hijo, y apuntarlo en menos de un minuto.
- **Administrador de la academia**, en laptop o celular, entre entrenamientos. Quiere ver quién se registró, llamarle por WhatsApp y exportar la lista.

## Contenido que se conserva
Textos de misión, visión, valores e historia. Sedes: las que estén en la base de datos (hoy Río Blanco, Jalapilla y Acultzingo); ningún texto debe nombrarlas a mano. Rango de 4 a 17 años. Datos de contacto del pie. Datos en Supabase (`venues`, `categories`, `schedules`, `player_registrations`).

## Qué debe demostrar la landing
Que es una academia seria y cercana, y que registrarse es fácil.

## Idioma y tono
Español de México. Directo, cálido, sin tecnicismos. Los botones nombran la acción ("Registrar jugador", "Copiar teléfono").

## Restricciones
Next.js 15 (App Router), Tailwind 3, Supabase. Las imágenes viven en `public/img`. La identidad de Club Toluca (escudo, rojo) se respeta.
