// editar-nodo.service.ts
// import { Injectable } from '@angular/core';
// import { estructuraConfiguracion } from '@serv/pdf-crear/models/json-default.model'
// import { NodoArbol, RamaColumna, RamaElemento, TroncoGeneral, TroncoTabla, TipoElemento, TipoTronco, NodoBase } from '@serv/pdf-crear/models/json-estructura.model'

// @Injectable({
//   providedIn: 'root'
// })
// export class EditarNodoService {
//   // Mantener una copia editable de la estructura
//   private estructura: typeof estructuraConfiguracion = JSON.parse(JSON.stringify(estructuraConfiguracion));

//   // --- Funciones de verificación de tipo (type guards) ---
//   // private isTroncoGeneral(trunk: TroncoGeneral | TroncoTabla): trunk is TroncoGeneral {
//   //   return trunk.tipo === 'general';
//   // }

//   // private isTroncoTabla(trunk: TroncoGeneral | TroncoTabla): trunk is TroncoTabla {
//   //   return trunk.tipo === 'tabla';
//   // }

//   /**
//    * Inicializa la estructura con una nueva configuración.
//    * @param nuevaEstructura La nueva estructura para reemplazar la actual.
//    */
//   // inicializarEstructura(nuevaEstructura: typeof estructuraConfiguracion): void {
//   //   this.estructura = JSON.parse(JSON.stringify(nuevaEstructura)); // Copia profunda
//   //   console.log('Estructura inicializada con nueva configuración:', this.estructura);
//   // }

//   /**
//    * Limpia la estructura actual y la restablece a la configuración estándar.
//    */
// /*   limpiarEstructura(): void {
//     this.estructura = JSON.parse(JSON.stringify(estructuraConfiguracion));
//     console.log('Estructura limpiada y restablecida a la configuración estándar:', this.estructura);
//   } */

//   /**
//    * Obtiene un nodo por su ID y devuelve una copia de sus datos para la forma.
//    * @param id El ID del nodo a obtener.
//    * @returns Un objeto con los datos del nodo o undefined si no se encuentra.
//    */
//   // obtenerNodoPorId(id: string): any | undefined {
//   //   const nodo = this.encontrarNodoInterno(id);
//   //   if (nodo) {
//   //     // Devolver una copia profunda para evitar mutaciones accidentales desde fuera
//   //     return JSON.parse(JSON.stringify(nodo.nodo));
//   //   }
//   //   return undefined;
//   // }

//   /**
//    * Actualiza un nodo existente con nuevos datos.
//    * @param id El ID del nodo a actualizar.
//    * @param nuevosDatos Los nuevos datos para el nodo.
//    */
//   // actualizarNodo(id: string, nuevosDatos: any): void {
//   //   const referencia = this.encontrarNodoInterno(id);
//   //   if (referencia) {
//   //     // Asegurarse de mantener el ID original
//   //     nuevosDatos.id = id;
//   //     Object.assign(referencia.nodo, nuevosDatos);
//   //     console.log(`Nodo con ID ${id} actualizado.`);
//   //   } else {
//   //     console.warn(`No se pudo actualizar. Nodo con ID ${id} no encontrado.`);
//   //   }
//   // }

//   /**
//    * Elimina un nodo por su ID.
//    * @param id El ID del nodo a eliminar.
//    */
//   eliminarNodo(id: string): void {
//     const referencia = this.encontrarNodoInterno(id);
//     if (referencia) {
//       if (referencia.tipo === 'general_tronco' || referencia.tipo === 'tabla_tronco') {
//         // No se pueden eliminar los troncos principales según tus especificaciones
//         console.warn(`No se puede eliminar el tronco principal con ID ${id}.`);
//         return;
//       }

