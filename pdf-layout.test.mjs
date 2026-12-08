import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import vm from 'node:vm';
import {generatePdf} from './pdf.js';

test('deux copies et toutes les prestations restent sur une page A4',async()=>{
  const originalFetch=globalThis.fetch;
  globalThis.fetch=async url=>({ok:true,arrayBuffer:async()=>{const b=await readFile(new URL(url));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);}});
  for(const file of ['pdf-lib.min.js','fontkit.umd.min.js','qrcode.js'])vm.runInThisContext(await readFile(new URL(file,import.meta.url),'utf8'));
  const {PDFDocument}=globalThis.PDFLib;
  try{
    const d={receipt:'123456781226',order:'LAB123456781226',name:'ESSIS FLORE',isn:'89523171126',sex:'F',age:12,months:0,days:0,registrar:'KOUAME AFFOUE SABINE',cashier:'AKA OI AKA LAURENT',paid:'08/12/2026, 09:18:54',issued:'08/12/2026, 09:19:00',items:Array.from({length:12},(_,i)=>({label:'PRESTATION LONGUE DE LABORATOIRE '+i,price:1500})),total:18000};
    const bytes=await generatePdf(d);
    await writeFile(new URL('./output/pdf/Apercu_A4_12_prestations.pdf',import.meta.url),bytes);
    const pdf=await PDFDocument.load(bytes);
    assert.equal(pdf.getPageCount(),1);
    assert.deepEqual([pdf.getPage(0).getWidth(),pdf.getPage(0).getHeight()],[595,841]);
  }finally{globalThis.fetch=originalFetch;}
});
