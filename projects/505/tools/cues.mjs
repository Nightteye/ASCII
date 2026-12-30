import ts from 'typescript'
export function excerpts(source, cues) {
  const ast=ts.createSourceFile('score.ts',source,ts.ScriptTarget.Latest,true)
  const lines=source.split(/\r?\n/)
  const row=n=>ast.getLineAndCharacterOfPosition(n).line
  return cues.map(([f,name])=>{
    const functions=ast.statements.filter(n=>ts.isFunctionDeclaration(n)&&n.name?.text===name)
    const fn=functions[0]
    if(functions.length!==1||!fn.body)throw Error('Missing or ambiguous function '+name)
    const first=row(fn.getStart())
    const code=lines.slice(first,row(fn.getEnd())+1)
    const statements=fn.body.statements.map(s=>row(s.getStart())-first)
    if(!statements.length||code.length>8)throw Error('Expected a short function with a visible body: '+name)
    return {f,name,first,code,statements}
  })
}
