"""Build a local screenshot test host. Uses an ephemeral store, never a user's current game."""
from pathlib import Path
import subprocess as sp
import shutil
sp.run(['./build.command'],check=True)
bundle=Path('HearthQA.app/Contents')
shutil.copytree('HearthLiving.app/Contents',bundle,dirs_exist_ok=True)
plist=bundle/'Info.plist'
plist.write_text(plist.read_text().replace('org.unseeninteractive.hearthliving','org.unseeninteractive.hearthqa'))
src=Path('main.swift').read_text().replace('=="Preview.app"','=="HearthQA.app"')
start=src.index('  if test {Dispatch')
end=src.index(' func place(',start)
# Record launch events in the isolated test bundle only.
html=bundle/'Resources/index.html'
html.write_text(html.read_text().replace("if(booting)afterPaint", "if(booting)send('qa-studio');if(booting)afterPaint").replace("afterPaint(()=>loadArt","send('qa-loading');afterPaint(()=>loadArt"))
src=src.replace('  if s=="ready"',r'''  if s.hasPrefix("qa-"){
   let url=Bundle.main.bundleURL.deletingLastPathComponent().appendingPathComponent("docs/living/"+String(s.dropFirst(3))+".png")
   view.takeSnapshot(with:nil){im,_ in
    if let data=im?.tiffRepresentation {try? NSBitmapImageRep(data:data)?.representation(using:.png,properties:[:])?.write(to:url)}
   }
   return
  }
  if s=="ready"''')
script=r"""
  if test {DispatchQueue.main.asyncAfter(deadline:.now()+3){ self.shoot(0) }}
 }
 func movie(_ dir:URL){
  let path=dir.appendingPathComponent("walk.gif")
  guard let gif=CGImageDestinationCreateWithURL(path as CFURL,"com.compuserve.gif" as CFString,36,nil) else {NSApp.terminate(nil);return}
  CGImageDestinationSetProperties(gif,[kCGImagePropertyGIFDictionary:[kCGImagePropertyGIFLoopCount:0]] as CFDictionary)
  let start=ProcessInfo.processInfo.systemUptime
  func frame(_ i:Int){
   let config=WKSnapshotConfiguration()
   config.snapshotWidth=340
   self.view.takeSnapshot(with:config){image,error in
    if let cg=image?.cgImage(forProposedRect:nil,context:nil,hints:nil){
     CGImageDestinationAddImage(gif,cg,[kCGImagePropertyGIFDictionary:[kCGImagePropertyGIFDelayTime:0.16]] as CFDictionary)
    }
    if i==35{
     _=CGImageDestinationFinalize(gif)
     NSApp.terminate(nil)
    }else{
     let delay=max(0.01,Double(i+1)*0.16-(ProcessInfo.processInfo.systemUptime-start))
     DispatchQueue.main.asyncAfter(deadline:.now()+delay){frame(i+1)}
    }
   }
  }
  frame(0)
 }
 func shoot(_ i:Int){
  let folder=Bundle.main.bundleURL.deletingLastPathComponent().appendingPathComponent("docs/living")
  let scenes=[
    ("title","void 0"),
    ("about","menu('about')"),
    ("guide","enter();show('Guide')"),
    ("options","show('Options')"),
    ("more","titleScene()"),

    ("credits","menu('credits')"),
    ("gallery","enter();save();titleScene();menu('gallery')"),
    ("camp","enter();w.paused=false;refresh()"),
    ("town","w=willowbend();advance(127);w.paused=true;show()"),
    ("rain","advance(228);show()"),
    ("sunset","advance(110);w.sky='Sunset';show()"),
    ("night","advance(66);w.sky='Night';show()"),
    ("person","advance(201);w.sky='Day';who=2;show('Resident')"),
    ("lane","w.sky='Sunset';zoom=1.65;observing=true;show()"),
    ("ledger","resetCamera();observing=false;show('Ledger')"),
    ("paused","show()"),
    ("industry","w=willowbend();w.stock[0]=188;w.stock[1]=140;w.tech.push(4,5,6);build(24,34);build(26,28);build(46,27);commission('Wildflower study','Learning','Observe the orchard',3,true);advance(360);w.paused=true;w.sky='Day';if(w.stock[3]>=40)spend(3,40);launchTrade();advance(29);show()"),
    ("project","show('Projects')"),
    ("harbor","show('Harbor')"),
    ("museum","show('Museum')"),
    ("ridge","w.biome=1;show()"),
    ("winter","advance(5400);w.sky='Day';show()"),
    ("history","advance(1500);show('History')"),
    ("island","show()"),
    ("tiny","show()"),
    ("strip","resetCamera();observing=false;show()")]
  if i==scenes.count {
   self.run(4)
   self.view.evaluateJavaScript("w.caption=true;w.brand=true;postcard().split(',')[1]"){v,_ in
    if let str=v as? String,let data=Data(base64Encoded:str){try? data.write(to:folder.appendingPathComponent("postcard.png"))}
   }
   self.run(2);let pass=self.win.ignoresMouseEvents;self.run(0)
   try? "pass-through flag \(pass), restored \(!self.win.ignoresMouseEvents)".write(to:folder.appendingPathComponent("window.txt"),atomically:true,encoding:.utf8)
   self.view.evaluateJavaScript("w=willowbend();advance(121);w.sky='Sunset';zoom=1.85;observing=true;show();void 0"){_,_ in
    DispatchQueue.main.asyncAfter(deadline:.now()+0.6){ self.movie(folder) }
   }
   return
  }
  if scenes[i].0=="tiny" {self.run(7)} else if scenes[i].0=="island" {self.run(5)} else if i==scenes.count-1 {self.run(6)}
  self.view.evaluateJavaScript("document.querySelector('aside').style.animation='none';"+scenes[i].1+";void 0"){_,error in
   if let error=error{try? String(describing:error).write(to:folder.appendingPathComponent("error-".appending(scenes[i].0)),atomically:true,encoding:.utf8)}
   DispatchQueue.main.asyncAfter(deadline:.now()+1.35){
    self.view.takeSnapshot(with:nil){im,err in
     if let data=im?.tiffRepresentation { try? NSBitmapImageRep(data:data)?.representation(using:.png,properties:[:])?.write(to:folder.appendingPathComponent(scenes[i].0+".png")) }
     self.shoot(i+1)
    }
   }
  }
 }
"""
Path('/tmp/hearth-preview.swift').write_text(src[:start]+script+src[end:])
sp.run(['swiftc','-module-cache-path','/tmp/hearth-cache','/tmp/hearth-preview.swift','-o',bundle/'MacOS/Hearth'],check=True)
sp.run(['codesign','--force','--sign','-','HearthQA.app'],check=True)
