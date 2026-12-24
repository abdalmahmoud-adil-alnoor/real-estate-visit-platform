"use strict";
/* Dar Visit live demo. Developer: Abdalmahmoud Adil Alnoor Suliman / عبدالمحمود عادل النور سليمان.
   Self contained, no external requests. State persists in localStorage. All listings are fictional demo data. */
const STORE_KEY = "darVisitDemoV1";
const SLOTS = ["09:00","10:30","12:00","14:00","15:30","17:00","18:30","20:00"];
const TYPES = ["apartment","villa","office","duplex","penthouse","studio"];

const I18N = {
en:{tagline:"Saudi homes, visits made simple",navListings:"Listings",navAnalytics:"Price analytics",navCalculator:"Calculator",navDashboard:"My space",
heroEyebrow:"Riyadh · Jeddah · Al Khobar · Dammam · Makkah · Madinah",heroTitle:"Find a home you love. Book the visit in minutes.",
heroSub:"Apartments, villas, duplexes, penthouses and offices across Saudi cities, with honest demo listings, side by side comparison, a mortgage and rent calculator, and agent visit booking.",
searchPh:"Search district, city or keyword",search:"Search",demoNote:"Every listing here is fictional demo data in SAR, created to show the full product flow.",
heroCardTitle:"Next available visit",listingsEyebrow:"Explore properties",listingsTitle:"Listings across Saudi Arabia",
all:"All",forSale:"For sale",forRent:"For rent",keyword:"Keyword",city:"City",district:"District",type:"Type",
minRooms:"Rooms at least",minArea:"Area at least (sqm)",maxPrice:"Max price",sort:"Sort",sortFeatured:"Featured",
sortPriceAsc:"Price low to high",sortPriceDesc:"Price high to low",sortArea:"Largest area",sortRating:"Top rated",
favOnly:"Favorites only",clear:"Clear filters",emptyTitle:"No properties match these filters",emptySub:"Try a wider price range or another district.",
analyticsEyebrow:"Market snapshot",analyticsTitle:"Price analytics by district",
analyticsSub:"Average sale price per square metre from the fictional demo listings, in SAR.",
citiesEyebrow:"Coverage",citiesTitle:"Listings by city",calcEyebrow:"Plan with confidence",calcTitle:"Mortgage and rent calculator",
mortgage:"Mortgage",rentAfford:"Rent affordability",yieldTab:"Rental yield",dashEyebrow:"Your account",dashTitle:"My space",
howTitle:"How visit booking works",step1T:"Search and compare",step1:"Filter by city, district, price, rooms and area, then compare up to four homes side by side.",
step2T:"Pick a time slot",step2:"Choose a day and an available slot with the listing agent. Booked slots are blocked automatically.",
step3T:"Meet and decide",step3:"Message the agent, get notifications, visit the property and leave a review after your tour.",
footerNote:"Real Estate and Property Visit Booking Platform. Fictional demo data in SAR.",
compareNow:"Compare now",notifications:"Notifications",login:"Log in",logout:"Log out",register:"Create account",
demoBuyer:"Demo buyer",demoAgent:"Demo agent",demoAdmin:"Demo admin",anyCity:"All cities",anyDistrict:"All districts",anyType:"All types",
results:"properties found",demoChip:"Demo listing",featured:"Featured",rooms:"rooms",baths:"baths",sqm:"sqm",
perMonth:"/ month",perSqm:"SAR per sqm",viewDetails:"View and book visit",compare:"Compare",compared:"In compare",
sar:"SAR",listingsWord:"listings",citiesWord:"cities",visitsWord:"visits booked",agentsWord:"agents",
insight:"Insight",insightText:"is the priciest district per square metre in this demo set, while the widest choice is in",
bookVisit:"Book a visit",chooseDay:"Choose a day",chooseSlot:"Choose a time",confirmVisit:"Confirm visit request",
loginToBook:"Log in with a demo account to book this visit.",visitBooked:"Visit requested. The agent has been notified.",
slotTaken:"That slot was just taken. Please pick another time.",about:"About this property",features:"Features",
agent:"Listing agent",reviews:"Reviews",noReviews:"No reviews yet. Be the first after your visit.",
addReview:"Add your review",yourRating:"Your rating",comment:"Comment",submitReview:"Submit review",
askAgent:"Ask the agent",subject:"Subject",message:"Message",sendInquiry:"Send inquiry",
inquirySent:"Inquiry sent to the agent.",reviewSaved:"Thank you. Your review is live.",
monthlyEstimate:"Estimated monthly payment",withDown:"with 20 percent down over 25 years at 4.5 percent",
floor:"Floor",furnishing:"Furnishing",listingType:"Listing",area:"Area",price:"Price",rating:"Rating",
compareTitle:"Compare properties",bestValue:"Best value per sqm",largest:"Largest area",
propertyPrice:"Property price",downPayment:"Down payment",rate:"Annual rate percent",years:"Term in years",
monthlyPayment:"Monthly payment",totalInterest:"Total interest",totalPaid:"Total paid including down payment",
loanAmount:"Loan amount",monthlyIncome:"Monthly income",monthlyRent:"Monthly rent",rentRatio:"Rent share of income",
recommendedRent:"Recommended max rent (30 percent)",comfortable:"Comfortable",stretch:"A stretch",high:"High pressure",
annualRent:"Annual rent",annualCosts:"Annual costs",grossYield:"Gross yield",netYield:"Net yield",payback:"Payback period",
yearsWord:"years",welcomeBack:"Welcome",myVisits:"My visits",myFavorites:"My favorites",myInquiries:"Inquiries and messages",
agentListings:"My listings",addListing:"Add a listing",pendingModeration:"Awaiting moderation",allUsers:"Platform users",
platformStats:"Platform snapshot",noVisits:"No visits yet. Book one from any listing.",noFavorites:"No favorites yet. Tap the heart on a listing.",
noInquiries:"No inquiries yet.",cancel:"Cancel",confirm:"Confirm",complete:"Mark completed",reply:"Reply",send:"Send",
approve:"Approve",reject:"Reject",title:"Title",districtPh:"District name",submitListing:"Submit for moderation",
listingSubmitted:"Listing submitted. An admin can approve it in the demo admin account.",
loginTitle:"Welcome to Dar Visit",loginSub:"Use a one click demo account, or create your own. Everything stays in your browser.",
name:"Full name",email:"Email",password:"Password",role:"I am a",buyerRole:"Buyer / Tenant",agentRole:"Agent",
invalidLogin:"Email or password is not correct for this demo.",accountCreated:"Account created. Welcome to Dar Visit.",
emailTaken:"That email already exists in this demo.",favAdded:"Added to favorites.",favRemoved:"Removed from favorites.",
compareFull:"Compare holds up to four properties.",compareNeed:"Pick at least two properties to compare.",
selectedForCompare:"selected for comparison",statusUpdated:"Status updated.",replySent:"Reply sent.",
noNotifications:"No notifications yet.",markRead:"Mark all read",guestDash:"Log in to see your visits, favorites, inquiries and role dashboard.",
guestDashSub:"One click demo accounts for buyer, agent and admin are ready above. No real data is used.",
visitNotes:"Notes for the agent (optional)",views:"views",newVisitNote:"New visit request",visitNote:"Visit requested",
approvedNote:"Listing approved",rejectedNote:"Listing rejected",inquiryNote:"New inquiry",messageNote:"New message",
apartment:"Apartment",villa:"Villa",office:"Office",duplex:"Duplex",penthouse:"Penthouse",studio:"Studio",
sale:"For sale",rent:"For rent",today:"Today",tomorrow:"Tomorrow"},
ar:{tagline:"بيوت سعودية وزيارات بسهولة",navListings:"العقارات",navAnalytics:"تحليل الأسعار",navCalculator:"الحاسبة",navDashboard:"مساحتي",
heroEyebrow:"الرياض · جدة · الخبر · الدمام · مكة · المدينة",heroTitle:"اعثر على بيت يعجبك. واحجز الزيارة في دقائق.",
heroSub:"شقق وفيلات ودوبلكس وبنتهاوس ومكاتب في مدن سعودية، مع إعلانات تجريبية صادقة ومقارنة جنبا إلى جنب وحاسبة تمويل وإيجار وحجز زيارة مع الوكيل.",
searchPh:"ابحث عن حي أو مدينة أو كلمة",search:"بحث",demoNote:"كل الإعلانات هنا بيانات تجريبية خيالية بالريال السعودي لعرض تجربة المنتج كاملة.",
heroCardTitle:"أقرب زيارة متاحة",listingsEyebrow:"استكشف العقارات",listingsTitle:"عقارات في أنحاء السعودية",
all:"الكل",forSale:"للبيع",forRent:"للإيجار",keyword:"كلمة البحث",city:"المدينة",district:"الحي",type:"النوع",
minRooms:"الغرف على الأقل",minArea:"المساحة على الأقل (متر مربع)",maxPrice:"أقصى سعر",sort:"الترتيب",sortFeatured:"المميزة",
sortPriceAsc:"السعر من الأقل",sortPriceDesc:"السعر من الأعلى",sortArea:"الأكبر مساحة",sortRating:"الأعلى تقييما",
favOnly:"المفضلة فقط",clear:"مسح الفلاتر",emptyTitle:"لا توجد عقارات مطابقة",emptySub:"جرب نطاق سعر أوسع أو حيا آخر.",
analyticsEyebrow:"لمحة عن السوق",analyticsTitle:"تحليل الأسعار حسب الحي",
analyticsSub:"متوسط سعر البيع للمتر المربع من الإعلانات التجريبية الخيالية بالريال السعودي.",
citiesEyebrow:"التغطية",citiesTitle:"الإعلانات حسب المدينة",calcEyebrow:"خطط بثقة",calcTitle:"حاسبة التمويل والإيجار",
mortgage:"التمويل العقاري",rentAfford:"القدرة على الإيجار",yieldTab:"العائد الإيجاري",dashEyebrow:"حسابك",dashTitle:"مساحتي",
howTitle:"كيف يعمل حجز الزيارة",step1T:"ابحث وقارن",step1:"صف حسب المدينة والحي والسعر والغرف والمساحة ثم قارن حتى أربعة بيوت جنبا إلى جنب.",
step2T:"اختر الوقت",step2:"اختر اليوم ووقتا متاحا مع وكيل الإعلان. الأوقات المحجوزة تغلق تلقائيا.",
step3T:"قابل وقرر",step3:"راسل الوكيل واستلم الإشعارات وزر العقار واترك تقييمك بعد الجولة.",
footerNote:"منصة العقارات وحجز زيارات العقارات. بيانات تجريبية خيالية بالريال السعودي.",
compareNow:"قارن الآن",notifications:"الإشعارات",login:"تسجيل الدخول",logout:"تسجيل الخروج",register:"إنشاء حساب",
demoBuyer:"مشتري تجريبي",demoAgent:"وكيل تجريبي",demoAdmin:"مدير تجريبي",anyCity:"كل المدن",anyDistrict:"كل الأحياء",anyType:"كل الأنواع",
results:"عقار متاح",demoChip:"إعلان تجريبي",featured:"مميز",rooms:"غرف",baths:"حمامات",sqm:"متر مربع",
perMonth:"/ شهر",perSqm:"ريال للمتر المربع",viewDetails:"التفاصيل وحجز زيارة",compare:"قارن",compared:"في المقارنة",
sar:"ريال",listingsWord:"إعلان",citiesWord:"مدن",visitsWord:"زيارة محجوزة",agentsWord:"وكيل",
insight:"ملاحظة",insightText:"هو الحي الأعلى سعرا للمتر المربع في هذه البيانات التجريبية، بينما أوسع خيارات في",
bookVisit:"احجز زيارة",chooseDay:"اختر اليوم",chooseSlot:"اختر الوقت",confirmVisit:"تأكيد طلب الزيارة",
loginToBook:"سجل الدخول بحساب تجريبي لحجز هذه الزيارة.",visitBooked:"تم طلب الزيارة وتم إشعار الوكيل.",
slotTaken:"هذا الوقت حجز للتو. اختر وقتا آخر.",about:"عن هذا العقار",features:"المميزات",
agent:"وكيل الإعلان",reviews:"التقييمات",noReviews:"لا توجد تقييمات بعد. كن أول من يقيم بعد زيارتك.",
addReview:"أضف تقييمك",yourRating:"تقييمك",comment:"تعليقك",submitReview:"نشر التقييم",
askAgent:"اسأل الوكيل",subject:"الموضوع",message:"الرسالة",sendInquiry:"إرسال الاستفسار",
inquirySent:"تم إرسال الاستفسار إلى الوكيل.",reviewSaved:"شكرا لك. تم نشر تقييمك.",
monthlyEstimate:"القسط الشهري التقديري",withDown:"مع دفعة أولى 20 بالمئة على 25 سنة بنسبة 4.5 بالمئة",
floor:"الدور",furnishing:"التأثيث",listingType:"نوع الإعلان",area:"المساحة",price:"السعر",rating:"التقييم",
compareTitle:"مقارنة العقارات",bestValue:"أفضل قيمة للمتر المربع",largest:"الأكبر مساحة",
propertyPrice:"سعر العقار",downPayment:"الدفعة الأولى",rate:"النسبة السنوية بالمئة",years:"المدة بالسنوات",
monthlyPayment:"القسط الشهري",totalInterest:"إجمالي الفائدة",totalPaid:"الإجمالي مع الدفعة الأولى",
loanAmount:"مبلغ التمويل",monthlyIncome:"الدخل الشهري",monthlyRent:"الإيجار الشهري",rentRatio:"نسبة الإيجار من الدخل",
recommendedRent:"أقصى إيجار موصى به (30 بالمئة)",comfortable:"مريح",stretch:"مضغوط قليلا",high:"ضغط مرتفع",
annualRent:"الإيجار السنوي",annualCosts:"التكاليف السنوية",grossYield:"العائد الإجمالي",netYield:"العائد الصافي",payback:"فترة الاسترداد",
yearsWord:"سنة",welcomeBack:"مرحبا",myVisits:"زياراتي",myFavorites:"المفضلة",myInquiries:"الاستفسارات والرسائل",
agentListings:"إعلاناتي",addListing:"أضف إعلانا",pendingModeration:"بانتظار المراجعة",allUsers:"مستخدمو المنصة",
platformStats:"لمحة عن المنصة",noVisits:"لا توجد زيارات بعد. احجز من أي إعلان.",noFavorites:"لا توجد مفضلة بعد. اضغط القلب في أي إعلان.",
noInquiries:"لا توجد استفسارات بعد.",cancel:"إلغاء",confirm:"تأكيد",complete:"إتمام الزيارة",reply:"رد",send:"إرسال",
approve:"اعتماد",reject:"رفض",title:"العنوان",districtPh:"اسم الحي",submitListing:"إرسال للمراجعة",
listingSubmitted:"تم إرسال الإعلان. يمكن للمدير اعتماده من الحساب التجريبي للمدير.",
loginTitle:"مرحبا بك في دار فيزيت",loginSub:"استخدم حسابا تجريبيا بضغطة واحدة أو أنشئ حسابك. كل شيء يبقى في متصفحك.",
name:"الاسم الكامل",email:"البريد الإلكتروني",password:"كلمة المرور",role:"أنا",buyerRole:"مشتري / مستأجر",agentRole:"وكيل عقاري",
invalidLogin:"البريد أو كلمة المرور غير صحيحة في هذا العرض.",accountCreated:"تم إنشاء الحساب. مرحبا بك في دار فيزيت.",
emailTaken:"هذا البريد موجود مسبقا في هذا العرض.",favAdded:"أضيف إلى المفضلة.",favRemoved:"أزيل من المفضلة.",
compareFull:"المقارنة تستوعب أربعة عقارات كحد أقصى.",compareNeed:"اختر عقارين على الأقل للمقارنة.",
selectedForCompare:"مختار للمقارنة",statusUpdated:"تم تحديث الحالة.",replySent:"تم إرسال الرد.",
noNotifications:"لا توجد إشعارات بعد.",markRead:"تعليم الكل كمقروء",guestDash:"سجل الدخول لترى زياراتك ومفضلتك واستفساراتك ولوحة دورك.",
guestDashSub:"حسابات تجريبية بضغطة واحدة للمشتري والوكيل والمدير جاهزة في الأعلى. لا تستخدم بيانات حقيقية.",
visitNotes:"ملاحظات للوكيل (اختياري)",views:"مشاهدة",newVisitNote:"طلب زيارة جديد",visitNote:"تم طلب الزيارة",
approvedNote:"تم اعتماد الإعلان",rejectedNote:"تم رفض الإعلان",inquiryNote:"استفسار جديد",messageNote:"رسالة جديدة",
apartment:"شقة",villa:"فيلا",office:"مكتب",duplex:"دوبلكس",penthouse:"بنتهاوس",studio:"استوديو",
sale:"للبيع",rent:"للإيجار",today:"اليوم",tomorrow:"غدا"}
};

