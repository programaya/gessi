functions/
├── src/
│   ├── core/                          # 🎯 Servicios compartidos
│   │   ├── auth/
│   │   │   ├── wsaa.service.ts        # Servicio WSAA base (genérico)
│   │   │   ├── ta-cache.service.ts    # Caché de TA en Firestore
│   │   │   └── index.ts
│   │   ├── errors/
│   │   │   ├── arca-error.ts
│   │   │   └── index.ts
│   │   └── utils/
│   │       ├── xml.utils.ts
│   │       ├── crypto.utils.ts
│   │       └── index.ts
│   │
│   ├── padron/                        # 📋 Servicios de Padrón A13
│   │   ├── models/
│   │   │   ├── padron-a13.model.ts
│   │   │   └── index.ts
│   │   ├── services/
│   │   │   ├── padron-a13.service.ts  # Consulta Padrón A13
│   │   │   └── index.ts
│   │   ├── http/
│   │   │   ├── consulta-padron.function.ts
│   │   │   └── index.ts
│   │   └── index.ts
│   │
│   ├── facturacion/                   # 💰 Servicios de Facturación Electrónica
│   │   ├── models/
│   │   │   ├── factura.model.ts
│   │   │   ├── solicitud-factura.model.ts
│   │   │   ├── respuesta-factura.model.ts
│   │   │   └── index.ts
│   │   ├── services/
│   │   │   ├── wsfe.service.ts        # FECAESolicitar, etc.
│   │   │   └── index.ts
│   │   ├── http/
│   │   │   ├── emitir-factura.function.ts
│   │   │   └── index.ts
│   │   └── index.ts
│   │
│   ├── mail/                          # 📧 Servicios de Email
│   │   ├── models/
│   │   │   ├── email.model.ts
│   │   │   └── index.ts
│   │   ├── services/
│   │   │   ├── mailer.service.ts
│   │   │   └── index.ts
│   │   ├── http/
│   │   │   ├── enviar-email.function.ts
│   │   │   └── index.ts
│   │   └── index.ts
│   │
│   └── index.ts                       # 🚀 Export de todas las Cloud Functions
│
├── package.json
├── tsconfig.json
└── README.md