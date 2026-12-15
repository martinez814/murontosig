# Manual de uso — WebGIS 3D CIDE-MÜRÖNTÖ

## 1. Propósito

La aplicación permite explorar los modelos 3D de fachada e interior del edificio CIDE-MÜRÖNTÖ / Torre Humboldt y localizar puntos de interés como puestos, salas y equipos. El acceso de visitante es de solo lectura; las herramientas de edición se muestran al iniciar sesión como administrador.

## 2. Ingresar al sistema

Al abrir la página aparece la pantalla de acceso:

- **Entrar como Visitante:** abre el mapa en modo de consulta. No requiere contraseña.
- **Administrador:** introduce el correo y la contraseña de la cuenta configurada en Firebase Authentication y pulsa **Acceder**.
- **Cambiar Rol:** cierra la sesión actual y vuelve a la pantalla de acceso.

Si no aparece el formulario de administrador o el inicio de sesión falla, el servicio de Firebase puede no estar configurado o disponible. No compartas la contraseña por chat ni la guardes en documentos del proyecto.

## 3. Moverse por el mapa

- Arrastra el mapa para desplazarte.
- Usa la rueda del ratón, los botones `+`/`−` o el gesto de pellizcar en teléfono para acercar o alejar.
- Usa los controles de navegación de Mapbox para cambiar la orientación o entrar en pantalla completa.
- La cámara inicia mirando aproximadamente hacia el sur-sureste. En teléfonos usa un encuadre más amplio.
- **Vista 3D** vuelve a la perspectiva oblicua del edificio.
- **Planta 2D** coloca la cámara desde arriba, con el norte arriba.
- El panel principal y el panel **Capas del Mapa** se pueden minimizar tocando o haciendo clic en su encabezado. En móvil, el panel de capas se oculta mientras el panel principal está expandido.

## 4. Recorrido guiado a la oficina

La ventana permanece oculta al abrir la página. En **Recorrido Guiado**, elige uno de estos destinos; se abrirá el reproductor compacto debajo de **Capas del Mapa**:

- **Hasta la recepción de MÜRÖNTÖ:** ruta de 15 pasos por vigilancia, las escaleras y los pasillos de mezzanina.
- **Hasta la entrada de MÜRÖNTÖ:** ruta alternativa de 10 pasos, por las escaleras y dos pasillos de mezzanina.
- **Hasta la oficina principal de MÜRÖNTÖ:** ruta de 11 pasos que continúa desde la entrada por los pasillos, vigilancia, el ascensor y el piso 2.
- **Desde el estacionamiento hasta recepción:** ruta de 10 pasos por la entrada del estacionamiento, cuatro tramos de escaleras y tres pasillos.
- El recorrido comienza automáticamente en la ventana pequeña. Puedes dejarlo ahí o pulsar **Ampliar** para verlo a pantalla completa. **Volver** regresa al panel compacto y conserva el paso actual.
- **Ocultar** quita el panel compacto. Para iniciar otra ruta, elige el destino correspondiente en **Recorrido Guiado**.
- La secuencia se reproduce automáticamente; usa **Pausar** y **Reproducir** para controlarla.
- Usa **Anterior**, **Siguiente** o la barra de avance para cambiar de paso.
- También puedes usar las flechas del teclado. Pulsa **Volver** o `Esc` para regresar al panel derecho.

## 5. Buscar espacios y cambiar de piso

1. Escribe un nombre, puesto, sala o equipo en el buscador.
2. Selecciona una sugerencia para centrar el mapa en el resultado. La aplicación marca temporalmente la ubicación y abre la ficha del punto si existe.
3. Usa **Todos**, **PB** o **Mezzanina** para filtrar los puntos por nivel.

Los marcadores de puestos, salas y equipos empiezan ocultos para despejar la vista. Aun así, se pueden localizar con el buscador.

## 6. Capas visibles