const SEED_PROPS = [
[1,"Sunlit Corner Apartment near King Fahd Road","شقة زاوية مشمسة قرب طريق الملك فهد","apartment","sale","Riyadh","Al Olaya",1450000,168,4,3,7,"semi furnished",["balcony","gym","covered parking","smart lock"],162,"agent@demo.sa",1],
[2,"Modern Family Villa with Private Garden","فيلا عائلية حديثة مع حديقة خاصة","villa","sale","Riyadh","Al Narjis",3200000,420,7,5,0,"unfurnished",["private garden","majlis","driver room","solar ready"],28,"agent@demo.sa",1],
[3,"Furnished Studio for Young Professionals","استوديو مفروش للمهنيين الشباب","studio","rent","Riyadh","Al Malaz",2800,52,1,1,3,"furnished",["furnished","gym","laundry","fast internet"],205,"agent@demo.sa",0],
[4,"Penthouse with Skyline Terrace","بنتهاوس مع تراس يطل على المدينة","penthouse","sale","Riyadh","Hittin",4900000,360,5,4,18,"furnished",["terrace","private lift","pool","concierge"],265,"agent@demo.sa",1],
[5,"Bright Duplex in a Quiet Compound","دوبلكس مشرق في مجمع هادئ","duplex","rent","Riyadh","Al Yasmin",9500,260,5,4,0,"semi furnished",["compound","pool","playground","security"],140,"agent@demo.sa",0],
[6,"Grade A Office Floor with Meeting Rooms","طابق مكتبي فاخر مع غرف اجتماعات","office","rent","Riyadh","King Abdullah Financial District",42000,540,8,4,12,"furnished",["meeting rooms","reception","parking","fiber internet"],220,"agent@demo.sa",1],
[7,"Sea View Apartment on the Corniche","شقة بإطلالة بحرية على الكورنيش","apartment","sale","Jeddah","Ash Shati",2100000,215,4,3,11,"semi furnished",["sea view","balcony","pool","gym"],190,"agent2@demo.sa",1],
[8,"Cozy Two Room Apartment near Universities","شقة مريحة قرب الجامعات","apartment","rent","Jeddah","Al Salamah",3200,95,2,2,2,"furnished",["furnished","near services","parking"],95,"agent2@demo.sa",0],
[9,"Contemporary Villa with Pool","فيلا عصرية مع مسبح","villa","sale","Jeddah","Obhur Al Janoubia",5600000,610,8,7,0,"unfurnished",["pool","garden","guest house","sea breeze"],175,"agent2@demo.sa",1],
[10,"Retail Ready Office Suite","جناح مكتبي جاهز للأعمال","office","rent","Jeddah","Al Rawdah",8500,140,3,2,4,"semi furnished",["reception","parking","signage"],35,"agent2@demo.sa",0],
[11,"Waterfront Apartment in Al Khobar","شقة على الواجهة البحرية في الخبر","apartment","sale","Al Khobar","Al Corniche",1280000,155,3,3,6,"semi furnished",["sea view","gym","covered parking"],200,"agent@demo.sa",0],
[12,"Family Villa near Schools","فيلا عائلية قرب المدارس","villa","rent","Al Khobar","Al Aqrabiyah",11000,380,6,5,0,"unfurnished",["garden","majlis","near schools"],120,"agent@demo.sa",0],
[13,"Smart Apartment for First Home Buyers","شقة ذكية للمشترين لأول مرة","apartment","sale","Dammam","Al Faisaliyah",720000,128,3,2,5,"unfurnished",["smart home","gym","parking"],150,"agent@demo.sa",1],
[14,"Spacious Apartment near the Prophet Mosque Area","شقة واسعة قرب منطقة المسجد النبوي","apartment","rent","Madinah","Al Awali",4500,150,4,3,4,"furnished",["furnished","lift","parking"],45,"agent2@demo.sa",0],
[15,"Hill View Villa in Makkah","فيلا بإطلالة جبلية في مكة","villa","sale","Makkah","Al Awali",2750000,390,7,6,0,"unfurnished",["hill view","majlis","garden"],18,"agent2@demo.sa",0],
[16,"Executive Office in Business District","مكتب تنفيذي في حي الأعمال","office","sale","Riyadh","Al Olaya",3900000,320,6,3,9,"furnished",["boardroom","reception","parking"],240,"agent@demo.sa",0],
[17,"Garden Duplex for Growing Families","دوبلكس بحديقة للعائلات","duplex","sale","Riyadh","Al Aqiq",2350000,300,5,4,0,"semi furnished",["garden","terrace","storage"],110,"agent@demo.sa",1],
[18,"Pending Review Apartment Listing","شقة قيد المراجعة","apartment","sale","Riyadh","Al Malqa",980000,140,3,2,4,"unfurnished",["balcony","gym"],320,"agent@demo.sa",0]
];

