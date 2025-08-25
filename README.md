# Gessi v19

Bitbucket contraseña de aplicacion qSXXatNA6XWj2Dm598v5

## Comandos de desarrollo

    - npm install                       instala las librerias contenidas en package.json
    - firebase deploy --only hosting    deploy en firebase
    
   ### Cloud Functions

        DESPLEGAR UNA FUNCION

        - cd functions
        - npm run build  
        - cd ..
        - firebase deploy --only functions 

        FIREBASE EMULATORS

        - firebase emulators:start

            Esto levanta:

            - Emulador de Firestore
            - Emulador de Authentication
            - Emulador de Cloud Functions

        EN MODO DE DESARROLLO
            en una terminal aparte
            - cd functions
            - npm run build:watch    
