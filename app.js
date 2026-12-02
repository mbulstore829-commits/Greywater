const $=id=>document.getElementById(id);
let running=false,timer=null,step=0,history=[],points=[];
let vals={ph:7.2,tds:420,turb:4.1,level:68},fault=null,resultFull=false,wifi=true,sensorValid=true;
function safe(){return sensorValid&&vals.ph>=6.5&&vals.ph<=8.5&&vals.turb<5&&vals.tds<500&&vals.level>=15&&!resultFull}
function stop(reason){running=false;clearInterval(timer);timer=null;$('notice').textContent=reason;render()}
function render(){
 $('ph').textContent=sensorValid?vals.ph.toFixed(1):'ERR';$('tds').textContent=sensorValid?Math.round(vals.tds):'ERR';$('turb').textContent=sensorValid?vals.turb.toFixed(1):'ERR';$('level').textContent=Math.round(vals.level);
 const ok=safe(),pump=running&&ok,valve=ok&&step>=3;
 $('pump').textContent=pump?'MENYALA':'MATI';$('pump').className=pump?'on':'off';
 $('valve').textContent=valve?'TERBUKA':'TERTUTUP';$('valve').className=valve?'on':'off';
 $('systemStatus').textContent=!sensorValid?'SENSOR ERROR':resultFull?'BAK HASIL PENUH':vals.level<15?'LEVEL RENDAH':!ok?'PERLU PERIKSA':running?'PROSES BERJALAN':'SIAP';
 $('systemStatus').className='status '+(ok?'good':'bad');
 $('stage').textContent=['Menunggu','Pra-filter','Filtrasi media','Evaluasi kualitas','Bak hasil'][step]||'Menunggu';
 for(let i=1;i<=4;i++)$('s'+i).classList.toggle('active',step===i);
 $('connection').textContent=wifi?'● SIMULASI AKTIF':'● WI-FI TERPUTUS';draw();
}
function log(status){let now=new Date().toLocaleTimeString('id-ID');history.unshift({now,...vals,status});history=history.slice(0,15);
 $('history').innerHTML=history.map(x=>`<tr><td>${x.now}</td><td>${x.ph.toFixed(1)}</td><td>${Math.round(x.tds)}</td><td>${x.turb.toFixed(1)}</td><td>${Math.round(x.level)}%</td><td>${x.status}</td></tr>`).join('')}
function tick(){if(!running)return;
 if(!sensorValid){stop('FAULT: data sensor tidak valid. Pompa OFF dan katup tertutup (fail-safe).');log('SENSOR ERROR');return}
 if(vals.level<15){stop('INTERLOCK: level sumber rendah. Pompa dihentikan untuk mencegah dry-run.');log('LEVEL RENDAH');return}
 if(resultFull){stop('INTERLOCK: bak hasil penuh. Pompa dihentikan dan katup keluaran ditutup.');log('BAK PENUH');return}
 step=Math.min(4,step+1);vals.ph=Math.max(6.2,Math.min(8.8,vals.ph+(Math.random()-.48)*.10));vals.tds=Math.max(260,vals.tds-Math.random()*12);vals.turb=Math.max(1.2,vals.turb-Math.random()*.3);vals.level=Math.max(8,vals.level-2);
 if(!safe()){stop('ALARM: indikator kualitas di luar rentang operasi demo. Keluaran ditahan; lakukan pemeriksaan/recirculation.');log('KUALITAS PERIKSA');return}
 $('notice').textContent=wifi?'Proses berjalan. Data simulasi diperbarui.':'Wi-Fi putus: kendali lokal tetap berjalan, telemetri tidak terkirim.';
 log('NORMAL');points.push(vals.turb);points=points.slice(-30);render();
 if(step===4){stop('Siklus filtrasi simulasi selesai. Periksa indikator dan riwayat.');}
}
function start(){if(running)return;if(!safe()){render();$('notice').textContent='Tidak dapat mulai: interlock aktif. Reset atau pilih kondisi normal.';return}
 running=true;step=0;$('notice').textContent='Skenario otomatis dimulai.';render();timer=setInterval(tick,1400)}
function reset(){running=false;clearInterval(timer);timer=null;step=0;history=[];points=[];vals={ph:7.2,tds:420,turb:4.1,level:68};fault=null;resultFull=false;wifi=true;sensorValid=true;$('history').innerHTML='';$('testResult').textContent='Simulasi kembali ke kondisi awal.';$('notice').textContent='Siap untuk pengujian.';render()}
$('start').onclick=start;$('stop').onclick=()=>stop('Proses dihentikan oleh pengguna.');$('reset').onclick=reset;
document.querySelectorAll('[data-test]').forEach(btn=>btn.addEventListener('click',()=>{
 reset();fault=btn.dataset.test;
 if(fault==='normal'){$('testResult').textContent='NORMAL: sensor valid, level cukup, bak hasil tersedia. Sistem boleh menjalankan pompa dan siklus filtrasi.';start()}
 if(fault==='sensor'){sensorValid=false;$('testResult').textContent='UJI SENSOR GAGAL: sensor dianggap terputus. Lulus jika pompa MATI dan katup TERTUTUP.';render();stop('FAULT SENSOR: aktuator dipaksa OFF.')}
 if(fault==='low'){vals.level=8;$('testResult').textContent='UJI LEVEL RENDAH: level sumber 8%. Lulus jika pompa tidak dapat dijalankan.';render();stop('INTERLOCK LEVEL: pompa OFF untuk mencegah dry-run.')}
 if(fault==='full'){resultFull=true;$('testResult').textContent='UJI BAK PENUH: saklar level bak hasil aktif. Lulus jika pompa OFF dan katup tertutup.';render();stop('INTERLOCK BAK HASIL PENUH: aliran dihentikan.')}
 if(fault==='quality'){vals.ph=9.2;vals.turb=8.5;$('testResult').textContent='UJI KUALITAS BURUK: pH 9,2 dan turbidity simulasi 8,5. Lulus jika keluaran ditahan.';render();stop('ALARM KUALITAS: keluaran ditahan karena indikator di luar rentang demo.')}
 if(fault==='wifi'){wifi=false;$('testResult').textContent='UJI WI-FI PUTUS: telemetri terputus. Lulus jika kontrol lokal tetap aktif dan interlock tetap bekerja.';render();start()}
}));
$('export').onclick=()=>{let rows=[['waktu','ph','tds_mg_l','turbidity_simulasi','level_percent','status'],...history.map(x=>[x.now,x.ph,x.tds,x.turb,x.level,x.status])];let blob=new Blob([rows.map(r=>r.join(',')).join('\n')],{type:'text/csv'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='riwayat-greywater.csv';a.click();URL.revokeObjectURL(a.href)};
function draw(){let c=$('chart'),ctx=c.getContext('2d'),w=c.width,h=c.height;ctx.clearRect(0,0,w,h);ctx.strokeStyle='#e2e8f0';for(let y=25;y<h;y+=45){ctx.beginPath();ctx.moveTo(35,y);ctx.lineTo(w-10,y);ctx.stroke()}ctx.strokeStyle='#0891b2';ctx.lineWidth=3;ctx.beginPath();(points.length?points:[4.1]).forEach((v,i)=>{let x=40+i*(w-60)/29,y=h-25-v*20;if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)});ctx.stroke();ctx.fillStyle='#475569';ctx.font='14px Arial';ctx.fillText('Tren kekeruhan (data sintetis)',40,18)}
render();