function seedState(){
  const props = SEED_PROPS.map(p=>({id:p[0],title:p[1],titleAr:p[2],type:p[3],listing:p[4],city:p[5],district:p[6],
    price:p[7],area:p[8],rooms:p[9],baths:p[10],floor:p[11],furnishing:p[12],features:p[13],hue:p[14],
    agentEmail:p[15],featured:!!p[16],status:p[0]===18?"pending":"approved",views:120+p[0]*37,
    desc:"Fictional demo listing created for product demonstration. Visit booking, comparison and calculator flows work end to end with this property.",
    descAr:"إعلان تجريبي خيالي لأغراض عرض المنتج. حجز الزيارة والمقارنة والحاسبة تعمل بالكامل مع هذا العقار."}));
  return {
    lang:"en", theme:"light", session:null, listingFilter:"", calcTab:"mortgage",
    users:[
      {name:"Sara Buyer",email:"buyer@demo.sa",password:"demo1234",role:"buyer",city:"Riyadh",agency:""},
      {name:"Khalid Agent",email:"agent@demo.sa",password:"demo1234",role:"agent",city:"Riyadh",agency:"Dar Demo Realty"},
      {name:"Noura Agent",email:"agent2@demo.sa",password:"demo1234",role:"agent",city:"Jeddah",agency:"Sahel Demo Properties"},
      {name:"Platform Admin",email:"admin@demo.sa",password:"demo1234",role:"admin",city:"Riyadh",agency:""}
    ],
    properties:props, favorites:{}, compare:[], visits:[], inquiries:[], reviews:[
      {id:1,propertyId:1,userName:"Demo Visitor",rating:5,comment:"Bright rooms and an easy visit booking experience."},
      {id:2,propertyId:1,userName:"Demo Tenant",rating:4,comment:"Great location. Parking was simple during the tour."},
      {id:3,propertyId:7,userName:"Demo Visitor",rating:5,comment:"The sea view in the gallery matches the calm feel of the home."},
      {id:4,propertyId:2,userName:"Demo Buyer",rating:5,comment:"Spacious majlis and a lovely private garden."}
    ],
    notifications:[], nextIds:{property:19,visit:1,inquiry:1,review:5,notification:1}
  };
}
let state;
try{ state = JSON.parse(localStorage.getItem(STORE_KEY)) || seedState(); }
catch(e){ state = seedState(); }
if(!state.properties || !state.users) state = seedState();
function save(){ localStorage.setItem(STORE_KEY, JSON.stringify(state)); }
const $ = s=>document.querySelector(s);
const $$ = s=>[...document.querySelectorAll(s)];
const t = k=>(I18N[state.lang] && I18N[state.lang][k]) || I18N.en[k] || k;
const esc = s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money = n=>new Intl.NumberFormat(state.lang==="ar"?"ar-SA":"en-US").format(Math.round(n));
const me = ()=>state.users.find(u=>u.email===state.session) || null;
const propById = id=>state.properties.find(p=>p.id===Number(id));
const agentOf = p=>state.users.find(u=>u.email===p.agentEmail) || {name:"Demo Agent",agency:""};
const titleOf = p=>state.lang==="ar" && p.titleAr ? p.titleAr : p.title;
const descOf = p=>state.lang==="ar" && p.descAr ? p.descAr : p.desc;
const ratingOf = id=>{const r=state.reviews.filter(x=>x.propertyId===id);
  return {count:r.length, avg:r.length?r.reduce((a,b)=>a+b.rating,0)/r.length:0};};
const isFav = id=>!!(me() && (state.favorites[me().email]||[]).includes(id));

function toast(msg){
  const el=$("#toast"); el.textContent=msg; el.hidden=false;
  clearTimeout(toast.timer); toast.timer=setTimeout(()=>el.hidden=true,3400);
}
function notify(email,title,body){
  state.notifications.unshift({id:state.nextIds.notification++,email,title,body,read:false,at:new Date().toISOString()});
}

