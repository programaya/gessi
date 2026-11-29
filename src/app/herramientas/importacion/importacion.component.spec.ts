/** Verifica que los paneles abren y cierran el asistente correspondiente. */
import { TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { ImportacionComponent } from './importacion.component';

describe('ImportacionComponent', () => {
    it('abre ambos asistentes y vuelve a los paneles', async () => {
        await TestBed.configureTestingModule({ imports: [ImportacionComponent, NoopAnimationsModule] }).compileComponents();
        const fixture = TestBed.createComponent(ImportacionComponent);
        fixture.detectChanges();
        const botones = fixture.nativeElement.querySelectorAll('.panel button') as NodeListOf<HTMLButtonElement>;
        botones[0].click();
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('app-importar-productos app-asistente-csv')).not.toBeNull();
        (fixture.nativeElement.querySelector('.asistente > button') as HTMLButtonElement).click();
        fixture.detectChanges();
        (fixture.nativeElement.querySelectorAll('.panel button')[1] as HTMLButtonElement).click();
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('app-importar-clientes app-asistente-csv')).not.toBeNull();
    });
});
