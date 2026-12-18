# GasBuddy

Precios de combustible por gasolinera en EE. UU. y Canadá con GasBuddy

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **GasBuddy** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor: la integración aparece en la lista.

## Configuración

La integración lee el sitio público de GasBuddy (nube, sin cuenta ni clave de API). Solo funciona para gasolineras de **Estados Unidos** y **Canadá**.

- **Identificadores de gasolineras**: los identificadores de GasBuddy de las gasolineras a seguir, separados por comas (10 como máximo). Para encontrar uno, escriba un código postal o una ciudad en la acción **Buscar gasolineras**: los identificadores aparecen bajo el botón. También es el número al final de la dirección de una gasolinera en gasbuddy.com.
- **Intervalo de actualización**: cada cuánto se leen los precios, en segundos (15 minutos como mínimo).

El botón **Actualizar precios ahora** lee todas las gasolineras de inmediato.

## Uso

Abra la pestaña **Descubrimiento** y añada las gasolineras: cada una se convierte en un dispositivo con cuatro precios de solo lectura (normal, intermedia, premium, diésel). Un combustible que la gasolinera no vende queda vacío. Los precios están en dólares (USD o CAD), por galón estadounidense en EE. UU. y por litro en Canadá, y se conserva su historial.

## Escenas y paneles

- **Disparador** _Precio del combustible modificado_: se emite cuando un precio difiere de la lectura anterior. Filtre por gasolinera y combustible; la escena recibe el nombre de la gasolinera, el combustible, el precio nuevo y el anterior.
- **Acción** _Actualizar precios de combustible_: lee todas las gasolineras ahora (devuelve el número actualizado).
- **Acción** _Encontrar la gasolinera más barata_: para un combustible, indica si se encontró una gasolinera, su nombre y su precio.
- **Widget** _Precios de combustible_: las gasolineras seguidas para un combustible (se elige en los ajustes del widget), de la más barata a la más cara, con un botón de actualización.

La acción de actualización y el botón del widget no emiten _Precio del combustible modificado_: solo lo hace la lectura periódica.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad de Gladys](https://community.gladysassistant.com) o abra una incidencia en el [repositorio de GitHub](https://github.com/gboulvin/gladys-gasbuddy/issues). GasBuddy no tiene API pública: si el sitio cambia, la lectura puede detenerse hasta que se actualice la integración.