/* Generated SVG property visuals: exterior, interior and floor plan scenes. */
function visual(p, scene){
  const h=p.hue, h2=(h+38)%360;
  if(scene===2){ /* floor plan */
    return `<svg viewBox="0 0 400 240" role="img" aria-label="Floor plan">
      <rect width="400" height="240" fill="hsl(${h},42%,92%)"/>
      <g fill="none" stroke="hsl(${h},45%,32%)" stroke-width="5">
        <rect x="45" y="30" width="310" height="180" rx="6"/>
        <path d="M45 120h150M195 30v90M195 120v90M195 165h160M285 120v45"/>
      </g>
      <g fill="hsl(${h2},60%,72%)"><rect x="58" y="43" width="58" height="30" rx="5"/><rect x="215" y="43" width="58" height="30" rx="5"/>
      <rect x="58" y="140" width="70" height="42" rx="5"/><rect x="300" y="176" width="42" height="22" rx="5"/></g>
      <g font-family="sans-serif" font-size="14" fill="hsl(${h},40%,26%)" font-weight="700">
        <text x="70" y="100">Living</text><text x="232" y="100">Bed</text><text x="70" y="200">Kitchen</text><text x="228" y="200">Majlis</text></g>
    </svg>`;
  }
  if(scene===1){ /* interior */
    return `<svg viewBox="0 0 400 240" role="img" aria-label="Interior">
      <defs><linearGradient id="in${p.id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="hsl(${h},38%,88%)"/><stop offset="1" stop-color="hsl(${h},30%,74%)"/></linearGradient></defs>
      <rect width="400" height="240" fill="url(#in${p.id})"/>
      <rect x="238" y="28" width="126" height="132" rx="8" fill="hsl(${h2},65%,82%)" stroke="#fff" stroke-width="6"/>
      <path d="M238 110h126M301 28v132" stroke="#fff" stroke-width="5"/>
      <circle cx="330" cy="62" r="17" fill="#f2c879"/>
      <rect y="188" width="400" height="52" fill="hsl(${h},34%,52%)"/>
      <g><rect x="52" y="138" width="168" height="52" rx="14" fill="hsl(${h},48%,34%)"/>
      <rect x="40" y="118" width="192" height="38" rx="16" fill="hsl(${h},48%,40%)"/>
      <rect x="66" y="126" width="42" height="30" rx="8" fill="#f2c879"/><rect x="152" y="126" width="42" height="30" rx="8" fill="#fff3dd"/></g>
      <path d="M96 188v18M196 188v18" stroke="hsl(${h},40%,24%)" stroke-width="6"/>
      <g stroke="hsl(150,45%,34%)" stroke-width="5" stroke-linecap="round"><path d="M352 190c0-26-10-38-24-46M352 190c2-28 14-40 28-46M352 190v-54"/></g>
      <path d="M334 190h36l-5 34h-26z" fill="#b97a26"/>
      <rect x="52" y="36" width="92" height="62" rx="8" fill="#fffdf8"/>
      <path d="M60 90l26-30 20 18 14-12 16 24z" fill="hsl(${h2},55%,58%)"/>
    </svg>`;
  }
  const villa = ["villa","duplex"].includes(p.type);
  const windows = Array.from({length:12},(_,i)=>{
    const x=150+(i%3)*38, y=58+Math.floor(i/3)*36;
    return `<rect x="${x}" y="${y}" width="22" height="24" rx="3" fill="${i%3===1?"#ffe1a1":"#fff7e2"}" opacity="${i%4===0?.55:1}"/>`;
  }).join("");
  const building = villa
    ? `<path d="M105 205V128l95-66 95 66v77h-52v-58h-86v58z" fill="hsl(${h},36%,90%)"/>
       <path d="M92 132l108-78 108 78-13 15-95-68-95 68z" fill="hsl(${h},52%,32%)"/>
       <rect x="128" y="140" width="34" height="34" rx="4" fill="#ffe1a1"/><rect x="238" y="140" width="34" height="34" rx="4" fill="#fff7e2"/>
       <rect x="184" y="150" width="32" height="55" rx="4" fill="hsl(${h},48%,30%)"/>`
    : `<rect x="132" y="34" width="136" height="176" rx="10" fill="hsl(${h},42%,36%)"/>
       <rect x="132" y="34" width="136" height="20" rx="10" fill="hsl(${h},52%,28%)"/>${windows}
       <rect x="62" y="104" width="58" height="106" rx="8" fill="hsl(${h2},40%,46%)"/>
       <rect x="282" y="84" width="62" height="126" rx="8" fill="hsl(${h2},38%,40%)"/>
       <g fill="#fff3dd"><rect x="76" y="124" width="14" height="18" rx="2"/><rect x="98" y="124" width="14" height="18" rx="2" opacity=".5"/>
       <rect x="296" y="106" width="14" height="18" rx="2"/><rect x="318" y="106" width="14" height="18" rx="2" opacity=".55"/>
       <rect x="296" y="142" width="14" height="18" rx="2" opacity=".6"/><rect x="318" y="178" width="14" height="18" rx="2"/></g>`;
  return `<svg viewBox="0 0 400 240" role="img" aria-label="${esc(titleOf(p))}">
    <defs><linearGradient id="sky${p.id}x${scene}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="hsl(${h},55%,30%)"/><stop offset="1" stop-color="hsl(${h2},55%,52%)"/></linearGradient></defs>
    <rect width="400" height="240" fill="url(#sky${p.id}x${scene})"/>
    <circle cx="336" cy="44" r="24" fill="#f2c879"/>
    <g fill="#ffffff" opacity=".22"><ellipse cx="70" cy="46" rx="38" ry="13"/><ellipse cx="250" cy="30" rx="30" ry="10"/></g>
    ${building}
    <rect y="205" width="400" height="35" fill="hsl(${h},45%,22%)"/>
    <g stroke="hsl(150,50%,42%)" stroke-width="5" stroke-linecap="round">
      <path d="M44 208c2-24-8-36-22-43M44 208c2-26 13-38 28-43M44 208v-50"/>
      <path d="M362 208c2-24-8-36-22-43M362 208c2-26 13-38 28-43M362 208v-50"/></g>
  </svg>`;
}

/* Calculator math, shared with the Python backend formulas. */
function mortgageCalc(price, down, rate, years){
  const principal=Math.max(price-down,0), months=years*12, r=rate/100/12;
  const monthly=r===0?principal/months:principal*r/(1-Math.pow(1+r,-months));
  return {principal,monthly,totalInterest:monthly*months-principal,totalPaid:monthly*months+down};
}
function rentCalc(income, rent){
  const ratio=income>0?rent/income*100:0;
  return {ratio,recommended:income*0.30,verdict:ratio<=30?"comfortable":ratio<=40?"stretch":"high"};
}
function yieldCalc(price, annualRent, costs){
  return {gross:price?annualRent/price*100:0, net:price?(annualRent-costs)/price*100:0,
          payback:annualRent?price/annualRent:0};
}

