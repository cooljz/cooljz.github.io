import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SCRIPTS_DIR = path.resolve(__dirname, '../../public/dawn-loom/scripts');
const cache = new Map();

export function loadDawnModule(filename) {
	const filePath = path.resolve(SCRIPTS_DIR, filename);
	if (cache.has(filePath)) return cache.get(filePath);

	const code = fs.readFileSync(filePath, 'utf8');
	const mod = { exports: {} };
	const localRequire = (spec) => loadDawnModule(path.basename(spec));
	const wrapper = vm.runInThisContext(`(function(exports, require, module, __filename, __dirname) {\n${code}\n})`, {
		filename: filePath,
	});
	wrapper(mod.exports, localRequire, mod, filePath, path.dirname(filePath));
	cache.set(filePath, mod.exports);
	return mod.exports;
}
