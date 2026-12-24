"use strict";
/* Dar Visit web app, REST API client. Developer: Abdalmahmoud Adil Alnoor Suliman. */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
let lang=localStorage.getItem("darVisitLang")||"en";
let token=localStorage.getItem("darVisitToken")||"";
let user=null, listingFilter="", compareIds=[], facets={cities:[],districts:[],types:[]};
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money=n=>new Intl.NumberFormat(lang==="ar"?"ar-SA":"en-US").format(Math.round(n));
const titleOf=p=>lang==="ar"&&p.title_ar?p.title_ar:p.title;
const T={en:{login:"Log in",logout:"Log out",buyer:"Demo buyer",agent:"Demo agent",admin:"Demo admin",allCities:"All cities",
 allDistricts:"All districts",allTypes:"All types",results:"properties found",demo:"Demo listing",featured:"Featured",
 rooms:"rooms",baths:"baths",sqm:"sqm",perMonth:"/ month",perSqm:"SAR per sqm",view:"View and book visit",
 compare:"Compare",inCompare:"In compare",sar:"SAR",book:"Book a visit",confirmVisit:"Confirm visit request",
 loginToBook:"Log in with a demo account to book this visit.",visitBooked:"Visit requested. The agent has been notified.",
 chooseSlot:"Choose a time",about:"About this property",features:"Features",agentWord:"Listing agent",
 reviews:"Reviews",ask:"Ask the agent",send:"Send inquiry",inquirySent:"Inquiry sent to the agent.",
 myVisits:"My visits",myFavorites:"My favorites",inquiries:"Inquiries and messages",guest:"Log in to see your visits, favorites and role dashboard.",
 monthly:"Monthly payment",totalInterest:"Total interest",totalPaid:"Total paid including down payment",loan:"Loan amount",
 price:"Property price",down:"Down payment",rate:"Annual rate percent",years:"Term in years",
 selected:"selected for comparison",compareTitle:"Compare properties",welcome:"Welcome"},
ar:{login:"تسجيل الدخول",logout:"تسجيل الخروج",buyer:"مشتري تجريبي",agent:"وكيل تجريبي",admin:"مدير تجريبي",allCities:"كل المدن",
 allDistricts:"كل الأحياء",allTypes:"كل الأنواع",results:"عقار متاح",demo:"إعلان تجريبي",featured:"مميز",
 rooms:"غرف",baths:"حمامات",sqm:"متر مربع",perMonth:"/ شهر",perSqm:"ريال للمتر المربع",view:"التفاصيل وحجز زيارة",
 compare:"قارن",inCompare:"في المقارنة",sar:"ريال",book:"احجز زيارة",confirmVisit:"تأكيد طلب الزيارة",
 loginToBook:"سجل الدخول بحساب تجريبي لحجز هذه الزيارة.",visitBooked:"تم طلب الزيارة وتم إشعار الوكيل.",
 chooseSlot:"اختر الوقت",about:"عن هذا العقار",features:"المميزات",agentWord:"وكيل الإعلان",
 reviews:"التقييمات",ask:"اسأل الوكيل",send:"إرسال الاستفسار",inquirySent:"تم إرسال الاستفسار إلى الوكيل.",
 myVisits:"زياراتي",myFavorites:"المفضلة",inquiries:"الاستفسارات والرسائل",guest:"سجل الدخول لترى زياراتك ومفضلتك ولوحة دورك.",
 monthly:"القسط الشهري",totalInterest:"إجمالي الفائدة",totalPaid:"الإجمالي مع الدفعة الأولى",loan:"مبلغ التمويل",
 price:"سعر العقار",down:"الدفعة الأولى",rate:"النسبة السنوية بالمئة",years:"المدة بالسنوات",
 selected:"مختار للمقارنة",compareTitle:"مقارنة العقارات",welcome:"مرحبا"}};