/* Rendering */
function applyI18n(){
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang==="ar" ? "rtl" : "ltr";
  document.documentElement.dataset.theme = state.theme;
  $("#langBtn").textContent = state.lang==="ar" ? "English" : "العربية";
  $$("[data-i18n]").forEach(el=>{ el.textContent = t(el.dataset.i18n); });
  $$("[data-i18n-ph]").forEach(el=>{ el.placeholder = t(el.dataset.i18nPh); });
}
function cities(){ return [...new Set(state.properties.filter(p=>p.status==="approved").map(p=>p.city))].sort(); }
function fillSelect(sel, values, anyLabel, keep){
  const cur = keep!==undefined?keep:sel.value;
  sel.innerHTML = `<option value="">${esc(anyLabel)}</option>` + values.map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join("");
  sel.value = values.includes(cur)?cur:"";
}
function fillFilters(){
  fillSelect($("#heroCity"), cities(), t("anyCity"));
  fillSelect($("#fCity"), cities(), t("anyCity"));
  const city=$("#fCity").value;
  const districts=[...new Set(state.properties.filter(p=>p.status==="approved"&&(!city||p.city===city)).map(p=>p.district))].sort();
  fillSelect($("#fDistrict"), districts, t("anyDistrict"));
  const typeSel=$("#fType"), cur=typeSel.value;
  typeSel.innerHTML=`<option value="">${t("anyType")}</option>`+TYPES.map(x=>`<option value="${x}">${t(x)}</option>`).join("");
  typeSel.value=cur;
  $("#priceOut").textContent = money(Number($("#fPrice").value))+" "+t("sar");
}
function filtered(){
  const q=$("#fQuery").value.trim().toLowerCase(), city=$("#fCity").value, district=$("#fDistrict").value,
        type=$("#fType").value, rooms=Number($("#fRooms").value||0), area=Number($("#fArea").value||0),
        maxPrice=Number($("#fPrice").value), sort=$("#fSort").value, favOnly=$("#fFav").checked;
  let list=state.properties.filter(p=>p.status==="approved"
    &&(!state.listingFilter||p.listing===state.listingFilter)
    &&(!city||p.city===city)&&(!district||p.district===district)&&(!type||p.type===type)
    &&p.rooms>=rooms&&p.area>=area&&p.price<=maxPrice
    &&(!favOnly||isFav(p.id))
    &&(!q||[p.title,p.titleAr,p.city,p.district,p.type].join(" ").toLowerCase().includes(q)));
  const by={priceAsc:(a,b)=>a.price-b.price,priceDesc:(a,b)=>b.price-a.price,areaDesc:(a,b)=>b.area-a.area,
    rating:(a,b)=>ratingOf(b.id).avg-ratingOf(a.id).avg,
    featured:(a,b)=>(b.featured-a.featured)||(b.views-a.views)};
  return list.sort(by[sort]||by.featured);
}
function cardHtml(p){
  const r=ratingOf(p.id), inCompare=state.compare.includes(p.id);
  return `<article class="card propCard">
    <div class="propVisual" data-open="${p.id}">${visual(p,0)}
      <div class="chipRow"><span class="chip gold">${t(p.listing)}</span><span class="chip">${t(p.type)}</span>
      ${p.featured?`<span class="chip">${t("featured")}</span>`:""}<span class="chip demo">${t("demoChip")}</span></div>
      <button class="favBtn ${isFav(p.id)?"on":""}" data-fav="${p.id}" type="button" aria-label="Favorite">${isFav(p.id)?"♥":"♡"}</button>
    </div>
    <div class="propBody">
      <h3 data-open="${p.id}">${esc(titleOf(p))}</h3>
      <div class="loc">📍 ${esc(p.district)}, ${esc(p.city)} · 👁 ${money(p.views)} ${t("views")}</div>
      <div class="specs"><span>🛏 ${p.rooms} ${t("rooms")}</span><span>🛁 ${p.baths} ${t("baths")}</span>
      <span>📐 ${money(p.area)} ${t("sqm")}</span>${r.count?`<span class="stars">★ ${r.avg.toFixed(1)} (${r.count})</span>`:""}</div>
      <div class="priceRow"><div class="price">${money(p.price)} <small>${t("sar")}${p.listing==="rent"?" "+t("perMonth"):""}</small></div>
      <div class="perSqm">${money(p.price/p.area)}<br>${t("perSqm")}</div></div>
      <div class="cardActions">
        <button class="primaryBtn" data-open="${p.id}" type="button">${t("viewDetails")}</button>
        <button class="smallBtn ${inCompare?"on":""}" data-compare="${p.id}" type="button">${inCompare?t("compared"):t("compare")}</button>
      </div>
    </div></article>`;
}
function renderListings(){
  const list=filtered();
  $("#propertyGrid").innerHTML=list.map(cardHtml).join("");
  $("#emptyState").hidden=list.length>0;
  $("#resultLine").textContent=`${list.length} ${t("results")}`;
  $$(".segmented [data-listing]").forEach(b=>b.classList.toggle("active",b.dataset.listing===state.listingFilter));
}
function renderStats(){
  const approved=state.properties.filter(p=>p.status==="approved");
  $("#heroStats").innerHTML=`
    <div><strong>${approved.length}</strong><span>${t("listingsWord")}</span></div>
    <div><strong>${cities().length}</strong><span>${t("citiesWord")}</span></div>
    <div><strong>${state.users.filter(u=>u.role==="agent").length}</strong><span>${t("agentsWord")}</span></div>
    <div><strong>${state.visits.filter(v=>v.status!=="cancelled").length}</strong><span>${t("visitsWord")}</span></div>`;
  const tomorrow=new Date(Date.now()+86400000);
  $("#heroCardText").textContent=`${t("tomorrow")} · 10:30 · Al Olaya, Riyadh · ${tomorrow.toLocaleDateString(state.lang==="ar"?"ar-SA":"en-GB")}`;
}
function renderAnalytics(){
  const sale=state.properties.filter(p=>p.status==="approved"&&p.listing==="sale");
  const groups={};
  sale.forEach(p=>{const k=p.district+", "+p.city;(groups[k]=groups[k]||[]).push(p.price/p.area);});
  const rows=Object.entries(groups).map(([k,v])=>({k,avg:v.reduce((a,b)=>a+b,0)/v.length}))
    .sort((a,b)=>b.avg-a.avg).slice(0,8);
  const max=Math.max(...rows.map(r=>r.avg),1);
  $("#districtChart").innerHTML=rows.map(r=>`<div class="barRow"><span>${esc(r.k)}</span>
    <div class="barTrack"><div class="barFill" style="width:${Math.round(r.avg/max*100)}%"></div></div>
    <span class="barVal">${money(r.avg)}</span></div>`).join("");
  const cityGroups={};
  state.properties.filter(p=>p.status==="approved").forEach(p=>cityGroups[p.city]=(cityGroups[p.city]||0)+1);
  const cityRows=Object.entries(cityGroups).sort((a,b)=>b[1]-a[1]);
  const cmax=Math.max(...cityRows.map(r=>r[1]),1);
  $("#cityChart").innerHTML=cityRows.map(([k,v])=>`<div class="barRow"><span>${esc(k)}</span>
    <div class="barTrack"><div class="barFill gold" style="width:${Math.round(v/cmax*100)}%"></div></div>
    <span class="barVal">${v}</span></div>`).join("");
  if(rows.length&&cityRows.length)
    $("#insightBox").innerHTML=`<strong>${t("insight")}:</strong> ${esc(rows[0].k)} ${t("insightText")} ${esc(cityRows[0][0])}.`;
}
const CALC_FIELDS={
  mortgage:[["price","propertyPrice",300000,6000000,10000,1450000],["down","downPayment",0,2000000,10000,290000],
            ["rate","rate",0,10,.1,4.5],["years","years",5,30,1,25]],
  rent:[["income","monthlyIncome",3000,60000,500,15000],["rent","monthlyRent",1000,30000,250,4500]],
  yield:[["price","propertyPrice",300000,6000000,10000,1450000],["annualRent","annualRent",10000,400000,5000,85000],
         ["costs","annualCosts",0,80000,1000,12000]]
};
let calcValues={};
function renderCalculator(){
  $$("#calcTabs button").forEach(b=>b.classList.toggle("active",b.dataset.calc===state.calcTab));
  const fields=CALC_FIELDS[state.calcTab];
  $("#calcInputs").innerHTML=`<div class="calcInputs">${fields.map(([key,label,min,max,step,def])=>{
    if(calcValues[key]===undefined)calcValues[key]=def;
    return `<label>${t(label)}<output id="out-${key}">${money(calcValues[key])}</output>
      <input type="range" data-calc-field="${key}" min="${min}" max="${max}" step="${step}" value="${calcValues[key]}"></label>`;
  }).join("")}</div>`;
  $$("[data-calc-field]").forEach(inp=>inp.addEventListener("input",()=>{
    calcValues[inp.dataset.calcField]=Number(inp.value);
    $("#out-"+inp.dataset.calcField).textContent=money(Number(inp.value));
    renderCalcResult();
  }));
  renderCalcResult();
}
function donut(percent,label){
  const c=2*Math.PI*58, filled=Math.min(Math.max(percent,0),100)/100*c;
  return `<svg class="donut" viewBox="0 0 140 140"><circle cx="70" cy="70" r="58" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="14"/>
    <circle cx="70" cy="70" r="58" fill="none" stroke="#f2c879" stroke-width="14" stroke-linecap="round"
      stroke-dasharray="${filled} ${c}" transform="rotate(-90 70 70)"/>
    <text x="70" y="68" text-anchor="middle" fill="#fff" font-size="24" font-weight="800">${percent.toFixed(1)}%</text>
    <text x="70" y="90" text-anchor="middle" fill="#d7efe6" font-size="11">${esc(label)}</text></svg>`;
}
function renderCalcResult(){
  const box=$("#calcResult"); if(!box)return;
  if(state.calcTab==="mortgage"){
    const r=mortgageCalc(calcValues.price||0,Math.min(calcValues.down||0,(calcValues.price||1)-1),calcValues.rate||0,calcValues.years||25);
    box.innerHTML=`<span>${t("monthlyPayment")}</span><div class="big">${money(r.monthly)} ${t("sar")}</div>
      <div class="row"><span>${t("loanAmount")}</span><strong>${money(r.principal)} ${t("sar")}</strong></div>
      <div class="row"><span>${t("totalInterest")}</span><strong>${money(r.totalInterest)} ${t("sar")}</strong></div>
      <div class="row"><span>${t("totalPaid")}</span><strong>${money(r.totalPaid)} ${t("sar")}</strong></div>`;
  }else if(state.calcTab==="rent"){
    const r=rentCalc(calcValues.income||0,calcValues.rent||0);
    box.innerHTML=`${donut(r.ratio,t("rentRatio"))}<div class="big" style="text-align:center">${t(r.verdict)}</div>
      <div class="row"><span>${t("recommendedRent")}</span><strong>${money(r.recommended)} ${t("sar")}</strong></div>`;
  }else{
    const r=yieldCalc(calcValues.price||0,calcValues.annualRent||0,calcValues.costs||0);
    box.innerHTML=`${donut(r.net,t("netYield"))}
      <div class="row"><span>${t("grossYield")}</span><strong>${r.gross.toFixed(2)}%</strong></div>
      <div class="row"><span>${t("netYield")}</span><strong>${r.net.toFixed(2)}%</strong></div>
      <div class="row"><span>${t("payback")}</span><strong>${r.payback.toFixed(1)} ${t("yearsWord")}</strong></div>`;
  }
}
function renderAuth(){
  const user=me();
  $("#authArea").innerHTML=user
    ? `<span class="userChip"><span class="avatar">${esc(user.name[0])}</span>${esc(user.name.split(" ")[0])}
       <button class="ghostBtn" id="logoutBtn" type="button">${t("logout")}</button></span>`
    : `<button class="primaryBtn" id="loginBtn" type="button">${t("login")}</button>`;
  const lb=$("#loginBtn"); if(lb)lb.onclick=openAuth;
  const lo=$("#logoutBtn"); if(lo)lo.onclick=()=>{state.session=null;save();renderAll();};
  $("#demoAccounts").innerHTML=[["buyer@demo.sa","demoBuyer"],["agent@demo.sa","demoAgent"],["admin@demo.sa","demoAdmin"]]
    .map(([email,label])=>`<button class="ghostBtn" data-demo="${email}" type="button">${t(label)}</button>`).join("");
  $$("[data-demo]").forEach(b=>b.onclick=()=>loginAs(b.dataset.demo));
  const unread=user?state.notifications.filter(n=>n.email===user.email&&!n.read).length:0;
  const badge=$("#notifyBadge"); badge.hidden=!unread; badge.textContent=unread;
}
function loginAs(email){
  const user=state.users.find(u=>u.email===email); if(!user)return;
  state.session=email;
  if(!state.notifications.some(n=>n.email===email))
    notify(email,t("welcomeBack")+" "+user.name,t("demoNote"));
  save(); renderAll(); toast(t("welcomeBack")+" "+user.name);
  document.querySelector("#dashboard").scrollIntoView({behavior:"smooth"});
}
function visitRow(v,role){
  const p=propById(v.propertyId);
  const actions=[];
  if(role==="agent"&&v.status==="pending")actions.push(`<button class="smallBtn" data-visit-status="${v.id}:confirmed" type="button">${t("confirm")}</button>`);
  if(role==="agent"&&v.status==="confirmed")actions.push(`<button class="smallBtn" data-visit-status="${v.id}:completed" type="button">${t("complete")}</button>`);
  if(["pending","confirmed"].includes(v.status))actions.push(`<button class="smallBtn" data-visit-status="${v.id}:cancelled" type="button">${t("cancel")}</button>`);
  return `<div class="listRow"><div><strong>${esc(p?titleOf(p):"")}</strong><br>
    <span class="muted">${v.date} · ${v.slot} · ${esc(v.buyerName)}${v.notes?" · "+esc(v.notes):""}</span></div>
    <div class="rowBtns"><span class="status ${v.status}">${v.status}</span>${actions.join("")}</div></div>`;
}
function inquiryHtml(q){
  const p=propById(q.propertyId);
  return `<div class="listRow" style="align-items:flex-start"><div style="flex:1">
    <strong>${esc(q.subject)}</strong> <span class="muted">· ${esc(p?titleOf(p):"")}</span>
    ${q.messages.map(m=>`<p style="margin:.35rem 0"><strong>${esc(m.senderName)}:</strong> ${esc(m.body)}</p>`).join("")}
    <form data-reply="${q.id}" style="display:flex;gap:.5rem;margin-top:.5rem">
      <input required placeholder="${t("reply")}" style="flex:1;border:1px solid var(--line);border-radius:999px;padding:.5rem .9rem;background:var(--bg)">
      <button class="smallBtn" type="submit">${t("send")}</button></form>
  </div></div>`;
}
function renderDashboard(){
  const user=me(), box=$("#dashboardBody");
  if(!user){
    box.innerHTML=`<div class="card dashCard" style="text-align:center;padding:2.6rem">
      <h3>${t("guestDash")}</h3><p class="muted">${t("guestDashSub")}</p>
      <button class="primaryBtn" type="button" onclick="document.querySelector('#loginBtn')?.click()">${t("login")}</button></div>`;
    return;
  }
  const myVisits=state.visits.filter(v=>user.role==="admin"||v.buyerEmail===user.email||v.agentEmail===user.email);
  const myInquiries=state.inquiries.filter(q=>user.role==="admin"||q.buyerEmail===user.email||q.agentEmail===user.email);
  const favs=(state.favorites[user.email]||[]).map(propById).filter(Boolean);
  let extra="";
  if(user.role==="agent"){
    const mine=state.properties.filter(p=>p.agentEmail===user.email);
    extra=`<div class="card dashCard"><h3>${t("agentListings")} (${mine.length})</h3>
      ${mine.map(p=>`<div class="listRow"><div><strong>${esc(titleOf(p))}</strong><br><span class="muted">${money(p.price)} ${t("sar")} · ${money(p.views)} ${t("views")}</span></div>
        <span class="status ${p.status}">${p.status}</span></div>`).join("")}
      <h3 style="margin-top:1.4rem">${t("addListing")}</h3>
      <form class="formGrid" id="addListingForm">
        <label class="full">${t("title")}<input name="title" required minlength="5" placeholder="Sunny apartment in Al Malqa"></label>
        <label>${t("type")}<select name="type">${TYPES.map(x=>`<option value="${x}">${t(x)}</option>`).join("")}</select></label>
        <label>${t("listingType")}<select name="listing"><option value="sale">${t("sale")}</option><option value="rent">${t("rent")}</option></select></label>
        <label>${t("city")}<input name="city" required value="Riyadh"></label>
        <label>${t("district")}<input name="district" required placeholder="${t("districtPh")}"></label>
        <label>${t("price")} (${t("sar")})<input name="price" type="number" required min="1" value="950000"></label>
        <label>${t("area")} (${t("sqm")})<input name="area" type="number" required min="1" value="145"></label>
        <label>${t("rooms")}<input name="rooms" type="number" required min="1" value="3"></label>
        <label>${t("baths")}<input name="baths" type="number" required min="1" value="2"></label>
        <button class="primaryBtn full" type="submit">${t("submitListing")}</button>
      </form></div>`;
  }
  if(user.role==="admin"){
    const pending=state.properties.filter(p=>p.status==="pending");
    const approved=state.properties.filter(p=>p.status==="approved");
    extra=`<div class="card dashCard"><h3>${t("platformStats")}</h3>
      <div class="specGrid">
        <div><strong>${approved.length}</strong><span>${t("listingsWord")}</span></div>
        <div><strong>${state.users.length}</strong><span>${t("allUsers")}</span></div>
        <div><strong>${state.visits.length}</strong><span>${t("visitsWord")}</span></div>
        <div><strong>${state.inquiries.length}</strong><span>${t("myInquiries")}</span></div>
      </div>
      <h3>${t("pendingModeration")} (${pending.length})</h3>
      ${pending.length?pending.map(p=>`<div class="listRow"><div><strong>${esc(titleOf(p))}</strong><br>
        <span class="muted">${esc(p.district)}, ${esc(p.city)} · ${money(p.price)} ${t("sar")}</span></div>
        <div class="rowBtns"><button class="smallBtn" data-moderate="${p.id}:approved" type="button">${t("approve")}</button>
        <button class="smallBtn" data-moderate="${p.id}:rejected" type="button">${t("reject")}</button></div></div>`).join("")
        :`<p class="muted">${t("noInquiries")}</p>`}
      <h3 style="margin-top:1.2rem">${t("allUsers")}</h3>
      ${state.users.map(u=>`<div class="listRow"><span><strong>${esc(u.name)}</strong><br><span class="muted">${esc(u.email)}</span></span>
        <span class="status open">${esc(u.role)}</span></div>`).join("")}
    </div>`;
  }
  box.innerHTML=`<p class="muted" style="margin-top:0">${t("welcomeBack")}, <strong>${esc(user.name)}</strong> · ${esc(user.role)}${user.agency?" · "+esc(user.agency):""}</p>
  <div class="dashGrid">
    <div class="card dashCard"><h3>${t("myVisits")} (${myVisits.length})</h3>
      ${myVisits.length?myVisits.map(v=>visitRow(v,user.role)).join(""):`<p class="muted">${t("noVisits")}</p>`}</div>
    <div class="card dashCard"><h3>${t("myFavorites")} (${favs.length})</h3>
      ${favs.length?favs.map(p=>`<div class="listRow"><div><strong>${esc(titleOf(p))}</strong><br>
        <span class="muted">${esc(p.district)}, ${esc(p.city)}</span></div>
        <button class="smallBtn" data-open="${p.id}" type="button">${t("viewDetails")}</button></div>`).join("")
        :`<p class="muted">${t("noFavorites")}</p>`}</div>
    <div class="card dashCard"><h3>${t("myInquiries")} (${myInquiries.length})</h3>
      ${myInquiries.length?myInquiries.map(inquiryHtml).join(""):`<p class="muted">${t("noInquiries")}</p>`}</div>
    ${extra}
  </div>`;
  bindDynamic(box);
  const form=$("#addListingForm");
  if(form)form.onsubmit=e=>{
    e.preventDefault();
    const d=new FormData(form);
    const p={id:state.nextIds.property++,title:d.get("title"),titleAr:"",type:d.get("type"),listing:d.get("listing"),
      city:d.get("city"),district:d.get("district"),price:Number(d.get("price")),area:Number(d.get("area")),
      rooms:Number(d.get("rooms")),baths:Number(d.get("baths")),floor:0,furnishing:"unfurnished",
      features:["balcony","parking"],hue:Math.floor(Math.random()*360),agentEmail:user.email,featured:false,
      status:"pending",views:0,desc:"Fictional demo listing submitted by a demo agent.",descAr:"إعلان تجريبي خيالي قدمه وكيل تجريبي."};
    state.properties.unshift(p);
    state.users.filter(u=>u.role==="admin").forEach(a=>notify(a.email,t("pendingModeration"),p.title));
    save(); renderAll(); toast(t("listingSubmitted"));
  };
}
function renderCompareTray(){
  const tray=$("#compareTray");
  tray.hidden=state.compare.length===0;
  $("#compareText").textContent=`${state.compare.length} ${t("selectedForCompare")}`;
}
function renderNotifications(){
  const user=me();
  const list=user?state.notifications.filter(n=>n.email===user.email):[];
  $("#notifyList").innerHTML=(list.length?list.map(n=>`<div class="notifyItem ${n.read?"":"unread"}">
    <strong>${esc(n.title)}</strong><p class="muted" style="margin:.3rem 0">${esc(n.body)}</p>
    <small class="muted">${new Date(n.at).toLocaleString(state.lang==="ar"?"ar-SA":"en-GB")}</small></div>`).join("")
    :`<p class="muted">${t("noNotifications")}</p>`)
    +(list.length?`<button class="ghostBtn" id="markReadBtn" type="button">${t("markRead")}</button>`:"");
  const b=$("#markReadBtn");
  if(b)b.onclick=()=>{list.forEach(n=>n.read=true);save();renderAuth();renderNotifications();};
}
function renderAll(){
  applyI18n(); fillFilters(); renderStats(); renderListings(); renderAnalytics();
  renderCalculator(); renderAuth(); renderDashboard(); renderCompareTray(); renderNotifications();
}

