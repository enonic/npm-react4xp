import { defineConfig, type UserConfig } from 'tsdown';

export default defineConfig([
	'src/constants.buildtime.ts',
	'src/constants.runtime.ts',
	'src/index.ts',
	'src/webpack.config.components.ts',
	'src/webpack.config.globals.ts',
	'tsdown.config.browser.ts'
].map<UserConfig>(entry => ({
	entry: [entry],
	format: 'cjs',
	deps: {
		alwaysBundle: ['globby'],
		onlyBundle: false
	},
	platform: 'node',
	outDir: 'dist',
	fixedExtension: false,
	target: 'es2015',
	tsconfig: './tsconfig.dist.json',
})));
