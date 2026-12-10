import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import vm from 'node:vm';
import {generatePdf} from './pdf.js';
import {CATALOG} from './core.js';

test('rendu V16 : deux copies en flux continu sur des pages A4',async()=>{
  const originalFetch=globalThis.fetch;
  globalThis.fetch=async url=>({ok:true,arrayBuffer:async()=>{const b=await readFile(new URL(url));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);}});
  for(const file of ['pdf-lib.min.js','fontkit.umd.min.js','qrcode.js'])vm.runInThisContext(await readFile(new URL(file,import.meta.url),'utf8'));
  const {PDFDocument}=globalThis.PDFLib;
  try{
    const d={receipt:'123456781226',order:'LAB123456781226',name:'ESSIS FLORE',isn:'89523171126',sex:'F',age:12,months:0,days:0,registrar:'KOUAME AFFOUE SABINE',cashier:'AKA OI AKA LAURENT',paid:'08/12/2026, 09:18:54',issued:'08/12/2026, 09:19:00',items:CATALOG.map(x=>({label:x.label,price:x.price})),total:CATALOG.reduce((n,x)=>n+x.price,0)};
    const bytes=await generatePdf(d);
    await writeFile(new URL('./output/pdf/Apercu_toutes_prestations_une_page.pdf',import.meta.url),bytes);
    const pdf=await PDFDocument.load(bytes);
    assert.ok(pdf.getPageCount()>=2);
    for(const page of pdf.getPages())assert.deepEqual([page.getWidth(),page.getHeight()],[595,841]);
    const short={...d,items:d.items.slice(0,4),total:d.items.slice(0,4).reduce((n,x)=>n+x.price,0)};
    const shortBytes=await generatePdf(short);
    await writeFile(new URL('./output/pdf/Apercu_4_prestations_marges_modele.pdf',import.meta.url),shortBytes);
    const shortPdf=await PDFDocument.load(shortBytes);
    assert.equal(shortPdf.getPageCount(),2);
    for(const page of shortPdf.getPages())assert.deepEqual([page.getWidth(),page.getHeight()],[595,841]);
    const two={...d,items:d.items.slice(0,2),total:d.items.slice(0,2).reduce((n,x)=>n+x.price,0)};
    const twoBytes=await generatePdf(two);
    await writeFile(new URL('./output/pdf/Apercu_2_prestations_modele.pdf',import.meta.url),twoBytes);
    const twoPdf=await PDFDocument.load(twoBytes);
    assert.equal(twoPdf.getPageCount(),2);
    for(const page of twoPdf.getPages())assert.deepEqual([page.getWidth(),page.getHeight()],[595,841]);
  }finally{globalThis.fetch=originalFetch;}
});