/* Modals: auth, property detail with gallery and booking, comparison */
function openModal(html){ $("#modalContent").innerHTML=html; $("#modalBackdrop").hidden=false; }
function closeModal(){ $("#modalBackdrop").hidden=true; }
function openAuth(){
  openModal(`<h2>${t("loginTitle")}</h2><p class="muted">${t("loginSub")}</p>
  <div class="demoAccounts" style="margin:1rem 0">
    <button class="primaryBtn" data-demo="buyer@demo.sa" type="button">${t("demoBuyer")}</button>
    <button class="ghostBtn" data-demo="agent@demo.sa" type="button">${t("demoAgent")}</button>
    <button class="ghostBtn" data-demo="admin@demo.sa" type="button">${t("demoAdmin")}</button>
  </div>
  <div class="segmented authTabs"><button type="button" class="active" data-auth-tab="login">${t("login")}</button>
  <button type="button" data-auth-tab="register">${t("register")}</button></div>
  <form class="formGrid" id="authForm">
    <label class="full" id="nameField" hidden>${t("name")}<input name="name" autocomplete="name"></label>
    <label class="full">${t("email")}<input name="email" type="email" required value="buyer@demo.sa" autocomplete="email"></label>
    <label class="full">${t("password")}<input name="password" type="password" required value="demo1234" autocomplete="current-password"></label>
    <label class="full" id="roleField" hidden>${t("role")}<select name="role">
      <option value="buyer">${t("buyerRole")}</option><option value="agent">${t("agentRole")}</option></select></label>
    <button class="primaryBtn full" type="submit" id="authSubmit">${t("login")}</button>
  </form>
  <p class="muted" style="font-size:.88rem">buyer@demo.sa · agent@demo.sa · admin@demo.sa · demo1234</p>`);
  let mode="login";
  $$("[data-auth-tab]").forEach(b=>b.onclick=()=>{
    mode=b.dataset.authTab;
    $$("[data-auth-tab]").forEach(x=>x.classList.toggle("active",x===b));
    $("#nameField").hidden=mode==="login"; $("#roleField").hidden=mode==="login";
    $("#authSubmit").textContent=mode==="login"?t("login"):t("register");
  });
  $$("#modalContent [data-demo]").forEach(b=>b.onclick=()=>{closeModal();loginAs(b.dataset.demo);});
  $("#authForm").onsubmit=e=>{
    e.preventDefault();
    const d=new FormData(e.target), email=String(d.get("email")).trim().toLowerCase();
    if(mode==="register"){
      if(state.users.some(u=>u.email===email))return toast(t("emailTaken"));
      state.users.push({name:d.get("name")||"Demo User",email,password:d.get("password"),
        role:d.get("role"),city:"Riyadh",agency:""});
      save(); closeModal(); loginAs(email); toast(t("accountCreated")); return;
    }
    const user=state.users.find(u=>u.email===email&&u.password===d.get("password"));
    if(!user)return toast(t("invalidLogin"));
    closeModal(); loginAs(email);
  };
}
let detailState={id:null,scene:0,date:null,slot:null};
function isoDate(d){return d.toISOString().slice(0,10);}
function takenSlots(p,date){
  return new Set(state.visits.filter(v=>v.date===date&&["pending","confirmed"].includes(v.status)
    &&(v.propertyId===p.id||v.agentEmail===p.agentEmail)).map(v=>v.slot));
}
function openDetail(id){
  const p=propById(id); if(!p)return;
  p.views++; save();
  detailState={id:p.id,scene:0,date:isoDate(new Date(Date.now()+86400000)),slot:null};
  renderDetail();
}
function renderDetail(){
  const p=propById(detailState.id), agent=agentOf(p), r=ratingOf(p.id), user=me();
  const est=p.listing==="sale"?mortgageCalc(p.price,p.price*0.2,4.5,25):null;
  const days=Array.from({length:14},(_,i)=>new Date(Date.now()+i*86400000));
  const taken=takenSlots(p,detailState.date);
  const reviews=state.reviews.filter(x=>x.propertyId===p.id);
  openModal(`<div class="detailGrid">
    <div>
      <div class="galleryMain">${visual(p,detailState.scene)}</div>
      <div class="thumbs">${[0,1,2].map(s=>`<button type="button" data-scene="${s}" class="${detailState.scene===s?"on":""}">${visual(p,s)}</button>`).join("")}</div>
      <h3 style="margin-top:1.2rem">${t("about")}</h3><p class="muted">${esc(descOf(p))}</p>
      <h3>${t("features")}</h3>
      <div class="featureTags">${p.features.map(f=>`<span>✓ ${esc(f)}</span>`).join("")}</div>
      <h3>${t("reviews")} ${r.count?`<span class="stars">★ ${r.avg.toFixed(1)}</span>`:""}</h3>
      ${reviews.length?reviews.map(x=>`<div class="reviewRow"><strong>${esc(x.userName)}</strong>
        <span class="stars">${"★".repeat(x.rating)}${"☆".repeat(5-x.rating)}</span><p class="muted" style="margin:.3rem 0">${esc(x.comment)}</p></div>`).join("")
        :`<p class="muted">${t("noReviews")}</p>`}
      ${user?`<form class="formGrid" id="reviewForm" style="margin-top:1rem">
        <label>${t("yourRating")}<select name="rating"><option>5</option><option>4</option><option>3</option><option>2</option><option>1</option></select></label>
        <label>${t("comment")}<input name="comment" required></label>
        <button class="smallBtn" type="submit">${t("addReview")}</button></form>`:""}
    </div>
    <div>
      <div class="chipRow" style="position:static"><span class="chip gold">${t(p.listing)}</span>
      <span class="chip">${t(p.type)}</span><span class="chip demo">${t("demoChip")}</span></div>
      <h2 style="margin-top:.7rem">${esc(titleOf(p))}</h2>
      <p class="loc">📍 ${esc(p.district)}, ${esc(p.city)}</p>
      <div class="price" style="font-size:1.9rem">${money(p.price)} <small>${t("sar")}${p.listing==="rent"?" "+t("perMonth"):""}</small></div>
      ${est?`<p class="muted">${t("monthlyEstimate")}: <strong>${money(est.monthly)} ${t("sar")}</strong> ${t("withDown")}</p>`:""}
      <div class="specGrid">
        <div><strong>${p.rooms}</strong><span>${t("rooms")}</span></div>
        <div><strong>${p.baths}</strong><span>${t("baths")}</span></div>
        <div><strong>${money(p.area)}</strong><span>${t("sqm")}</span></div>
        <div><strong>${p.floor||"-"}</strong><span>${t("floor")}</span></div>
        <div><strong>${money(p.price/p.area)}</strong><span>${t("perSqm")}</span></div>
        <div><strong>${esc(p.furnishing)}</strong><span>${t("furnishing")}</span></div>
      </div>
      <div class="listRow"><div class="userChip"><span class="avatar">${esc(agent.name[0])}</span>
        <span>${esc(agent.name)}<br><small class="muted">${t("agent")}${agent.agency?" · "+esc(agent.agency):""}</small></span></div>
        <button class="smallBtn ${isFav(p.id)?"on":""}" data-fav="${p.id}" type="button">${isFav(p.id)?"♥":"♡"}</button></div>
      <h3 style="margin-top:1.3rem">${t("bookVisit")}</h3>
      ${user?`<p class="muted" style="margin:.2rem 0">${t("chooseDay")}</p>
      <div class="dayRow">${days.map((d,i)=>{const iso=isoDate(d);
        const label=i===0?t("today"):i===1?t("tomorrow"):d.toLocaleDateString(state.lang==="ar"?"ar-SA":"en-GB",{weekday:"short"});
        return `<button type="button" class="dayBtn ${detailState.date===iso?"on":""}" data-day="${iso}">
          <span>${label}</span><strong>${d.getDate()}</strong><span>${d.toLocaleDateString(state.lang==="ar"?"ar-SA":"en-GB",{month:"short"})}</span></button>`;}).join("")}</div>
      <p class="muted" style="margin:.6rem 0 .2rem">${t("chooseSlot")}</p>
      <div class="slotGrid">${SLOTS.map(s=>`<button type="button" class="slotBtn ${detailState.slot===s?"on":""}"
        data-slot="${s}" ${taken.has(s)?"disabled":""}>${s}</button>`).join("")}</div>
      <form id="visitForm"><input name="notes" placeholder="${t("visitNotes")}"
        style="width:100%;border:1px solid var(--line);border-radius:12px;padding:.65rem .8rem;background:var(--bg);margin-bottom:.7rem">
        <button class="primaryBtn" type="submit" style="width:100%">${t("confirmVisit")}</button></form>
      <h3 style="margin-top:1.4rem">${t("askAgent")}</h3>
      <form class="formGrid" id="inquiryForm">
        <label class="full">${t("subject")}<input name="subject" required value="${esc(titleOf(p))}"></label>
        <label class="full">${t("message")}<textarea name="body" required rows="3"></textarea></label>
        <button class="ghostBtn full" type="submit">${t("sendInquiry")}</button>
      </form>`
      :`<p class="muted">${t("loginToBook")}</p>
        <button class="primaryBtn" type="button" id="detailLogin">${t("login")}</button>`}
    </div>
  </div>`);
  $$("[data-scene]").forEach(b=>b.onclick=()=>{detailState.scene=Number(b.dataset.scene);renderDetail();});
  $$("[data-day]").forEach(b=>b.onclick=()=>{detailState.date=b.dataset.day;detailState.slot=null;renderDetail();});
  $$("[data-slot]").forEach(b=>b.onclick=()=>{detailState.slot=b.dataset.slot;renderDetail();});
  const dl=$("#detailLogin"); if(dl)dl.onclick=openAuth;
  bindDynamic($("#modalContent"), true);
  const vf=$("#visitForm");
  if(vf)vf.onsubmit=e=>{
    e.preventDefault();
    if(!detailState.slot)return toast(t("chooseSlot"));
    if(takenSlots(p,detailState.date).has(detailState.slot))return toast(t("slotTaken"));
    const notes=new FormData(vf).get("notes")||"";
    state.visits.unshift({id:state.nextIds.visit++,propertyId:p.id,buyerEmail:user.email,buyerName:user.name,
      agentEmail:p.agentEmail,date:detailState.date,slot:detailState.slot,notes,status:"pending"});
    notify(p.agentEmail,t("newVisitNote"),`${titleOf(p)} · ${detailState.date} · ${detailState.slot}`);
    notify(user.email,t("visitNote"),`${titleOf(p)} · ${detailState.date} · ${detailState.slot}`);
    save(); closeModal(); renderAll(); toast(t("visitBooked"));
  };
  const iq=$("#inquiryForm");
  if(iq)iq.onsubmit=e=>{
    e.preventDefault();
    const d=new FormData(iq);
    state.inquiries.unshift({id:state.nextIds.inquiry++,propertyId:p.id,buyerEmail:user.email,
      agentEmail:p.agentEmail,subject:d.get("subject"),
      messages:[{senderName:user.name,senderEmail:user.email,body:d.get("body")}]});
    notify(p.agentEmail,t("inquiryNote"),String(d.get("subject")));
    save(); closeModal(); renderAll(); toast(t("inquirySent"));
  };
  const rf=$("#reviewForm");
  if(rf)rf.onsubmit=e=>{
    e.preventDefault();
    const d=new FormData(rf);
    state.reviews.unshift({id:state.nextIds.review++,propertyId:p.id,userName:user.name,
      rating:Number(d.get("rating")),comment:d.get("comment")});
    save(); renderDetail(); renderListings(); toast(t("reviewSaved"));
  };
}
function openCompare(){
  if(state.compare.length<2)return toast(t("compareNeed"));
  const items=state.compare.map(propById).filter(Boolean);
  const best=Math.min(...items.map(p=>p.price/p.area));
  const largest=Math.max(...items.map(p=>p.area));
  const rows=[
    ["",p=>visual(p,0)],[t("price"),p=>`${money(p.price)} ${t("sar")}${p.listing==="rent"?" "+t("perMonth"):""}`],
    [t("city"),p=>esc(p.city)],[t("district"),p=>esc(p.district)],[t("type"),p=>t(p.type)],
    [t("listingType"),p=>t(p.listing)],[t("area"),p=>`<span class="${p.area===largest?"best":""}">${money(p.area)} ${t("sqm")}</span>`],
    [t("rooms"),p=>p.rooms],[t("baths"),p=>p.baths],
    [t("perSqm"),p=>`<span class="${Math.round(p.price/p.area)===Math.round(best)?"best":""}">${money(p.price/p.area)} ${t("sar")}</span>`],
    [t("rating"),p=>ratingOf(p.id).count?ratingOf(p.id).avg.toFixed(1)+" ★":"-"],
    [t("features"),p=>p.features.map(esc).join(", ")]
  ];
  openModal(`<h2>${t("compareTitle")}</h2>
    <p class="muted">${t("bestValue")} · ${t("largest")}</p>
    <table class="compareTable"><tr><th></th>${items.map(p=>`<th>${esc(titleOf(p))}</th>`).join("")}</tr>
    ${rows.map(([label,fn])=>`<tr><th>${label}</th>${items.map(p=>`<td>${fn(p)}</td>`).join("")}</tr>`).join("")}
    <tr><th></th>${items.map(p=>`<td><button class="primaryBtn" data-open="${p.id}" type="button">${t("bookVisit")}</button></td>`).join("")}</tr>
    </table>`);
  bindDynamic($("#modalContent"), true);
}
function toggleFav(id){
  const user=me();
  if(!user){openAuth();return;}
  const list=state.favorites[user.email]=state.favorites[user.email]||[];
  const i=list.indexOf(id);
  if(i>=0){list.splice(i,1);toast(t("favRemoved"));}else{list.push(id);toast(t("favAdded"));}
  save();
  if(!$("#modalBackdrop").hidden && detailState.id===id)renderDetail();
  renderListings(); renderDashboard();
}
function toggleCompare(id){
  const i=state.compare.indexOf(id);
  if(i>=0)state.compare.splice(i,1);
  else{
    if(state.compare.length>=4)return toast(t("compareFull"));
    state.compare.push(id);
  }
  save(); renderListings(); renderCompareTray();
}
function bindDynamic(root, inModal){
  root.querySelectorAll("[data-open]").forEach(el=>el.onclick=e=>{
    if(e.target.closest("[data-fav]"))return;
    openDetail(Number(el.dataset.open));
  });
  root.querySelectorAll("[data-fav]").forEach(el=>el.onclick=e=>{
    e.stopPropagation(); toggleFav(Number(el.dataset.fav));
  });
  root.querySelectorAll("[data-compare]").forEach(el=>el.onclick=()=>toggleCompare(Number(el.dataset.compare)));
  root.querySelectorAll("[data-visit-status]").forEach(el=>el.onclick=()=>{
    const [id,status]=el.dataset.visitStatus.split(":");
    const v=state.visits.find(x=>x.id===Number(id)); if(!v)return;
    v.status=status;
    const other=me().email===v.buyerEmail?v.agentEmail:v.buyerEmail;
    notify(other,t("statusUpdated"),`${v.date} · ${v.slot} · ${status}`);
    save(); renderAll(); toast(t("statusUpdated"));
  });
  root.querySelectorAll("[data-moderate]").forEach(el=>el.onclick=()=>{
    const [id,status]=el.dataset.moderate.split(":");
    const p=propById(id); if(!p)return;
    p.status=status;
    notify(p.agentEmail,status==="approved"?t("approvedNote"):t("rejectedNote"),titleOf(p));
    save(); renderAll(); toast(t("statusUpdated"));
  });
  root.querySelectorAll("[data-reply]").forEach(form=>form.onsubmit=e=>{
    e.preventDefault();
    const q=state.inquiries.find(x=>x.id===Number(form.dataset.reply)); if(!q)return;
    const body=form.querySelector("input").value.trim(); if(!body)return;
    q.messages.push({senderName:me().name,senderEmail:me().email,body});
    notify(me().email===q.buyerEmail?q.agentEmail:q.buyerEmail,t("messageNote"),q.subject);
    save(); renderAll(); toast(t("replySent"));
  });
}

