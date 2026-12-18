import { resolve } from 'path';
import type { UserConfig } from 'tsdown' with { 'resolution-mode': 'import' };
import { DIR_PATH_RELATIVE_BUILD_ASSETS_R4X } from './src/constants.buildtime';
import { LIBRARY_NAME } from './src/constants.runtime';
import { camelize } from './src/util/camelize';
import { ucFirst } from './src/util/ucFirst';


export default function () {
	const envProjectPath = process.env.R4X_PROJECT_PATH || process.env.R4X_DIR_PATH_ABSOLUTE_PROJECT;
	if (!envProjectPath) {
		throw new Error(`System environment variable $R4X_PROJECT_PATH is required!`);
	}

	const R4X_APP_NAME = process.env.R4X_APP_NAME;
	if (!R4X_APP_NAME) {
		throw new Error(`System environment variable $R4X_APP_NAME is required!`);
	}
	const R4X_LIBRARY_NAME = `${ucFirst(camelize(R4X_APP_NAME, /\./g))}${LIBRARY_NAME}`;
	const R4X_CLIENT_NAME = `${R4X_LIBRARY_NAME}Client`;

	function browserConfig(name: 'client' | 'executor'): UserConfig {
		return {
			name,
			cwd: resolve(__dirname, '..'),
			entry: [`src/${name}.ts`],
			deps: {
				onlyBundle: ['@enonic/react4xp']
			},
			env: { R4X_APP_NAME, R4X_LIBRARY_NAME, R4X_CLIENT_NAME },
			format: 'iife',
			globalName: name === 'client' ? R4X_CLIENT_NAME : undefined,
			platform: 'browser',
			clean: false,
			outDir: resolve(envProjectPath, DIR_PATH_RELATIVE_BUILD_ASSETS_R4X),
			outputOptions: {
				entryFileNames: name === 'client' ? '[name]-[hash].global.js' : '[name]-[hash].js',
				globals: {
					'react': 'window.React',
					'react-dom': 'window.ReactDOM',
					'react-dom/client': 'window.ReactDOM'
				}
			},
			plugins: [{
				name: 'react4xp-manifest',
				generateBundle(_, bundle) {
					for (const chunk of Object.values(bundle)) {
						if (chunk.type === 'chunk' && chunk.isEntry) {
							this.emitFile({
								type: 'asset',
								fileName: `${name}.manifest.json`,
								source: JSON.stringify({ [`${name}.js`]: chunk.fileName }, null, 2)
							});
						}
					}
				}
			}],
			target: 'es2015',
			tsconfig: `tsconfig.${name}.json`
		};
	}

	return [browserConfig('client'), browserConfig('executor')];
}
