import AppKit
import WebKit
let test = CommandLine.arguments.contains("--preview") || Bundle.main.bundleURL.lastPathComponent=="Preview.app"
class Host: NSObject, NSApplicationDelegate, WKScriptMessageHandler, NSWindowDelegate {
 let win = GameWindow(contentRect:NSMakeRect(0,0,1080,730),styleMask:[.borderless,.resizable],backing:.buffered,defer:false)
 let bar = NSStatusBar.system.statusItem(withLength:NSStatusItem.variableLength)
 var view: WKWebView!
 var stripHeight=174.0
 var mode="town", align=1, scale=1.0
 let prefs=UserDefaults.standard
 func applicationDidFinishLaunching(_ n: Notification) {
  let root=NSMenu()
  let main=NSMenu()
  root.addItem(withTitle:"",action:nil,keyEquivalent:"").submenu=main
  main.addItem(withTitle:"Quit Hearth",action:#selector(NSApplication.terminate(_:)),keyEquivalent:"q")
  let edit=NSMenu(title:"Edit")
  root.addItem(withTitle:"",action:nil,keyEquivalent:"").submenu=edit
  for (name,k) in [("Cut","x"),("Copy","c"),("Paste","v"),("Select All","a")] {
   edit.addItem(withTitle:name, action:NSSelectorFromString(name=="Select All" ? "selectAll:" : name.lowercased()+":"),keyEquivalent:k)
  }
  NSApp.mainMenu=root
  let config=WKWebViewConfiguration()
  config.userContentController.add(self,name:"host")
  if test { config.websiteDataStore = .nonPersistent() }
  view=WKWebView(frame:win.contentView!.bounds,configuration:config)
  view.setValue(false,forKey:"drawsBackground")
  win.contentView=view
  win.isOpaque=false
  win.backgroundColor = .black
  win.hasShadow=false
  win.level = .floating
  win.collectionBehavior=[.canJoinAllSpaces,.fullScreenAuxiliary]
  win.delegate=self
  bar.button?.title="♨"
  let menu=NSMenu()
  for (i,t) in (["Show & interact","Hide / show","Click through","Always on top","Town","Island","Strip","Tiny","Left","Center","Right","Smaller","Larger","Quit"]+NSScreen.screens.map{"Move to "+$0.localizedName}).enumerated(){
   let item=menu.addItem(withTitle:t,action:#selector(action(_:)),keyEquivalent:"")
   item.target=self; item.tag=i
  }
  bar.menu=menu
  if !test {
   stripHeight=max(174,min(260,prefs.double(forKey:"stripHeight")))
   mode=prefs.string(forKey:"mode") ?? mode
   scale=max(0.6,prefs.object(forKey:"scale") as? Double ?? 1)
   if prefs.bool(forKey:"normal"){win.level = .normal}
  }
  place(NSScreen.main!)
  if !test, let frame=prefs.string(forKey:"rect"){
   let f=NSRectFromString(frame)
   if NSScreen.screens.contains(where:{$0.visibleFrame.contains(f)}) {win.setFrame(f,display:true)}
  }
  win.makeKeyAndOrderFront(nil)
  NSApp.activate(ignoringOtherApps:true)
  let url=Bundle.main.url(forResource:"index",withExtension:"html")!
  view.loadFileURL(url,allowingReadAccessTo:url.deletingLastPathComponent())
  if test {DispatchQueue.main.asyncAfter(deadline:.now()+3){
   self.view.takeSnapshot(with:nil){im,err in
    if let data=im?.tiffRepresentation { try? NSBitmapImageRep(data:data)?.representation(using:.png,properties:[:])?.write(to:Bundle.main.bundleURL.deletingLastPathComponent().appendingPathComponent("actual.png")) }
    print("Snapshot taken")
   }
  }}
 }
 func place(_ screen:NSScreen){
  let r=screen.visibleFrame
  let size=["town":(1120.0,760.0),"island":(450,280),"strip":(860,stripHeight),"tiny":(225,144)][mode]!
  let w=min(r.width,size.0*scale),h=min(r.height,size.1*scale)
  win.setFrame(NSMakeRect(r.minX+(r.width-w)*Double(align)/2,mode=="town" ? r.midY-h/2 : r.minY,w,h),display:true)
  sync()
 }
 func sync(){
  view.evaluateJavaScript("window.hostMode?.('\(mode)',\(win.level == .floating))")
  if !test {prefs.set(mode,forKey:"mode");prefs.set(scale,forKey:"scale");prefs.set(win.level == .normal,forKey:"normal")}
 }
 func windowDidMove(_ n:Notification){if !test {prefs.set(NSStringFromRect(win.frame),forKey:"rect")}}
 func applicationDidChangeScreenParameters(_ n:Notification){place(win.screen ?? NSScreen.main!)}
 @objc func action(_ item:NSMenuItem){run(item.tag)}
 func run(_ id:Int){
  switch id {
  case 0: win.ignoresMouseEvents=false;win.makeKeyAndOrderFront(nil);NSApp.activate(ignoringOtherApps:true)
  case 1: if win.isVisible {win.orderOut(nil)} else {run(0)}
  case 2: win.ignoresMouseEvents.toggle()
  case 3: win.level = win.level == .floating ? .normal : .floating; sync()
  case 4...7: mode=["town","island","strip","tiny"][id-4];win.ignoresMouseEvents=false;place(win.screen ?? NSScreen.main!)
  case 8...10: align=id-8;place(win.screen ?? NSScreen.main!)
  case 11,12: scale=min(1.6,max(0.72,scale+(id==11 ? -0.1:0.1)));place(win.screen ?? NSScreen.main!)
  case 13: NSApp.terminate(nil)
  default: if NSScreen.screens.indices.contains(id-14){place(NSScreen.screens[id-14])}
  }
 }
 func userContentController(_ c:WKUserContentController,didReceive message:WKScriptMessage){
  guard let s=message.body as? String else{return}
  if s=="ready"{win.backgroundColor = .clear;sync()}
  else if s=="height" && mode=="strip"{
   stripHeight = stripHeight == 174 ? 216 : stripHeight == 216 ? 260 : 174
   if !test {prefs.set(stripHeight,forKey:"stripHeight")}
   place(win.screen ?? NSScreen.main!)
  }
  else if s=="drag",let e=NSApp.currentEvent,e.type == .leftMouseDown || e.type == .leftMouseDragged {win.performDrag(with:e)}
  else if let i=Int(s){run(i)}
  else if s.hasPrefix("json"){
   let p=NSSavePanel();p.nameFieldStringValue="Hearth.json"; if p.runModal() == .OK,let u=p.url{try? Data(s.dropFirst(4).utf8).write(to:u)}
  } else if s=="import" {
   let p=NSOpenPanel();p.message="Replace current village with selected save"
   if p.runModal() == .OK,let u=p.url,let d=try? String(contentsOf:u,encoding:.utf8){view.callAsyncJavaScript("window.receive(data)",arguments:["data":d],in:nil,in:.page,completionHandler:nil)}
  } else if s.hasPrefix("data:image/png;base64,"),let d=Data(base64Encoded:String(s.dropFirst(22))){
   let p=NSSavePanel();p.nameFieldStringValue="Hearth.png"; if p.runModal() == .OK,let u=p.url{try? d.write(to:u)}
  } else {print(s)}
 }
}
class GameWindow:NSWindow{override var canBecomeKey:Bool{true}}
let app=NSApplication.shared
let host=Host()
app.delegate=host
app.setActivationPolicy(.regular)
app.run()
