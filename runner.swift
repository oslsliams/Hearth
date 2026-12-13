import Foundation
import JavaScriptCore
let js=JSContext()!
js.exceptionHandler={ _,e in print(e!,e!.objectForKeyedSubscript("stack")!);exit(1)}
for f in CommandLine.arguments.dropFirst(){let a=js.evaluateScript(try String(contentsOfFile:f,encoding:.utf8));if let a=a,a.isString {print(a)}}
