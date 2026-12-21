/* Single-page raster PDF, generated locally without third-party libraries. */
async function canvasPDF(canvas) {
  const flat=document.createElement('canvas');flat.width=canvas.width;flat.height=canvas.height;
  const c=flat.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,flat.width,flat.height);c.drawImage(canvas,0,0);
  const jpeg=await new Promise((resolve,reject)=>flat.toBlob(b=>b?resolve(b):reject(Error('Não foi possível gerar PDF')),'image/jpeg',.94));
  const data=new Uint8Array(await jpeg.arrayBuffer()), enc=new TextEncoder(), chunks=[], offsets=[0];let pos=0;
  const append=x=>{const bytes=typeof x==='string'?enc.encode(x):x;chunks.push(bytes);pos+=bytes.length};
  const object=(n,body)=>{offsets[n]=pos;append(n+' 0 obj\n'+body+'\nendobj\n')};
  const scale=Math.min(595.28/flat.width,841.89/flat.height),w=(flat.width*scale).toFixed(2),h=(flat.height*scale).toFixed(2);
  append('%PDF-1.4\n');object(1,'<< /Type /Catalog /Pages 2 0 R >>');object(2,'<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  object(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+w+' '+h+'] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>');
  offsets[4]=pos;append('4 0 obj\n<< /Type /XObject /Subtype /Image /Width '+flat.width+' /Height '+flat.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+data.length+' >>\nstream\n');append(data);append('\nendstream\nendobj\n');
  const cmd='q\n'+w+' 0 0 '+h+' 0 0 cm\n/Im0 Do\nQ\n';object(5,'<< /Length '+enc.encode(cmd).length+' >>\nstream\n'+cmd+'endstream');
  const xref=pos;append('xref\n0 6\n0000000000 65535 f \n'+offsets.slice(1).map(x=>String(x).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
  return new Blob(chunks,{type:'application/pdf'});
}