//       if (referencia.padreArray) {
//         // Si está en un array, filtrar para removerlo
//         const index = referencia.padreArray.findIndex((item: any) => item.id === id);
//         if (index !== -1) {
//           referencia.padreArray.splice(index, 1);
//           console.log(`Nodo con ID ${id} eliminado.`);
//         }
//       } else if (referencia.padreObjeto && referencia.clave) {
//         // Si es una propiedad directa de un objeto, eliminar la propiedad
//         delete (referencia.padreObjeto as any)[referencia.clave];
//         console.log(`Nodo con ID ${id} eliminado.`);
//       }
//     } else {
//       console.warn(`No se pudo eliminar. Nodo con ID ${id} no encontrado.`);
//     }
//   }

//   /**
//    * Crea un nuevo nodo de un tipo específico y lo inserta en la estructura.
//    * @param tipoPadre Nodo al que se agregará el nuevo elemento. Puede ser 'general', 'tabla', o el id de una columna.
//    * @param tipoElemento El tipo de elemento a crear (si aplica).
//    * @returns El ID del nodo recién creado.
//    */
//   crearNodo(tipoPadre: string, tipoElemento?: TipoElemento): string {
//     // Generar ID basado en tipo y número aleatorio
//     const id = this.generarIdUnico(tipoElemento || 'nodo'); // 'nodo' como fallback para columnas

//     let nuevoNodo: any;

//     // Determinar el tipo de nodo padre para insertar correctamente
//     // Acceder a los troncos usando la clave
//     const troncoGeneral = this.estructura.general;
//     const troncoTabla = this.estructura.tabla;

//     if (tipoPadre === 'general') {
//       // Asumiendo que se quiere agregar un elemento al tronco general
//       // Verificar que troncoGeneral es efectivamente TroncoGeneral
//       if (this.isTroncoGeneral(troncoGeneral)) {
//         if (!troncoGeneral.elementos) troncoGeneral.elementos = [];
//         nuevoNodo = this.crearNodoPorTipo(id, 'elemento', tipoElemento);
//         troncoGeneral.elementos.push(nuevoNodo);
//       } else {
//         console.error("Error interno: 'general' no es un TroncoGeneral.");
//         return ''; // o lanzar un error
//       }
//     } else if (tipoPadre === 'tabla') {
//       // Asumiendo que se quiere agregar una columna a la tabla
//       // Verificar que troncoTabla es efectivamente TroncoTabla
//       if (this.isTroncoTabla(troncoTabla)) {
//         nuevoNodo = this.crearNodoPorTipo(id, 'columna');
//         // Calcular orden y x basados en columnas existentes
//         const orden = troncoTabla.columnas.length;
//         nuevoNodo.orden = orden;
//         // x aproximada, deberías ajustar según ancho de columnas anteriores
//         nuevoNodo.x = troncoTabla.columnas.reduce((acc, col) => acc + col.ancho, 0);
//         troncoTabla.columnas.push(nuevoNodo);
//       } else {
//         console.error("Error interno: 'tabla' no es un TroncoTabla.");
//         return ''; // o lanzar un error
//       }
//     } else {
//       // Buscar si tipoPadre es el ID de una columna existente para agregar un elemento a su array
//       const columnaPadre = this.encontrarNodoInterno(tipoPadre);
//       if (columnaPadre && columnaPadre.tipo === 'columna') {
//         if (!columnaPadre.nodo.elemento) columnaPadre.nodo.elemento = [];
//         nuevoNodo = this.crearNodoPorTipo(id, 'elemento', tipoElemento);
//         columnaPadre.nodo.elemento.push(nuevoNodo);
//       } else {
//         console.warn(`No se pudo crear nodo. Padre con ID ${tipoPadre} no encontrado o no es una columna.`);
//         return ''; // o lanzar un error
//       }
//     }

//     console.log(`Nuevo nodo creado con ID ${id}.`);
//     return id;
//   }

//   // --- Funciones auxiliares ---

//   /**
//    * Genera un ID único basado en el tipo y un número aleatorio.
//    * @param tipo El tipo de nodo (e.g., 'texto', 'numero', 'columna').
//    * @returns Un string de ID único.
//    */
//   private generarIdUnico(tipo: string): string {
//     const numeroAleatorio = Math.floor(Math.random() * 1000000); // Número aleatorio entre 0 y 999999
//     return `${tipo}_${numeroAleatorio}`;
//   }

