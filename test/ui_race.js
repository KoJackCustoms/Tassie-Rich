const {chromium}=require('playwright');
(async()=>{const br=await chromium.launch();const A=await br.newPage({viewport:{width:1300,height:800}});const errs=[];A.on('pageerror',e=>errs.push(e.message));
 await A.goto('file:///mnt/user-data/outputs/tassie-rich-preview.html');await A.waitForSelector('#btnHost');await A.click('#btnHost');await A.fill('#name','Developer_Ko');await A.click('#nameGo');
 await A.waitForSelector('#rl-map');await A.click('#rulesGo');await A.waitForSelector('#lb-add');await A.click('#lb-add');await A.click('#lb-add');await A.click('#lb-start');
 await A.waitForSelector('#race',{timeout:20000});await A.waitForTimeout(8500);await A.screenshot({path:'race_mid.png'});
 await A.waitForTimeout(13000);const has=await A.evaluate(()=>!!document.getElementById('race'));await A.screenshot({path:'race_end.png'});
 await A.waitForTimeout(6000);const has2=await A.evaluate(()=>!!document.getElementById('race'));
 console.log('overlay at 21s',has,'at 27s',has2,errs);await br.close()})()
