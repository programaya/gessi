import { AngularFireFunctions } from '@angular/fire/compat/functions';

@Component({...})
export class MiComponente {
  constructor(private functions: AngularFireFunctions) {}

  async enviarInvitacion(destinatario: string, enlace: string, adminEmail: string) {
    const enviarEmail = this.functions.httpsCallable('enviarEmail');
    try {
      const result = await enviarEmail({
        destinatario,
        enlace,
        adminEmail,
        empresaId: '12345'
      });
      console.log(result);
    } catch (error) {
      console.error('Error al enviar el correo:', error);
    }
  }
}