import type { LexDefinableField } from '@atcute/lexicon-doc';

import { describe, expect, it } from 'vitest';

import { generateLexiconApi } from './codegen.ts';

const PURE = `/*#__PURE__*/`;

const generateObject = (properties: Record<string, LexDefinableField>): string => {
	const [file] = generateLexiconApi({
		documents: [
			{
				lexicon: 1,
				id: 'com.example.test',
				defs: {
					main: { type: 'object', required: Object.keys(properties), properties },
				},
			},
		],
		mappings: [],
		modules: { importSuffix: '.js' },
	});

	return file!.code;
};

describe('integer', () => {
	it('enforces a minimum of 0 or below', () => {
		const code = generateObject({
			byteStart: { type: 'integer', minimum: 0 },
			delta: { type: 'integer', minimum: -10 },
		});

		expect(code).toContain(
			`"byteStart": ${PURE} v.constrain(${PURE} v.integer(), [ ${PURE} v.integerRange(0) ])`,
		);
		expect(code).toContain(
			`"delta": ${PURE} v.constrain(${PURE} v.integer(), [ ${PURE} v.integerRange(-10) ])`,
		);
	});

	it('leaves the minimum open when only a maximum is declared', () => {
		const code = generateObject({
			ceiling: { type: 'integer', maximum: 10 },
		});

		expect(code).toContain(
			`"ceiling": ${PURE} v.constrain(${PURE} v.integer(), [ ${PURE} v.integerRange(-Infinity, 10) ])`,
		);
	});

	it('leaves an integer without bounds unconstrained', () => {
		const code = generateObject({
			count: { type: 'integer' },
		});

		expect(code).toContain(`"count": ${PURE} v.integer()`);
	});
});
