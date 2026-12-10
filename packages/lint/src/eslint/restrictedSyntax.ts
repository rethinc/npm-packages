const arrowFunctionMessage = 'Use an arrow function instead.'
const classMessage = 'Classes are not allowed, use functions and plain objects instead.'

export const codeStyleSyntax = [
  { selector: 'FunctionDeclaration', message: arrowFunctionMessage },
  { selector: 'FunctionExpression', message: arrowFunctionMessage },
  { selector: 'ClassDeclaration', message: classMessage },
  { selector: 'ClassExpression', message: classMessage },
]
