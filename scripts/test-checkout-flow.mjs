import puppeteer from 'puppeteer-core';
import assert from 'node:assert/strict';
const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const customer={_id:'customer',fullName:'Preview Customer',mobileNumber:'9999999999'};
const slot='10:00 AM - 12:00 PM';
const date=new Date(Date.now()+86400000).toISOString().slice(0,10);
try {
for(const scenario of (process.argv.slice(2).length ? process.argv.slice(2) : ['cod','manual','unavailable','razorpay','authenticated','expired','slotretry'])) {
 const page=await browser.newPage(); const writes=[]; let verified=false; let expired=false; let slotRequests=0; let profileFinished=false; let resumeFailed=false;
 await page.evaluateOnNewDocument(({customer,scenario})=>{
  if(!sessionStorage.getItem('fixture')) {
   sessionStorage.setItem('fixture','1');
   localStorage.removeItem('localpintu-auth');
   localStorage.setItem('localpintu-cart-v1',JSON.stringify([{planId:'plan',serviceId:'service',categoryId:'category',childId:'child',quantity:1,price:199,planTitle:'Checkup'}]));
   localStorage.setItem('localpintu-location',JSON.stringify({version:9,ownerKey:['authenticated','expired'].includes(scenario)?customer._id:'',serviceAvailable:true,addressSource:'manual',state:{_id:'state',name:'Rajasthan'},city:{_id:'city',name:'Jaipur'},area:{_id:'area',name:'Test area'},pincode:{_id:'pin',code:'302026'}}));
   if(['authenticated','expired'].includes(scenario))localStorage.setItem('localpintu-auth',JSON.stringify({token:'mock',customer}));
  }
  window.Razorpay=class {constructor(options){window.paymentOptions=options;}open(){window.paymentOpened=true;}};
 },{customer,scenario});
 await page.setRequestInterception(true);
 page.on('request',request=>{
  const url=new URL(request.url());
  if(url.pathname.startsWith('/api/')) {
   let status=200;let body={services:[],serviceCategories:[],childServices:[],servicePlans:[],products:[],offers:[],states:[],cities:[],areas:[],pincodes:[],data:{},customer};
   if(request.method()==='OPTIONS')return request.respond({status:204,headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization,content-type','Access-Control-Allow-Methods':'GET,POST,PUT'}});
   if(url.pathname.endsWith('/profile') && request.method()!=='GET' && scenario==='slowprofile')return setTimeout(()=>{profileFinished=true;request.respond({status:200,contentType:'application/json',headers:{'Access-Control-Allow-Origin':'*'},body:JSON.stringify({customer})}).catch(()=>{});},10000);
   if(scenario==='resumepricingfailure' && verified && ['/pricing-settings','/service-plans'].some(path=>url.pathname.endsWith(path))){status=500;body={message:'Temporary catalogue outage'};}
   if(url.pathname.endsWith('/slot-settings'))body={enabledSlots:[slot]};
   if(url.pathname.endsWith('/slot-availability')) { slotRequests++; if((scenario==='slotretry' && slotRequests===1) || (scenario==='resumeretry' && verified && !resumeFailed && (resumeFailed=true))) { status=500; body={message:'Temporary availability failure'}; } else body={slots:[{timeSlot:slot,available:!(scenario==='unavailable'&&verified)}]}; }
   if(url.pathname.endsWith('/slot-availability') && scenario==='instant')return setTimeout(()=>request.respond({status:200,contentType:'application/json',headers:{'Access-Control-Allow-Origin':'*'},body:JSON.stringify(body)}).catch(()=>{}),3000);
   if(url.pathname.endsWith('/verify-otp')){verified=true;body={token:'mock',customer};}
   if(url.pathname.endsWith('/bookings')&&request.method()==='POST'){
    if(scenario==='unavailable'){ status=409;body={message:'This time slot is fully booked. Please choose another slot.'}; }
    else if(scenario==='expired'&&!expired){expired=true;status=401;body={message:'Session expired'};}
    else {writes.push(JSON.parse(request.postData()));body={booking:{_id:'booking',bookingNumber:'TEST-1',status:'Payment Pending',paymentStatus:'Pending',...writes.at(-1)}};}
   }
   if(url.pathname.endsWith('/razorpay/order'))body={key:'mock',orderId:'order',paymentId:'payment',amount:19900};
   if(url.pathname.endsWith('/bookings/booking'))body={booking:{_id:'booking',bookingNumber:'TEST-1',status:'Payment Pending',paymentStatus:'Pending',...writes.at(-1)}};
   if(url.pathname.endsWith('/payu/initiate'))body={action:'http://127.0.0.1:5173/mock-payu',fields:{txnid:'mock'}};
   return request.respond({status,contentType:'application/json',headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization,content-type'},body:JSON.stringify(body)});
  }
  if(url.pathname==='/mock-payu')return request.respond({status:200,contentType:'text/html',body:'<h1>Mock PayU - no payment made</h1>'});
  if(url.origin!=='http://127.0.0.1:5173')return request.abort();
  request.continue();
 });
 await page.goto('http://127.0.0.1:5173/checkout',{waitUntil:'networkidle2'});
 await page.waitForSelector('.checkout-layout');
 if(scenario==='missingname') { await page.$eval('.checkout-summary .primary-action',el=>el.click()); await page.waitForFunction(()=>[...document.querySelectorAll('[data-sonner-toast]')].some(el=>el.textContent.includes('Enter your name first'))); assert.equal(writes.length,0); console.log('PASS missing name shows Sonner toast'); await page.close(); continue; }
 if(!['authenticated','expired'].includes(scenario))await page.type('input[autocomplete="name"]',scenario==='slowprofile'?'Updated Customer':'Preview Customer');
 if(scenario==='manual')await page.evaluate(()=>[...document.querySelectorAll('.location-mode-options button')].find(el=>el.textContent.includes('Enter address manually')).click());
 if(scenario!=='gpsaddress')await page.type('textarea','House 42');
 await page.$eval('input[type="date"]',(el,value)=>{Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,value);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));},date);
 if(scenario==='slotretry') { /* Timing options are already prefetched; no retry click is necessary. */ }
 if(scenario==='instant') { await page.waitForFunction(slot=>{const select=document.querySelector('.checkout-visit-card select');return select&&!select.disabled&&[...select.options].some(option=>option.value===slot);},{timeout:1000},slot); }
 await page.waitForFunction(slot=>[...document.querySelectorAll('select option')].some(el=>el.value===slot&&!el.disabled),{},slot);
 await page.select('.checkout-visit-card select',slot);
 if(['razorpay','dismiss','payuback'].includes(scenario))await page.$eval('.payment-option',el=>el.click());
 if(scenario==='payuback')await page.evaluate(()=>[...document.querySelectorAll('.payment-option')].find(el=>el.textContent.includes('PayU')).click());
 else if(!['razorpay','dismiss'].includes(scenario))await page.evaluate(()=>[...document.querySelectorAll('.payment-option')].find(el=>el.textContent.includes('Cash on Service')).click());
 await page.waitForFunction(()=>!document.querySelector('.checkout-summary .primary-action').disabled);
 await page.$eval('.checkout-summary .primary-action',el=>el.click());
 if(scenario!=='authenticated'){
  await page.waitForSelector('.customer-login-form').catch(async error=>{console.log(scenario,page.url(),await page.evaluate(()=>document.body.innerText));throw error;});
  await page.reload({waitUntil:'networkidle2'});
  await page.type('.customer-login-form input','9999999999');await page.$eval('.customer-login-submit',el=>el.click());
  await page.waitForSelector('input[autocomplete="one-time-code"]');
  await page.type('input[autocomplete="one-time-code"]','123456');await page.$eval('.customer-login-submit',el=>el.click());
 }

 if(scenario==='unavailable'){
  await page.waitForSelector('.checkout-error');assert.equal(writes.length,0);
  assert.equal(await page.$eval('input[type="date"]',el=>el.value),date);
  assert.equal(await page.$eval('textarea',el=>el.value),'House 42');
 }else{
  if(scenario==='payuback'){
   await page.waitForFunction(()=>location.pathname==='/mock-payu');
   await page.evaluate(()=>history.back());
   await page.waitForFunction(()=>location.pathname==='/checkout');
   await page.waitForFunction(()=>document.querySelector('.checkout-summary .primary-action')&&!document.querySelector('.checkout-summary .primary-action').disabled);
   await page.$eval('.checkout-summary .primary-action',el=>el.click());
   await page.waitForFunction(()=>location.pathname==='/mock-payu');
   assert.equal(writes.length,1);console.log('PASS PayU back and retry uses same unpaid booking');await page.close();continue;
  }
  if(['razorpay','dismiss'].includes(scenario)){
   await page.waitForFunction(()=>window.paymentOpened);
   assert.ok(page.url().includes('/checkout'));
   if(scenario==='dismiss'){
    await page.evaluate(()=>window.paymentOptions.modal.ondismiss());
    await page.waitForSelector('.checkout-error');
    assert.equal(writes.length,1);
    await page.reload({waitUntil:'networkidle2'});
    await page.waitForFunction(()=>document.querySelector('.checkout-summary .primary-action')&&!document.querySelector('.checkout-summary .primary-action').disabled);
    await page.$eval('.checkout-summary .primary-action',el=>el.click());
    await page.waitForFunction(()=>window.paymentOpened);
    assert.equal(writes.length,1);
   }
   await page.evaluate(()=>window.paymentOptions.handler({razorpay_order_id:'order',razorpay_payment_id:'payment',razorpay_signature:'mock'}));
  }
  await page.waitForFunction(()=>location.pathname.includes('success')).catch(async error => { console.log('FAILED',scenario,'writes',writes.length,'slots',slotRequests,await page.evaluate(()=>document.body.innerText)); throw error; });
  if(scenario==='slowprofile')assert.equal(profileFinished,false,'Booking must finish before slow profile sync');
  assert.equal(writes.length,1);if(scenario==='resumeretry')assert.equal(slotRequests,1,'OTP continuation must not fetch slots again');assert.equal(writes[0].bookingDate,date);assert.equal(writes[0].timeSlot,slot);assert.equal(writes[0].areaId,'area');assert.ok(writes[0].customer.address.startsWith(scenario==='gpsaddress'?'Test area':'House 42'));
  assert.equal(await page.evaluate(()=>sessionStorage.getItem('localpintu-checkout-draft-v1')),null);
 }
 console.log('PASS',scenario);await page.close();
}
}finally{await browser.close();}
