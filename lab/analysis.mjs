export function analyze(bytes){const counts=new Uint32Array(256);for(const b of bytes)counts[b]++;let entropy=0,unique=0,max=0;for(const count of counts){if(!count)continue;unique++;max=Math.max(max,count);const p=count/bytes.length;entropy-=p*Math.log2(p)}return {counts,entropy,unique,max,length:bytes.length}}

export function sample(kind){const bytes=new Uint8Array(4096);for(let i=0;i<bytes.length;i++)bytes[i]=kind==="repeated"?65:kind==="uniform"?i%256:i%64<40?0:i%8<4?0x4d:((i*17)%256);return bytes}

export function hexDump(bytes){const rows=[];for(let i=0;i<Math.min(bytes.length,128);i+=16){const row=Array.from(bytes.slice(i,i+16),b=>b.toString(16).padStart(2,"0").toUpperCase());rows.push(i.toString(16).padStart(4,"0").toUpperCase()+"  "+row.join(" "))}return rows.join("\n")||"(empty file)"}
