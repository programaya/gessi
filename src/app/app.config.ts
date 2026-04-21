import { ApplicationConfig, 
         provideZoneChangeDetection, 
         isDevMode, 
         InjectionToken,
         APP_INITIALIZER, 
         importProvidersFrom, 
         inject } from '@angular/core';
         
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { provideClientHydration } from '@angular/platform-browser';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { initializeApp, provideFirebaseApp } from '@angular/fire/app';
import { getAuth, provideAuth } from '@angular/fire/auth';
import { getFirestore, provideFirestore } from '@angular/fire/firestore';
import { getDatabase, provideDatabase } from '@angular/fire/database';
import { getMessaging, provideMessaging } from '@angular/fire/messaging';
import { getStorage, provideStorage } from '@angular/fire/storage'
import { provideFunctions, getFunctions } from '@angular/fire/functions';

import { provideHttpClient } from '@angular/common/http';

import { NgxWebTourModule } from '@abbasmgz/ngx-web-tour';


import { provideServiceWorker } from '@angular/service-worker';

import { environment } from '@envs/environment';

// IndexedDB
import { provideIndexedDb } from 'ngx-indexed-db';
import { DB_CONFIG } from '@dbIx/db.config'
import { get } from 'http';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { MatPaginatorIntl } from '@angular/material/paginator';
import { MatPaginatorIntlService } from '@serv/paginator/paginator-intl.service';




//todo migracion DB
//import { IndexedDbService } from '@dbIx/migracion/indexedDb.migracion'

// Configuracion IndexedDB --------------------------
const SERVER_INDEXED_DB = new InjectionToken<IDBFactory>('Server Indexed Db');

// ---------------------------------------------------

export const appConfig: ApplicationConfig = {
    providers: [
      provideZoneChangeDetection({ eventCoalescing: true }), 
      provideRouter(routes), 
      provideClientHydration(), 
      provideAnimationsAsync(), 
      provideFirebaseApp(() => initializeApp(
        environment.firebase
      )), 
      provideAuth(() => getAuth()), 
      provideFirestore(() => getFirestore()), 
      provideDatabase(() => getDatabase()), 
      provideMessaging(() => getMessaging()), 
      provideStorage(() => getStorage()), 

      // functions
      provideFunctions(() => getFunctions()),

      // Service Worker
      provideServiceWorker('ngsw-worker.js', {

        enabled: !isDevMode(),
            registrationStrategy: 'registerWhenStable:30000'
          }),

      provideHttpClient(),

      importProvidersFrom(NgxWebTourModule),

      // IndexedDB
      provideIndexedDb(DB_CONFIG),

      // Paginador en español
      { provide: MatPaginatorIntl, useClass: MatPaginatorIntlService },

      { provide: MAT_DATE_LOCALE, useValue: 'es-AR' },

      //todo ver migracion mas adelante
      // Inicialización del servicio de migración
      // {
      //   provide: APP_INITIALIZER,
      //   useValue: () => {
      //     const migrationService = inject(IndexedDbService);
      //     return migrationService.initializeApp();
      //   },
      //   multi: true
      // }

    ]
};