//   /**
//    * Busca un nodo y devuelve una referencia a él junto con su contexto (padre, array, etc.).
//    * @param id El ID del nodo a buscar.
//    * @returns Un objeto con referencias al nodo, su padre, etc., o null si no se encuentra.
//    */
//   private encontrarNodoInterno(id: string): { nodo: any; tipo: string; padreArray?: any[]; padreObjeto?: any; clave?: string } | null {
//     const estructura = this.estructura;

//     // Buscar en troncos
//     for (const key in estructura) {
//       const tronco = estructura[key as keyof typeof estructura]; // Usar keyof
//       if (tronco.id === id) {
//         return { nodo: tronco, tipo: `${key}_tronco`, padreObjeto: estructura, clave: key };
//       }

//       // Buscar en elementos de 'general'
//       if (this.isTroncoGeneral(tronco) && tronco.elementos) { // Usar type guard
//         const index = tronco.elementos.findIndex(elem => elem.id === id);
//         if (index !== -1) {
//           return { nodo: tronco.elementos[index], tipo: 'elemento', padreArray: tronco.elementos };
//         }
//       }

//       // Buscar en columnas de 'tabla'
//       if (this.isTroncoTabla(tronco) && tronco.columnas) { // Usar type guard
//         const colIndex = tronco.columnas.findIndex(col => col.id === id);
//         if (colIndex !== -1) {
//           return { nodo: tronco.columnas[colIndex], tipo: 'columna', padreArray: tronco.columnas };
//         }

//         // Buscar en elementos de las columnas de 'tabla'
//         for (const col of tronco.columnas) {
//           if (col.elemento) {
//             const elemIndex = col.elemento.findIndex(elem => elem.id === id);
//             if (elemIndex !== -1) {
//               return { nodo: col.elemento[elemIndex], tipo: 'elemento_columna', padreArray: col.elemento };
//             }
//           }
//         }
//       }
//     }
//     return null;
//   }

//   /**
//    * Crea un nuevo nodo con valores predeterminados según su tipo.
//    * @param id El ID del nuevo nodo.
//    * @param tipoBase El tipo general ('elemento', 'columna').
//    * @param tipoElemento El tipo específico si tipoBase es 'elemento'.
//    * @returns El nuevo nodo con datos por defecto.
//    */
//   private crearNodoPorTipo(id: string, tipoBase: 'elemento' | 'columna', tipoElemento?: TipoElemento): any {
//     const nombreDefault = tipoBase === 'columna' ? `Nueva Columna ${id.substring(0, 8)}` : `Nuevo ${tipoElemento || 'Elemento'} ${id.substring(0, 8)}`;
//     let nodo: any;

