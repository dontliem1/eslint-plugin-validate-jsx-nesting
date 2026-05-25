import { RuleTester } from 'eslint'
import { noInvalidJSXNesting } from '../rules/noInvalidJSXNesting'

const tester = new RuleTester({
	parserOptions: {
		ecmaVersion: 2015,
		sourceType: 'module',
		ecmaFeatures: {
			jsx: true,
		},
	},
})

tester.run('no-invalid-jsx-nesting', noInvalidJSXNesting, {
	valid: [
		{ code: '<p> foo </p>' },
		{ code: '<> <p> foo </p> <hr/> </>' },
		{ code: '<p> <span> foo </span> </p>' },
		{ code: '<> foo </>' },
		{ code: '<Foo/>' },
		{ code: '<Foo> <Bar /> </Foo>' },
		{ code: '<p> <Bar /> </p>' },
		{ code: '<P> <P /> </P>' },
		{
			code: '<div><Markdown /></div>',
			settings: {
				'validate-jsx-nesting': {
					components: { Markdown: 'div' },
				},
			},
		},
		{
			code: '<Markdown><span /></Markdown>',
			settings: {
				'validate-jsx-nesting': {
					components: { Markdown: 'div' },
				},
			},
		},
		{
			code: '<p><Unmapped /></p>',
			settings: {
				'validate-jsx-nesting': {
					components: { Markdown: 'div' },
				},
			},
		},
	],
	invalid: [
		{
			code: '<p><hr /></p>',
			errors: [
				{
					message: 'Invalid HTML nesting: <hr> can not be child of <p>',
				},
			],
		},
		{
			code: '<p> <p> hi </p> </p>',
			errors: [
				{
					message: 'Invalid HTML nesting: <p> can not be child of <p>',
				},
			],
		},
		{
			code: '<p><Markdown /></p>',
			settings: {
				'validate-jsx-nesting': {
					components: { Markdown: 'div' },
				},
			},
			errors: [
				{
					message:
						'Invalid HTML nesting: <Markdown> (div) can not be child of <p>',
				},
			],
		},
		{
			code: '<Markdown><p>hi</p></Markdown>',
			settings: {
				'validate-jsx-nesting': {
					components: { Markdown: 'p' },
				},
			},
			errors: [
				{
					message:
						'Invalid HTML nesting: <p> can not be child of <Markdown> (p)',
				},
			],
		},
		{
			code: '<Card><Markdown /></Card>',
			settings: {
				'validate-jsx-nesting': {
					components: { Card: 'p', Markdown: 'div' },
				},
			},
			errors: [
				{
					message:
						'Invalid HTML nesting: <Markdown> (div) can not be child of <Card> (p)',
				},
			],
		},
	],
})
