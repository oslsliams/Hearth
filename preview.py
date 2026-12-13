"""Build a local screenshot test host. Uses an ephemeral store, never a user's current game."""
from pathlib import Path
import subprocess as sp
import shutil
sp.run(['./build.command'],check=True)
bundle=Path('HearthQA.app/Contents')
shutil.copytree('Hearth.app/Contents',bundle,dirs_exist_ok=True)
plist=bundle/'Info.plist'
plist.write_text(plist.read_text().replace('org.unseeninteractive.hearth','org.unseeninteractive.hearthqa'))
src=Path('main.swift').read_text().replace('=="Preview.app"','=="HearthQA.app"')
start=src.index('  if test {Dispatch')
end=src.index(' func place(',start)
script=r"""
  if test {DispatchQueue.main.asyncAfter(deadline:.now()+3){ self.shoot(0) }}
 }
 func shoot(_ i:Int){
  let folder=Bundle.main.bundleURL.deletingLastPathComponent().appendingPathComponent("comparison")
  let demo=try! String(contentsOf:Bundle.main.url(forResource:"Orchard",withExtension:"json")!,encoding:.utf8)
  let scenes=[
    ("camp","w.paused=true;refresh()"),
    ("town","receive(JSON.stringify("+demo+"));w.paused=false;advance(45);w.paused=true;w.sky='Sunset';document.getElementById('notice').hidden=true;show()"),
    ("night","w.sky='Rain';w.clock=405;refresh()"),
    ("book","w.sky='Sunset';show('Build')"),
    ("lane","if(typeof zoom!='undefined'){zoom=1.65;observing=true};w.sky='Night';show()"),
    ("person","if(typeof resetCamera!='undefined')resetCamera();w.sky='Auto';w.clock=120;show('Resident')"),
    ("garden","w=migrate(JSON.parse(JSON.stringify(window.tours[1])));advance(52);w.paused=true;show()"),
    ("strip","show()")]
  if i==scenes.count {
   self.run(4); self.run(2);let pass=self.win.ignoresMouseEvents;self.run(0)
   try? "pass-through flag \(pass), restored \(!self.win.ignoresMouseEvents)".write(to:folder.appendingPathComponent("window.txt"),atomically:true,encoding:.utf8)
   NSApp.terminate(nil);return
  }
  if i==7 {self.run(6)}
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
shutil.copy('Orchard.json',bundle/'Resources')
sp.run(['swiftc','-module-cache-path','/tmp/hearth-cache','/tmp/hearth-preview.swift','-o',bundle/'MacOS/Hearth'],check=True)
sp.run(['codesign','--force','--sign','-','HearthQA.app'],check=True)