//     if (tipoBase === 'columna') {
//       nodo = {
//         id,
//         nombre: nombreDefault,
//         titulo: nombreDefault,
//         orden: 0, // Será ajustado al insertarlo
//         x: 0,     // Será ajustado al insertarlo
//         ancho: 100,
//         elemento: []
//         // Incluir otros campos predeterminados según sea necesario
//       };
//     } else { // 'elemento'
//       if (!tipoElemento) {
//         console.error("Tipo de elemento no especificado para crear un nuevo elemento.");
//         return {};
//       }
//       // Aquí defines los valores predeterminados para cada tipo de elemento
//       switch (tipoElemento) {
//         case 'texto':
//           nodo = {
//             id,
//             nombre: nombreDefault,
//             tipo: 'texto',
//             x: 0,
//             y: 0,
//             dato: 'Texto por defecto',
//             fuente: 'Helvetica', // Asegúrate de que sea compatible con StandardFonts
//             tamanoFuente: 12,
//             color: '#000000',
//             longitud: 100
//           };
//           break;
//         case 'numero':
//           nodo = {
//             id,
//             nombre: nombreDefault,
//             tipo: 'numero',
//             x: 0,
//             y: 0,
//             dato: '0',
//             fuente: 'Helvetica',
//             tamanoFuente: 12,
//             color: '#000000',
//             margenDerecho: 5,
//             decimales: 2,
//             simbolo: '',
//             atras: false,
//             colorNegativo: '#FF0000'
//           };
//           break;
//         case 'linea':
//           nodo = {
//             id,
//             nombre: nombreDefault,
//             tipo: 'linea',
//             x: 0,
//             y: 0,
//             x1: 0,
//             y1: 0,
//             x2: 100,
//             y2: 1,
//             grosor: 1,
//             color: '#000000'
//           };
//           break;
//         case 'rectangulo':
//           nodo = {
//             id,
//             nombre: nombreDefault,
//             tipo: 'rectangulo',
//             x: 0,
//             y: 0,
//             ancho: 50,
//             alto: 30,
//             bordeGrosor: 1,
//             bordeColor: '#000000',
//             colorRelleno: '#FFFFFF',
//             opacidadRelleno: 1,
//             opacidadBorde: 1
//           };
//           break;
//         case 'imagen':
//           nodo = {
//             id,
//             nombre: nombreDefault,
//             tipo: 'imagen',
//             x: 0,
//             y: 0,
//             ruta: 'ruta/imagen.png',
//             ancho: 50,
//             alto: 50,
//           };
//           break;
//         default:
//           console.error(`Tipo de elemento desconocido: ${tipoElemento}`);
//           nodo = {};
//       }
//     }
//     return nodo;
//   }

//   // --- Getter para acceder a la estructura actualizada (útil para guardarla) ---
//   getEstructura(): typeof estructuraConfiguracion {
//     return this.estructura;
//   }

//   // --- Setter para cargar una estructura desde fuera (útil al cargar un archivo) ---
//   setEstructura(nuevaEstructura: typeof estructuraConfiguracion): void {
//     this.estructura = JSON.parse(JSON.stringify(nuevaEstructura)); // Copia profunda
//   }
// }



//////////////////////////////////////////////////////////////////



// editar-nodo.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { estructuraConfiguracion } from '@serv/pdf-crear/models/json-default.model';
import { NodoArbol, RamaColumna, RamaElemento, TroncoGeneral, TroncoTabla, TipoElemento, TipoTronco, NodoBase } from '@serv/pdf-crear/models/json-estructura.model';

@Injectable({
  providedIn: 'root'
})
export class EditarNodoService {
  // BehaviorSubject para mantener y emitir la estructura actualizada
  private estructuraSubject = new BehaviorSubject<typeof estructuraConfiguracion>(
    JSON.parse(JSON.stringify(estructuraConfiguracion))
  );
  // Observable que otros componentes pueden usar para suscribirse
  public estructura$ = this.estructuraSubject.asObservable();

  // Mantener una copia editable interna para manipulación
  private estructura: typeof estructuraConfiguracion = this.estructuraSubject.value;

  // --- Funciones de verificación de tipo (type guards) ---
  private isTroncoGeneral(trunk: TroncoGeneral | TroncoTabla): trunk is TroncoGeneral {
    return trunk.tipo === 'general';
  }

  private isTroncoTabla(trunk: TroncoGeneral | TroncoTabla): trunk is TroncoTabla {
    return trunk.tipo === 'tabla';
  }

  /**
   * Inicializa la estructura con una nueva configuración.
   * @param nuevaEstructura La nueva estructura para reemplazar la actual.
   */
  inicializarEstructura(nuevaEstructura: typeof estructuraConfiguracion): void {
    this.estructura = JSON.parse(JSON.stringify(nuevaEstructura));
    this.estructuraSubject.next(this.estructura); // Emitir la nueva estructura
    console.log('Estructura inicializada con nueva configuración:', this.estructura);
  }

