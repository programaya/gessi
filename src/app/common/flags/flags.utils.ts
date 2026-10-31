/** GESSI-DEV-001 — operaciones de bits reutilizables por cualquier entidad.
 * No contiene reglas de negocio ni accede a IndexedDB.
 * Se utilizan máscaras de 32 bits; reservar bits 0..30.
 */
export class FlagsUtils {
  /** Comprueba si están presentes todos los bits de la máscara. */
  static tiene(valor: number, mascara: number): boolean { return (valor & mascara) === mascara; }
  /** Activa bits sin alterar los restantes. */
  static activar(valor: number, mascara: number): number { return valor | mascara; }
  /** Desactiva bits sin alterar los restantes. */
  static desactivar(valor: number, mascara: number): number { return valor & ~mascara; }
  /** Cambia bits según el estado requerido. */
  static establecer(valor: number, mascara: number, activo: boolean): number {
    return activo ? this.activar(valor, mascara) : this.desactivar(valor, mascara);
  }
  /** Convierte las máscaras definidas a un objeto de booleanos. */
  static decodificar<T extends Record<string, number>>(valor: number, mascaras: T): { [K in keyof T]: boolean } {
    const salida = {} as { [K in keyof T]: boolean };
    for (const clave of Object.keys(mascaras) as (keyof T)[]) salida[clave] = this.tiene(valor, mascaras[clave]);
    return salida;
  }
  /** Codifica flags conocidos; no preserva bits ajenos al mapa. */
  static codificar<T extends Record<string, number>>(estados: Partial<{ [K in keyof T]: boolean }>, mascaras: T): number {
    let valor = 0;
    for (const clave of Object.keys(mascaras) as (keyof T)[]) if (estados[clave]) valor |= mascaras[clave];
    return valor;
  }
}
