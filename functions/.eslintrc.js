// .eslintrc.js
module.exports = {
  root: true,
  env: {
    es6: true,
    node: true,
  },
  extends: [
    "eslint:recommended",
    "plugin:import/errors",
    "plugin:import/warnings",
    "plugin:import/typescript",
    "google",
    "plugin:@typescript-eslint/recommended",
  ],
  parser: "@typescript-eslint/parser",
  parserOptions: {
    project: ["tsconfig.json", "tsconfig.dev.json"],
    sourceType: "module",
  },
  ignorePatterns: [
    "/lib/**/*",
    "/generated/**/*",
    "/src/mp/**/*",
    "/src/payway/**/*",
  ],
  plugins: [
    "@typescript-eslint",
    "import",
  ],
  overrides: [{
    files: ["test/**/*.js"],
    rules: { "@typescript-eslint/no-var-requires": "off" },
  }],
  rules: {
    "quotes": ["error", "double"],
    "import/no-unresolved": 0,
    //  "indent": ["error", 2],

    // 🔥 Agrega esta regla para resolver el problema de { }
    //    "object-curly-spacing": ["error", "never"],

    // Opcional: también aplica a destructuring y otros contextos
    "object-curly-newline": "off", // evita conflictos


    // Permite espacios dentro de las llaves { a } en lugar de {a}
    "object-curly-spacing": ["error", "always"],

    // Aumenta el límite de caracteres por línea (de 80 a 120 o 140)
    "max-len": ["error", { code: 140 }],

    // Evita el error de falta de nueva línea al final del archivo
    "eol-last": "off",

    // Permite snake_case para propiedades de objetos (útil para APIs externas)
    "camelcase": ["error", {
      properties: "never",
      allow: ["numero_comprobante", "resultado_emision"], // Opcional: permite estas excepciones específicas
    }],

    // Desactivar valid-jsdoc porque TypeScript ya valida tipos
    "valid-jsdoc": "off",

    // Opcional: si quieres mantener JSDoc solo para documentación
    "require-jsdoc": "off",

    // Permitir new con Promise y otras construcciones válidas
    "new-cap": ["error", {
      newIsCap: true,
      capIsNew: false,
      properties: true,
    }],

    "indent": ["error", 2, {
      SwitchCase: 1, // Los 'case' van con +2 espacios respecto al 'switch'
      VariableDeclarator: 1,
      outerIIFEBody: 1,
    }],

  },
};