  /**
   * Limpia la estructura actual y la restablece a la configuración estándar.
   */
  limpiarEstructura(): void {
    this.estructura = JSON.parse(JSON.stringify(estructuraConfiguracion));
    this.estructuraSubject.next(this.estructura); // Emitir la estructura limpia
    console.log('Estructura limpiada y restablecida a la configuración estándar:', this.estructura);
  }

  /**
   * Obtiene un nodo por su ID y devuelve una copia de sus datos para la forma.
   * @param id El ID del nodo a obtener.
   * @returns Un objeto con los datos del nodo o undefined si no se encuentra.
   */
  obtenerNodoPorId(id: string): any | undefined {
    const nodo = this.encontrarNodoInterno(id);
    if (nodo) {
      // Devolver una copia profunda para evitar mutaciones accidentales desde fuera
      return JSON.parse(JSON.stringify(nodo.nodo));
    }
    return undefined;
  }

  /**
   * Actualiza un nodo existente con nuevos datos.
   * @param id El ID del nodo a actualizar.
   * @param nuevosDatos Los nuevos datos para el nodo.
   */
  actualizarNodo(id: string, nuevosDatos: any): void {
    const referencia = this.encontrarNodoInterno(id);
    if (referencia) {
      // Asegurarse de mantener el ID original
      nuevosDatos.id = id;
      Object.assign(referencia.nodo, nuevosDatos);
      this.estructuraSubject.next(this.estructura); // Emitir la estructura actualizada
      console.log(`Nodo con ID ${id} actualizado.`);
    } else {
      console.warn(`No se pudo actualizar. Nodo con ID ${id} no encontrado.`);
    }
  }

  /**
   * Elimina un nodo por su ID.
   * @param id El ID del nodo a eliminar.
   */
  eliminarNodo(id: string): void {
    const referencia = this.encontrarNodoInterno(id);
    if (referencia) {
      if (referencia.tipo === 'general_tronco' || referencia.tipo === 'tabla_tronco') {
        // No se pueden eliminar los troncos principales según tus especificaciones
        console.warn(`No se puede eliminar el tronco principal con ID ${id}.`);
        return;
      }

      if (referencia.padreArray) {
        // Si está en un array, filtrar para removerlo
        const index = referencia.padreArray.findIndex((item: any) => item.id === id);
        if (index !== -1) {
          referencia.padreArray.splice(index, 1);
          this.estructuraSubject.next(this.estructura); // Emitir la estructura actualizada
          console.log(`Nodo con ID ${id} eliminado.`);
        }
      } else if (referencia.padreObjeto && referencia.clave) {
        // Si es una propiedad directa de un objeto, eliminar la propiedad
        delete (referencia.padreObjeto as any)[referencia.clave];
        this.estructuraSubject.next(this.estructura); // Emitir la estructura actualizada
        console.log(`Nodo con ID ${id} eliminado.`);
      }
    } else {
      console.warn(`No se pudo eliminar. Nodo con ID ${id} no encontrado.`);
    }
  }