En **Capas Visibles** puedes activar o desactivar:

- **Fachada Exterior** y **Estructura Interior:** modelos 3D independientes del edificio.
- **Puestos de Trabajo**, **Salas y Zonas Comunes**, **Equipos y Servicios:** marcadores de puntos, ocultos al iniciar.

**Edificios del Entorno 3D** se activa o desactiva en **Capas base**, debajo de los estilos del mapa. Los cambios de estilo no cambian su preferencia. Las casillas de puestos, salas y equipos controlan sus marcadores 3D.

## 7. Transparencia de la fachada

En **Visualización 3D (Rayos X)**:

- Activa **Rayos X (Transparencia por Zoom)** para que la fachada se vuelva más transparente al acercar el zoom.
- Desactívalo y mueve **Opacidad Fachada Exterior** para establecer manualmente la transparencia. Al mover el control, el modo automático se desactiva.

## 8. Estilo del mapa

Abre **Capas del Mapa** y selecciona **Claro**, **Oscuro**, **Calles** o **Relieve**. La selección queda guardada en el navegador para la próxima visita.

## 9. Consultar un punto y su fotografía

Selecciona un marcador o un resultado del buscador para abrir su ficha. La ficha puede mostrar nombre, categoría, piso, detalle y, si tiene una fotografía vinculada, el botón **Ver Fotografía**.

En el visor fotográfico:

- Usa `+` y `−` o la rueda del ratón para acercar y alejar.
- Arrastra la imagen ampliada para recorrerla.
- Haz doble clic sobre la imagen para ampliar o restablecer la vista.
- Pulsa **Ajustar** para volver al tamaño inicial y **Cerrar** o `Esc` para salir.

## 10. Herramientas de administrador

Las herramientas aparecen después de autenticar una cuenta de administrador.

### Crear un punto

1. Pulsa **Insertar Nuevo Punto**.
2. Haz clic en la ubicación del edificio. Puedes cancelar el modo desde el banner.
3. Completa el nombre, piso, categoría, altura, icono y detalle.
4. Si corresponde, vincula una fotografía disponible en la lista.
5. Pulsa **Guardar Punto**.

La lista incluye **Oficina con puestos de trabajo** y **Oficina con pasillo central**. Son imágenes fijas (no panorámicas 360) que se abren en el visor fotográfico del punto.

Alturas rápidas disponibles: suelo (`0.0 m`), mesa PB (`0.8 m`) y piso mezzanina (`3.6 m`). La altura también se puede escribir o ajustar con el control.

### Editar, mover o eliminar

Abre la ficha del punto y usa **Editar**, **Mover** o **Borrar**. Para moverlo, selecciona **Mover** y haz clic en la nueva ubicación. El borrado pide confirmación.

### Calibrar los modelos

1. En **Posición de Estructuras 3D**, selecciona **Fachada** o **Interior**.
2. Ajusta rotación, inclinación, desplazamiento X/Y, escala o elevación.
3. Los cambios se aplican en pantalla y se guardan automáticamente en el almacenamiento local del navegador.
4. Pulsa **Guardar Calibración (Nube)** para sincronizar la configuración con Firestore.
5. **Restablecer Posición Guardada** vuelve a la base guardada localmente; si no existe, usa los valores iniciales del proyecto.

La calibración de fachada e interior es independiente. Si una nueva versión de un modelo no coincide con su posición, ajusta sus controles y guarda la calibración.

## 11. Guardado y disponibilidad

- Los puntos se mantienen en el almacenamiento local del navegador y se sincronizan con Firestore cuando Firebase está disponible y los permisos lo permiten.
- La calibración se guarda localmente y se puede guardar también en Firestore.
- Si se borran los datos del navegador, se pierde el almacenamiento local. Para datos compartidos, confirma que la sincronización con Firestore terminó sin errores.
- El mapa, las librerías externas y la sincronización en nube requieren conexión a Internet.

