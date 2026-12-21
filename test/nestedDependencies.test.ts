import { expect, test } from '@jest/globals';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';


test.each(['components', 'globals'])('%s resolves nested dependencies before project dependencies', (target) => {
	const project = mkdtempSync(join(tmpdir(), 'r4x-nested-'));

	function write(path: string, content: string) {
		const file = join(project, path);
		mkdirSync(dirname(file), { recursive: true });
		writeFileSync(file, content);
	}

	try {
		write('node_modules/r4x-test-decoder/package.json', '{"exports":"./index.js"}');
		write('node_modules/r4x-test-parser/index.js', "export { default } from 'r4x-test-decoder/decode';");
		write('node_modules/r4x-test-parser/node_modules/r4x-test-decoder/decode.js', "export default 'nested-decoder';");

		if (target === 'components') {
			write('src/main/resources/site/entry.tsx', "export { default } from 'r4x-test-parser';");
		} else {
			write('node_modules/lodash/index.js', "export default 'app-lodash';");
			write('react4xp.config.js', "module.exports = { globals: { 'r4x-test-parser': 'Parser', lodash: '_' } };");
		}

		const result = spawnSync(process.execPath, [
			'node_modules/@rspack/cli/bin/rspack.js', '--config', `dist/webpack.config.${target}.js`
		], {
			encoding: 'utf8',
			env: {
				...process.env,
				NODE_ENV: 'development',
				R4X_APP_NAME: 'com.enonic.app.whatever',
				R4X_DIR_PATH_ABSOLUTE_PROJECT: project
			}
		});
		if (result.status !== 0) {
			throw result.error || new Error(result.stdout + result.stderr);
		}

		const bundle = target === 'components' ? 'vendors.js' : 'globals.js';
		const source = readFileSync(join(project, 'build/resources/main/r4xAssets', bundle), 'utf8');
		expect(source.includes('nested-decoder')).toBe(true);
		if (target === 'globals') {
			expect(source.includes('app-lodash')).toBe(true);
		}
	} finally {
		rmSync(project, { recursive: true, force: true });
	}
});