  /**
   * Crea un nuevo nodo de un tipo específico y lo inserta en la estructura.
   * @param tipoPadre Nodo al que se agregará el nuevo elemento. Puede ser 'general', 'tabla', o el id de una columna.
   * @param tipoElemento El tipo de elemento a crear (si aplica).
   * @returns El ID del nodo recién creado.
   */
  crearNodo(tipoPadre: string, tipoElemento?: TipoElemento): string {
    // Generar ID basado en tipo y número aleatorio
    const id = this.generarIdUnico(tipoElemento || 'nodo'); // 'nodo' como fallback para columnas

    let nuevoNodo: any;

    // Determinar el tipo de nodo padre para insertar correctamente
    // Acceder a los troncos usando la clave
    const troncoGeneral = this.estructura.general;
    const troncoTabla = this.estructura.tabla;

    if (tipoPadre === 'general') {
      // Asumiendo que se quiere agregar un elemento al tronco general
      // Verificar que troncoGeneral es efectivamente TroncoGeneral
      if (this.isTroncoGeneral(troncoGeneral)) {
        if (!troncoGeneral.elementos) troncoGeneral.elementos = [];
        nuevoNodo = this.crearNodoPorTipo(id, 'elemento', tipoElemento);
        troncoGeneral.elementos.push(nuevoNodo);
      } else {
        console.error("Error interno: 'general' no es un TroncoGeneral.");
        return ''; // o lanzar un error
      }
    } else if (tipoPadre === 'tabla') {
      // Asumiendo que se quiere agregar una columna a la tabla
      // Verificar que troncoTabla es efectivamente TroncoTabla
      if (this.isTroncoTabla(troncoTabla)) {
        nuevoNodo = this.crearNodoPorTipo(id, 'columna');
        // Calcular orden y x basados en columnas existentes
        const orden = troncoTabla.columnas.length;
        nuevoNodo.orden = orden;
        // x aproximada, deberías ajustar según ancho de columnas anteriores
        nuevoNodo.x = troncoTabla.columnas.reduce((acc, col) => acc + col.ancho, 0);
        troncoTabla.columnas.push(nuevoNodo);
      } else {
        console.error("Error interno: 'tabla' no es un TroncoTabla.");
        return ''; // o lanzar un error
      }
    } else {
      // Buscar si tipoPadre es el ID de una columna existente para agregar un elemento a su array
      const columnaPadre = this.encontrarNodoInterno(tipoPadre);
      if (columnaPadre && columnaPadre.tipo === 'columna') {
        if (!columnaPadre.nodo.elemento) columnaPadre.nodo.elemento = [];
        nuevoNodo = this.crearNodoPorTipo(id, 'elemento', tipoElemento);
        columnaPadre.nodo.elemento.push(nuevoNodo);
      } else {
        console.warn(`No se pudo crear nodo. Padre con ID ${tipoPadre} no encontrado o no es una columna.`);
        return ''; // o lanzar un error
      }
    }

    this.estructuraSubject.next(this.estructura); // Emitir la estructura actualizada tras crear el nodo
    console.log(`Nuevo nodo creado con ID ${id}.`);
    return id;
  }

  // --- Funciones auxiliares ---

  /**
   * Genera un ID único basado en el tipo y un número aleatorio.
   * @param tipo El tipo de nodo (e.g., 'texto', 'numero', 'columna').
   * @returns Un string de ID único.
   */
  private generarIdUnico(tipo: string): string {
    const numeroAleatorio = Math.floor(Math.random() * 1000000); // Número aleatorio entre 0 y 999999
    return `${tipo}_${numeroAleatorio}`;
  }

  /**
   * Busca un nodo y devuelve una referencia a él junto con su contexto (padre, array, etc.).
   * @param id El ID del nodo a buscar.
   * @returns Un objeto con referencias al nodo, su padre, etc., o null si no se encuentra.
   */
  private encontrarNodoInterno(id: string): { nodo: any; tipo: string; padreArray?: any[]; padreObjeto?: any; clave?: string } | null {
    const estructura = this.estructura;

    // Buscar en troncos
    for (const key in estructura) {
      const tronco = estructura[key as keyof typeof estructura]; // Usar keyof
      if (tronco.id === id) {
        return { nodo: tronco, tipo: `${key}_tronco`, padreObjeto: estructura, clave: key };
      }

      // Buscar en elementos de 'general'
      if (this.isTroncoGeneral(tronco) && tronco.elementos) { // Usar type guard
        const index = tronco.elementos.findIndex(elem => elem.id === id);
        if (index !== -1) {
          return { nodo: tronco.elementos[index], tipo: 'elemento', padreArray: tronco.elementos };
        }
      }

      // Buscar en columnas de 'tabla'
      if (this.isTroncoTabla(tronco) && tronco.columnas) { // Usar type guard
        const colIndex = tronco.columnas.findIndex(col => col.id === id);
        if (colIndex !== -1) {
          return { nodo: tronco.columnas[colIndex], tipo: 'columna', padreArray: tronco.columnas };
        }

        // Buscar en elementos de las columnas de 'tabla'
        for (const col of tronco.columnas) {
          if (col.elemento) {
            const elemIndex = col.elemento.findIndex(elem => elem.id === id);
            if (elemIndex !== -1) {
              return { nodo: col.elemento[elemIndex], tipo: 'elemento_columna', padreArray: col.elemento };
            }
          }
        }
      }
    }
    return null;
  }

