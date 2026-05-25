import type { Rule } from 'eslint'
import type { JSXElement } from 'estree-jsx'
import { isValidHTMLNesting } from 'validate-html-nesting'

/** If the name starts with uppercase, it's a component name  */
export function isCompName(str: string) {
	return str[0] === str[0].toUpperCase()
}

/** node is JSXElement if it's type is JSXElement  */
export function isJSXElement(node: any): node is JSXElement {
	return typeof node === 'object' && node !== null && node.type === 'JSXElement'
}

type ComponentsMap = Record<string, string>

/**
 * Resolve a JSX identifier name to the HTML tag it represents for nesting validation.
 * - Native (lowercase) names return themselves.
 * - Components (uppercase) return the mapped tag if present in `components`, else null.
 * One-level resolution only — mapped values are passed through as-is to the validator.
 */
function resolveTag(name: string, components: ComponentsMap): string | null {
	if (!isCompName(name)) return name
	return components[name] ?? null
}

function formatTagDisplay(name: string, tag: string): string {
	return name === tag ? `<${name}>` : `<${name}> (${tag})`
}

export const noInvalidJSXNesting: Rule.RuleModule = {
	meta: {
		type: 'problem',
	},
	create(context) {
		const components: ComponentsMap =
			(context.settings['validate-jsx-nesting']?.components as
				| ComponentsMap
				| null
				| undefined) ?? {}

		return {
			JSXElement(node: any) {
				// get node and it's parent
				const jsxElement = node as JSXElement
				const parent = node.parent

				// return if node is not a native element or known component
				const elName = jsxElement.openingElement.name
				if (elName.type !== 'JSXIdentifier') return
				const childTag = resolveTag(elName.name, components)
				if (childTag === null) return

				// return if parent is not a native element or known component
				if (!isJSXElement(parent)) return
				const parentElName = parent.openingElement.name
				if (parentElName.type !== 'JSXIdentifier') return
				const parentTag = resolveTag(parentElName.name, components)
				if (parentTag === null) return

				// if both are native elements, check if the nesting is valid
				// return if nesting is valid
				if (isValidHTMLNesting(parentTag, childTag)) return

				// report error if nesting is invalid
				context.report({
					node,
					message: `Invalid HTML nesting: ${formatTagDisplay(
						elName.name,
						childTag
					)} can not be child of ${formatTagDisplay(
						parentElName.name,
						parentTag
					)}`,
				})
			},
		}
	},
}
