// parametros-generales/parametros-generales.component.ts
import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { Subscription } from 'rxjs';
import { DocumentoConfigService } from '../service/documento-general.service'

// Define el tipo de fuente estándar
type FuenteStandard =
  | 'Helvetica'
  | 'Helvetica-Bold'
  | 'Helvetica-Oblique'
  | 'Helvetica-BoldOblique'
  | 'Times-Roman'
  | 'Times-Bold'
  | 'Times-Italic'
  | 'Times-BoldItalic'
  | 'Courier'
  | 'Courier-Bold'
  | 'Courier-Oblique'
  | 'Courier-BoldOblique'
  | 'Symbol'
  | 'ZapfDingbats';

interface FontOption {
  value: FuenteStandard;
  label: string;
}

@Component({
  selector: 'app-parametros-generales',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatOptionModule
  ],
  templateUrl: './parametros-generales.component.html',
  styleUrls: ['./parametros-generales.component.scss']
})
export class ParametrosGeneralesComponent implements OnChanges, OnInit, OnDestroy {
  @Input() parametros: any = {};
  @Output() parametrosChanged = new EventEmitter<any>();

  formularioGeneral!: FormGroup;

  // Inyectar el servicio global
  private documentoConfigService = inject(DocumentoConfigService);

  esTicket: boolean = false;

  tamanoPapelNum: number = 80;

  // Opciones separadas por tipo de documento
  papelStandardOptions: string[] = ['A4', 'A5', 'Letter', 'Legal'];
  papelTicketOptions: string[] = ['80mm', '58mm'];
  tipoDocumentoOptions: Array<'standard' | 'ticket'> = ['standard', 'ticket'];
  orientacionOptions: Array<'normal' | 'apaisada'> = ['normal', 'apaisada'];

  fontOptions: FontOption[] = [
    { value: 'Helvetica', label: 'Helvetica' },
    { value: 'Helvetica-Bold', label: 'Helvetica Bold' },
    { value: 'Helvetica-Oblique', label: 'Helvetica Oblique' },
    { value: 'Helvetica-BoldOblique', label: 'Helvetica Bold Oblique' },
    { value: 'Courier', label: 'Courier' },
    { value: 'Courier-Bold', label: 'Courier Bold' },
    { value: 'Courier-Oblique', label: 'Courier Oblique' },
    { value: 'Courier-BoldOblique', label: 'Courier Bold Oblique' },
    { value: 'Times-Roman', label: 'Times Roman' },
    { value: 'Times-Bold', label: 'Times Roman Bold' },
    { value: 'Times-Italic', label: 'Times Roman Italic' },
    { value: 'Times-BoldItalic', label: 'Times Roman Bold Italic' },
    { value: 'Symbol', label: 'Symbol' },
    { value: 'ZapfDingbats', label: 'ZapfDingbats' }
  ];

  private tipoDocSubscription!: Subscription;

  constructor(private fb: FormBuilder) {
    this.formularioGeneral = this.crearFormulario();
  }

  ngOnInit(): void {

    this.documentoConfigService.esTicket$.subscribe(esTicket => {
      this.esTicket = esTicket;
    });

    // Suscribirse a cambios en el tipo de documento para ajustar las opciones dinámicamente
    this.tipoDocSubscription = this.formularioGeneral.get('tipoDocumento')!.valueChanges.subscribe(tipo => {
      this.onTipoDocumentoChange(tipo);
    });

  }

  ngOnDestroy(): void {
    if (this.tipoDocSubscription) {
      this.tipoDocSubscription.unsubscribe();
    }
  }

  // Getter para obtener las opciones de papel según el tipo de documento actual
  get papelOptionsActuales(): string[] {
    const tipo = this.formularioGeneral.get('tipoDocumento')?.value;
    return tipo === 'ticket' ? this.papelTicketOptions : this.papelStandardOptions;
  }

  // Lógica que se ejecuta al cambiar el tipo de documento
  private onTipoDocumentoChange(tipo: 'standard' | 'ticket'): void {
    const tamanoPapelControl = this.formularioGeneral.get('tamanoPapel');
    const orientacionControl = this.formularioGeneral.get('orientacion');

    if (tipo === 'ticket') {
      // Si el tamaño actual no es válido para ticket, cambiarlo a 80mm
      if (!this.papelTicketOptions.includes(tamanoPapelControl?.value)) {
        tamanoPapelControl?.setValue('80mm');
      }
      // Forzar orientación normal (los tickets no tienen orientación apaisada)
      orientacionControl?.setValue('normal');

      // Tamaño de papel para tickets
      this.tamanoPapelNum = this.obtenerAnchoPapelEnMm(tamanoPapelControl?.value)

    } else {
      // Si el tamaño actual no es válido para standard, cambiarlo a A4
      if (!this.papelStandardOptions.includes(tamanoPapelControl?.value)) {
        tamanoPapelControl?.setValue('A4');
      }
    }
  }