/* Events and boot */
function init(){
  renderAll();
  bindDynamic(document);
  new MutationObserver(()=>bindDynamic(document)).observe($("#propertyGrid"),{childList:true});
  $("#langBtn").onclick=()=>{state.lang=state.lang==="ar"?"en":"ar";save();renderAll();};
  $("#themeBtn").onclick=()=>{state.theme=state.theme==="dark"?"light":"dark";save();applyI18n();};
  $("#modalClose").onclick=closeModal;
  $("#modalBackdrop").addEventListener("click",e=>{if(e.target.id==="modalBackdrop")closeModal();});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeModal();$("#notifyDrawer").hidden=true;}});
  $("#notifyBtn").onclick=()=>{renderNotifications();$("#notifyDrawer").hidden=false;};
  $("#notifyClose").onclick=()=>$("#notifyDrawer").hidden=true;
  $$(".segmented [data-listing]").forEach(b=>b.onclick=()=>{
    state.listingFilter=b.dataset.listing; save(); renderListings();
  });
  $$("#calcTabs button").forEach(b=>b.onclick=()=>{state.calcTab=b.dataset.calc;save();renderCalculator();});
  ["fQuery","fDistrict","fType","fRooms","fArea","fSort","fFav"].forEach(id=>{
    $("#"+id).addEventListener("input",renderListings);
    $("#"+id).addEventListener("change",renderListings);
  });
  $("#fCity").addEventListener("change",()=>{fillFilters();renderListings();});
  $("#fPrice").addEventListener("input",()=>{fillFilters();renderListings();});
  $("#clearFilters").onclick=()=>{
    ["fQuery","fArea"].forEach(id=>$("#"+id).value="");
    ["fCity","fDistrict","fType","fRooms"].forEach(id=>$("#"+id).value="");
    $("#fPrice").value=6000000; $("#fSort").value="featured"; $("#fFav").checked=false;
    state.listingFilter=""; save(); fillFilters(); renderListings();
  };
  $("#heroSearch").onsubmit=e=>{
    e.preventDefault();
    $("#fQuery").value=$("#heroQuery").value;
    $("#fCity").value=$("#heroCity").value;
    fillFilters(); renderListings();
    document.querySelector("#listings").scrollIntoView({behavior:"smooth"});
  };
  $("#openCompare").onclick=openCompare;
  $("#clearCompare").onclick=()=>{state.compare=[];save();renderListings();renderCompareTray();};
}
document.addEventListener("DOMContentLoaded",init);
/* Exposed for automated checks of the pure calculator math. */
window.DarVisit={mortgageCalc,rentCalc,yieldCalc,visual,seedState};
