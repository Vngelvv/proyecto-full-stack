// Configuración de Karma: ejecuta las pruebas unitarias escritas con Jasmine
// en un navegador real (Chrome) y genera el reporte de cobertura.
//
// Uso:
//   npm test            -> ejecuta todas las pruebas una vez (Chrome sin ventana)
//   npm run test:watch  -> abre Chrome y vuelve a ejecutar al guardar cambios
//
// El reporte de cobertura queda en coverage/index.html

const webpack = require("webpack");

module.exports = function (config) {
  config.set({
    // Jasmine es el framework de pruebas; webpack compila el JSX antes de ejecutarlo
    frameworks: ["jasmine", "webpack"],

    // Archivos de prueba: todo lo que termine en .spec.js o .spec.jsx dentro de src
    files: [{ pattern: "src/**/*.spec.js?(x)", watched: false }],

    preprocessors: {
      "src/**/*.spec.js?(x)": ["webpack"],
    },

    webpack: {
      mode: "development",
      devtool: "inline-source-map",
      resolve: { extensions: [".js", ".jsx"] },
      module: {
        rules: [
          {
            // el proyecto es "type": "module"; permite importar sin escribir la extensión
            test: /\.m?jsx?$/,
            resolve: { fullySpecified: false },
          },
          {
            test: /\.jsx?$/,
            exclude: /node_modules/,
            use: {
              loader: "babel-loader",
              options: {
                presets: [
                  ["@babel/preset-env", { targets: { chrome: "100" } }],
                  ["@babel/preset-react", { runtime: "automatic" }],
                ],
                // istanbul mide qué líneas del código de la aplicación se ejecutaron
                // durante las pruebas (no mide los propios archivos .spec)
                plugins: [["istanbul", { exclude: ["**/*.spec.js", "**/*.spec.jsx", "src/test/**"] }]],
              },
            },
          },
          { test: /\.css$/, use: ["style-loader", "css-loader"] },
        ],
      },
      plugins: [
        // Vite entrega import.meta.env; en las pruebas lo reemplazamos por un valor fijo
        new webpack.DefinePlugin({
          "import.meta.env.VITE_API_URL": JSON.stringify("http://localhost:8080/api"),
        }),
      ],
    },

    reporters: ["spec", "kjhtml", "coverage"],

    coverageReporter: {
      dir: "coverage",
      reporters: [
        { type: "html", subdir: "." },
        { type: "text-summary" },
        { type: "lcovonly", subdir: ".", file: "lcov.info" },
      ],
    },

    client: {
      jasmine: { random: false },
      clearContext: false, // deja visible el resultado en el navegador (test:watch)
    },

    browsers: ["ChromeHeadless"],
    customLaunchers: {
      ChromeHeadlessCI: { base: "ChromeHeadless", flags: ["--no-sandbox"] },
    },
    singleRun: true,
  });
};
