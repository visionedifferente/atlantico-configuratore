// QR code vettoriale per la stampa, generato con CoreImage di macOS.
//
//     swift strumenti/qr.swift "https://atlantico.visionedifferente.com" assets/qr/atlantico-qr.svg
//
// Correzione d'errore Q (25%): regge bene una stampa a secco o un piccolo graffio.
// Ogni modulo diventa un quadrato in un unico tracciato nero, con 4 moduli di margine bianco.
import Foundation
import CoreImage

let args = CommandLine.arguments
guard args.count == 3 else { print("uso: swift qr.swift <testo> <file.svg>"); exit(1) }
let testo = args[1], uscita = args[2]

let filtro = CIFilter(name: "CIQRCodeGenerator")!
filtro.setValue(testo.data(using: .utf8), forKey: "inputMessage")
filtro.setValue("Q", forKey: "inputCorrectionLevel")
let img = filtro.outputImage!                       // 1 pixel = 1 modulo, già con 1 modulo di margine
let est = img.extent
let ctx = CIContext()
let w = Int(est.width), h = Int(est.height)
var pix = [UInt8](repeating: 0, count: w * h * 4)
ctx.render(img, toBitmap: &pix, rowBytes: w * 4, bounds: est, format: .RGBA8, colorSpace: CGColorSpaceCreateDeviceRGB())

let margine = 3                                     // + 1 già presente = 4 moduli, come da norma
let lato = w + 2 * margine
var d = ""
for y in 0..<h {
  for x in 0..<w where pix[(y * w + x) * 4] < 128 {
    d += "M\(x + margine) \(y + margine)h1v1h-1z"
  }
}
let svg = """
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 \(lato) \(lato)" shape-rendering="crispEdges">
<rect width="\(lato)" height="\(lato)" fill="#fff"/><path d="\(d)" fill="#000"/></svg>

"""
try! svg.write(toFile: uscita, atomically: true, encoding: .utf8)
print("\(uscita): \(w - 2) × \(h - 2) moduli")