  /**
 * Extrae el valor numérico del tamaño de papel en milímetros.
 * @param tamanoPapel Ej: '80mm', '58mm'
 * @returns El número entero (80 o 58). Por defecto retorna 80 si no lo encuentra.
 */
  private obtenerAnchoPapelEnMm(tamanoPapel: string): number {
    // \D coincide con cualquier carácter que NO sea un dígito. Lo reemplazamos por nada.
    const numeroExtraido = tamanoPapel.replace(/\D/g, '');
    return parseInt(numeroExtraido, 10) || 80; // Fallback a 80 por seguridad
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['parametros'] && this.parametros) {
      this.actualizarFormulario();

      // Sincronizar el servicio al cargar los parámetros
      this.documentoConfigService.setEsTicket(this.parametros.tipoDocumento === 'ticket');
      this.documentoConfigService.setTamanoPapel(this.parametros.tamanoPapel);
      const tamanoPapelNum = this.obtenerAnchoPapelEnMm(this.parametros.tamanoPapel);
      this.documentoConfigService.setTamanoPapelNum(tamanoPapelNum);
    }
  }

  private crearFormulario(): FormGroup {
    return this.fb.group({
      nombre: ['', Validators.required],
      tipoDocumento: ['standard', Validators.required],
      tamanoPapel: ['A4', Validators.required],
      orientacion: ['normal', Validators.required],
      archivo: [''],
      fuente: ['Courier', Validators.required], // Cambiado a formato estándar
      tamanoFuente: [12, [Validators.required, Validators.min(1)]],
      color: ['#000000', [Validators.required, Validators.pattern(/^#[0-9A-F]{6}$/i)]],
      alturaEncabezado: [50, [Validators.required, Validators.min(0)]],
      alturaPie: [30, [Validators.required, Validators.min(0)]]
    });
  }

  private actualizarFormulario(): void {
    // Convertir el formato antiguo al nuevo si es necesario
    let fuenteActualizada = this.parametros.fuente;
    if (this.parametros.fuente && this.parametros.fuente.startsWith('StandardFonts.')) {
      // Convertir 'StandardFonts.Courier' a 'Courier'
      fuenteActualizada = this.parametros.fuente.replace('StandardFonts.', '');
      // Ajustar nombres especiales
      if (fuenteActualizada === 'TimesRomanBold') fuenteActualizada = 'Times-Bold';
      if (fuenteActualizada === 'TimesRomanItalic') fuenteActualizada = 'Times-Italic';
      if (fuenteActualizada === 'TimesRomanBoldItalic') fuenteActualizada = 'Times-BoldItalic';
    }

    // Validar el tamaño de papel según el tipo de documento al cargar un JSON
    let tamanoPapel = this.parametros.tamanoPapel || 'A4';
    const tipoDoc = this.parametros.tipoDocumento || 'standard';

    if (tipoDoc === 'ticket' && !this.papelTicketOptions.includes(tamanoPapel)) {
      tamanoPapel = '80mm';
    } else if (tipoDoc === 'standard' && !this.papelStandardOptions.includes(tamanoPapel)) {
      tamanoPapel = 'A4';
    }

    this.formularioGeneral.patchValue({
      nombre: this.parametros.nombre || '',
      tipoDocumento: this.parametros.tipoDocumento || 'standard',
      tamanoPapel: this.parametros.tamanoPapel || 'A4',
      orientacion: this.parametros.orientacion || 'normal',
      archivo: this.parametros.archivo || '',
      fuente: fuenteActualizada || 'Courier',
      tamanoFuente: this.parametros.tamanoFuente || 12,
      color: this.parametros.color || '#000000',
      alturaEncabezado: this.parametros.alturaEncabezado || 50,
      alturaPie: this.parametros.alturaPie || 30
    });
  }

  onSubmit(): void {
    if (this.formularioGeneral.valid) {
      const valoresActualizados = { ...this.parametros, ...this.formularioGeneral.value };

      // Actualizar el servicio global ANTES de emitir
      // this.documentoConfig.actualizarConfig({
      //   tipoDocumento: valoresActualizados.tipoDocumento,
      //   tamanoPapel: valoresActualizados.tamanoPapel,
      //   orientacion: valoresActualizados.orientacion
      // });

      this.parametrosChanged.emit(valoresActualizados);
    }
  }

  onReset(): void {
    this.actualizarFormulario();
  }
}
