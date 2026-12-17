import { build, loadConfigFromFile } from 'vite';

const mode = 'production';

const loaded = await loadConfigFromFile(
  { command: 'build', mode },
  './vite.config.js'
);

const config = loaded.config;

// Get all existing entry points
const entries = config.build.rollupOptions.input;

// Build each entry point separately
let firstBuild = true;

for (const [name, input] of Object.entries(entries)) {
  console.log(`\nBuilding: ${name}`);

  await build({
    ...config,

    configFile: false,

    build: {
      ...config.build,

      // Only empty the output directory on the first build
      emptyOutDir: firstBuild,

      rollupOptions: {
        ...config.build.rollupOptions,

        // Build just one entry point at a time
        input,

        output: {
          ...config.build.rollupOptions.output,

          // Produce standalone browser scripts
          format: 'iife',

          // Preserve original filenames
          entryFileNames: `${name}.js`,
          chunkFileNames: '[name].js',
          assetFileNames: '[name].[ext]'
        },
		codeSplitting: false
      }
    }
  });

  firstBuild = false;
}

console.log('\nAll bundles built successfully!');