  /**
   * Crea un nuevo nodo con valores predeterminados según su tipo.
   * @param id El ID del nuevo nodo.
   * @param tipoBase El tipo general ('elemento', 'columna').
   * @param tipoElemento El tipo específico si tipoBase es 'elemento'.
   * @returns El nuevo nodo con datos por defecto.
   */
  private crearNodoPorTipo(id: string, tipoBase: 'elemento' | 'columna', tipoElemento?: TipoElemento): any {
    const nombreDefault = tipoBase === 'columna' ? `Nueva Columna ${id.substring(0, 8)}` : `Nuevo ${tipoElemento || 'Elemento'} ${id.substring(0, 8)}`;
    let nodo: any;

    if (tipoBase === 'columna') {
      nodo = {
        id,
        nombre: nombreDefault,
        titulo: nombreDefault,
        orden: 0, // Será ajustado al insertarlo
        x: 0,     // Será ajustado al insertarlo
        ancho: 100,
        elemento: []
        // Incluir otros campos predeterminados según sea necesario
      };
    } else { // 'elemento'
      if (!tipoElemento) {
        console.error("Tipo de elemento no especificado para crear un nuevo elemento.");
        return {};
      }
      // Aquí defines los valores predeterminados para cada tipo de elemento
      switch (tipoElemento) {
        case 'texto':
          nodo = {
            id,
            nombre: nombreDefault,
            tipo: 'texto',
            x: 0,
            y: 0,
            dato: 'Texto por defecto',
            fuente: 'Helvetica', // Asegúrate de que sea compatible con StandardFonts
            tamanoFuente: 12,
            color: '#000000',
            longitud: 100
          };
          break;
        case 'numero':
          nodo = {
            id,
            nombre: nombreDefault,
            tipo: 'numero',
            x: 0,
            y: 0,
            dato: '0',
            fuente: 'Helvetica',
            tamanoFuente: 12,
            color: '#000000',
            margenDerecho: 5,
            decimales: 2,
            simbolo: '',
            atras: false,
            colorNegativo: '#FF0000'
          };
          break;
        case 'linea':
          nodo = {
            id,
            nombre: nombreDefault,
            tipo: 'linea',
            x: 0,
            y: 0,
            x1: 0,
            y1: 0,
            x2: 100,
            y2: 1,
            grosor: 1,
            color: '#000000'
          };
          break;
        case 'rectangulo':
          nodo = {
            id,
            nombre: nombreDefault,
            tipo: 'rectangulo',
            x: 0,
            y: 0,
            ancho: 50,
            alto: 30,
            bordeGrosor: 1,
            bordeColor: '#000000',
            colorRelleno: '#FFFFFF',
            opacidadRelleno: 1,
            opacidadBorde: 1
          };
          break;
        case 'imagen':
          nodo = {
            id,
            nombre: nombreDefault,
            tipo: 'imagen',
            x: 0,
            y: 0,
            ruta: 'ruta/imagen.png',
            ancho: 50,
            alto: 50,
          };
          break;
        default:
          console.error(`Tipo de elemento desconocido: ${tipoElemento}`);
          nodo = {};
      }
    }
    return nodo;
  }

  // --- Getter para acceder a la estructura actualizada (útil para guardarla) ---
  getEstructura(): typeof estructuraConfiguracion {
    return this.estructura;
  }

  // --- Setter para cargar una estructura desde fuera (útil al cargar un archivo) ---
  setEstructura(nuevaEstructura: typeof estructuraConfiguracion): void {
    this.estructura = JSON.parse(JSON.stringify(nuevaEstructura)); // Copia profunda
    this.estructuraSubject.next(this.estructura); // Emitir la nueva estructura
  }
}