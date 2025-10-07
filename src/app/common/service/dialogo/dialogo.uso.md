```ts
// Mínimo necesario
this.dipsDialogoService.info('Datos guardados');

// Solo con título personalizado
this.dipsDialogoService.warning('Espacio bajo', { titulo: 'Almacenamiento' });

// Con múltiples líneas y botón personalizado
this.dipsDialogoService.danger(
  'Error de conexión',
  {
    linea2: 'No se pudo guardar el registro',
    linea3: 'Intente más tarde',
    btnAceptar: 'Reintentar',
    titulo: 'Fallo crítico'
  }
);

// Confirmación simple
this.dipsDialogoService.confirm('¿Eliminar?').subscribe(res => {
  if (res) { /* aceptó */ }
});

// Confirmación con personalización
this.dipsDialogoService.confirm('¿Está seguro?', {
  titulo: 'Confirmar acción',
  btnAceptar: 'Sí, eliminar',
  btnCancela: 'Cancelar'
});
```