const t=k=>(T[lang]&&T[lang][k])||T.en[k]||k;
function toast(msg){const el=$("#toast");el.textContent=msg;el.hidden=false;clearTimeout(toast.x);toast.x=setTimeout(()=>el.hidden=true,3400);}
async function api(path,options={}){
  const res=await fetch(path,{...options,headers:{"Content-Type":"application/json",
    ...(token?{Authorization:"Bearer "+token}:{})}});
  const data=await res.json().catch(()=>({}));
  if(!res.ok)throw new Error(data.error||"Request failed");
  return data;
}
function visual(p,scene=0){
  const h=p.hue||160,h2=(h+38)%360,villa=["villa","duplex"].includes(p.type);
  if(scene===1)return `<svg viewBox="0 0 400 240"><rect width="400" height="240" fill="hsl(${h},38%,86%)"/>
    <rect x="238" y="28" width="126" height="132" rx="8" fill="hsl(${h2},65%,82%)" stroke="#fff" stroke-width="6"/>
    <rect y="188" width="400" height="52" fill="hsl(${h},34%,52%)"/>
    <rect x="52" y="138" width="168" height="52" rx="14" fill="hsl(${h},48%,34%)"/>
    <rect x="40" y="118" width="192" height="38" rx="16" fill="hsl(${h},48%,40%)"/>
    <rect x="66" y="126" width="42" height="30" rx="8" fill="#f2c879"/></svg>`;
  if(scene===2)return `<svg viewBox="0 0 400 240"><rect width="400" height="240" fill="hsl(${h},42%,92%)"/>
    <g fill="none" stroke="hsl(${h},45%,32%)" stroke-width="5"><rect x="45" y="30" width="310" height="180" rx="6"/>
    <path d="M45 120h150M195 30v90M195 120v90M195 165h160"/></g>
    <g font-family="sans-serif" font-size="14" font-weight="700" fill="hsl(${h},40%,26%)">
    <text x="70" y="100">Living</text><text x="232" y="100">Bed</text><text x="70" y="200">Kitchen</text></g></svg>`;
  const windows=Array.from({length:12},(_,i)=>`<rect x="${150+(i%3)*38}" y="${58+Math.floor(i/3)*36}" width="22" height="24" rx="3" fill="${i%3===1?"#ffe1a1":"#fff7e2"}"/>`).join("");
  const building=villa
    ?`<path d="M105 205V128l95-66 95 66v77h-52v-58h-86v58z" fill="hsl(${h},36%,90%)"/>
      <path d="M92 132l108-78 108 78-13 15-95-68-95 68z" fill="hsl(${h},52%,32%)"/>
      <rect x="128" y="140" width="34" height="34" rx="4" fill="#ffe1a1"/><rect x="238" y="140" width="34" height="34" rx="4" fill="#fff7e2"/>`
    :`<rect x="132" y="34" width="136" height="176" rx="10" fill="hsl(${h},42%,36%)"/>${windows}
      <rect x="62" y="104" width="58" height="106" rx="8" fill="hsl(${h2},40%,46%)"/>
      <rect x="282" y="84" width="62" height="126" rx="8" fill="hsl(${h2},38%,40%)"/>`;
  return `<svg viewBox="0 0 400 240" role="img" aria-label="${esc(titleOf(p))}">
    <defs><linearGradient id="g${p.id}s${scene}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="hsl(${h},55%,30%)"/><stop offset="1" stop-color="hsl(${h2},55%,52%)"/></linearGradient></defs>
    <rect width="400" height="240" fill="url(#g${p.id}s${scene})"/><circle cx="336" cy="44" r="24" fill="#f2c879"/>
    ${building}<rect y="205" width="400" height="35" fill="hsl(${h},45%,22%)"/></svg>`;
}
function applyLang(){
  document.documentElement.lang=lang;document.documentElement.dir=lang==="ar"?"rtl":"ltr";
  $("#langBtn").textContent=lang==="ar"?"English":"العربية";
  if(lang==="ar"){
    $("#tagline").textContent="بيوت سعودية وزيارات بسهولة";
    $("#heroTitle").textContent="اعثر على بيت يعجبك. واحجز الزيارة في دقائق.";
    $("#heroSub").textContent="بيانات حية من واجهة بايثون وقاعدة بيانات SQLite. شقق وفيلات ودوبلكس وبنتهاوس ومكاتب مع حجز زيارة ومقارنة وتحليل أسعار.";
    $("#listTitle").textContent="عقارات في أنحاء السعودية";$("#analyticsTitle").textContent="تحليل الأسعار حسب الحي";
    $("#citiesTitle").textContent="الإعلانات حسب المدينة";$("#calcTitle").textContent="حاسبة التمويل العقاري";
    $("#dashTitle").textContent="مساحتي";$("#demoNote").textContent="كل الإعلانات بيانات تجريبية خيالية بالريال السعودي. كلمة مرور الحسابات التجريبية demo1234.";
  }
}
function fillSelect(sel,values,any){
  const cur=sel.value;
  sel.innerHTML=`<option value="">${esc(any)}</option>`+values.map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join("");
  sel.value=values.includes(cur)?cur:"";
}
function fillFilters(){
  fillSelect($("#heroCity"),facets.cities,t("allCities"));
  fillSelect($("#fCity"),facets.cities,t("allCities"));
  const city=$("#fCity").value;
  fillSelect($("#fDistrict"),facets.districts.filter(d=>!city||d.city===city).map(d=>d.district),t("allDistricts"));
  fillSelect($("#fType"),facets.types,t("allTypes"));
  $("#priceOut").textContent=money(Number($("#fPrice").value))+" "+t("sar");
}
function card(p){
  const inC=compareIds.includes(p.id);
  return `<article class="card propCard"><div class="propVisual" data-open="${p.id}">${visual(p)}
    <div class="chipRow"><span class="chip gold">${esc(p.listing)}</span><span class="chip">${esc(p.type)}</span>
    ${p.featured?`<span class="chip">${t("featured")}</span>`:""}<span class="chip demo">${t("demo")}</span></div>
    <button class="favBtn ${p.is_favorite?"on":""}" data-fav="${p.id}" type="button">${p.is_favorite?"♥":"♡"}</button></div>
    <div class="propBody"><h3 data-open="${p.id}">${esc(titleOf(p))}</h3>
    <div class="loc">📍 ${esc(p.district)}, ${esc(p.city)}</div>
    <div class="specs"><span>🛏 ${p.rooms} ${t("rooms")}</span><span>🛁 ${p.bathrooms} ${t("baths")}</span>
    <span>📐 ${money(p.area)} ${t("sqm")}</span>${p.review_count?`<span class="stars">★ ${p.average_rating} (${p.review_count})</span>`:""}</div>
    <div class="priceRow"><div class="price">${money(p.price)} <small>${t("sar")}${p.listing==="rent"?" "+t("perMonth"):""}</small></div>
    <div class="perSqm">${money(p.price_per_sqm)}<br>${t("perSqm")}</div></div>
    <div class="cardActions"><button class="primaryBtn" data-open="${p.id}" type="button">${t("view")}</button>
    <button class="smallBtn ${inC?"on":""}" data-compare="${p.id}" type="button">${inC?t("inCompare"):t("compare")}</button></div>
    </div></article>`;
}
async function loadListings(){
  const params=new URLSearchParams();
  const q=$("#fQuery").value.trim(); if(q)params.set("q",q);
  if($("#fCity").value)params.set("city",$("#fCity").value);
  if($("#fDistrict").value)params.set("district",$("#fDistrict").value);
  if($("#fType").value)params.set("type",$("#fType").value);
  if(listingFilter)params.set("listing",listingFilter);
  if($("#fRooms").value)params.set("minRooms",$("#fRooms").value);
  if($("#fArea").value)params.set("minArea",$("#fArea").value);
  params.set("maxPrice",$("#fPrice").value); params.set("sort",$("#fSort").value);
  try{
    const data=await api("/api/properties?"+params);
    $("#propertyGrid").innerHTML=data.properties.map(card).join("");
    $("#resultLine").textContent=data.properties.length+" "+t("results");
    bindCards();
  }catch(e){toast(e.message);}
}
function bindCards(root=document){
  root.querySelectorAll("[data-open]").forEach(el=>el.onclick=e=>{
    if(e.target.closest("[data-fav]"))return; openDetail(Number(el.dataset.open));});
  root.querySelectorAll("[data-fav]").forEach(el=>el.onclick=async e=>{
    e.stopPropagation();
    if(!user)return openAuth();
    try{await api(`/api/properties/${el.dataset.fav}/favorite`,{method:"POST",body:"{}"});
      loadListings();loadDashboard();}catch(err){toast(err.message);}
  });
  root.querySelectorAll("[data-compare]").forEach(el=>el.onclick=()=>{
    const id=Number(el.dataset.compare),i=compareIds.indexOf(id);
    if(i>=0)compareIds.splice(i,1);
    else if(compareIds.length>=4)return toast("Compare holds up to four properties.");
    else compareIds.push(id);
    renderCompareTray();loadListings();
  });
}
function renderCompareTray(){
  $("#compareTray").hidden=!compareIds.length;
  $("#compareText").textContent=compareIds.length+" "+t("selected");
}
async function loadAnalytics(){
  const a=await api("/api/analytics");
  $("#heroStats").innerHTML=`<div><strong>${a.totals.listings}</strong><span>listings</span></div>
    <div><strong>${a.totals.cities}</strong><span>cities</span></div>
    <div><strong>${a.totals.agents}</strong><span>agents</span></div>
    <div><strong>${a.totals.visits}</strong><span>visits booked</span></div>`;
  const rows=a.by_district.slice(0,8),max=Math.max(...rows.map(r=>r.avg_price_per_sqm),1);
  $("#districtChart").innerHTML=rows.map(r=>`<div class="barRow"><span>${esc(r.district)}, ${esc(r.city)}</span>
    <div class="barTrack"><div class="barFill" style="width:${Math.round(r.avg_price_per_sqm/max*100)}%"></div></div>
    <span class="barVal">${money(r.avg_price_per_sqm)}</span></div>`).join("");
  const cmax=Math.max(...a.by_city.map(r=>r.listings),1);
  $("#cityChart").innerHTML=a.by_city.map(r=>`<div class="barRow"><span>${esc(r.city)}</span>
    <div class="barTrack"><div class="barFill gold" style="width:${Math.round(r.listings/cmax*100)}%"></div></div>
    <span class="barVal">${r.listings}</span></div>`).join("");
  if(rows.length)$("#insightBox").innerHTML=`<strong>Insight:</strong> ${esc(rows[0].district)}, ${esc(rows[0].city)} leads at ${money(rows[0].avg_price_per_sqm)} SAR per sqm in this demo set.`;
}
const calc={price:1450000,down:290000,rate:4.5,years:25};
function renderCalc(){
  const fields=[["price",t("price"),300000,6000000,10000],["down",t("down"),0,2000000,10000],
                ["rate",t("rate"),0,10,.1],["years",t("years"),5,30,1]];
  $("#calcInputs").innerHTML=fields.map(([k,label,min,max,step])=>`<label>${label}
    <output id="out-${k}">${money(calc[k])}</output>
    <input type="range" data-calc="${k}" min="${min}" max="${max}" step="${step}" value="${calc[k]}"></label>`).join("");
  $$("[data-calc]").forEach(inp=>inp.oninput=async()=>{
    calc[inp.dataset.calc]=Number(inp.value);
    $("#out-"+inp.dataset.calc).textContent=money(Number(inp.value));
    updateCalc();
  });
  updateCalc();
}
async function updateCalc(){
  try{
    const r=await api("/api/calculator/mortgage",{method:"POST",body:JSON.stringify(
      {price:calc.price,downPayment:Math.min(calc.down,calc.price-1),annualRate:calc.rate,years:calc.years})});
    $("#calcResult").innerHTML=`<span>${t("monthly")}</span><div class="big">${money(r.monthly_payment)} ${t("sar")}</div>
      <div class="row"><span>${t("loan")}</span><strong>${money(r.principal)} ${t("sar")}</strong></div>
      <div class="row"><span>${t("totalInterest")}</span><strong>${money(r.total_interest)} ${t("sar")}</strong></div>
      <div class="row"><span>${t("totalPaid")}</span><strong>${money(r.total_paid)} ${t("sar")}</strong></div>`;
  }catch(e){$("#calcResult").textContent=e.message;}
}
function openModal(html){$("#modalContent").innerHTML=html;$("#modalBackdrop").hidden=false;}
function closeModal(){$("#modalBackdrop").hidden=true;}
function openAuth(){
  openModal(`<h2>${t("welcome")} · Dar Visit</h2>
    <div class="demoAccounts" style="margin:1rem 0">
      <button class="primaryBtn" data-demo="buyer@demo.sa" type="button">${t("buyer")}</button>
      <button class="ghostBtn" data-demo="agent@demo.sa" type="button">${t("agent")}</button>
      <button class="ghostBtn" data-demo="admin@demo.sa" type="button">${t("admin")}</button></div>
    <form class="formGrid" id="authForm">
      <label class="full">Email<input name="email" type="email" required value="buyer@demo.sa"></label>
      <label class="full">Password<input name="password" type="password" required value="demo1234"></label>
      <button class="primaryBtn full" type="submit">${t("login")}</button></form>`);
  $$("#modalContent [data-demo]").forEach(b=>b.onclick=()=>login(b.dataset.demo,"demo1234"));
  $("#authForm").onsubmit=e=>{e.preventDefault();const d=new FormData(e.target);login(d.get("email"),d.get("password"));};
}
async function login(email,password){
  try{
    const data=await api("/api/auth/login",{method:"POST",body:JSON.stringify({email,password})});
    token=data.token;user=data.user;localStorage.setItem("darVisitToken",token);
    closeModal();renderAuth();loadListings();loadDashboard();
    toast(t("welcome")+" "+user.name);
  }catch(e){toast(e.message);}
}
function renderAuth(){
  $("#authArea").innerHTML=user
    ?`<span class="userChip"><span class="avatar">${esc(user.name[0])}</span>${esc(user.name.split(" ")[0])}
      <button class="ghostBtn" id="logoutBtn" type="button">${t("logout")}</button></span>`
    :`<button class="primaryBtn" id="loginBtn" type="button">${t("login")}</button>`;
  const lb=$("#loginBtn");if(lb)lb.onclick=openAuth;
  const lo=$("#logoutBtn");if(lo)lo.onclick=async()=>{
    await api("/api/auth/logout",{method:"POST",body:"{}"}).catch(()=>{});
    token="";user=null;localStorage.removeItem("darVisitToken");renderAuth();loadListings();loadDashboard();};
  $("#demoAccounts").innerHTML=[["buyer@demo.sa","buyer"],["agent@demo.sa","agent"],["admin@demo.sa","admin"]]
    .map(([email,k])=>`<button class="ghostBtn" data-demo="${email}" type="button">${t(k)}</button>`).join("");
  $$("#demoAccounts [data-demo]").forEach(b=>b.onclick=()=>login(b.dataset.demo,"demo1234"));
}
let detail={id:null,scene:0,date:new Date(Date.now()+86400000).toISOString().slice(0,10),slot:null,property:null};
async function openDetail(id){
  try{
    const data=await api("/api/properties/"+id);
    detail={id,scene:0,date:new Date(Date.now()+86400000).toISOString().slice(0,10),slot:null,property:data.property};
    renderDetail();
  }catch(e){toast(e.message);}
}
async function renderDetail(){
  const p=detail.property;
  const [slotsData,reviewsData]=await Promise.all([
    api(`/api/properties/${p.id}/slots?date=${detail.date}`),
    api(`/api/properties/${p.id}/reviews`)]);
  const days=Array.from({length:14},(_,i)=>new Date(Date.now()+i*86400000));
  openModal(`<div class="detailGrid"><div>
    <div class="galleryMain">${visual(p,detail.scene)}</div>
    <div class="thumbs">${[0,1,2].map(s=>`<button type="button" data-scene="${s}" class="${detail.scene===s?"on":""}">${visual(p,s)}</button>`).join("")}</div>
    <h3 style="margin-top:1.2rem">${t("about")}</h3>
    <p class="muted">${esc(lang==="ar"&&p.description_ar?p.description_ar:p.description)}</p>
    <h3>${t("features")}</h3><div class="featureTags">${p.features.map(f=>`<span>✓ ${esc(f)}</span>`).join("")}</div>
    <h3>${t("reviews")}</h3>
    ${reviewsData.reviews.length?reviewsData.reviews.map(r=>`<div class="reviewRow"><strong>${esc(r.reviewer_name)}</strong>
      <span class="stars">${"★".repeat(r.rating)}</span><p class="muted">${esc(r.comment)}</p></div>`).join("")
      :`<p class="muted">No reviews yet.</p>`}
    </div><div>
    <div class="chipRow" style="position:static"><span class="chip gold">${esc(p.listing)}</span>
    <span class="chip">${esc(p.type)}</span><span class="chip demo">${t("demo")}</span></div>
    <h2 style="margin-top:.7rem">${esc(titleOf(p))}</h2>
    <p class="loc">📍 ${esc(p.district)}, ${esc(p.city)}</p>
    <div class="price" style="font-size:1.9rem">${money(p.price)} <small>${t("sar")}${p.listing==="rent"?" "+t("perMonth"):""}</small></div>
    <div class="specGrid"><div><strong>${p.rooms}</strong><span>${t("rooms")}</span></div>
    <div><strong>${p.bathrooms}</strong><span>${t("baths")}</span></div>
    <div><strong>${money(p.area)}</strong><span>${t("sqm")}</span></div>
    <div><strong>${money(p.price_per_sqm)}</strong><span>${t("perSqm")}</span></div></div>
    <div class="listRow"><div class="userChip"><span class="avatar">${esc((p.agent||{}).name?.[0]||"A")}</span>
      <span>${esc((p.agent||{}).name||"")}<br><small class="muted">${t("agentWord")}</small></span></div></div>
    <h3 style="margin-top:1.3rem">${t("book")}</h3>
    ${user?`<div class="dayRow">${days.map(d=>{const iso=d.toISOString().slice(0,10);
      return `<button type="button" class="dayBtn ${detail.date===iso?"on":""}" data-day="${iso}">
      <span>${d.toLocaleDateString(lang==="ar"?"ar-SA":"en-GB",{weekday:"short"})}</span><strong>${d.getDate()}</strong></button>`;}).join("")}</div>
    <p class="muted">${t("chooseSlot")}</p>
    <div class="slotGrid">${slotsData.slots.map(s=>`<button type="button" class="slotBtn ${detail.slot===s.time?"on":""}"
      data-slot="${s.time}" ${s.available?"":"disabled"}>${s.time}</button>`).join("")}</div>
    <button class="primaryBtn" id="confirmVisit" type="button" style="width:100%">${t("confirmVisit")}</button>
    <h3 style="margin-top:1.4rem">${t("ask")}</h3>
    <form class="formGrid" id="inquiryForm"><label class="full">Subject<input name="subject" required value="${esc(titleOf(p))}"></label>
    <label class="full">Message<textarea name="body" required rows="3"></textarea></label>
    <button class="ghostBtn full" type="submit">${t("send")}</button></form>`
    :`<p class="muted">${t("loginToBook")}</p><button class="primaryBtn" id="detailLogin" type="button">${t("login")}</button>`}
    </div></div>`);
  $$("[data-scene]").forEach(b=>b.onclick=()=>{detail.scene=Number(b.dataset.scene);renderDetail();});
  $$("[data-day]").forEach(b=>b.onclick=()=>{detail.date=b.dataset.day;detail.slot=null;renderDetail();});
  $$("[data-slot]").forEach(b=>b.onclick=()=>{detail.slot=b.dataset.slot;renderDetail();});
  const dl=$("#detailLogin");if(dl)dl.onclick=openAuth;
  const cv=$("#confirmVisit");
  if(cv)cv.onclick=async()=>{
    if(!detail.slot)return toast(t("chooseSlot"));
    try{await api(`/api/properties/${p.id}/visits`,{method:"POST",
      body:JSON.stringify({date:detail.date,slot:detail.slot})});
      closeModal();toast(t("visitBooked"));loadDashboard();loadAnalytics();
    }catch(e){toast(e.message);renderDetail();}
  };
  const iq=$("#inquiryForm");
  if(iq)iq.onsubmit=async e=>{e.preventDefault();const d=new FormData(iq);
    try{await api(`/api/properties/${p.id}/inquiries`,{method:"POST",
      body:JSON.stringify({subject:d.get("subject"),body:d.get("body")})});
      closeModal();toast(t("inquirySent"));loadDashboard();}catch(err){toast(err.message);}};
}
async function openCompare(){
  if(compareIds.length<2)return toast("Pick at least two properties to compare.");
  const data=await api("/api/compare?ids="+compareIds.join(","));
  const items=data.properties;
  const rows=[["",p=>visual(p)],["Price",p=>money(p.price)+" "+t("sar")],["City",p=>esc(p.city)],
    ["District",p=>esc(p.district)],["Type",p=>esc(p.type)],["Area",p=>money(p.area)+" "+t("sqm")],
    ["Rooms",p=>p.rooms],["Baths",p=>p.bathrooms],
    ["SAR per sqm",p=>`<span class="${p.id===data.best_value_id?"best":""}">${money(p.price_per_sqm)}</span>`],
    ["Rating",p=>p.review_count?p.average_rating+" ★":"-"],["Features",p=>p.features.map(esc).join(", ")]];
  openModal(`<h2>${t("compareTitle")}</h2><table class="compareTable">
    <tr><th></th>${items.map(p=>`<th>${esc(titleOf(p))}</th>`).join("")}</tr>
    ${rows.map(([label,fn])=>`<tr><th>${label}</th>${items.map(p=>`<td>${fn(p)}</td>`).join("")}</tr>`).join("")}
    </table>`);
}
async function loadDashboard(){
  const box=$("#dashboardBody");
  if(!user){box.innerHTML=`<div class="card dashCard" style="text-align:center;padding:2.6rem">
    <h3>${t("guest")}</h3><button class="primaryBtn" type="button" id="guestLogin">${t("login")}</button></div>`;
    $("#guestLogin").onclick=openAuth;return;}
  try{
    const d=await api("/api/dashboard");
    const visits=d.visits||[], inquiries=d.inquiries||[], favs=d.favorites||[];
    let extra="";
    if(d.role==="agent")extra=`<div class="card dashCard"><h3>My listings (${d.listings.length})</h3>
      ${d.listings.map(p=>`<div class="listRow"><span><strong>${esc(titleOf(p))}</strong><br>
      <span class="muted">${money(p.price)} ${t("sar")} · ${p.views} views</span></span>
      <span class="status ${p.status}">${p.status}</span></div>`).join("")}</div>`;
    if(d.role==="admin")extra=`<div class="card dashCard"><h3>Awaiting moderation (${d.pending.length})</h3>
      ${d.pending.map(p=>`<div class="listRow"><span><strong>${esc(titleOf(p))}</strong><br>
      <span class="muted">${esc(p.district)}, ${esc(p.city)}</span></span>
      <span class="rowBtns"><button class="smallBtn" data-moderate="${p.id}:approve" type="button">Approve</button>
      <button class="smallBtn" data-moderate="${p.id}:reject" type="button">Reject</button></span></div>`).join("")||'<p class="muted">Nothing pending.</p>'}
      <h3>Platform users</h3>${d.users.map(u=>`<div class="listRow"><span>${esc(u.name)}<br>
      <span class="muted">${esc(u.email)}</span></span><span class="status open">${esc(u.role)}</span></div>`).join("")}</div>`;
    box.innerHTML=`<p class="muted">${t("welcome")}, <strong>${esc(user.name)}</strong> · ${esc(user.role)}</p>
    <div class="dashGrid">
      <div class="card dashCard"><h3>${t("myVisits")} (${visits.length})</h3>
        ${visits.length?visits.map(v=>`<div class="listRow"><span><strong>${esc(v.title)}</strong><br>
          <span class="muted">${v.visit_date} · ${v.slot}</span></span>
          <span class="rowBtns"><span class="status ${v.status}">${v.status}</span>
          ${user.role==="agent"&&v.status==="pending"?`<button class="smallBtn" data-visit="${v.id}:confirmed" type="button">Confirm</button>`:""}
          ${["pending","confirmed"].includes(v.status)?`<button class="smallBtn" data-visit="${v.id}:cancelled" type="button">Cancel</button>`:""}
          </span></div>`).join(""):'<p class="muted">No visits yet.</p>'}</div>
      <div class="card dashCard"><h3>${t("myFavorites")} (${favs.length})</h3>
        ${favs.length?favs.map(p=>`<div class="listRow"><span><strong>${esc(titleOf(p))}</strong><br>
          <span class="muted">${esc(p.district)}, ${esc(p.city)}</span></span>
          <button class="smallBtn" data-open="${p.id}" type="button">${t("view")}</button></div>`).join("")
          :'<p class="muted">No favorites yet.</p>'}</div>
      <div class="card dashCard"><h3>${t("inquiries")} (${inquiries.length})</h3>
        ${inquiries.length?inquiries.map(q=>`<div class="listRow"><span><strong>${esc(q.subject)}</strong><br>
          <span class="muted">${esc(q.title)}</span></span><span class="status open">${esc(q.status)}</span></div>`).join("")
          :'<p class="muted">No inquiries yet.</p>'}</div>
      ${extra}
    </div>`;
    bindCards(box);
    box.querySelectorAll("[data-visit]").forEach(b=>b.onclick=async()=>{
      const [id,status]=b.dataset.visit.split(":");
      await api("/api/visits/"+id,{method:"PATCH",body:JSON.stringify({status})});
      loadDashboard();toast("Status updated.");});
    box.querySelectorAll("[data-moderate]").forEach(b=>b.onclick=async()=>{
      const [id,action]=b.dataset.moderate.split(":");
      await api(`/api/properties/${id}/moderate`,{method:"POST",body:JSON.stringify({action})});
      loadDashboard();loadListings();loadAnalytics();toast("Status updated.");});
  }catch(e){box.innerHTML=`<div class="card dashCard">${esc(e.message)}</div>`;}
}
async function init(){
  applyLang();
  $("#heroArt").innerHTML=visual({id:99,hue:162,type:"apartment",title:"Dar Visit",title_ar:""},0);
  facets=await api("/api/facets");
  fillFilters(); renderAuth(); renderCalc();
  if(token){try{user=(await api("/api/me")).user;renderAuth();}catch(e){token="";localStorage.removeItem("darVisitToken");}}
  await Promise.all([loadListings(),loadAnalytics(),loadDashboard()]);
  $("#langBtn").onclick=()=>{lang=lang==="ar"?"en":"ar";localStorage.setItem("darVisitLang",lang);location.reload();};
  $("#modalClose").onclick=closeModal;
  $("#modalBackdrop").addEventListener("click",e=>{if(e.target.id==="modalBackdrop")closeModal();});
  $$("#listingTabs button").forEach(b=>b.onclick=()=>{
    listingFilter=b.dataset.listing;
    $$("#listingTabs button").forEach(x=>x.classList.toggle("active",x===b));
    loadListings();});
  ["fQuery","fDistrict","fType","fRooms","fArea","fSort"].forEach(id=>{
    $("#"+id).addEventListener("input",loadListings);$("#"+id).addEventListener("change",loadListings);});
  $("#fCity").addEventListener("change",()=>{fillFilters();loadListings();});
  $("#fPrice").addEventListener("input",()=>{fillFilters();loadListings();});
  $("#clearFilters").onclick=()=>{["fQuery","fArea"].forEach(id=>$("#"+id).value="");
    ["fCity","fDistrict","fType","fRooms"].forEach(id=>$("#"+id).value="");
    $("#fPrice").value=6000000;listingFilter="";fillFilters();loadListings();};
  $("#heroSearch").onsubmit=e=>{e.preventDefault();$("#fQuery").value=$("#heroQuery").value;
    $("#fCity").value=$("#heroCity").value;fillFilters();loadListings();
    document.querySelector("#listings").scrollIntoView({behavior:"smooth"});};
  $("#openCompare").onclick=openCompare;
  $("#clearCompare").onclick=()=>{compareIds=[];renderCompareTray();loadListings();};
}
document.addEventListener("DOMContentLoaded",init);
