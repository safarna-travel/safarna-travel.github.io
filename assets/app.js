
(function(){
  "use strict";
  var RATES = { EUR:1/152, USD:1/134, GBP:1/192 };
  var SYM = { EUR:"€", USD:"$", GBP:"£" };
  var currency = "EUR";
  var currentType = "flight";
  var favorites = {};
  var flexOn = true, nearbyOn = false, directOn = false;
  var tripType = "round";

  function $(id){ return document.getElementById(id); }
  function fmt(dzd){
    var v = dzd * RATES[currency];
    var r = Math.round(v);
    return r.toLocaleString("fr-FR").replace(/,/g," ") + " " + SYM[currency];
  }
  function fmtN(dzd){ return Math.round(dzd * RATES[currency]); }
  function fmtV(v){ return v.toLocaleString("fr-FR").replace(/,/g," ") + " " + SYM[currency]; }
  function fmtStay(dzd, n){ return fmtV(fmtN(dzd) * n); }
  function fmtDiff(a, b){ return fmtV(fmtN(a) - fmtN(b)); }
  function initials(name){
    var map = {"الخطوط التركية":"TK","بيغاسوس":"PC","إير فرانس":"AF","ترانسافيا":"TO","طيران الإمارات":"EK","الخطوط التونسية":"TU","مصر للطيران":"MS","الخطوط القطرية":"QR","الخطوط البريطانية":"BA","فيرجن أتلانتيك":"VS","يونايتد":"UA","إيبيريا":"IB","الخطوط الإيطالية":"AZ","طيران آسيا":"AK","الخطوط التايلاندية":"TG","الخطوط الماليزية":"MH","لوفتهانزا":"LH"};
    return map[name] || name.slice(0,2);
  }

  /* ---------- providers & comparison ---------- */
  var AFF_PARAMS = "marker=814207&trs=608920";
  /* وسم SubID حسب الموضع (Travelpayouts): نفس AFF_PARAMS كما هي + معامل sub_id واحد —
     الوجهة والماركر وtrs لا يتغيّرون أبداً في أي رابط، يُضاف الوسم فقط لقياس كل موضع */
  function affP(sub){ return AFF_PARAMS + (sub ? "&sub_id=" + sub : ""); }
  function ctxSub(ctx, sub){ var o = {}; for(var k in ctx) o[k] = ctx[k]; o.sub = sub; return o; }
  
  var AGENT_ALIASES = {}; /* تُملأ من ALIASES نفسها داخل runSearch — مصدر واحد للحقيقة */
  /* ---------- live partner deep links (Travelpayouts: marker 814207 / trs 608920) ---------- */
  var CITY_IATA = {"باريس":"PAR","لندن":"LON","إسطنبول":"IST","دبي":"DXB","نيويورك":"NYC","بانكوك":"BKK","مدريد":"MAD","روما":"ROM","القاهرة":"CAI","كوالالمبور":"KUL","تونس":"TUN","تونس العاصمة":"TUN","سوسة":"MIR","الحمامات":"NBE","المالديف":"MLE","الدوحة":"DOH","أبوظبي":"AUH","جدة":"JED","مدينة الكويت":"KWI","الكويت":"KWI","مسقط":"MCT","مراكش":"RAK","الدار البيضاء":"CMN","شرم الشيخ":"SSH","موريشيوس":"MRU","برشلونة":"BCN","أمستردام":"AMS","فيينا":"VIE","براغ":"PRG","أثينا":"ATH","ميامي":"MIA","لوس أنجلوس":"LAX","مونتريال":"YUL","موسكو":"MOW","سانت بطرسبرغ":"LED","الجزائر العاصمة":"ALG","وهران":"ORN","قسنطينة":"CZL","عنابة":"AAE","غرداية":"GHA","تلمسان":"TLM","الرياض":"RUH","الدمام":"DMM","المنامة":"BAH","عمّان":"AMM","البتراء":"AQJ","العقبة":"AQJ","بيروت":"BEY","بغداد":"BGW","طهران":"IKA","أنقرة":"ESB","أنطاليا":"AYT","إزمير":"ADB","بودروم":"BJV","نيقوسيا":"LCA","ليماسول":"LCA","لشبونة":"LIS","بورتو":"OPO","ميلانو":"MIL","البندقية":"VCE","فلورنسا":"FLR","نابولي":"NAP","إشبيلية":"SVQ","فالنسيا":"VLC","بالما دي مايوركا":"PMI","نيس":"NCE","مرسيليا":"MRS","ليون":"LYS","إدنبرة":"EDI","مانشستر":"MAN","برلين":"BER","ميونخ":"MUC","فرانكفورت":"FRA","هامبورغ":"HAM","روتردام":"RTM","بروكسل":"BRU","زيورخ":"ZRH","جنيف":"GVA","سالزبورغ":"SZG","وارسو":"WAW","كراكوف":"KRK","بودابست":"BUD","سالونيك":"SKG","هيراكليون":"HER","سانتوريني":"JTR","ميكونوس":"JMK","زغرب":"ZAG","دوبروفنيك":"DBV","ستوكهولم":"ARN","أوسلو":"OSL","كوبنهاغن":"CPH","هلسنكي":"HEL","ريكيافيك":"KEF","دبلن":"DUB","قازان":"KZN","سوتشي":"AER","كييف":"KBP","طوكيو":"TYO","أوساكا":"OSA","كيوتو":"OSA","سيول":"SEL","بكين":"BJS","شنغهاي":"SHA","هونغ كونغ":"HKG","سنغافورة":"SIN","بوكيت":"HKT","باتايا":"UTP","تشيانغ ماي":"CNX","هانوي":"HAN","مدينة هو تشي منه":"SGN","دا نانغ":"DAD","نيودلهي":"DEL","مومباي":"BOM","غوا":"GOI","دنباسار":"DPS","نوسا دوا":"DPS","جيمباران":"DPS","جاكرتا":"CGK","مانيلا":"MNL","سيبو":"CEB","كولومبو":"CMB","كاتماندو":"KTM","كراتشي":"KHI","لاهور":"LHE","إسلام آباد":"ISB","دكا":"DAC","طشقند":"TAS","ألماتي":"ALA","باكو":"GYD","تبليسي":"TBS","يريفان":"EVN","أكادير":"AGA","فاس":"FEZ","طنجة":"TNG","الغردقة":"HRG","الإسكندرية":"ALY","الأقصر":"LXR","أسوان":"ASW","جربة":"DJE","المنستير":"MIR","طرابلس":"TIP","داكار":"DSS","أبيدجان":"ABJ","لاغوس":"LOS","أبوجا":"ABV","نيروبي":"NBO","مدينة زنجبار":"ZNZ","دار السلام":"DAR","أديس أبابا":"ADD","كيب تاون":"CPT","جوهانسبرغ":"JNB","ديربان":"DUR","لواندا":"LAD","مابوتو":"MPM","أنتاناناريفو":"TNR","تورونتو":"YTO","فانكوفر":"YVR","شيكاغو":"CHI","لاس فيغاس":"LAS","أورلاندو":"ORL","سان فرانسيسكو":"SFO","بوسطن":"BOS","واشنطن العاصمة":"WAS","مكسيكو سيتي":"MEX","كانكون":"CUN","هافانا":"HAV","بونتا كانا":"PUJ","ريو دي جانيرو":"GIG","ساو باولو":"SAO","بوينس آيرس":"EZE","سانتياغو":"SCL","ليما":"LIM","بوغوتا":"BOG","كارتاخينا":"CTG","سيدني":"SYD","ملبورن":"MEL","أوكلاند":"AKL","نادي":"NAN","فيجي":"NAN"};

  /* ---------- بوّابات جوية ومحاور ربط (قاعدة «لا نهاية مسدودة») ----------
     مدينة بلا مطار خاص تُوجَّه لأقرب مطار عامل ويُقال ذلك صراحة، ومدينة بمطار إقليمي
     بلا رحلات دولية مباشرة تُبنى رحلتها عبر محورها — بدل نتيجة فارغة. */
  var GATEWAY_IATA = {"مكة المكرمة":"JED"}; /* مكة المكرمة لا مطار فيها — بوّابتها الجوية جدة */
  var GATEWAY_CITY = {"JED":"جدة"};
  var VIA_HUB = {"الوادي":"الجزائر العاصمة","بسكرة":"الجزائر العاصمة","ورقلة":"الجزائر العاصمة","تمنراست":"الجزائر العاصمة","جانت":"الجزائر العاصمة","بشار":"الجزائر العاصمة","حاسي مسعود":"الجزائر العاصمة","أدرار":"الجزائر العاصمة","تندوف":"الجزائر العاصمة","إليزي":"الجزائر العاصمة","عين صالح":"الجزائر العاصمة","تقرت":"الجزائر العاصمة","الأغواط":"الجزائر العاصمة","تبسة":"الجزائر العاصمة","جيجل":"الجزائر العاصمة","سكيكدة":"الجزائر العاصمة","تيميمون":"الجزائر العاصمة"};
  function gatewayOf(city){ var c = cleanCity(city); return GATEWAY_IATA[c] ? {code:GATEWAY_IATA[c], city:GATEWAY_CITY[GATEWAY_IATA[c]]} : null; }
  function hubOf(city){ var c = cleanCity(city); return VIA_HUB[c] || null; }
  
  /* ---------- world directory index (WORLD data comes from the directory script above) ---------- */
  var PLACE_BY_AR = {}, PLACE_BY_EN = {}, PLACE_BY_AR_CTRY = {}, PLACES = [];
  (function buildIndex(){
    if(typeof WORLD === "undefined") return;
    WORLD.forEach(function(cont){
      cont[1].forEach(function(co){
        co[3].split(",").forEach(function(tok, idx){
          var p = tok.split("|");
          var place = {ar:p[0], en:p[1], iata:(p[2] || co[2] || ""), ownIata:(p[2] || ""), country:co[0], countryEn:co[1], cont:cont[0], cap:idx===0};
          PLACES.push(place);
          if(!PLACE_BY_AR[place.ar]) PLACE_BY_AR[place.ar] = place;
          var ck = place.ar + "|" + place.country;
          if(!PLACE_BY_AR_CTRY[ck]) PLACE_BY_AR_CTRY[ck] = place;
          var k = place.en.toLowerCase();
          if(!PLACE_BY_EN[k]) PLACE_BY_EN[k] = place;
          if(!CITY_EN[place.ar]) CITY_EN[place.ar] = place.en;
          if(p[2] && !CITY_IATA[place.ar]) CITY_IATA[place.ar] = p[2];
        });
      });
    });
  })();
  function placeOf(name){
    if(!name) return null;
    var n = cleanCity(name);
    return PLACE_BY_AR[n] || PLACE_BY_EN[n.toLowerCase()] || null;
  }
  /* نسبة واعية بالدولة: أسماء مدن متماثلة بين دول (سانتياغو، أوكلاند...) تُحسم بالدولة الصريحة لا بأول تطابق */
  function placeOfCity(name, countryAr){
    if(!name) return null;
    var n = cleanCity(name);
    if(countryAr){
      var cp = PLACE_BY_AR_CTRY[n + "|" + countryAr];
      if(cp) return cp;
    }
    return placeOf(name);
  }
  function hotelPlace(h){
    return h ? placeOfCity(h.city, h.country) : null;
  }
  function resolvePlace(raw){
    var dest = cleanCity(raw); if(!dest) return null;
    var p = PLACE_BY_AR[dest] || PLACE_BY_EN[dest.toLowerCase()];
    if(p) return p;
    if(dest === "تونس") return PLACE_BY_AR["تونس العاصمة"] || null;
    var key = dest.toLowerCase(), found = null, cnt = 0;
    for(var i=0;i<PLACES.length;i++){
      var pl = PLACES[i];
      if(pl.ar.indexOf(dest)>-1 || pl.en.toLowerCase().indexOf(key)>-1){ found = pl; cnt++; if(cnt>1) break; }
    }
    if(cnt===1) return found;
    if(typeof WORLD !== "undefined"){
      for(var c=0;c<WORLD.length;c++){
        for(var k=0;k<WORLD[c][1].length;k++){
          var co = WORLD[c][1][k];
          if(co[0]===dest || co[1].toLowerCase()===key){
            var capAr = co[3].split(",")[0].split("|")[0];
            return PLACE_BY_AR[capAr] || null;
          }
        }
      }
    }
    return null;
  }
  function canonCityOf(name){
    var p = PLACE_BY_AR[cleanCity(name)];
    if(p) return p.ar;
    if(cleanCity(name) === "تونس") return "تونس العاصمة";
    return cleanCity(name);
  }
  function dmOf(v){ if(!v) return ""; var p = v.split("-"); return (p.length===3) ? p[2] + p[1] : ""; }
  function cityIata(city){
    var c = cleanCity(city);
    if(CITY_IATA[c]) return CITY_IATA[c];
    var p = placeOf(city);
    if(p && p.ownIata) return p.ownIata;
    var gw = gatewayOf(city); /* مدينة بلا مطار: رمز بوّابتها الجوية بدل الفراغ */
    return gw ? gw.code : "";
  }
  function aviaURL(fromCity, toCity, sub, pax, forceRound){
    var f = cityIata(fromCity), t = cityIata(toCity);
    if(!f || !t) return null; /* لا رمز مطار موثق لهذه المدينة: لا رابط طيران مخترع — بطاقة البحث الحي للفنادق تبقى */
    var seg = f + dmOf($("dateGo").value) + t;
    if((forceRound || tripType !== "oneway") && $("dateBack").value) seg += dmOf($("dateBack").value);
    return "https://www.aviasales.com/search/" + seg + (pax || travelersN()) + "?" + affP(sub);
  }
  /* أسماء لا يحلّها بحث Hotellook النصي إلى وجهتها الصحيحة («Mecca» ليست اسم المدينة في قواعد
     المزوّدين — اسمها الموثّق «Makkah» — فكان الرابط يهبط على وجهة افتراضية خاطئة): تُوجَّه هذه
     لبحث Hotels.com بصيغته الموثقة في provURL أدناه، وبنفس الاسم الموثّق. تحقق بالجلب الحي
     2026-12-05: destination=Makkah أعطى فنادق مكة الحقيقية بأسعارها (Jumeirah Jabal Omar…)،
     وMedina/Dubai/Istanbul/Cairo/Tunis/Paris كلها تحلّ صحيحاً بأسمائها الحالية. */
  var HOTEL_DEST_FIX = {"Mecca":"Makkah", "مكة المكرمة":"Makkah"};
  function hotelSearchURL(enName, sub){
    var fix = HOTEL_DEST_FIX[enName];
    if(fix) return "https://www.hotels.com/Hotel-Search?destination=" + encodeURIComponent(fix) + "&startDate=" + $("dateGo").value + "&endDate=" + $("dateBack").value + "&adults=" + travelersN() + "&rooms=1&" + affP(sub);
    return "https://search.hotellook.com/?destination=" + encodeURIComponent(enName) + "&checkIn=" + $("dateGo").value + "&checkOut=" + $("dateBack").value + "&adults=" + travelersN() + "&" + affP(sub);
  }
  function hotelURL(city, sub){
    var pl = placeOf(city);
    var d = CITY_EN[cleanCity(city)] || (pl ? pl.en : "") || cleanCity(city) || "Paris";
    return hotelSearchURL(d, sub);
  }
  var PROVIDERS_BY_KIND = {
    flight: [
      {name:"Aviasales", mult:1.000, url:"https://www.aviasales.com/?" + AFF_PARAMS},
      {name:"Skyscanner", mult:0.972, url:"https://www.aviasales.com/?" + AFF_PARAMS},
      {name:"Expedia", mult:1.048, url:"https://www.aviasales.com/?" + AFF_PARAMS},
      {name:"Kayak", mult:1.012, url:"https://www.aviasales.com/?" + AFF_PARAMS},
      {name:"Momondo", mult:0.986, url:"https://www.aviasales.com/?" + AFF_PARAMS}
    ],
    hotel: [
      {name:"Hotellook", mult:1.000, url:"https://hotellook.com/?" + AFF_PARAMS},
      {name:"Skyscanner", mult:0.972, url:"https://hotellook.com/?" + AFF_PARAMS},
      {name:"Booking.com", mult:1.031, url:"https://hotellook.com/?" + AFF_PARAMS},
      {name:"Expedia", mult:1.048, url:"https://hotellook.com/?" + AFF_PARAMS},
      {name:"Kayak", mult:1.012, url:"https://hotellook.com/?" + AFF_PARAMS},
      {name:"Hotels.com", mult:1.038, url:"https://hotellook.com/?" + AFF_PARAMS}
    ]
  };
  PROVIDERS_BY_KIND.trip = PROVIDERS_BY_KIND.flight;
  function provList(base, seed, kind, ovr, ctx){
    var provs = PROVIDERS_BY_KIND[kind] || PROVIDERS_BY_KIND.flight;
    /* Skyscanner فنادق بلا رقم وجهة موثّق لمدينة البطاقة: رابطه لا يحمل الوجهة أصلاً
       (عيب حي 2026-12-11: بطاقة فندق عنتر بشار فتحت بحثاً عاماً فارغاً) — يُستبعد من
       مقارنة هذه البطاقة فلا يُنسب إليه «الأرخص» ولا يُفتح رابطه العام. */
    if(kind === "hotel" && ctx && ctx.hotelCity){
      var pl0 = placeOf(ctx.hotelCity);
      var destEn0 = CITY_EN[cleanCity(ctx.hotelCity)] || (pl0 ? pl0.en : "") || cleanCity(ctx.hotelCity);
      if(!SKY_CITY_IDS[destEn0]) provs = provs.filter(function(p){ return p.name !== "Skyscanner"; });
    }
    var arr = provs.map(function(p, i){
      /* أسعار محققة حياً (المعامل ovr): خريطة اسم المزوّد ← سعره بالدينار كما قُرئ عند المزوّد نفسه.
         عند وجود سعر محقق لمزوّد يُستخدم حرفياً كما هو — بلا مضاعف وبلا اهتزاز وبلا تقريب —
         ومن لا سعر محققاً له يبقى على النموذج المعتاد (المضاعف + الاهتزاز الحتمي). */
      if(ovr && typeof ovr[p.name] === "number") return { name:p.name, url:p.url, price: ovr[p.name] };
      var wobble = (((seed * 31 + i * 17) % 9) - 4) / 100; /* -4%..+4% deterministic */
      return { name:p.name, url:p.url, price: Math.round(base * p.mult * (1 + wobble) / 10) * 10 };
    });
    arr.sort(function(a,b){ return a.price - b.price; });
    return arr;
  }
  function cheapest(base, seed, kind, ovr, ctx){ return provList(base, seed, kind, ovr, ctx)[0]; }
  /* مسار مقارنة واحد: نفس البذرة لنفس العرض على كل الأسطح (صفقات، بطاقات، وكيل) */
  var SEED_OFFSET = { flight: 11, hotel: 41, trip: 71 };
  function seedFor(kind, idx){ return idx + (SEED_OFFSET[kind] || 0); }
  function priciest(base, seed, kind, ovr, ctx){ var l = provList(base, seed, kind, ovr, ctx); return l[l.length-1]; }

  

  
  /* nearby-airport extras, only when the chip is on */
  var NEARBY_FLIGHTS = [
    {to:"باريس", airport:"أورلي (ORY)", from:"لندن", airline:"ترانسافيا", dep:"06:45", arr:"09:05", dur:80, durTxt:"1س 20د", stops:"مباشرة", price:7600, img:"assets/paris.jpg", rating:4.1, bag:"أمتعة يد فقط", nearby:true},
    {to:"إسطنبول", airport:"صبيحة (SAW)", from:"باريس", airline:"بيغاسوس", dep:"12:05", arr:"20:40", dur:395, durTxt:"6س 35د", stops:"توقف واحد", price:28900, img:"assets/istanbul.jpg", rating:4.2, bag:"20 كغ مشمولة", nearby:true}
  ];

  

  

  /* ---------- WhatsApp price alerts: زر «نبّهني بالسعر» ----------
     زر صغير على بطاقات العروض وفي منطقة اكتشف الجزائر: يفتح واتساب الشركة
     برسالة جاهزة بلغة الزائر الحالية (لغة مبدّل اللغات) وباسم الخط/الفندق من
     البطاقة نفسها — بلا أي سعر يُكتب يدوياً وبلا نموذج أو جمع إيميلات. */
  var WA_ALERT_NUM = "213552429582";
  var ALERT_LBL = { ar:"🔔 نبّهني بالسعر", en:"🔔 Price alert", fr:"🔔 Alerte prix", es:"🔔 Alerta de precio", ru:"🔔 Уведомить о цене" };
  var ALERT_MSG = {
    ar: function(l){ return "تنبيه أسعار سفرنا: نبّهوني بعروض " + l + " عند تغيّر الأسعار"; },
    en: function(l){ return "Safarna price alert: please notify me about " + l + " deals when prices change"; },
    fr: function(l){ return "Alerte prix Safarna : merci de me prévenir des offres " + l + " quand les prix changent"; },
    es: function(l){ return "Alerta de precios de Safarna: avísenme de las ofertas de " + l + " cuando cambien los precios"; },
    ru: function(l){ return "Ценовое оповещение Safarna: сообщите мне о предложениях (" + l + ") при изменении цен"; }
  };
  var ALERT_DA = { ar:"رحلات الجزائر والصحراء", en:"Algeria & Sahara trips", fr:"les voyages en Algérie et au Sahara", es:"los viajes a Argelia y el Sáhara", ru:"туры по Алжиру и Сахаре" };
  function curLang(){
    var l = window.__sfLang || null;
    if(!l){ try{ l = localStorage.getItem("sf-lang"); }catch(e){} }
    return ALERT_MSG[l] ? l : "ar";
  }
  function escAttr(s){ return String(s == null ? "" : s).replace(/"/g, ""); }
  function alertBtnHTML(labelAr, labelEn){
    return '<span class="wa-alert" role="button" tabindex="0" data-alert="1" data-alert-ar="' + escAttr(labelAr) + '" data-alert-en="' + escAttr(labelEn) + '"' +
      ' data-en="' + ALERT_LBL.en + '" data-fr="' + ALERT_LBL.fr + '" data-es="' + ALERT_LBL.es + '" data-ru="' + ALERT_LBL.ru + '">' + (ALERT_LBL[curLang()] || ALERT_LBL.ar) + '</span>';
  }
  function dealAlertHTML(e){
    var ar, en;
    if(e.kind === "flight"){ ar = e.ctx.fromCity + " → " + e.ctx.toCity; en = (CITY_EN[e.ctx.fromCity] || e.ctx.fromCity) + " → " + (CITY_EN[e.ctx.toCity] || e.ctx.toCity); }
    else if(e.kind === "hotel"){ ar = e.title + " — " + e.ctx.hotelCity; en = e.title + " — " + (CITY_EN[e.ctx.hotelCity] || e.ctx.hotelCity); }
    else { ar = e.title; en = "trip to " + (CITY_EN[e.ctx.toCity] || e.ctx.toCity); }
    return alertBtnHTML(ar, en);
  }
  function openAlert(b){
    var l = curLang();
    var label = (b.getAttribute("data-alert-kind") === "da") ? (ALERT_DA[l] || ALERT_DA.en)
      : ((l === "ar") ? b.getAttribute("data-alert-ar") : (b.getAttribute("data-alert-en") || b.getAttribute("data-alert-ar")));
    var msg = (ALERT_MSG[l] || ALERT_MSG.en)(label || "");
    window.open("https://wa.me/" + WA_ALERT_NUM + "?text=" + encodeURIComponent(msg), "_blank", "noopener");
  }
  document.addEventListener("click", function(e){
    var b = e.target && e.target.closest ? e.target.closest("[data-alert]") : null;
    if(!b) return;
    e.preventDefault(); e.stopPropagation();
    openAlert(b);
  });
  document.addEventListener("keydown", function(e){
    if(e.key !== "Enter" && e.key !== " ") return;
    var b = e.target && e.target.closest ? e.target.closest("[data-alert]") : null;
    if(!b || b.tagName === "A") return;
    e.preventDefault();
    openAlert(b);
  });

  /* ---------- لغة الواجهة للعناصر المرسومة برمجياً (بطاقات، نتائج، دليل، شركاء) ----------
     قاموس نصوص الواجهة بخمس لغات: كل سلسلة تظهر في DOM من دوال الرسم هنا تأتي من
     UI_STR بلغة الزائر الحالية (نفس مفتاح sf-lang / window.__sfLang الذي يستعمله
     مبدّل اللغات الثابت)، و applyLang يستدعي window.__sfRerender بعد تمريرته الثابتة
     فتُعاد رسم الأقسام الديناميكية كلها باللغة الجديدة. القيم العربية هي النصوص
     الحالية حرفياً — وضع العربية يبقى مطابقاً بتاً ببت.
     الأسماء: المدن والدول تُعرض بالاسم اللاتيني الموثّق في البيانات نفسها
     (CITY_EN / WORLD countryEn) عند غير العربية (للروسية الاسم اللاتيني نفسه —
     لا نقل صوتي مخترع)، والقارات مجموعة مغلقة من 6 أسماء جغرافية عامة.
     أسماء الفنادق وشركات الطيران والرحلات المنظمة ونصوص الملاحظات الحرة لا حقول
     لاتينية لها في البيانات فتبقى كما تعطيها البيانات في كل اللغات. */
  var LOCALES = { ar:"ar", fr:"fr-FR", en:"en-GB", es:"es-ES", ru:"ru-RU" };
  var UI_STR = {
    ar: { fromLbl:"ابتداءً من", offBadge:"−{off}% عند أرخص مزوّد", viaLine:"الأرخص عند {prov} — وفّرت {diff} بالمقارنة · اضغط للحجز المباشر عند المزوّد ↗", dealAria:"صفقة: {title}", perNight:"لليلة الواحدة", fullPackageDays:"باقة كاملة • {days} أيام", bfFlightWho:"✈️ رحلة · {stops} • ذهاب وعودة · للشخص", bfHotelWho:"🏨 فندق · {city} • لليلة الواحدة", budgetAria:"عرض بميزانيتك: {title}", rankAria:"المرتبة {n} من أرخص 10 وجهات: {title}", destAria:"البحث عن عروض إلى {name}", roundTripWord:"ذهاب وعودة", cheaperAvg:"▼ أرخص بـ {amt} من المتوسط", ratingWord:"تقييم", comparedFlight:"قارنّا {n} مزوّدين لهذه الرحلة", comparedN:"قارنّا {n} مزوّدين", nearbyAlt:"مطار قريب بديل", savedWord:"وفّرت {diff}", cheaperByPct:"أرخص بـ {pct}%", cheapestAtTag:"✓ الأرخص عند {prov}", perPersonOneWay:"ذهاب فقط · للشخص", perPersonRound:"ذهاب وعودة · للشخص", totalNightsOne:"المجموع لـ {n} ليلة: {amt}", totalNightsMany:"المجموع لـ {n} ليالٍ: {amt}", viewDeal:"شوف العرض", hideCompare:"إخفاء المقارنة ▴", showCompare:"قارن أسعار المزوّدين ▾", guestRatingCap:"تقييم الضيوف /10", rl9:"استثنائي", rl85:"ممتاز", rl8:"جيد جداً", rl7:"جيد", rl6:"مقبول", rlLow:"أساسي", moreIn:"المزيد في {city} ← {country} ← {cont}", tripTagDays:"{days} أيام · باقة كاملة", perPersonFullTrip:"للشخص · رحلة كاملة", favAria:"حفظ في المفضلة", bestTag:"الأرخص ✓", livePrice:"السعر الحي", flightsTo:"رحلات إلى {dest}", bestFlights:"أفضل عروض الطائرات", flightSubBase:"كل سعر «ابتداءً من» هو الأرخص بين {n} مزوّدين لنفس الرحلة، والسعر الحي النهائي عند الشريك.", flightSubNearby:" تشمل النتائج مطارات قريبة بديلة.", flightSubDirect:" مباشرة فقط.", hotelsIn:"فنادق في {dest}", bestHotels:"أفضل عروض الفنادق", hotelSub:"أسعار الليلة الواحدة «ابتداءً من» — كل سعر هو الأرخص بين {np} مزوّدين لنفس الغرفة، والسعر الحي النهائي عند الشريك. إقامتك: {ns} {nightWord}.", nightOne:"ليلة", nightMany:"ليالٍ", tripsTo:"رحلات منظمة إلى {dest}", bestTrips:"أفضل الرحلات المنظمة", tripSub:"باقات كاملة بسعر واحد — قارنّا كل باقة عند {n} مزوّدين وبرزنا الأرخص.", liveCardFor:"بطاقة بحث حي خاصة بـ{place}", liveCard:"بطاقة بحث حي", offersOne:"عرض", offersMany:"عروض", emptyResults:"ما لقينا حتى عرض بهذه الشروط. جرّب ترفع الميزانية، تطفي «مباشرة فقط»، أو تبدّل الوجهة.", toastFlex:"تبدّل تاريخ الذهاب — الأسعار تحدّثت ✓", toastModalOk:"يفتح البحث الحي عند الشريك ✓ — السعر النهائي يُؤكَّد قبل الدفع", toastPick:"يفتح بحثاً حياً عند شريكنا لنفس العرض — السعر النهائي يُؤكَّد هناك قبل الدفع", toastFavAdd:"تزاد في المفضلة ♥", toastFavRemove:"تنحّى من المفضلة", toastNearby:"تفعّلت المطارات القريبة — زادت عروض بديلة أرخص", labelDestHotel:"المدينة / الوجهة", labelDestTrip:"وجهة الرحلة", labelDestTo:"إلى", labelDateHotel:"الوصول", labelDateGo:"الذهاب", maxAll:"الكل", maxUpTo:"حتى {amt}", flexSave:"وفّر {amt}", flexFrom:"من {amt}", crumbHome:"الرئيسية", crumbSearch:"نتائج البحث", placeCardText:"لا توجد بطاقات فنادق موثقة محلياً في {city} بعد — لكن لا نهاية مسدودة: بحثنا الحي عند شريكنا يعرض فنادق وطائرات <b style=\"color:var(--ink)\">{city}</b> نفسها بالضبط، بتواريخك وعدد مسافريك، وبنفس وعد أفضل سعر.", liveHotelsBtn:"ابحث حياً عن فنادق {city} — Hotellook", flightsToBtn:"رحلات إلى {city}", noAirport:"لا مطار دولي في {city} نفسها — بحث الفنادق الحي فوق يخصّها هي بالضبط", gwNote:"تنبيه طريق: {city} ما عندهاش مطار خاص — أقرب مطار عامل هو {hub} ({code})، وزرّ الطيران تحت يبحث لك عنه مباشرة، أما بحث الفنادق فوق فيخصّ {city} نفسها.", hubNote:"ومن {from} ما كانش رحلات دولية مباشرة — الطريق العملي يكون بالمراسلة عبر {hub}: زرّ الطيران يوريك الرحلة كاملة، وتحت تلقى كل مقطع وحدو.", placeInDir:"موضع {city} في دليل دول العالم", dirStatCountries:"دولة وإقليماً في العالم", dirStatCities:"مدينة وبلدة وقرية موثقة", dirStatHotels:"فندقاً موثقاً ببطاقات مقارنة", dirStatConts:"قارات — بلا دولة ناقصة", dirGuideTitle:"دليل دول العالم", countriesWord:"دولة", contCountries:"{n} دولة وإقليماً", placesBadge:"{n} مكاناً", hotelsBadge:"{n} فندقاً موثقاً", bkDefaultTitle:"عرضك المختار في سفرنا", bkMeta:"الأرخص عند {prov}{price} — فتحنا لك صفحة المزود في نافذة جديدة، أكمل حجزك هناك بأمان. ولو ما تفتحتش النافذة، اضغط الزر تحت.", bkProvider:"المزود", partnerVerified:"✓ موثّق", partnerWhats:"واتساب", partnerCallAria:"اتصال بـ{name}", partnerCount:"{a} / {b} شريك", stopsDirect:"مباشرة", stopsOne:"توقف واحد", bagHandOnly:"أمتعة يد فقط", bagIncl:"{n} كغ مشمولة", bagIncl2:"{n} كغ ×2", durHM:"{h}س {m}د" },
    fr: { fromLbl:"À partir de", offBadge:"−{off}% chez le fournisseur le moins cher", viaLine:"Le moins cher chez {prov} — vous économisez {diff} en comparant · touchez pour réserver directement chez le fournisseur ↗", dealAria:"Offre : {title}", perNight:"par nuit", fullPackageDays:"Forfait complet • {days} jours", bfFlightWho:"✈️ Vol · {stops} • Aller-retour · par personne", bfHotelWho:"🏨 Hôtel · {city} • par nuit", budgetAria:"Offre selon votre budget : {title}", rankAria:"Rang {n} des 10 destinations les moins chères : {title}", destAria:"Rechercher des offres vers {name}", roundTripWord:"Aller-retour", cheaperAvg:"▼ {amt} de moins que la moyenne", ratingWord:"Note", comparedFlight:"Nous avons comparé {n} fournisseurs pour ce vol", comparedN:"Nous avons comparé {n} fournisseurs", nearbyAlt:"Aéroport proche alternatif", savedWord:"Vous économisez {diff}", cheaperByPct:"{pct}% moins cher", cheapestAtTag:"✓ Le moins cher chez {prov}", perPersonOneWay:"Aller simple · par personne", perPersonRound:"Aller-retour · par personne", totalNightsOne:"Total pour {n} nuit : {amt}", totalNightsMany:"Total pour {n} nuits : {amt}", viewDeal:"Voir l'offre", hideCompare:"Masquer la comparaison ▴", showCompare:"Comparer les prix des fournisseurs ▾", guestRatingCap:"Note des voyageurs /10", rl9:"Exceptionnel", rl85:"Excellent", rl8:"Très bien", rl7:"Bien", rl6:"Correct", rlLow:"Basique", moreIn:"Plus à {city} → {country} → {cont}", tripTagDays:"{days} jours · Forfait complet", perPersonFullTrip:"Par personne · Voyage complet", favAria:"Enregistrer dans les favoris", bestTag:"Le moins cher ✓", livePrice:"Prix en direct", flightsTo:"Vols vers {dest}", bestFlights:"Meilleures offres de vols", flightSubBase:"Chaque prix « à partir de » est le moins cher parmi {n} fournisseurs pour le même vol ; le prix final en direct est chez le partenaire.", flightSubNearby:" Les résultats incluent des aéroports proches alternatifs.", flightSubDirect:" Vols directs uniquement.", hotelsIn:"Hôtels à {dest}", bestHotels:"Meilleures offres d'hôtels", hotelSub:"Prix par nuit « à partir de » — chaque prix est le moins cher parmi {np} fournisseurs pour la même chambre ; le prix final en direct est chez le partenaire. Votre séjour : {ns} {nightWord}.", nightOne:"nuit", nightMany:"nuits", tripsTo:"Voyages organisés vers {dest}", bestTrips:"Meilleurs voyages organisés", tripSub:"Des forfaits complets à un seul prix — nous avons comparé chaque forfait chez {n} fournisseurs et mis en avant le moins cher.", liveCardFor:"Carte de recherche en direct pour {place}", liveCard:"Carte de recherche en direct", offersOne:"offre", offersMany:"offres", emptyResults:"Aucune offre ne correspond à ces conditions. Essayez d'augmenter votre budget, de désactiver « Vols directs uniquement » ou de changer de destination.", toastFlex:"Date de départ modifiée — prix mis à jour ✓", toastModalOk:"Ouverture de la recherche en direct chez le partenaire ✓ — le prix final est confirmé avant le paiement", toastPick:"Ouverture d'une recherche en direct chez notre partenaire pour la même offre — le prix final y est confirmé avant le paiement", toastFavAdd:"Ajouté aux favoris ♥", toastFavRemove:"Retiré des favoris", toastNearby:"Aéroports proches activés — alternatives moins chères ajoutées", labelDestHotel:"Ville / destination", labelDestTrip:"Destination du voyage", labelDestTo:"Vers", labelDateHotel:"Arrivée", labelDateGo:"Départ", maxAll:"Tout", maxUpTo:"Jusqu'à {amt}", flexSave:"Économisez {amt}", flexFrom:"dès {amt}", crumbHome:"Accueil", crumbSearch:"Résultats de recherche", placeCardText:"Pas encore de cartes d'hôtels vérifiées localement à {city} — mais aucune impasse : la recherche en direct de notre partenaire affiche les hôtels et vols pour <b style=\"color:var(--ink)\">{city}</b> elle-même, avec vos dates et vos voyageurs, et la même promesse du meilleur prix.", liveHotelsBtn:"Rechercher en direct des hôtels à {city} — Hotellook", flightsToBtn:"Vols vers {city}", noAirport:"Pas d'aéroport international à {city} même — la recherche d'hôtels en direct ci-dessus la concerne exactement", gwNote:"À noter : {city} n'a pas d'aéroport propre — le plus proche en service est {hub} ({code}) ; le bouton vols ci-dessous le recherche directement, tandis que la recherche d'hôtels ci-dessus concerne bien {city}.", hubNote:"Depuis {from}, pas de vol international direct — l'itinéraire pratique passe par {hub} : le bouton vols affiche le trajet complet en correspondance, et chaque tronçon est aussi lié séparément ci-dessous.", placeInDir:"{city} dans l'annuaire des pays du monde", dirStatCountries:"pays et territoires dans le monde", dirStatCities:"villes, bourgs et villages vérifiés", dirStatHotels:"hôtels vérifiés avec cartes de comparaison", dirStatConts:"continents — aucun pays manquant", dirGuideTitle:"Annuaire des pays du monde", countriesWord:"pays", contCountries:"{n} pays et territoires", placesBadge:"{n} lieux", hotelsBadge:"{n} hôtels vérifiés", bkDefaultTitle:"Votre offre Safarna choisie", bkMeta:"Le moins cher chez {prov}{price} — nous avons ouvert la page du fournisseur dans une nouvelle fenêtre ; finalisez votre réservation là-bas en sécurité. Si la fenêtre ne s'est pas ouverte, touchez le bouton ci-dessous.", bkProvider:"le fournisseur", partnerVerified:"✓ Vérifié", partnerWhats:"WhatsApp", partnerCallAria:"Appeler {name}", partnerCount:"{a} / {b} partenaires", stopsDirect:"Direct", stopsOne:"1 escale", bagHandOnly:"Bagage à main uniquement", bagIncl:"{n} kg inclus", bagIncl2:"2 × {n} kg", durHM:"{h} h {m}" },
    en: { fromLbl:"From", offBadge:"−{off}% at the cheapest provider", viaLine:"Cheapest at {prov} — you save {diff} by comparing · tap for direct booking at the provider ↗", dealAria:"Deal: {title}", perNight:"per night", fullPackageDays:"Full package • {days} days", bfFlightWho:"✈️ Flight · {stops} • Round trip · per person", bfHotelWho:"🏨 Hotel · {city} • per night", budgetAria:"Budget offer: {title}", rankAria:"Rank {n} of the 10 cheapest destinations: {title}", destAria:"Search offers to {name}", roundTripWord:"Round trip", cheaperAvg:"▼ {amt} cheaper than average", ratingWord:"Rating", comparedFlight:"We compared {n} providers for this flight", comparedN:"We compared {n} providers", nearbyAlt:"Alternative nearby airport", savedWord:"You save {diff}", cheaperByPct:"{pct}% cheaper", cheapestAtTag:"✓ Cheapest at {prov}", perPersonOneWay:"One way · per person", perPersonRound:"Round trip · per person", totalNightsOne:"Total for {n} night: {amt}", totalNightsMany:"Total for {n} nights: {amt}", viewDeal:"View deal", hideCompare:"Hide comparison ▴", showCompare:"Compare provider prices ▾", guestRatingCap:"Guest rating /10", rl9:"Exceptional", rl85:"Excellent", rl8:"Very good", rl7:"Good", rl6:"Decent", rlLow:"Basic", moreIn:"More in {city} → {country} → {cont}", tripTagDays:"{days} days · Full package", perPersonFullTrip:"Per person · Full trip", favAria:"Save to favourites", bestTag:"Cheapest ✓", livePrice:"Live price", flightsTo:"Flights to {dest}", bestFlights:"Best flight deals", flightSubBase:"Every “from” price is the cheapest among {n} providers for the same flight; the final live price is at the partner.", flightSubNearby:" Results include alternative nearby airports.", flightSubDirect:" Non-stop only.", hotelsIn:"Hotels in {dest}", bestHotels:"Best hotel deals", hotelSub:"Per-night “from” prices — every price is the cheapest among {np} providers for the same room; the final live price is at the partner. Your stay: {ns} {nightWord}.", nightOne:"night", nightMany:"nights", tripsTo:"Organised trips to {dest}", bestTrips:"Best organised trips", tripSub:"Full packages at one price — we compared every package at {n} providers and highlighted the cheapest.", liveCardFor:"Live search card for {place}", liveCard:"Live search card", offersOne:"offer", offersMany:"offers", emptyResults:"No offers match these conditions. Try raising your budget, turning off “Non-stop only”, or changing the destination.", toastFlex:"Departure date changed — prices updated ✓", toastModalOk:"Opening the live search at the partner ✓ — the final price is confirmed before payment", toastPick:"Opening a live search at our partner for the same offer — the final price is confirmed there before payment", toastFavAdd:"Added to favourites ♥", toastFavRemove:"Removed from favourites", toastNearby:"Nearby airports on — cheaper alternatives added", labelDestHotel:"City / destination", labelDestTrip:"Trip destination", labelDestTo:"To", labelDateHotel:"Check-in", labelDateGo:"Departure", maxAll:"All", maxUpTo:"Up to {amt}", flexSave:"Save {amt}", flexFrom:"from {amt}", crumbHome:"Home", crumbSearch:"Search results", placeCardText:"No locally verified hotel cards in {city} yet — but no dead end: our partner's live search shows hotels and flights for <b style=\"color:var(--ink)\">{city}</b> itself, with your dates and travellers, and the same best-price promise.", liveHotelsBtn:"Search live for hotels in {city} — Hotellook", flightsToBtn:"Flights to {city}", noAirport:"No international airport in {city} itself — the live hotel search above is exactly for it", gwNote:"Route note: {city} has no airport of its own — the nearest working airport is {hub} ({code}); the flights button below searches it directly, while the hotel search above is for {city} itself.", hubNote:"From {from} there are no direct international flights — the practical route connects via {hub}: the flights button shows the full connecting trip, and each leg is also linked separately below.", placeInDir:"{city} in the world countries directory", dirStatCountries:"countries & territories worldwide", dirStatCities:"verified cities, towns & villages", dirStatHotels:"verified hotels with comparison cards", dirStatConts:"continents — no country missing", dirGuideTitle:"World countries directory", countriesWord:"countries", contCountries:"{n} countries & territories", placesBadge:"{n} places", hotelsBadge:"{n} verified hotels", bkDefaultTitle:"Your chosen Safarna offer", bkMeta:"Cheapest at {prov}{price} — we opened the provider's page in a new window; complete your booking there safely. If the window didn't open, tap the button below.", bkProvider:"the provider", partnerVerified:"✓ Verified", partnerWhats:"WhatsApp", partnerCallAria:"Call {name}", partnerCount:"{a} / {b} partners", stopsDirect:"Non-stop", stopsOne:"1 stop", bagHandOnly:"Hand baggage only", bagIncl:"{n} kg included", bagIncl2:"2 × {n} kg", durHM:"{h}h {m}m" },
    es: { fromLbl:"Desde", offBadge:"−{off}% en el proveedor más barato", viaLine:"Más barato en {prov} — ahorras {diff} comparando · toca para reservar directamente con el proveedor ↗", dealAria:"Oferta: {title}", perNight:"por noche", fullPackageDays:"Paquete completo • {days} días", bfFlightWho:"✈️ Vuelo · {stops} • Ida y vuelta · por persona", bfHotelWho:"🏨 Hotel · {city} • por noche", budgetAria:"Oferta según tu presupuesto: {title}", rankAria:"Puesto {n} de los 10 destinos más baratos: {title}", destAria:"Buscar ofertas a {name}", roundTripWord:"Ida y vuelta", cheaperAvg:"▼ {amt} más barato que la media", ratingWord:"Valoración", comparedFlight:"Comparamos {n} proveedores para este vuelo", comparedN:"Comparamos {n} proveedores", nearbyAlt:"Aeropuerto cercano alternativo", savedWord:"Ahorras {diff}", cheaperByPct:"{pct}% más barato", cheapestAtTag:"✓ Más barato en {prov}", perPersonOneWay:"Solo ida · por persona", perPersonRound:"Ida y vuelta · por persona", totalNightsOne:"Total por {n} noche: {amt}", totalNightsMany:"Total por {n} noches: {amt}", viewDeal:"Ver oferta", hideCompare:"Ocultar comparación ▴", showCompare:"Comparar precios de proveedores ▾", guestRatingCap:"Valoración de huéspedes /10", rl9:"Excepcional", rl85:"Excelente", rl8:"Muy bueno", rl7:"Bueno", rl6:"Aceptable", rlLow:"Básico", moreIn:"Más en {city} → {country} → {cont}", tripTagDays:"{days} días · Paquete completo", perPersonFullTrip:"Por persona · Viaje completo", favAria:"Guardar en favoritos", bestTag:"El más barato ✓", livePrice:"Precio en vivo", flightsTo:"Vuelos a {dest}", bestFlights:"Mejores ofertas de vuelos", flightSubBase:"Cada precio «desde» es el más barato entre {n} proveedores para el mismo vuelo; el precio final en vivo está en el socio.", flightSubNearby:" Los resultados incluyen aeropuertos cercanos alternativos.", flightSubDirect:" Solo vuelos directos.", hotelsIn:"Hoteles en {dest}", bestHotels:"Mejores ofertas de hoteles", hotelSub:"Precios por noche «desde» — cada precio es el más barato entre {np} proveedores para la misma habitación; el precio final en vivo está en el socio. Tu estancia: {ns} {nightWord}.", nightOne:"noche", nightMany:"noches", tripsTo:"Viajes organizados a {dest}", bestTrips:"Mejores viajes organizados", tripSub:"Paquetes completos a un solo precio — comparamos cada paquete en {n} proveedores y destacamos el más barato.", liveCardFor:"Tarjeta de búsqueda en vivo para {place}", liveCard:"Tarjeta de búsqueda en vivo", offersOne:"oferta", offersMany:"ofertas", emptyResults:"Ninguna oferta cumple estas condiciones. Prueba a subir tu presupuesto, desactivar «Solo vuelos directos» o cambiar el destino.", toastFlex:"Fecha de salida cambiada — precios actualizados ✓", toastModalOk:"Abriendo la búsqueda en vivo en el socio ✓ — el precio final se confirma antes del pago", toastPick:"Abriendo una búsqueda en vivo en nuestro socio para la misma oferta — el precio final se confirma allí antes del pago", toastFavAdd:"Añadido a favoritos ♥", toastFavRemove:"Eliminado de favoritos", toastNearby:"Aeropuertos cercanos activados — alternativas más baratas añadidas", labelDestHotel:"Ciudad / destino", labelDestTrip:"Destino del viaje", labelDestTo:"A", labelDateHotel:"Llegada", labelDateGo:"Salida", maxAll:"Todo", maxUpTo:"Hasta {amt}", flexSave:"Ahorra {amt}", flexFrom:"desde {amt}", crumbHome:"Inicio", crumbSearch:"Resultados de búsqueda", placeCardText:"Todavía no hay tarjetas de hoteles verificadas localmente en {city} — pero no es un callejón sin salida: la búsqueda en vivo de nuestro socio muestra hoteles y vuelos para <b style=\"color:var(--ink)\">{city}</b> misma, con tus fechas y viajeros, y la misma promesa del mejor precio.", liveHotelsBtn:"Buscar en vivo hoteles en {city} — Hotellook", flightsToBtn:"Vuelos a {city}", noAirport:"No hay aeropuerto internacional en {city} misma — la búsqueda de hoteles en vivo de arriba es exactamente para ella", gwNote:"Nota de ruta: {city} no tiene aeropuerto propio — el más cercano en servicio es {hub} ({code}); el botón de vuelos de abajo lo busca directamente, mientras que la búsqueda de hoteles de arriba es para la propia {city}.", hubNote:"Desde {from} no hay vuelos internacionales directos — la ruta práctica conecta vía {hub}: el botón de vuelos muestra el viaje completo con conexión, y cada tramo también está enlazado por separado abajo.", placeInDir:"{city} en el directorio de países del mundo", dirStatCountries:"países y territorios del mundo", dirStatCities:"ciudades, pueblos y aldeas verificados", dirStatHotels:"hoteles verificados con tarjetas de comparación", dirStatConts:"continentes — sin ningún país faltante", dirGuideTitle:"Directorio de países del mundo", countriesWord:"países", contCountries:"{n} países y territorios", placesBadge:"{n} lugares", hotelsBadge:"{n} hoteles verificados", bkDefaultTitle:"Tu oferta Safarna elegida", bkMeta:"Más barato en {prov}{price} — abrimos la página del proveedor en una ventana nueva; completa tu reserva allí con seguridad. Si la ventana no se abrió, toca el botón de abajo.", bkProvider:"el proveedor", partnerVerified:"✓ Verificado", partnerWhats:"WhatsApp", partnerCallAria:"Llamar a {name}", partnerCount:"{a} / {b} socios", stopsDirect:"Directo", stopsOne:"1 escala", bagHandOnly:"Solo equipaje de mano", bagIncl:"{n} kg incluidos", bagIncl2:"2 × {n} kg", durHM:"{h} h {m} min" },
    ru: { fromLbl:"От", offBadge:"−{off}% у самого дешёвого поставщика", viaLine:"Дешевле всего у {prov} — вы экономите {diff} при сравнении · нажмите для прямого бронирования у поставщика ↗", dealAria:"Предложение: {title}", perNight:"за ночь", fullPackageDays:"Полный пакет • {days} дн.", bfFlightWho:"✈️ Перелёт · {stops} • Туда и обратно · на человека", bfHotelWho:"🏨 Отель · {city} • за ночь", budgetAria:"Предложение по вашему бюджету: {title}", rankAria:"Место {n} из 10 самых дешёвых направлений: {title}", destAria:"Искать предложения в {name}", roundTripWord:"Туда и обратно", cheaperAvg:"▼ На {amt} дешевле среднего", ratingWord:"Рейтинг", comparedFlight:"Мы сравнили {n} поставщиков для этого рейса", comparedN:"Мы сравнили {n} поставщиков", nearbyAlt:"Альтернативный ближайший аэропорт", savedWord:"Вы экономите {diff}", cheaperByPct:"на {pct}% дешевле", cheapestAtTag:"✓ Дешевле всего у {prov}", perPersonOneWay:"В одну сторону · на человека", perPersonRound:"Туда и обратно · на человека", totalNightsOne:"Итого за {n} ночь: {amt}", totalNightsFew:"Итого за {n} ночи: {amt}", totalNightsMany:"Итого за {n} ночей: {amt}", viewDeal:"Смотреть предложение", hideCompare:"Скрыть сравнение ▴", showCompare:"Сравнить цены поставщиков ▾", guestRatingCap:"Оценка гостей /10", rl9:"Исключительно", rl85:"Отлично", rl8:"Очень хорошо", rl7:"Хорошо", rl6:"Неплохо", rlLow:"Базовый", moreIn:"Ещё в {city} → {country} → {cont}", tripTagDays:"{days} дн. · Полный пакет", perPersonFullTrip:"На человека · Полная поездка", favAria:"Сохранить в избранное", bestTag:"Самый дешёвый ✓", livePrice:"Живая цена", flightsTo:"Рейсы в {dest}", bestFlights:"Лучшие предложения перелётов", flightSubBase:"Каждая цена «от» — самая низкая среди {n} поставщиков для того же рейса; итоговая живая цена — у партнёра.", flightSubNearby:" Результаты включают альтернативные ближайшие аэропорты.", flightSubDirect:" Только без пересадок.", hotelsIn:"Отели в {dest}", bestHotels:"Лучшие предложения отелей", hotelSub:"Цены за ночь «от» — каждая цена самая низкая среди {np} поставщиков для того же номера; итоговая живая цена — у партнёра. Ваше проживание: {ns} {nightWord}.", nightOne:"ночь", nightMany:"ночей", tripsTo:"Организованные туры в {dest}", bestTrips:"Лучшие организованные туры", tripSub:"Полные пакеты по одной цене — мы сравнили каждый пакет у {n} поставщиков и выделили самый дешёвый.", liveCardFor:"Карточка живого поиска: {place}", liveCard:"Карточка живого поиска", offersOne:"предложение", offersMany:"предложений", emptyResults:"Нет предложений по этим условиям. Попробуйте увеличить бюджет, отключить «Только без пересадок» или сменить направление.", toastFlex:"Дата вылета изменена — цены обновлены ✓", toastModalOk:"Открываем живой поиск у партнёра ✓ — итоговая цена подтверждается перед оплатой", toastPick:"Открываем живой поиск у нашего партнёра для того же предложения — итоговая цена подтверждается там перед оплатой", toastFavAdd:"Добавлено в избранное ♥", toastFavRemove:"Удалено из избранного", toastNearby:"Ближайшие аэропорты включены — добавлены более дешёвые варианты", labelDestHotel:"Город / направление", labelDestTrip:"Направление поездки", labelDestTo:"Куда", labelDateHotel:"Заезд", labelDateGo:"Вылет", maxAll:"Все", maxUpTo:"До {amt}", flexSave:"Экономия {amt}", flexFrom:"от {amt}", crumbHome:"Главная", crumbSearch:"Результаты поиска", placeCardText:"Локально подтверждённых карточек отелей в {city} пока нет — но это не тупик: живой поиск нашего партнёра показывает отели и рейсы именно для <b style=\"color:var(--ink)\">{city}</b>, с вашими датами и числом путешественников и тем же обещанием лучшей цены.", liveHotelsBtn:"Живой поиск отелей в {city} — Hotellook", flightsToBtn:"Рейсы в {city}", noAirport:"Международный аэропорт отсутствует ({city}) — живой поиск отелей выше относится именно к этому месту", gwNote:"Примечание: у города {city} нет собственного аэропорта — ближайший действующий — {hub} ({code}); кнопка рейсов ниже ищет именно его, а поиск отелей выше относится к самому городу {city}.", hubNote:"Из {from} нет прямых международных рейсов — практичный маршрут идёт со стыковкой через {hub}: кнопка рейсов показывает весь путь, а каждый участок также дан отдельной ссылкой ниже.", placeInDir:"{city} в справочнике стран мира", dirStatCountries:"стран и территорий мира", dirStatCities:"подтверждённых городов и посёлков", dirStatHotels:"подтверждённых отелей с карточками сравнения", dirStatConts:"континентов — ни одной недостающей страны", dirGuideTitle:"Справочник стран мира", countriesWord:"стран", contCountries:"{n} стран и территорий", placesBadge:"{n} мест", hotelsBadge:"{n} подтверждённых отелей", bkDefaultTitle:"Ваше выбранное предложение Safarna", bkMeta:"Дешевле всего у {prov}{price} — мы открыли страницу поставщика в новом окне; завершите бронирование там безопасно. Если окно не открылось, нажмите кнопку ниже.", bkProvider:"поставщик", partnerVerified:"✓ Подтверждено", partnerWhats:"WhatsApp", partnerCallAria:"Позвонить: {name}", partnerCount:"{a} / {b} партнёров", stopsDirect:"Без пересадок", stopsOne:"1 пересадка", bagHandOnly:"Только ручная кладь", bagIncl:"{n} кг включено", bagIncl2:"2 × {n} кг", durHM:"{h} ч {m} мин" }
  };
  function U(){ return UI_STR[curLang()] || UI_STR.ar; }
  function ufill(tpl, map){ var s = tpl; for(var k in map) s = s.split("{" + k + "}").join(map[k]); return s; }
  window.__sfStr = U;
  window.__sfFill = ufill;
  window.__sfCurLang = curLang;
  window.__sfDispCity = dispCity;
  /* أسماء العرض فقط — القيم الخام في البيانات والروابط والسمات لا تُمسّ أبداً */
  var COUNTRY_EN = {};
  if(typeof WORLD !== "undefined") WORLD.forEach(function(c){ c[1].forEach(function(co){ if(!COUNTRY_EN[co[0]]) COUNTRY_EN[co[0]] = co[1]; }); });
  var CONT_I18N = { "أفريقيا":{fr:"Afrique", en:"Africa", es:"África", ru:"Африка"}, "أوروبا":{fr:"Europe", en:"Europe", es:"Europa", ru:"Европа"}, "آسيا":{fr:"Asie", en:"Asia", es:"Asia", ru:"Азия"}, "أمريكا الشمالية":{fr:"Amérique du Nord", en:"North America", es:"América del Norte", ru:"Северная Америка"}, "أمريكا الجنوبية":{fr:"Amérique du Sud", en:"South America", es:"América del Sur", ru:"Южная Америка"}, "أوقيانوسيا":{fr:"Océanie", en:"Oceania", es:"Oceanía", ru:"Океания"} };
  function dispCity(arName){
    if(curLang() === "ar" || !arName) return arName;
    var c = cleanCity(arName);
    if(typeof CITY_EN !== "undefined" && CITY_EN[c]) return CITY_EN[c];
    var p = placeOf(arName);
    return (p && p.en) ? p.en : arName;
  }
  function dispCountry(arName){
    if(curLang() === "ar" || !arName) return arName;
    return COUNTRY_EN[arName] || arName;
  }
  function dispCont(arName){
    if(curLang() === "ar" || !arName) return arName;
    var m = CONT_I18N[arName];
    return (m && m[curLang()]) || arName;
  }
  function dispPlace(p){
    if(!p) return "";
    if(curLang() === "ar") return p.ar;
    return p.en || dispCity(p.ar);
  }
  function dispStops(s){
    if(curLang() === "ar" || !s) return s;
    var L = U();
    if(s === "مباشرة") return L.stopsDirect;
    if(s === "توقف واحد") return L.stopsOne;
    if(s.indexOf("توقف واحد — ") === 0) return L.stopsOne + " — " + dispCity(s.slice("توقف واحد — ".length));
    return s;
  }
  function dispBag(b){
    if(curLang() === "ar" || !b) return b;
    var L = U(), m;
    if(b === "أمتعة يد فقط") return L.bagHandOnly;
    if(m = b.match(/^(\d+) كغ مشمولة$/)) return ufill(L.bagIncl, {n:m[1]});
    if(m = b.match(/^(\d+) كغ ×2$/)) return ufill(L.bagIncl2, {n:m[1]});
    return b;
  }
  var TAG_I18N = {
    "معالم شهيرة":{fr:"Monuments célèbres", en:"Famous landmarks", es:"Monumentos famosos", ru:"Знаменитые достопримечательности"},
    "بيغ بن والتايمز":{fr:"Big Ben et la Tamise", en:"Big Ben and the Thames", es:"El Big Ben y el Támesis", ru:"Биг-Бен и Темза"},
    "معالم تاريخية":{fr:"Monuments historiques", en:"Historic landmarks", es:"Monumentos históricos", ru:"Исторические достопримечательности"},
    "تسوق وحداثة":{fr:"Shopping et modernité", en:"Shopping and modernity", es:"Compras y modernidad", ru:"Шопинг и современность"},
    "مانهاتن وناطحات السحاب":{fr:"Manhattan et ses gratte-ciel", en:"Manhattan and skyscrapers", es:"Manhattan y los rascacielos", ru:"Манхэттен и небоскрёбы"},
    "القصر الكبير":{fr:"Le Grand Palais", en:"The Grand Palace", es:"El Gran Palacio", ru:"Большой дворец"},
    "غران فيا":{fr:"Gran Vía", en:"Gran Vía", es:"Gran Vía", ru:"Гран-Виа"},
    "الكولوسيوم":{fr:"Le Colisée", en:"The Colosseum", es:"El Coliseo", ru:"Колизей"},
    "الأهرامات":{fr:"Les Pyramides", en:"The Pyramids", es:"Las Pirámides", ru:"Пирамиды"},
    "برجا بتروناس":{fr:"Les tours Petronas", en:"The Petronas Towers", es:"Las Torres Petronas", ru:"Башни Петронас"},
    "المدينة العتيقة والزيتونة":{fr:"La vieille médina et la Zitouna", en:"The old medina and Zitouna", es:"La medina antigua y Zitouna", ru:"Старая медина и Зитуна"},
    "شواطئ فيروزية":{fr:"Plages turquoise", en:"Turquoise beaches", es:"Playas turquesas", ru:"Бирюзовые пляжи"},
    "متحف الفن الإسلامي والخليج الغربي":{fr:"Musée d’art islamique et West Bay", en:"Museum of Islamic Art and West Bay", es:"Museo de Arte Islámico y West Bay", ru:"Музей исламского искусства и Уэст-Бей"},
    "جامع الشيخ زايد الكبير":{fr:"Grande Mosquée Sheikh Zayed", en:"Sheikh Zayed Grand Mosque", es:"Gran Mezquita Sheikh Zayed", ru:"Большая мечеть шейха Зайда"},
    "كورنيش البحر الأحمر ونافورة الملك فهد":{fr:"Corniche de la mer Rouge et fontaine du roi Fahd", en:"Red Sea Corniche and King Fahd Fountain", es:"Corniche del mar Rojo y fuente del Rey Fahd", ru:"Набережная Красного моря и фонтан короля Фахда"},
    "أبراج الكويت":{fr:"Tours du Koweït", en:"Kuwait Towers", es:"Torres de Kuwait", ru:"Кувейтские башни"},
    "كورنيش مطرح":{fr:"Corniche de Mutrah", en:"Mutrah Corniche", es:"Corniche de Mutrah", ru:"Набережная Муттрах"},
    "جامع الفنا والكتبية":{fr:"Jemaa el-Fna et la Koutoubia", en:"Jemaa el-Fnaa and the Koutoubia", es:"Jemaa el-Fna y la Kutubía", ru:"Джемаа-эль-Фна и Кутубия"},
    "مسجد الحسن الثاني":{fr:"Mosquée Hassan II", en:"Hassan II Mosque", es:"Mezquita Hassan II", ru:"Мечеть Хасана II"},
    "خليج نعمة والبحر الأحمر":{fr:"Baie de Naama et mer Rouge", en:"Naama Bay and the Red Sea", es:"Bahía de Naama y mar Rojo", ru:"Залив Наама и Красное море"},
    "لو مورن وشواطئ استوائية":{fr:"Le Morne et plages tropicales", en:"Le Morne and tropical beaches", es:"Le Morne y playas tropicales", ru:"Ле-Морн и тропические пляжи"},
    "ساغرادا فاميليا":{fr:"Sagrada Família", en:"Sagrada Família", es:"Sagrada Familia", ru:"Саграда Фамилия"},
    "القنوات التاريخية":{fr:"Canaux historiques", en:"Historic canals", es:"Canales históricos", ru:"Исторические каналы"},
    "قصر شونبرون":{fr:"Château de Schönbrunn", en:"Schönbrunn Palace", es:"Palacio de Schönbrunn", ru:"Дворец Шёнбрунн"},
    "جسر تشارلز":{fr:"Pont Charles", en:"Charles Bridge", es:"Puente de Carlos", ru:"Карлов мост"},
    "الأكروبوليس":{fr:"L’Acropole", en:"The Acropolis", es:"La Acrópolis", ru:"Акрополь"},
    "ميامي بيتش وأبراج الإنقاذ":{fr:"Miami Beach et tours de sauvetage", en:"Miami Beach and lifeguard towers", es:"Miami Beach y torres de salvamento", ru:"Майами-Бич и спасательные вышки"},
    "علامة هوليوود":{fr:"Le panneau Hollywood", en:"The Hollywood Sign", es:"El letrero de Hollywood", ru:"Знак Голливуда"},
    "مونتريال القديمة ونوتردام":{fr:"Vieux-Montréal et Notre-Dame", en:"Old Montreal and Notre-Dame", es:"El Montreal viejo y Notre-Dame", ru:"Старый Монреаль и Нотр-Дам"},
    "الساحة الحمراء والقديس باسيل":{fr:"Place Rouge et Saint-Basile", en:"Red Square and Saint Basil's", es:"Plaza Roja y San Basilio", ru:"Красная площадь и собор Василия Блаженного"},
    "كنيسة المخلّص على الدم":{fr:"Église du Sauveur-sur-le-Sang-Versé", en:"Church of the Saviour on Spilled Blood", es:"Iglesia del Salvador sobre la Sangre Derramada", ru:"Спас на Крови"},
    "القصبة ومقام الشهيد وخليج الجزائر":{fr:"La Casbah, le Mémorial du Martyr et la baie d’Alger", en:"The Casbah, the Martyrs' Memorial and the Bay of Algiers", es:"La Casba, el Monumento a los Mártires y la bahía de Argel", ru:"Касба, Мемориал мучеников и Алжирский залив"},
    "سانتا كروز والواجهة البحرية":{fr:"Santa Cruz et le front de mer", en:"Santa Cruz and the seafront", es:"Santa Cruz y el paseo marítimo", ru:"Санта-Крус и набережная"},
    "الجسور المعلقة ووادي الرمال":{fr:"Les ponts suspendus et les gorges du Rhumel", en:"The suspension bridges and the Rhumel gorge", es:"Los puentes colgantes y el desfiladero del Rhumel", ru:"Висячие мосты и ущелье Руммель"},
    "بازيليك القديس أوغسطين والكورنيش":{fr:"Basilique Saint-Augustin et la corniche", en:"Saint Augustine Basilica and the Corniche", es:"Basílica de San Agustín y la Corniche", ru:"Базилика Святого Августина и набережная"},
    "قصور وادي مزاب — تراث اليونسكو":{fr:"Ksour de la vallée du M’zab — patrimoine UNESCO", en:"Ksour of the M'zab Valley — UNESCO heritage", es:"Ksour del valle del M’zab, patrimonio UNESCO", ru:"Ксары долины Мзаб — наследие ЮНЕСКО"},
    "المسجد الكبير والمشور ولالة ستي":{fr:"La Grande Mosquée, le Mechouar et Lalla Setti", en:"The Great Mosque, the Mechouar and Lalla Setti", es:"La Gran Mezquita, el Mechouar y Lalla Setti", ru:"Большая мечеть, Мешуар и Лалла Сетти"},
    "برج المملكة والدرعية التاريخية":{fr:"Tour Kingdom Centre et Diriyah historique", en:"Kingdom Centre Tower and historic Diriyah", es:"Torre Kingdom Centre y Diriyah histórica", ru:"Башня Kingdom Centre и историческая Эд-Диръия"},
    "كورنيش الدمام وجزيرة المرجان":{fr:"Corniche de Dammam et île de Corail", en:"Dammam Corniche and Coral Island", es:"Corniche de Dammam e isla Coral", ru:"Набережная Даммама и Коралловый остров"},
    "مركز التجارة العالمي وخليج البحرين":{fr:"World Trade Center et la baie de Bahreïn", en:"World Trade Center and Bahrain Bay", es:"World Trade Center y la bahía de Baréin", ru:"Всемирный торговый центр и залив Бахрейна"},
    "المدرج الروماني وجبل القلعة":{fr:"L’amphithéâtre romain et la colline de la Citadelle", en:"The Roman Amphitheater and the Citadel Hill", es:"El anfiteatro romano y la colina de la Ciudadela", ru:"Римский амфитеатр и холм Цитадели"},
    "الخزنة والسيق — المدينة الوردية":{fr:"Le Trésor et le Siq — la ville rose", en:"The Treasury and the Siq — the rose city", es:"El Tesoro y el Siq, la ciudad rosa", ru:"Сокровищница и Сик — розовый город"},
    "شواطئ البحر الأحمر والشعاب المرجانية":{fr:"Plages de la mer Rouge et récifs coralliens", en:"Red Sea beaches and coral reefs", es:"Playas del mar Rojo y arrecifes de coral", ru:"Пляжи Красного моря и коралловые рифы"},
    "صخرة الروشة وخليج زيتونة":{fr:"Rocher de Raouché et baie de Zaitunay", en:"Raouché Rock and Zaitunay Bay", es:"Roca de Raouché y bahía de Zaitunay", ru:"Скала Рауше и залив Зайтунай"},
    "نهر دجلة وشارع المتنبي":{fr:"Le Tigre et la rue Al-Mutanabbi", en:"The Tigris River and Al-Mutanabbi Street", es:"El río Tigris y la calle Al-Mutanabbi", ru:"Река Тигр и улица Аль-Мутанабби"},
    "حي المصيون ووسط المدينة":{fr:"Quartier d’Al-Masyoun et centre-ville", en:"Al-Masyoun district and downtown", es:"Barrio de Al-Masyoun y centro", ru:"Район Аль-Масюн и центр города"},
    "برج آزادي وبرج ميلاد وجبال ألبرز":{fr:"Tour Azadi, tour Milad et monts Alborz", en:"Azadi Tower, Milad Tower and the Alborz mountains", es:"Torre Azadi, torre Milad y montes Alborz", ru:"Башня Азади, башня Милад и горы Эльбурс"},
    "ضريح أتاتورك (أنت كابر) وقلعة أنقرة":{fr:"Mausolée d’Atatürk (Anıtkabir) et citadelle d’Ankara", en:"Atatürk's Mausoleum (Anıtkabir) and Ankara Castle", es:"Mausoleo de Atatürk (Anıtkabir) y castillo de Ankara", ru:"Мавзолей Ататюрка (Аныткабир) и Анкарская крепость"},
    "كالايتشي وبوابة هادريان وشاطئ كونيالتي":{fr:"Kaleiçi, porte d’Hadrien et plage de Konyaaltı", en:"Kaleiçi, Hadrian's Gate and Konyaaltı Beach", es:"Kaleiçi, Puerta de Adriano y playa de Konyaaltı", ru:"Калеичи, ворота Адриана и пляж Коньяалты"},
    "برج الساعة في كوناك وكوردون":{fr:"Tour de l’horloge de Konak et le Kordon", en:"Konak Clock Tower and the Kordon", es:"Torre del Reloj de Konak y el Kordon", ru:"Часовая башня Конак и Кордон"},
    "قلعة بودروم ومارينا ياليكافاك":{fr:"Château de Bodrum et marina de Yalıkavak", en:"Bodrum Castle and Yalıkavak Marina", es:"Castillo de Bodrum y marina de Yalıkavak", ru:"Замок Бодрума и марина Ялыкавак"},
    "المدينة القديمة وجامع السليمية وشارع ليدرا":{fr:"La vieille ville, la mosquée Selimiye et la rue Ledra", en:"The old town, Selimiye Mosque and Ledra Street", es:"La ciudad vieja, la mezquita Selimiye y la calle Ledra", ru:"Старый город, мечеть Селимие и улица Ледра"},
    "المارينا والمدينة القديمة وشاطئ أماثوس":{fr:"La marina, la vieille ville et la plage d’Amathus", en:"The marina, the old town and Amathus beach", es:"La marina, la ciudad vieja y la playa de Amathus", ru:"Марина, старый город и пляж Аматус"},
    "ألفاما والترام الأصفر ونهر التاجة":{fr:"Alfama, le tramway jaune et le Tage", en:"Alfama, the yellow tram and the Tagus River", es:"Alfama, el tranvía amarillo y el río Tajo", ru:"Алфама, жёлтый трамвай и река Тежу"},
    "ريبيرا ونهر دورو":{fr:"Ribeira et le Douro", en:"Ribeira and the Douro River", es:"Ribeira y el río Duero", ru:"Рибейра и река Дору"},
    "الدومو وغاليريا فيتوريو إيمانويل":{fr:"Le Duomo et la Galleria Vittorio Emanuele", en:"The Duomo and Galleria Vittorio Emanuele", es:"El Duomo y la Galleria Vittorio Emanuele", ru:"Дуомо и галерея Виктора Эммануила"},
    "القناة الكبرى وجسر ريالتو":{fr:"Le Grand Canal et le pont du Rialto", en:"The Grand Canal and Rialto Bridge", es:"El Gran Canal y el puente de Rialto", ru:"Гранд-канал и мост Риальто"},
    "قبة الدومو ونهر أرنو":{fr:"Le dôme du Duomo et l’Arno", en:"The Duomo dome and the Arno River", es:"La cúpula del Duomo y el río Arno", ru:"Купол Дуомо и река Арно"},
    "خليج نابولي وفيزوف وقلعة البيضة":{fr:"Baie de Naples, Vésuve et Castel dell’Ovo", en:"Bay of Naples, Vesuvius and Castel dell'Ovo", es:"Bahía de Nápoles, Vesubio y Castel dell’Ovo", ru:"Неаполитанский залив, Везувий и замок Кастель-дель-Ово"},
    "ساحة إسبانيا والخيرالدا":{fr:"Place d’Espagne et la Giralda", en:"Plaza de España and the Giralda", es:"Plaza de España y la Giralda", ru:"Площадь Испании и Хиральда"},
    "مدينة الفنون والعلوم":{fr:"Cité des Arts et des Sciences", en:"City of Arts and Sciences", es:"Ciudad de las Artes y las Ciencias", ru:"Город искусств и наук"},
    "كاتدرائية لا سيو وخليج بالما":{fr:"Cathédrale La Seu et baie de Palma", en:"La Seu Cathedral and the Bay of Palma", es:"Catedral de La Seu y bahía de Palma", ru:"Собор Ла Сеу и залив Пальмы"},
    "برومناد ديزانغليه وخليج الملائكة":{fr:"Promenade des Anglais et baie des Anges", en:"Promenade des Anglais and the Bay of Angels", es:"Promenade des Anglais y bahía de los Ángeles", ru:"Променад-дез-Англе и залив Ангелов"},
    "الميناء القديم ونوتردام دو لا غارد":{fr:"Le Vieux-Port et Notre-Dame de la Garde", en:"The Old Port and Notre-Dame de la Garde", es:"El Puerto Viejo y Notre-Dame de la Garde", ru:"Старый порт и Нотр-Дам-де-ла-Гард"},
    "بازيليك فوفريير ونهرا الرون والصون":{fr:"Basilique de Fourvière et les fleuves Rhône et Saône", en:"Fourvière Basilica and the Rhône and Saône rivers", es:"Basílica de Fourvière y los ríos Ródano y Saona", ru:"Базилика Фурвьер и реки Рона и Сона"},
    "قلعة إدنبرة والمدينة العتيقة":{fr:"Château d’Édimbourg et la vieille ville", en:"Edinburgh Castle and the Old Town", es:"Castillo de Edimburgo y la ciudad vieja", ru:"Эдинбургский замок и Старый город"},
    "قاعة المدينة وساحة ألبرت":{fr:"L’hôtel de ville et Albert Square", en:"The Town Hall and Albert Square", es:"El Ayuntamiento y Albert Square", ru:"Ратуша и площадь Альберта"},
    "بوابة براندنبورغ":{fr:"Porte de Brandebourg", en:"Brandenburg Gate", es:"Puerta de Brandeburgo", ru:"Бранденбургские ворота"},
    "مارين بلاتز ودار البلدية الجديدة":{fr:"Marienplatz et le Nouvel Hôtel de Ville", en:"Marienplatz and the New Town Hall", es:"Marienplatz y el Nuevo Ayuntamiento", ru:"Мариенплац и Новая ратуша"},
    "أفق الماين ورومربرغ":{fr:"La skyline du Main et Römerberg", en:"The Main skyline and Römerberg", es:"El skyline del Meno y Römerberg", ru:"Горизонт Майна и Рёмерберг"},
    "شبايشرشتات وإلبفيلهارموني":{fr:"Speicherstadt et l’Elbphilharmonie", en:"Speicherstadt and the Elbphilharmonie", es:"Speicherstadt y la Elbphilharmonie", ru:"Шпайхерштадт и Эльбская филармония"},
    "جسر إيراسموس والميناء":{fr:"Pont Érasme et le port", en:"Erasmus Bridge and the port", es:"Puente Erasmo y el puerto", ru:"Мост Эразма и порт"},
    "الساحة الكبرى (غران بلاس)":{fr:"La Grand-Place (Grote Markt)", en:"The Grand Place (Grote Markt)", es:"La Grand Place (Grote Markt)", ru:"Гран-Плас (Гроте Маркт)"},
    "نهر ليمات وغروسمونستر":{fr:"La Limmat et le Grossmünster", en:"The Limmat River and Grossmünster", es:"El río Limmat y el Grossmünster", ru:"Река Лиммат и Гроссмюнстер"},
    "نافورة جيه دو وبحيرة جنيف":{fr:"Le Jet d’Eau et le lac Léman", en:"The Jet d'Eau and Lake Geneva", es:"El Jet d’Eau y el lago Lemán", ru:"Фонтан Же-До и Женевское озеро"},
    "قلعة هوهنسالزبورغ والمدينة العتيقة":{fr:"Forteresse de Hohensalzburg et la vieille ville", en:"Hohensalzburg Fortress and the Old Town", es:"Fortaleza de Hohensalzburg y la ciudad vieja", ru:"Крепость Хоэнзальцбург и Старый город"},
    "ساحة القلعة والمدينة العتيقة":{fr:"Place du Château et la vieille ville", en:"Castle Square and the Old Town", es:"Plaza del Castillo y la ciudad vieja", ru:"Замковая площадь и Старый город"},
    "ساحة السوق الرئيسية وكنيسة مريم":{fr:"Place du Marché principal et basilique Sainte-Marie", en:"Main Market Square and St Mary's Basilica", es:"Plaza del Mercado Principal y basílica de Santa María", ru:"Главная рыночная площадь и Мариацкий костёл"},
    "البرلمان وجسر السلاسل على الدانوب":{fr:"Le Parlement et le pont des Chaînes sur le Danube", en:"The Parliament and Chain Bridge over the Danube", es:"El Parlamento y el Puente de las Cadenas sobre el Danubio", ru:"Парламент и Цепной мост через Дунай"},
    "البرج الأبيض والواجهة البحرية":{fr:"La Tour Blanche et le front de mer", en:"The White Tower and the waterfront", es:"La Torre Blanca y el paseo marítimo", ru:"Белая башня и набережная"},
    "قلعة كوليس والميناء الفينيسي — كريت":{fr:"Forteresse de Koules et le port vénitien — Crète", en:"Koules Fortress and the Venetian harbour — Crete", es:"Fortaleza de Koules y el puerto veneciano, Creta", ru:"Крепость Кулес и венецианская гавань — Крит"},
    "أويا والقباب الزرقاء والكالديرا":{fr:"Oia, les dômes bleus et la caldeira", en:"Oia, the blue domes and the caldera", es:"Oia, las cúpulas azules y la caldera", ru:"Ия, синие купола и кальдера"},
    "طواحين كاتو ميلي وليتل فينيس":{fr:"Moulins de Kato Mili et Little Venice", en:"Kato Mili windmills and Little Venice", es:"Molinos de Kato Mili y Little Venice", ru:"Ветряные мельницы Като-Мили и Маленькая Венеция"},
    "الكاتدرائية وساحة بان يلاتشيتش":{fr:"La cathédrale et la place Ban Jelačić", en:"The Cathedral and Ban Jelačić Square", es:"La catedral y la plaza Ban Jelačić", ru:"Собор и площадь Бана Йелачича"},
    "المدينة العتيقة وأسوارها على الأدرياتيكي":{fr:"La vieille ville et ses remparts sur l’Adriatique", en:"The Old Town and its walls on the Adriatic", es:"La ciudad vieja y sus murallas sobre el Adriático", ru:"Старый город и его стены на Адриатике"},
    "غاملا ستان والقصر الملكي":{fr:"Gamla Stan et le Palais Royal", en:"Gamla Stan and the Royal Palace", es:"Gamla Stan y el Palacio Real", ru:"Гамла Стан и Королевский дворец"},
    "دار الأوبرا وفيورد أوسلو":{fr:"L’Opéra et le fjord d’Oslo", en:"The Opera House and Oslo Fjord", es:"La Ópera y el fiordo de Oslo", ru:"Оперный театр и Осло-фьорд"},
    "نيهافن وحدائق تيفولي":{fr:"Nyhavn et les jardins de Tivoli", en:"Nyhavn and Tivoli Gardens", es:"Nyhavn y los jardines Tivoli", ru:"Нюхавн и сады Тиволи"},
    "الكاتدرائية وساحة السينات":{fr:"La cathédrale et la place du Sénat", en:"The Cathedral and Senate Square", es:"La catedral y la plaza del Senado", ru:"Собор и Сенатская площадь"},
    "هالغريمسكيركيا والشفق القطبي":{fr:"Hallgrímskirkja et les aurores boréales", en:"Hallgrímskirkja and the northern lights", es:"Hallgrímskirkja y las auroras boreales", ru:"Хатльгримскиркья и северное сияние"},
    "جسر هابيني ونهر ليفي":{fr:"Ha’penny Bridge et la Liffey", en:"Ha'penny Bridge and the River Liffey", es:"Puente Ha’penny y el río Liffey", ru:"Мост Хапенни и река Лиффи"},
    "كرملين قازان ومسجد قول شريف":{fr:"Kremlin de Kazan et mosquée Kul Sharif", en:"Kazan Kremlin and Kul Sharif Mosque", es:"Kremlin de Kazán y mezquita Kul Sharif", ru:"Казанский кремль и мечеть Кул-Шариф"},
    "منتجعات البحر الأسود والميناء البحري":{fr:"Stations de la mer Noire et le port maritime", en:"Black Sea resorts and the sea port", es:"Resorts del mar Negro y el puerto marítimo", ru:"Курорты Чёрного моря и морской порт"},
    "كاتدرائية القديسة صوفيا والميدان":{fr:"Cathédrale Sainte-Sophie et le Maïdan", en:"St Sophia Cathedral and Maidan", es:"Catedral de Santa Sofía y el Maidán", ru:"Софийский собор и Майдан"},
    "طوكيو سكاي تري وتقاطع شيبويا":{fr:"Tokyo Skytree et le carrefour de Shibuya", en:"Tokyo Skytree and Shibuya Crossing", es:"Tokyo Skytree y el cruce de Shibuya", ru:"Tokyo Skytree и перекрёсток Сибуя"},
    "قلعة أوساكا ودوتونبوري":{fr:"Château d’Osaka et Dotonbori", en:"Osaka Castle and Dotonbori", es:"Castillo de Osaka y Dotonbori", ru:"Замок Осаки и Дотонбори"},
    "المعبد الذهبي كينكاكو-جي وغيون":{fr:"Le temple doré Kinkaku-ji et Gion", en:"Kinkaku-ji Golden Temple and Gion", es:"El templo dorado Kinkaku-ji y Gion", ru:"Золотой храм Кинкаку-дзи и Гион"},
    "قصر غيونغبوكغونغ وبرج نامسان":{fr:"Palais Gyeongbokgung et tour Namsan", en:"Gyeongbokgung Palace and Namsan Tower", es:"Palacio Gyeongbokgung y torre Namsan", ru:"Дворец Кёнбоккун и башня Намсан"},
    "المدينة المحرمة وسور الصين العظيم":{fr:"La Cité interdite et la Grande Muraille de Chine", en:"The Forbidden City and the Great Wall of China", es:"La Ciudad Prohibida y la Gran Muralla China", ru:"Запретный город и Великая Китайская стена"},
    "البوند وبرج لؤلؤة الشرق":{fr:"Le Bund et la tour de la Perle de l’Orient", en:"The Bund and the Oriental Pearl Tower", es:"El Bund y la Torre de la Perla Oriental", ru:"Набережная Вайтань и башня «Восточная жемчужина»"},
    "ميناء فيكتوريا وقمة فيكتوريا":{fr:"Le port de Victoria et le pic Victoria", en:"Victoria Harbour and Victoria Peak", es:"El puerto de Victoria y el pico Victoria", ru:"Гавань Виктория и пик Виктория"},
    "مارينا باي وحدائق الخليج":{fr:"Marina Bay et Gardens by the Bay", en:"Marina Bay and Gardens by the Bay", es:"Marina Bay y Gardens by the Bay", ru:"Марина-Бей и «Сады у залива»"},
    "جزر في في وخليج فانغ نغا":{fr:"Îles Phi Phi et baie de Phang Nga", en:"Phi Phi Islands and Phang Nga Bay", es:"Islas Phi Phi y bahía de Phang Nga", ru:"Острова Пхи-Пхи и залив Пхангнга"},
    "معبد الحقيقة وشاطئ جومتين":{fr:"Le Sanctuaire de la Vérité et la plage de Jomtien", en:"The Sanctuary of Truth and Jomtien Beach", es:"El Santuario de la Verdad y la playa de Jomtien", ru:"Храм Истины и пляж Джомтьен"},
    "معبد دوي سوثيب والمدينة القديمة":{fr:"Temple Doi Suthep et la vieille ville", en:"Doi Suthep Temple and the Old City", es:"Templo Doi Suthep y la ciudad vieja", ru:"Храм Дой Сутхеп и Старый город"},
    "بحيرة هوان كيم والحي القديم":{fr:"Lac Hoan Kiem et le vieux quartier", en:"Hoan Kiem Lake and the Old Quarter", es:"Lago Hoan Kiem y el barrio antiguo", ru:"Озеро Хоанкием и Старый квартал"},
    "كاتدرائية نوتردام وسوق بن ثانه":{fr:"Cathédrale Notre-Dame et marché Ben Thanh", en:"Notre Dame Cathedral and Ben Thanh Market", es:"Catedral de Notre Dame y mercado Ben Thanh", ru:"Собор Нотр-Дам и рынок Бен Тхань"},
    "الجسر الذهبي وتلال با نا":{fr:"Le Pont d’Or et les collines de Ba Na", en:"The Golden Bridge and Ba Na Hills", es:"El Puente Dorado y las colinas Ba Na", ru:"Золотой мост и холмы Ба На"},
    "بوابة الهند والقلعة الحمراء وقطب منار":{fr:"Porte de l’Inde, Fort Rouge et Qutub Minar", en:"India Gate, the Red Fort and Qutub Minar", es:"Puerta de la India, Fuerte Rojo y Qutub Minar", ru:"Ворота Индии, Красный форт и Кутб-Минар"},
    "بوابة الهند ومارين درايف":{fr:"Porte de l’Inde et Marine Drive", en:"Gateway of India and Marine Drive", es:"Puerta de la India y Marine Drive", ru:"Ворота Индии и Марин-Драйв"},
    "شواطئ كاندوليم وباغا وقلعة أغوادا":{fr:"Plages de Candolim et Baga et fort Aguada", en:"Candolim and Baga beaches and Fort Aguada", es:"Playas de Candolim y Baga y fuerte Aguada", ru:"Пляжи Кандолим и Бага и форт Агуада"},
    "جزيرة بالي — شواطئ نوسا دوا ومعبد أولون دانو":{fr:"Île de Bali — plages de Nusa Dua et temple Ulun Danu", en:"Bali Island — Nusa Dua beaches and Ulun Danu Temple", es:"Isla de Bali: playas de Nusa Dua y templo Ulun Danu", ru:"Остров Бали — пляжи Нуса-Дуа и храм Улун Дану"},
    "النصب الوطني موناس والمدينة القديمة كوتا توا":{fr:"Le monument national Monas et la vieille ville de Kota Tua", en:"The Monas National Monument and Kota Tua old town", es:"El monumento nacional Monas y la ciudad vieja de Kota Tua", ru:"Национальный монумент Монас и старый город Кота Туа"},
    "إنتراموروس وخليج مانيلا":{fr:"Intramuros et la baie de Manille", en:"Intramuros and Manila Bay", es:"Intramuros y la bahía de Manila", ru:"Интрамурос и Манильский залив"},
    "صليب ماجلان وجزيرة ماكتان":{fr:"Croix de Magellan et île de Mactan", en:"Magellan's Cross and Mactan Island", es:"Cruz de Magallanes e isla de Mactán", ru:"Крест Магеллана и остров Мактан"},
    "برج اللوتس وغال فيس غرين":{fr:"La tour du Lotus et Galle Face Green", en:"The Lotus Tower and Galle Face Green", es:"La Torre del Loto y Galle Face Green", ru:"Башня Лотоса и Галле Фейс Грин"},
    "ستوبا بوداناث وساحة دوربار":{fr:"Stupa de Boudhanath et place Durbar", en:"Boudhanath Stupa and Durbar Square", es:"Estupa de Boudhanath y plaza Durbar", ru:"Ступа Боднатх и площадь Дурбар"},
    "ضريح القائد مزار القائد وشاطئ كليفتون":{fr:"Mazar-e-Quaid et la plage de Clifton", en:"Mazar-e-Quaid and Clifton Beach", es:"Mazar-e-Quaid y la playa de Clifton", ru:"Мавзолей Джинны и пляж Клифтон"},
    "مسجد بادشاهي وقلعة لاهور":{fr:"Mosquée Badshahi et fort de Lahore", en:"Badshahi Mosque and Lahore Fort", es:"Mezquita Badshahi y fuerte de Lahore", ru:"Мечеть Бадшахи и Лахорская крепость"},
    "مسجد فيصل وتلال مارغالا":{fr:"Mosquée Faisal et les collines de Margalla", en:"Faisal Mosque and the Margalla Hills", es:"Mezquita Faisal y las colinas de Margalla", ru:"Мечеть Фейсала и холмы Маргалла"},
    "قلعة لالباغ وقصر أحسن منزل":{fr:"Fort de Lalbagh et palais Ahsan Manzil", en:"Lalbagh Fort and Ahsan Manzil Palace", es:"Fuerte de Lalbagh y palacio Ahsan Manzil", ru:"Форт Лалбаг и дворец Ахсан Манзил"},
    "تمثال أمير تيمور ومجمع حضرت إمام":{fr:"Statue d’Amir Timur et complexe Hazrati Imam", en:"Amir Timur statue and the Hazrati Imam complex", es:"Estatua de Amir Timur y complejo Hazrati Imam", ru:"Памятник Амиру Тимуру и комплекс Хазрати Имам"},
    "كاتدرائية الصعود وجبال تيان شان":{fr:"Cathédrale de l’Ascension et les monts Tian Shan", en:"Ascension Cathedral and the Tian Shan mountains", es:"Catedral de la Ascensión y los montes Tian Shan", ru:"Вознесенский собор и горы Тянь-Шань"},
    "أبراج اللهب والمدينة القديمة إيشيري شهر":{fr:"Tours de la Flamme et la vieille ville d’Icheri Sheher", en:"Flame Towers and the Icheri Sheher old city", es:"Torres de la Llama y la ciudad vieja Icheri Sheher", ru:"Пламенные башни и старый город Ичери-шехер"},
    "قلعة ناريكالا والمدينة القديمة وجسر السلام":{fr:"Forteresse de Narikala, la vieille ville et le pont de la Paix", en:"Narikala Fortress, the Old Town and the Bridge of Peace", es:"Fortaleza de Narikala, la ciudad vieja y el Puente de la Paz", ru:"Крепость Нарикала, Старый город и Мост Мира"},
    "ساحة الجمهورية وشلالات كاسكاد":{fr:"Place de la République et la Cascade", en:"Republic Square and the Cascade", es:"Plaza de la República y la Cascada", ru:"Площадь Республики и Каскад"},
    "شاطئ أكادير وقصبة أوفلا والمارينا":{fr:"Plage d’Agadir, la kasbah d’Agadir Oufla et la marina", en:"Agadir beach, the Kasbah of Agadir Oufla and the marina", es:"Playa de Agadir, la casba de Agadir Oufla y la marina", ru:"Пляж Агадира, касба Агадир Уфла и марина"},
    "فاس البالي وباب بو الجلود":{fr:"Fès el-Bali et Bab Bou Jeloud", en:"Fes el Bali and Bab Bou Jeloud", es:"Fez el Bali y Bab Bou Jeloud", ru:"Фес-эль-Бали и Баб Бу Джелуд"},
    "القصبة وخليج طنجة ورأس سبارطيل":{fr:"La kasbah, la baie de Tanger et le cap Spartel", en:"The Kasbah, the Bay of Tangier and Cape Spartel", es:"La casba, la bahía de Tánger y el cabo Espartel", ru:"Касба, Танжерский залив и мыс Спартель"},
    "البحر الأحمر والشعاب المرجانية والمارينا":{fr:"La mer Rouge, les récifs coralliens et la marina", en:"The Red Sea, coral reefs and the marina", es:"El mar Rojo, los arrecifes de coral y la marina", ru:"Красное море, коралловые рифы и марина"},
    "قلعة قايتباي ومكتبة الإسكندرية والكورنيش":{fr:"Citadelle de Qaitbey, Bibliothèque d’Alexandrie et la corniche", en:"Qaitbey Citadel, the Library of Alexandria and the Corniche", es:"Ciudadela de Qaitbey, Biblioteca de Alejandría y la Corniche", ru:"Цитадель Кайтбей, Александрийская библиотека и набережная"},
    "الكرنك ومعبد الأقصر ووادي الملوك":{fr:"Karnak, le temple de Louxor et la Vallée des Rois", en:"Karnak, Luxor Temple and the Valley of the Kings", es:"Karnak, el templo de Luxor y el Valle de los Reyes", ru:"Карнак, Луксорский храм и Долина царей"},
    "معبد فيلة والفلوكة وجزيرة الفنتين":{fr:"Temple de Philae, les felouques et l’île Éléphantine", en:"Philae Temple, feluccas and Elephantine Island", es:"Templo de Philae, las falucas y la isla Elefantina", ru:"Храм Фил, фелюги и остров Элефантина"},
    "حومة السوق وبرج الغازي مصطفى وشواطئ الجزيرة":{fr:"Houmt Souk, Borj El Kebir et les plages de l’île", en:"Houmt Souk, Borj El Kebir and the island's beaches", es:"Houmt Souk, Borj El Kebir y las playas de la isla", ru:"Хумт-Сук, Бордж-эль-Кебир и пляжи острова"},
    "رباط المنستير والمارينا":{fr:"Le Ribat de Monastir et la marina", en:"The Ribat of Monastir and the marina", es:"El Ribat de Monastir y la marina", ru:"Рибат Монастира и марина"},
    "ميدان الشهداء والسرايا الحمراء والمدينة القديمة":{fr:"Place des Martyrs, le Château Rouge et la vieille ville", en:"Martyrs' Square, the Red Castle and the Old City", es:"Plaza de los Mártires, el Castillo Rojo y la ciudad vieja", ru:"Площадь Мучеников, Красный замок и Старый город"},
    "نصب النهضة الأفريقية وجزيرة غوريه":{fr:"Le Monument de la Renaissance africaine et l’île de Gorée", en:"The African Renaissance Monument and Gorée Island", es:"El Monumento al Renacimiento Africano y la isla de Gorée", ru:"Монумент африканского возрождения и остров Горе"},
    "حي بلاتو وكاتدرائية القديس بولس وبحيرة إيبرييه":{fr:"Quartier du Plateau, cathédrale Saint-Paul et lagune Ébrié", en:"Plateau district, St Paul's Cathedral and the Ébrié Lagoon", es:"Barrio de Plateau, catedral de San Pablo y laguna Ébrié", ru:"Район Плато, собор Святого Павла и лагуна Эбрие"},
    "جزيرة فيكتوريا وبحيرة لاغوس وشاطئ ليكي":{fr:"Victoria Island, la lagune de Lagos et la plage de Lekki", en:"Victoria Island, Lagos Lagoon and Lekki Beach", es:"Isla Victoria, laguna de Lagos y playa de Lekki", ru:"Остров Виктория, лагуна Лагоса и пляж Лекки"},
    "صخرة آسو والمسجد الوطني وبحيرة جابي":{fr:"Aso Rock, la mosquée nationale et le lac Jabi", en:"Aso Rock, the National Mosque and Jabi Lake", es:"Aso Rock, la mezquita nacional y el lago Jabi", ru:"Скала Асо, Национальная мечеть и озеро Джаби"},
    "منتزه نيروبي الوطني ومركز الزرافات":{fr:"Parc national de Nairobi et le Giraffe Centre", en:"Nairobi National Park and the Giraffe Centre", es:"Parque Nacional de Nairobi y el Giraffe Centre", ru:"Национальный парк Найроби и Центр жирафов"},
    "ستون تاون وشاطئ كيندوا والأبواب المنحوتة":{fr:"Stone Town, la plage de Kendwa et les portes sculptées", en:"Stone Town, Kendwa Beach and the carved doors", es:"Stone Town, la playa de Kendwa y las puertas talladas", ru:"Стоун-Таун, пляж Кендва и резные двери"},
    "شبه جزيرة مساساني والميناء وجزيرة بونغويو":{fr:"Péninsule de Msasani, le port et l’île de Bongoyo", en:"Msasani Peninsula, the harbour and Bongoyo Island", es:"Península de Msasani, el puerto y la isla de Bongoyo", ru:"Полуостров Мсасани, гавань и остров Бонгойо"},
    "ساحة مسكل ومتحف لوسي وجبل إنتوتو":{fr:"Place Meskel, le musée Lucy et le mont Entoto", en:"Meskel Square, the Lucy Museum and Mount Entoto", es:"Plaza Meskel, el Museo Lucy y el monte Entoto", ru:"Площадь Мескель, музей Люси и гора Энтото"},
    "جبل الطاولة وواجهة فيكتوريا وألفريد":{fr:"Montagne de la Table et le V&A Waterfront", en:"Table Mountain and the V&A Waterfront", es:"Montaña de la Mesa y el V&A Waterfront", ru:"Столовая гора и набережная V&A"},
    "ساندتون وويستكليف وحديقة الحيوان":{fr:"Sandton, Westcliff et le zoo", en:"Sandton, Westcliff and the Zoo", es:"Sandton, Westcliff y el zoo", ru:"Сандтон, Уэстклифф и зоопарк"},
    "الميل الذهبي وشاطئ أومهلانغا والمحيط الهندي":{fr:"Le Golden Mile, la plage d’Umhlanga et l’océan Indien", en:"The Golden Mile, Umhlanga Beach and the Indian Ocean", es:"La Milla Dorada, la playa de Umhlanga y el océano Índico", ru:"Золотая миля, пляж Умхланга и Индийский океан"},
    "جزيرة لواندا وخليج لواندا وقلعة ساو ميغيل":{fr:"Île de Luanda, baie de Luanda et forteresse de São Miguel", en:"Luanda Island, Luanda Bay and São Miguel Fortress", es:"Isla de Luanda, bahía de Luanda y fortaleza de São Miguel", ru:"Остров Луанда, залив Луанды и крепость Сан-Мигель"},
    "أفينيدا مارينال وكاتدرائية مابوتو وبولانا":{fr:"Avenida Marginal, la cathédrale de Maputo et Polana", en:"Avenida Marginal, Maputo Cathedral and Polana", es:"Avenida Marginal, catedral de Maputo y Polana", ru:"Авенида Маржинал, собор Мапуту и Полана"},
    "قصر الملكة وبحيرة أنوسي وتل أنالامانغا":{fr:"Le Palais de la Reine, le lac Anosy et la colline d’Analamanga", en:"The Queen's Palace, Lake Anosy and Analamanga Hill", es:"El Palacio de la Reina, el lago Anosy y la colina de Analamanga", ru:"Дворец королевы, озеро Ануси и холм Аналаманга"},
    "برج سي إن وبحيرة أونتاريو":{fr:"Tour CN et lac Ontario", en:"CN Tower and Lake Ontario", es:"Torre CN y lago Ontario", ru:"Башня CN и озеро Онтарио"},
    "ستانلي بارك وكول هاربر وجبال نورث شور":{fr:"Stanley Park, Coal Harbour et les montagnes de la North Shore", en:"Stanley Park, Coal Harbour and the North Shore Mountains", es:"Stanley Park, Coal Harbour y las montañas North Shore", ru:"Стэнли-парк, Коул-Харбор и горы Норт-Шор"},
    "نهر شيكاغو وميلينيوم بارك وبرج ويليس":{fr:"Rivière Chicago, Millennium Park et la Willis Tower", en:"Chicago River, Millennium Park and Willis Tower", es:"Río Chicago, Millennium Park y la Torre Willis", ru:"Река Чикаго, Миллениум-парк и Уиллис-тауэр"},
    "ذا ستريب ونافورة بيلاجيو":{fr:"Le Strip et les fontaines du Bellagio", en:"The Strip and the Bellagio Fountains", es:"The Strip y las fuentes del Bellagio", ru:"Стрип и фонтаны Белладжио"},
    "والت ديزني وورلد وقلعة سندريلا":{fr:"Walt Disney World et le château de Cendrillon", en:"Walt Disney World and Cinderella Castle", es:"Walt Disney World y el castillo de Cenicienta", ru:"Walt Disney World и замок Золушки"},
    "جسر البوابة الذهبية وفيشرمانز وارف":{fr:"Pont du Golden Gate et Fisherman’s Wharf", en:"Golden Gate Bridge and Fisherman's Wharf", es:"Puente Golden Gate y Fisherman’s Wharf", ru:"Мост Золотые Ворота и Рыбацкая пристань"},
    "ميناء بوسطن وطريق الحرية وبوسطن كومون":{fr:"Le port de Boston, le Freedom Trail et Boston Common", en:"Boston Harbor, the Freedom Trail and Boston Common", es:"El puerto de Boston, el Freedom Trail y Boston Common", ru:"Бостонская гавань, Тропа свободы и Бостон-Коммон"},
    "البيت الأبيض ونصب واشنطن والكابيتول":{fr:"La Maison Blanche, le Washington Monument et le Capitole", en:"The White House, the Washington Monument and the Capitol", es:"La Casa Blanca, el Monumento a Washington y el Capitolio", ru:"Белый дом, монумент Вашингтона и Капитолий"},
    "قصر الفنون الجميلة والزوكالو وريفورما":{fr:"Palais des Beaux-Arts, le Zócalo et Reforma", en:"Palace of Fine Arts, the Zócalo and Reforma", es:"Palacio de Bellas Artes, el Zócalo y Reforma", ru:"Дворец изящных искусств, Сокало и Реформа"},
    "شواطئ منطقة الفنادق وبحر الكاريبي الفيروزي":{fr:"Plages de la zone hôtelière et la mer des Caraïbes turquoise", en:"Hotel Zone beaches and the turquoise Caribbean Sea", es:"Playas de la Zona Hotelera y el mar Caribe turquesa", ru:"Пляжи гостиничной зоны и бирюзовое Карибское море"},
    "الماليكون والسيارات الكلاسيكية والكابيتوليو":{fr:"Le Malecón, les voitures classiques et le Capitolio", en:"The Malecón, classic cars and the Capitolio", es:"El Malecón, los coches clásicos y el Capitolio", ru:"Малекон, классические автомобили и Капитолий"},
    "شاطئ بافارو والنخيل والرمال البيضاء":{fr:"Plage de Bávaro, palmiers et sables blancs", en:"Bávaro Beach, palm trees and white sands", es:"Playa Bávaro, palmeras y arenas blancas", ru:"Пляж Баваро, пальмы и белые пески"},
    "شاطئ كوباكابانا والمسيح الفادي وجبل السكر":{fr:"Plage de Copacabana, le Christ Rédempteur et le Pain de Sucre", en:"Copacabana Beach, Christ the Redeemer and Sugarloaf", es:"Playa de Copacabana, el Cristo Redentor y el Pan de Azúcar", ru:"Пляж Копакабана, Христос-Искупитель и Сахарная голова"},
    "شارع باوليستا وحديقة إيبيرابويرا":{fr:"Avenue Paulista et parc Ibirapuera", en:"Paulista Avenue and Ibirapuera Park", es:"Avenida Paulista y parque Ibirapuera", ru:"Проспект Паулиста и парк Ибирапуэра"},
    "المسلة وشارع 9 يوليو وحي لا بوكا الملون":{fr:"L’Obélisque, l’avenue 9 de Julio et le quartier coloré de La Boca", en:"The Obelisk, 9 de Julio Avenue and colourful La Boca", es:"El Obelisco, la avenida 9 de Julio y el colorido barrio de La Boca", ru:"Обелиск, проспект 9 Июля и красочный район Ла-Бока"},
    "برج كوستانيرا وجبال الأنديز الثلجية":{fr:"Tour Costanera et les Andes enneigées", en:"Costanera Tower and the snowy Andes", es:"Torre Costanera y los Andes nevados", ru:"Башня Костанера и снежные Анды"},
    "مالكون ميرافلوريس ومنحدرات المحيط الهادئ":{fr:"Malecón de Miraflores et les falaises du Pacifique", en:"Miraflores Malecón and the Pacific cliffs", es:"Malecón de Miraflores y los acantilados del Pacífico", ru:"Малекон Мирафлорес и тихоокеанские скалы"},
    "تل مونسيراتي وحي لا كانديلاريا ومتحف الذهب":{fr:"Colline de Monserrate, La Candelaria et le musée de l’Or", en:"Monserrate Hill, La Candelaria and the Gold Museum", es:"Cerro de Monserrate, La Candelaria y el Museo del Oro", ru:"Холм Монсеррат, Ла-Канделария и Музей золота"},
    "المدينة المسوّرة وبرج الساعة والبحر الكاريبي":{fr:"La ville fortifiée, la tour de l’Horloge et la mer des Caraïbes", en:"The Walled City, the Clock Tower and the Caribbean Sea", es:"La ciudad amurallada, la Torre del Reloj y el mar Caribe", ru:"Город-крепость, Часовая башня и Карибское море"},
    "دار الأوبرا وجسر الميناء":{fr:"L’Opéra et le Harbour Bridge", en:"The Opera House and Harbour Bridge", es:"La Ópera y el Harbour Bridge", ru:"Оперный театр и Харбор-Бридж"},
    "نهر يارا ومحطة فلندرز ستريت":{fr:"La rivière Yarra et la gare de Flinders Street", en:"The Yarra River and Flinders Street Station", es:"El río Yarra y la estación de Flinders Street", ru:"Река Ярра и вокзал Флиндерс-стрит"},
    "برج سكاي وميناء وايتماتا":{fr:"Sky Tower et le port de Waitematā", en:"Sky Tower and Waitematā Harbour", es:"Sky Tower y el puerto de Waitematā", ru:"Скай-тауэр и гавань Вайтемата"},
    "جزيرة ديناراو وجزر مامانوكا وشواطئ فيجي الفيروزية":{fr:"Île de Denarau, îles Mamanuca et les plages turquoise des Fidji", en:"Denarau Island, the Mamanuca Islands and Fiji's turquoise beaches", es:"Isla Denarau, islas Mamanuca y las playas turquesas de Fiyi", ru:"Остров Денарау, острова Маманука и бирюзовые пляжи Фиджи"},
    "رأس كربون والقصبة وخليج بجاية":{fr:"Cap Carbon, la Casbah et le golfe de Béjaïa", en:"Cap Carbon, the Casbah and the Gulf of Béjaïa", es:"Cabo Carbon, la Casba y el golfo de Béjaïa", ru:"Мыс Карбон, касба и залив Беджаи"},
    "عين الفوارة والهضاب العليا":{fr:"Aïn El Fouara et les Hauts Plateaux", en:"Ain El Fouara and the High Plateaus", es:"Ain El Fouara y las Altas Mesetas", ru:"Айн-эль-Фуара и Высокие плато"},
    "المقبرة الملكية الموريتانية والآثار الرومانية":{fr:"Le Mausolée royal de Maurétanie et les ruines romaines", en:"The Royal Mausoleum of Mauretania and Roman ruins", es:"El Mausoleo Real de Mauritania y las ruinas romanas", ru:"Королевский мавзолей Мавретании и римские руины"},
    "المدينة القديمة وشواطئ صلامندر":{fr:"La vieille ville et les plages de Salamandre", en:"The old town and Salamandre beaches", es:"La ciudad vieja y las playas de Salamandre", ru:"Старый город и пляжи Саламандры"},
    "مدينة الألف قبة ووادي سوف":{fr:"La ville aux mille dômes et l’oued Souf", en:"The city of a thousand domes and Oued Souf", es:"La ciudad de las mil cúpulas y el Oued Souf", ru:"Город тысячи куполов и Уэд-Суф"},
    "الأهقار وقمة أسكرم":{fr:"Le Hoggar et le mont Assekrem", en:"The Hoggar and Mount Assekrem", es:"El Hoggar y el monte Assekrem", ru:"Хоггар и гора Ассекрем"},
    "القصر الأحمر وواحات قورارة":{fr:"Le ksar rouge et les oasis du Gourara", en:"The Red Ksar and the Gourara oases", es:"El ksar rojo y los oasis del Gourara", ru:"Красный ксар и оазисы Гурары"},
    "بوابة الصحراء وواحات الزيبان":{fr:"La porte du Sahara et les oasis des Ziban", en:"The Gate of the Sahara and the Ziban oases", es:"La Puerta del Sáhara y los oasis del Ziban", ru:"Врата Сахары и оазисы Зибан"},
    "قلب صناعة النفط والغاز في الصحراء":{fr:"Le cœur de l’industrie pétrolière et gazière au Sahara", en:"The heart of the oil and gas industry in the Sahara", es:"El corazón de la industria del petróleo y el gas en el Sáhara", ru:"Сердце нефтегазовой промышленности в Сахаре"}
  };
  function dispTag(t){
    if(curLang() === "ar" || !t) return t;
    var m = TAG_I18N[t];
    return (m && m[curLang()]) || t;
  }
  function dispDur(t){
    if(curLang() === "ar" || !t) return t;
    var m = String(t).match(/^(\d+)س (\d+)د$/);
    if(!m) return t;
    return ufill(U().durHM, {h:m[1], m:m[2]});
  }
  function totalNightsTxt(n, amt){
    var L = U(), tpl;
    if(n === 1) tpl = L.totalNightsOne;
    else if(L.totalNightsFew && (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20))) tpl = L.totalNightsFew;
    else tpl = L.totalNightsMany;
    return ufill(tpl, {n:n, amt:amt});
  }
  /* إعادة رسم كل الأقسام الديناميكية باللغة الحالية — يستدعيها مبدّل اللغات بعد تمريرته الثابتة.
     كل خطوة محميّة وحدها: أي استثناء في أي قسم لا يجوع بقية الأقسام (تحديث الشركاء كان آخر
     سطر في السلسلة، فأي خطأ قبله كان يتركه على عربيته بصمت). */
  function safeStep(fn){ try{ fn(); }catch(e){} }
  window.__sfRerender = function(){
    var L = U();
    safeStep(renderDeals); safeStep(renderDests); safeStep(renderBudget); safeStep(renderTop10);
    safeStep(function(){
      $("destLabel").textContent = currentType === "hotel" ? L.labelDestHotel : (currentType === "trip" ? L.labelDestTrip : L.labelDestTo);
      $("dateGoLabel").textContent = currentType === "hotel" ? L.labelDateHotel : L.labelDateGo;
      var mpv = parseInt($("maxPrice").value, 10);
      $("maxPriceLabel").textContent = mpv >= 250000 ? L.maxAll : ufill(L.maxUpTo, {amt:fmt(mpv)});
    });
    /* الدليل: إعادة بناء مع الحفاظ على الدول المفتوحة ومرشّح البحث الحالي */
    safeStep(function(){
      var openCos = [];
      document.querySelectorAll(".country.open[data-country]").forEach(function(b){ openCos.push(b.getAttribute("data-country")); });
      dirBuilt = {};
      renderDirectory();
      openCos.forEach(function(cn){ openCountryInDir(cn); });
      var df = $("dirFilter");
      if(df && df.value) applyDirFilter(df.value);
    });
    safeStep(function(){ runSearch(false); });
    /* المحادثة قبل أي تفاعل: التحية والرقائق تتبع لغة الصفحة */
    try{
      if(!AG_GREETED && typeof AG_TRANSCRIPT !== "undefined" && !AG_TRANSCRIPT.length){ AG_LANG = curLang(); agRenderQuick(); }
    }catch(e){}
    safeStep(function(){ if(window.__sfPartnersLang) window.__sfPartnersLang(); });
  };

  /* ---------- deals ---------- */
  function renderDeals(){
    var picks = [
      {kind:"flight", idx:2}, {kind:"flight", idx:5}, {kind:"hotel", idx:5}, {kind:"trip", idx:3}
    ];
    $("dealsGrid").innerHTML = picks.map(function(pk){
      var L = U();
      var item, title, dTitle, who, img, base, ctx;
      if(pk.kind==="flight"){ item = FLIGHTS[pk.idx]; base = item.price; title = item.from + " ← " + item.to; dTitle = dispCity(item.from) + (curLang()==="ar" ? " ← " : " → ") + dispCity(item.to); who = dispStops(item.stops) + " • " + L.perPersonRound; img = item.img; ctx = {fromCity:item.from, toCity:item.to, sub:"sf_home_deals", pax:1, round:true}; }
      else if(pk.kind==="hotel"){ item = HOTELS[pk.idx]; base = item.price; title = item.name; dTitle = title; who = dispCity(item.city) + " • " + L.perNight; img = item.img; ctx = {hotelCity:item.city, hotelName:item.name, sub:"sf_home_deals"}; }
      else { item = TRIPS[pk.idx]; base = item.price; title = item.name; dTitle = title; who = ufill(L.fullPackageDays, {days:item.days}); img = item.img; ctx = {fromCity: cleanCity($("fromInput").value) || "باريس", toCity: item.city, sub:"sf_home_deals", pax:1, round:true}; }
      var ovr = pk.kind==="flight" ? item.prov : null;
      var ch = cheapest(base, seedFor(pk.kind, pk.idx), pk.kind, ovr, ctx), pr = priciest(base, seedFor(pk.kind, pk.idx), pk.kind, ovr, ctx);
      var off = Math.round((1 - fmtN(ch.price) / fmtN(pr.price)) * 100);
      return '<a class="deal-card" data-bk-kind="'+pk.kind+'" href="'+provURL(ch.name, pk.kind, ctx)+'" target="_blank" rel="sponsored noopener" aria-label="'+ufill(L.dealAria, {title:dTitle})+'">' +
        '<span class="deal-img"><img src="'+img+'" alt="'+dTitle+'" loading="lazy" decoding="async" /><span class="off-badge">'+ufill(L.offBadge, {off:off})+'</span></span>' +
        '<span class="deal-body"><span class="route-name">'+dTitle+'</span><span class="who">'+who+'</span>' +
        '<span class="prices"><span class="new"><span class="from-lbl" style="display:inline">'+L.fromLbl+'</span> '+fmt(ch.price)+'</span><span class="old">'+fmt(pr.price)+'</span>' +
        '<span class="via">'+ufill(L.viaLine, {prov:ch.name, diff:fmtDiff(pr.price, ch.price)})+'</span></span>' +
        dealAlertHTML({kind:pk.kind, title:title, ctx:ctx}) + '</span></a>';
    }).join("");
  }

  /* countdown to midnight */
  function tickCountdown(){
    var now = new Date(); var end = new Date(now); end.setHours(24,0,0,0);
    var s = Math.floor((end - now)/1000);
    var h = Math.floor(s/3600), m = Math.floor((s%3600)/60), ss = s%60;
    function p(n){ return (n<10?"0":"")+n; }
    $("countdown").textContent = p(h)+":"+p(m)+":"+p(ss);
  }
  setInterval(tickCountdown, 1000); tickCountdown();

  /* ---------- destinations ---------- */
  function renderDests(){
    $("destGrid").innerHTML = DESTS.map(function(d, i){
      var L = U();
      var cheaper = d.avg - d.from;
      var dName = dispCity(d.name);
      var dCountry = (curLang()==="ar") ? d.country : ((placeOf(d.name) && placeOf(d.name).countryEn) || dispCountry(d.country));
      return '<button type="button" class="dest" data-dest="'+i+'" aria-label="'+ufill(L.destAria, {name:dName})+'">' +
        '<span class="dest-img"><img src="'+d.img+'" alt="'+dName+' — '+dCountry+'" loading="lazy" decoding="async" /><span class="dest-tag">'+dispTag(d.tag)+'</span></span>' +
        '<span class="dest-info"><span class="nm"><span>'+dName+'</span><span class="pr">'+L.fromLbl+' '+fmt(d.from)+'</span></span>' +
        '<span class="ct">'+dCountry+' · '+L.roundTripWord+'</span><br /><span class="cheaper">'+ufill(L.cheaperAvg, {amt:fmt(cheaper)})+'</span></span></button>';
    }).join("");
    document.querySelectorAll("[data-dest]").forEach(function(b){
      b.addEventListener("click", function(){
        var d = DESTS[+b.getAttribute("data-dest")];
        $("destInput").value = d.name;
        if(currentType==="flight"){ $("fromInput").value = (d.name==="باريس") ? "دبي" : "باريس"; }
        runSearch(true);
      });
    });
  }

  /* ---------- budget finder: «وين تسافر بميزانيتك؟» ----------
     البيانات من FLIGHTS/HOTELS نفسها، والأسعار المعروضة هي نفس أسعار بطاقات الموقع
     (cheapest/priciest بنفس البذرة)، والروابط تُبنى بنفس provURL — لا سعر ولا رابط مخترع. */
  var bfType = "all";
  function bfPool(){
    var pool = [], bestF = {}, bestH = {};
    FLIGHTS.forEach(function(f, i){
      var ch = cheapest(f.price, seedFor("flight", i), "flight", f.prov);
      var pr = priciest(f.price, seedFor("flight", i), "flight", f.prov);
      if(!bestF[f.to] || ch.price < bestF[f.to].priceDzd){
        bestF[f.to] = { kind:"flight", title:dispCity(f.from) + (curLang()==="ar" ? " ← " : " → ") + dispCity(f.to), who:ufill(U().bfFlightWho, {stops:dispStops(f.stops)}), img:f.img, priceDzd:ch.price, oldDzd:pr.price, prov:ch.name, ctx:{fromCity:f.from, toCity:f.to, pax:1, round:true} };
      }
    });
    HOTELS.forEach(function(h, i){
      var hctx = {hotelCity:h.city, hotelName:h.name};
      var ch = cheapest(h.price, seedFor("hotel", i), "hotel", null, hctx);
      var pr = priciest(h.price, seedFor("hotel", i), "hotel", null, hctx);
      if(!bestH[h.city] || ch.price < bestH[h.city].priceDzd){
        bestH[h.city] = { kind:"hotel", title:h.name, who:ufill(U().bfHotelWho, {city:dispCity(h.city)}), img:h.img, priceDzd:ch.price, oldDzd:pr.price, prov:ch.name, ctx:{hotelCity:h.city, hotelName:h.name} };
      }
    });
    Object.keys(bestF).forEach(function(k){ pool.push(bestF[k]); });
    Object.keys(bestH).forEach(function(k){ pool.push(bestH[k]); });
    return pool;
  }
  function renderBudget(){
    var grid = $("bfGrid"); if(!grid) return;
    var v = parseInt($("bfNum").value, 10);
    var budget = (isNaN(v) || v < 0) ? 0 : v;
    $("bfVal").textContent = fmtV(budget);
    $("bfCur").textContent = SYM[currency];
    var inB = bfPool().filter(function(e){ return fmtN(e.priceDzd) <= budget; });
    var byPrice = function(a, b){ return a.priceDzd - b.priceDzd; };
    var fList = inB.filter(function(e){ return e.kind === "flight"; }).sort(byPrice);
    var hList = inB.filter(function(e){ return e.kind === "hotel"; }).sort(byPrice);
    var list;
    if(bfType === "flight") list = fList.slice(0, 12);
    else if(bfType === "hotel") list = hList.slice(0, 12);
    else {
      /* «الكل»: موازنة بين النوعين (6+6) ثم إكمال من الأرخص المتبقي — وإلا غطّت الفنادق الرخيصة على كل الرحلات */
      list = fList.slice(0, 6).concat(hList.slice(0, 6));
      if(list.length < 12){
        var rest = fList.slice(6).concat(hList.slice(6)).sort(byPrice);
        list = list.concat(rest.slice(0, 12 - list.length));
      }
      list.sort(byPrice);
    }
    $("bfEmpty").style.display = list.length ? "none" : "block";
    grid.innerHTML = list.map(function(e){
      var L = U();
      var off = Math.round((1 - fmtN(e.priceDzd) / fmtN(e.oldDzd)) * 100);
      return '<a class="deal-card" href="' + provURL(e.prov, e.kind, ctxSub(e.ctx, "sf_budget")) + '" target="_blank" rel="sponsored noopener" aria-label="' + ufill(L.budgetAria, {title:e.title}) + '">' +
        '<span class="deal-img"><img src="' + e.img + '" alt="' + e.title + '" loading="lazy" decoding="async" /><span class="off-badge">' + ufill(L.offBadge, {off:off}) + '</span></span>' +
        '<span class="deal-body"><span class="route-name">' + e.title + '</span><span class="who">' + e.who + '</span>' +
        '<span class="prices"><span class="new"><span class="from-lbl" style="display:inline">' + L.fromLbl + '</span> ' + fmt(e.priceDzd) + '</span><span class="old">' + fmt(e.oldDzd) + '</span>' +
        '<span class="via">' + ufill(L.viaLine, {prov:e.prov, diff:fmtDiff(e.oldDzd, e.priceDzd)}) + '</span></span>' +
        dealAlertHTML(e) + '</span></a>';
    }).join("");
  }
  (function initBudget(){
    var range = $("bfRange"), num = $("bfNum");
    if(!range || !num) return;
    range.addEventListener("input", function(){ num.value = this.value; renderBudget(); });
    num.addEventListener("input", function(){
      var v = parseInt(this.value, 10);
      if(!isNaN(v) && v >= +range.min && v <= +range.max) range.value = v;
      renderBudget();
    });
    document.querySelectorAll("[data-bf]").forEach(function(b){
      b.addEventListener("click", function(){
        bfType = b.getAttribute("data-bf");
        document.querySelectorAll("[data-bf]").forEach(function(x){ x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        renderBudget();
      });
    });
    /* شريط «أكمل رحلتك» تحت نتائج الميزانية: روابط داخلية فقط — فنادق/رحلات عبر
       أزرار التنقّل الحالية (setType)، والسيارة بسائق عبر مكتب الطلبات في #partners */
    document.querySelectorAll("[data-bundle-type]").forEach(function(a){
      a.addEventListener("click", function(){
        var btn = document.querySelector('[data-navtab="' + a.getAttribute("data-bundle-type") + '"]');
        if(btn) btn.click();
      });
    });
  })();

  /* ---------- top-10 board: «أرخص 10 وجهات هذا الشهر» ----------
     نفس حوض مكتشف الميزانية bfPool() بالضبط (أرخص عرض لكل وجهة من FLIGHTS/HOTELS، بنفس البذور
     ونفس أسعار البطاقات)، مرتّباً كاملاً من الأرخص — رحلات وفنادق معاً بلا حصة ولا موازنة —
     وأول 10 مداخل هي اللوحة (تصحيح 2026-12-02: كانت حصة 5+5 تُقصي فنادق أرخص من رحلات
     معروضة، فصار الترتيب سعرياً صافياً) — والروابط تُبنى بنفس provURL، فلا سعر ولا رابط
     مخترع. تُعاد حسابها عند كل تحميل وكل تغيير عملة، واسم الشهر في العنوان يُحسب من
     التاريخ الحالي عبر TOP10_STR. */
  function renderTop10(){
    var grid = $("top10Grid"); if(!grid) return;
    var S = (typeof TOP10_STR !== "undefined") ? (TOP10_STR[curLang()] || TOP10_STR.ar || null) : null;
    if(S){
      var now = new Date();
      $("top10Title").textContent = S.title + " — " + S.months[now.getMonth()] + " " + now.getFullYear();
      $("top10Sub").textContent = S.sub;
    }
    var byPrice = function(a, b){ return a.priceDzd - b.priceDzd; };
    var list = bfPool().sort(byPrice).slice(0, 10);
    grid.innerHTML = list.slice(0, 10).map(function(e, i){
      var L = U();
      var off = Math.round((1 - fmtN(e.priceDzd) / fmtN(e.oldDzd)) * 100);
      return '<a class="deal-card" href="' + provURL(e.prov, e.kind, ctxSub(e.ctx, "sf_top10")) + '" target="_blank" rel="sponsored noopener" aria-label="' + ufill(L.rankAria, {n:(i + 1), title:e.title}) + '">' +
        '<span class="deal-img"><img src="' + e.img + '" alt="' + e.title + '" loading="lazy" decoding="async" /><span class="off-badge">' + ufill(L.offBadge, {off:off}) + '</span><span class="rank-badge" aria-hidden="true">#' + (i + 1) + '</span></span>' +
        '<span class="deal-body"><span class="route-name">' + e.title + '</span><span class="who">' + e.who + '</span>' +
        '<span class="prices"><span class="new"><span class="from-lbl" style="display:inline">' + L.fromLbl + '</span> ' + fmt(e.priceDzd) + '</span><span class="old">' + fmt(e.oldDzd) + '</span>' +
        '<span class="via">' + ufill(L.viaLine, {prov:e.prov, diff:fmtDiff(e.oldDzd, e.priceDzd)}) + '</span></span>' +
        dealAlertHTML(e) + '</span></a>';
    }).join("");
  }

  /* ---------- dates ---------- */
  function iso(dt){ return dt.toISOString().slice(0,10); }
  var today = new Date(); var go = new Date(today); go.setDate(go.getDate()+14);
  var back = new Date(go); back.setDate(back.getDate()+5);
  $("dateGo").value = iso(go); $("dateGo").min = iso(today);
  $("dateBack").value = iso(back); $("dateBack").min = iso(today);
  function nights(){
    var n = Math.round((new Date($("dateBack").value) - new Date($("dateGo").value))/86400000);
    return (isNaN(n) || n<1) ? 1 : n;
  }
  function dateTxt(id){
    var v = $(id).value; if(!v) return "—";
    try { return new Date(v+"T12:00:00").toLocaleDateString(LOCALES[curLang()],{weekday:"long", day:"numeric", month:"long"}); } catch(e){ return v; }
  }
  function travelersN(){ return parseInt($("travelers").value,10)||1; }
  function cleanCity(v){ return (v||"").replace(/\s*\([A-Z]{3}\)\s*/g,"").trim(); }

  /* ---------- flexible dates strip ---------- */
  function renderFlex(baseCheapest){
    var strip = $("flexStrip");
    if(currentType!=="flight" || !flexOn || !baseCheapest){ strip.classList.remove("show"); return; }
    var factors = [1.09, 0.97, 1.04, 1.00, 0.93, 1.06, 0.98];
    var sel = new Date($("dateGo").value);
    var days = [];
    for(var off=-3; off<=3; off++){
      var d = new Date(sel); d.setDate(d.getDate()+off);
      days.push({off:off, date:d, price: Math.round(baseCheapest * factors[off+3] / 10) * 10});
    }
    var minP = Math.min.apply(null, days.map(function(x){ return x.price; }));
    $("flexDays").innerHTML = days.map(function(x){
      var L = U();
      var lbl = x.date.toLocaleDateString(LOCALES[curLang()],{weekday:"short"}) + " " + x.date.getDate() + "/" + (x.date.getMonth()+1);
      var cls = "flex-day" + (x.off===0 ? " sel" : "") + (x.price===minP ? " lowest" : "");
      var save = x.price < days[3].price ? '<span class="save">' + ufill(L.flexSave, {amt:fmt(days[3].price - x.price)}) + '</span>' : '<span class="save">&nbsp;</span>';
      return '<button type="button" class="'+cls+'" data-flexoff="'+x.off+'"><span class="d">'+lbl+'</span><span class="p">' + ufill(L.flexFrom, {amt:fmt(x.price)}) + '</span>'+save+'</button>';
    }).join("");
    strip.classList.add("show");
    document.querySelectorAll("[data-flexoff]").forEach(function(b){
      b.addEventListener("click", function(){
        var d = new Date($("dateGo").value); d.setDate(d.getDate() + (+b.getAttribute("data-flexoff")));
        $("dateGo").value = iso(d);
        var b2 = new Date($("dateBack").value); b2.setDate(b2.getDate() + (+b.getAttribute("data-flexoff")));
        $("dateBack").value = iso(b2);
        runSearch(false);
        showToast(U().toastFlex);
      });
    });
  }

  /* ---------- card builders ---------- */
  function favBtn(key){
    return '<button class="fav'+(favorites[key]?" on":"")+'" data-fav="'+key+'" aria-label="'+U().favAria+'"><svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.9-10-9.3C.4 8.6 2.2 4.5 6.1 4.5c2.2 0 3.7 1.2 4.6 2.7.4.7 2.2.7 2.6 0 .9-1.5 2.4-2.7 4.6-2.7 3.9 0 5.7 4.1 4.1 7.2C19.5 16.1 12 21 12 21z" transform="scale(.92) translate(1,1)"/></svg></button>';
  }
  /* معرّفات وجهات موثّقة من صفحات المزودين أنفسهم (تدقيق §8، 2026-11-30؛ حصاد موسّع site10، 2026-12-01).
     TRIP_CITY_IDS أدناه خريطة حُصدت لروابط Trip.com (198 مدينة، مُتحقَّق منها بصفحات المزوّد نفسه)؛ أُزيل Trip.com
     نهائياً من الموقع (site13، 2026-12-01) فبقيت الخريطة بيانات محفوظة فقط — لا يقرأها أي كود ولا يولّد منها أي رابط.
     Skyscanner — بحث الفنادق عنده لا يقبل اسم مدينة نصياً إطلاقاً: رابطه الحقيقي hotels/search?entity_id=<رقم المدينة>
     (من روابط Skyscanner نفسه)، ومسار /hotels/q/ القديم يعيد 404 (اختبار متصفح حقيقي). */
  var TRIP_CITY_IDS = {"Abidjan":3265,"Abu Dhabi":766,"Abuja":3244,"Accra":1274,"Addis Ababa":635,"Agadir":3682,"Alexandria":1489,"Algiers":1271,"Almaty":174,"Amman":1282,"Amsterdam":176,"Ankara":1218,"Annaba":6575,"Antalya":1217,"Antananarivo":4002,"Aqaba":4375,"Aswan":731,"Athens":710,"Auckland":678,"Baghdad":822,"Baku":650,"Bamako":4010,"Bangkok":359,"Barcelona":40795,"Batna":4738,"Beijing":1,"Beirut":835,"Berlin":193,"Biskra":4866,"Bizerte":36361,"Bodrum":1761,"Bogota":824,"Boston":26848,"Brussels":196,"Budapest":637,"Buenos Aires":807,"Béjaïa":4691,"Cairo":332,"Cancun":812,"Cape Town":683,"Cartagena":5123,"Casablanca":809,"Cebu":1239,"Chiang Mai":623,"Chicago":549,"Colombo":810,"Constantine":5161,"Copenhagen":260,"Da Nang":1356,"Dakar":856,"Dammam":3340,"Dar es Salaam":814,"Dhaka":733,"Djerba":4109,"Djibouti City":847,"Doha":1401,"Douala":1272,"Douz":9556,"Dubai":220,"Dublin":803,"Dubrovnik":3901,"Durban":1278,"Edinburgh":706,"Fes":3683,"Florence":687,"Frankfurt":250,"Gaborone":857,"Geneva":666,"Ghardaia":6809,"Hamburg":763,"Hammamet":4110,"Hanoi":286,"Harare":849,"Helsinki":277,"Heraklion":6890,"Ho Chi Minh City":301,"Hong Kong":58,"Hurghada":3471,"Islamabad":531,"Istanbul":532,"Izmir":1216,"Jakarta":524,"Jeddah":801,"Jijel":6819,"Johannesburg":684,"Kairouan":62807,"Kampala":7190,"Karachi":334,"Kathmandu":304,"Kazan":1770,"Kigali":1277,"Krakow":1343,"Kuala Lumpur":315,"Kuwait City":336,"Kyoto":734,"Lagos":783,"Lahore":799,"Las Vegas":26282,"Lima":837,"Limassol":3454,"Lisbon":1231,"London":338,"Los Angeles":347,"Luanda":842,"Lusaka":816,"Luxor":730,"Lyon":713,"Madrid":357,"Mahdia":9899,"Maldives":3880,"Manama":19695,"Manchester":722,"Manila":364,"Maputo":863,"Marrakech":1360,"Marseille":712,"Mauritius":785,"Melbourne":358,"Mexico City":691,"Miami":25773,"Milan":361,"Monastir":7469,"Montreal":759,"Moscow":366,"Mostaganem":86871,"Mumbai":724,"Munich":363,"Muscat":853,"Mykonos":42294,"Nabeul":36368,"Nadi":791,"Nairobi":825,"Naples":1262,"New Delhi":495,"New York":633,"Nice":775,"Nicosia":4191,"Nouakchott":7514,"Oran":5511,"Orlando":1187,"Osaka":219,"Oslo":827,"Palma de Mallorca":1267,"Paris":192,"Pattaya":622,"Petra":264260,"Phuket":725,"Porto":826,"Prague":1288,"Praia":5720,"Ramallah":684366,"Reykjavik":831,"Rio de Janeiro":769,"Riyadh":789,"Rome":343,"Rotterdam":718,"Saint Petersburg":798,"Salzburg":739,"San Francisco":313,"Santiago":852,"Santorini":3576,"Sao Paulo":415,"Seoul":274,"Seville":1350,"Sfax":5841,"Shanghai":2,"Sharm El Sheikh":36242,"Sidi Bel Abbès":87793,"Sidi Bou Said":36375,"Singapore":73,"Skikda":87374,"Sochi":61655,"Sousse":4111,"Stockholm":420,"Sydney":501,"Sétif":5714,"Tabarka":6008,"Tangier":3686,"Tashkent":639,"Tbilisi":7612,"Thessaloniki":3584,"Timimoun":6091,"Tlemcen":6078,"Tokyo":228,"Toronto":461,"Tozeur":6101,"Tunis":1280,"Valencia":1351,"Vancouver":476,"Venice":688,"Vienna":651,"Warsaw":293,"Washington DC":26363,"Windhoek":862,"Yaoundé":4206,"Yerevan":3245,"Zagreb":1418,"Zurich":434};
  
  /* رابط بحث حقيقي عند كل مزوّد باسمه — لنفس الفندق/الرحلة والتواريخ، وكلها تحمل وسم الشراكة */
  function provURL(name, kind, ctx){
    ctx = ctx || {};
    var AP = affP(ctx.sub);
    var ci = $("dateGo").value, co = $("dateBack").value, g = ctx.pax || travelersN();
    var rt = ctx.round ? true : (tripType !== "oneway"); /* بطاقات العروض سعرها للشخص ذهاباً وعودة: رابطها بنفس الأساس */
    if(kind === "hotel"){
      var plH = ctx.hotelCity ? placeOf(ctx.hotelCity) : null;
      var destEn = ctx.hotelCity ? (CITY_EN[cleanCity(ctx.hotelCity)] || (plH ? plH.en : "") || cleanCity(ctx.hotelCity)) : ""; /* اسم لاتيني موثّق من بيانات الأماكن عند غيابه من CITY_EN (43 مدينة، منها بشار) */
      var qName = encodeURIComponent(((ctx.hotelName || "") + " " + destEn).trim());
      var qDest = encodeURIComponent(destEn);
      var hid = (ctx.hotelName && ctx.hotelCity) ? HOTEL_IDS[ctx.hotelName + "|" + ctx.hotelCity] : null;
      if(name === "Booking.com") return "https://www.booking.com/searchresults.html?ss=" + (ctx.hotelName ? qName : qDest) + "&checkin=" + ci + "&checkout=" + co + "&group_adults=" + g + "&group_children=0&no_rooms=1&" + AP;
      if(name === "Expedia" && hid && hid.e) return "https://www.expedia.com/" + hid.e + "?chkin=" + ci + "&chkout=" + co + "&rm1=a" + g + "&" + AP;
      if(name === "Expedia") return "https://www.expedia.com/Hotel-Search?destination=" + (ctx.hotelName ? qName : qDest) + "&startDate=" + ci + "&endDate=" + co + "&adults=" + g + "&rooms=1&" + AP;
      /* Skyscanner فنادق: لا يوجد عنده بحث نصي بالمدينة — الرابط الحقيقي برقم وجهة موثّق فقط؛ بلا رقم موثّق نربط بصفحة
         فنادقه الرئيسية بدل مسار /hotels/q/ الذي يعيد 404 (احتياط موثّق، السياق لا ينتقل فيه) */
      if(name === "Skyscanner" && SKY_CITY_IDS[destEn]) return "https://www.skyscanner.net/hotels/search?entity_id=" + SKY_CITY_IDS[destEn] + "&checkin=" + ci + "&checkout=" + co + "&adults=" + g + "&rooms=1&" + AP;
      if(name === "Skyscanner") return hotelURL(ctx.hotelCity, ctx.sub); /* بلا رقم وجهة موثّق: بحث مدينة Hotellook المعبّأ — أبداً صفحة عامة فارغة (عيب حي 2026-12-11) */
      if(name === "Kayak") return "https://www.kayak.com/hotels/" + qDest + "/" + ci + "/" + co + "/" + g + "adults?" + AP;
      /* Hotels.com فنادق (بحث بالمدينة): صيغة موثّقة باختبار متصفح حي 2026-12-01 — destination=Tunis أعطى 300+ عقار، والتواريخ وضيفان وغرفة واحدة محمولون */
      if(name === "Hotels.com") return "https://www.hotels.com/Hotel-Search?destination=" + (ctx.hotelName ? qName : qDest) + "&startDate=" + ci + "&endDate=" + co + "&adults=" + g + "&rooms=1&" + AP;
      return hotelURL(ctx.hotelCity, ctx.sub); /* Hotellook — الشريك الأساسي */
    }
    var f = ctx.fromCity ? cityIata(ctx.fromCity) : "", t = ctx.toCity ? cityIata(ctx.toCity) : "";
    var avia = (f && t) ? aviaURL(ctx.fromCity, ctx.toCity, ctx.sub, ctx.pax, ctx.round) : null;
    /* درجة الأعمال المختارة في الواجهة تُحمل فقط حيث صيغة الرابط موثّقة (Skyscanner: cabinclass، Kayak: مقطع /business)؛
       بقية المزودين لا صيغة رابط موثّقة للدرجة عندهم فتبقى روابطهم على الاقتصادية الافتراضية (قيد موثّق في §8) */
    var biz = ($("travelClass") && $("travelClass").value === "business");
    /* Skyscanner طيران: صيغة موثّقة من نموذج بحث Skyscanner نفسه ومُختبَرة بروابط مبنية في متصفح حي 2026-12-01 —
       ذهاب وعودة CDG→IST (261215/261220): 452 نتيجة، وذهاب فقط: في الحالتين الترويسة «2 travellers, Economy».
       المعامل القديم adults= تتجاهله واجهة Skyscanner الحالية وتُرجع المسافرين إلى بالغ واحد (عيب رُصد في 4 موجات
       تحقق أسعار) — الصيغة الصحيحة: adultsv2 + cabinclass صريحة + childrenv2 + rtn. (بحث فنادق Skyscanner أعلاه
       مخطط مختلف — entity_id + adults= — ولم يُمسّ.) */
    if(name === "Skyscanner" && f && t) return "https://www.skyscanner.net/transport/flights/" + f.toLowerCase() + "/" + t.toLowerCase() + "/" + ci.slice(2).replace(/-/g, "") + (rt && co ? "/" + co.slice(2).replace(/-/g, "") : "") + "/?adultsv2=" + g + "&cabinclass=" + (biz ? "business" : "economy") + "&childrenv2=&rtn=" + (rt && co ? "1" : "0") + "&" + AP;
    if(name === "Kayak" && f && t) return "https://www.kayak.com/flights/" + f + "-" + t + "/" + ci + (rt && co ? "/" + co : "") + (biz ? "/business" : "") + "/" + g + "adults?" + AP;
    if(name === "Expedia" && f && t){
      /* صيغة Expedia الموثّقة باختبار متصفح حي 2026-12-01 (ذهاب فقط: نتائج حقيقية والسياق محمول):
         flight-type=on&mode=search وتاريخ أمريكي MM/DD/YYYY مشفّراً بالكامل داخل starDate وleg1/leg2 —
         الصيغتان السابقتان (تاريخ ISO، وتاريخ أمريكي بلا تشفير) أعادتا صفحة خطأ عند Expedia.
         صيغة الذهاب والعودة مرآة لصيغة الذهاب الموثّقة. */
      var dUS = ci.slice(5,7) + "/" + ci.slice(8,10) + "/" + ci.slice(0,4);
      var rUS = co ? co.slice(5,7) + "/" + co.slice(8,10) + "/" + co.slice(0,4) : "";
      var eUrl = "https://www.expedia.com/Flights-Search?flight-type=on&mode=search&trip=" + (rt ? "roundtrip" : "oneway") + "&starDate=" + encodeURIComponent(dUS);
      if(rt && co) eUrl += "&endDate=" + encodeURIComponent(rUS);
      eUrl += "&leg1=" + encodeURIComponent("from:" + f + ",to:" + t + ",departure:" + dUS + "TANYT");
      if(rt && co) eUrl += "&leg2=" + encodeURIComponent("from:" + t + ",to:" + f + ",departure:" + rUS + "TANYT");
      return eUrl + "&passengers=" + encodeURIComponent("adults:" + g) + "&" + AP;
    }
    /* Momondo طيران: صيغة موثّقة باختبار متصفح حي 2026-12-01 (ذهاب وعودة MAD→ROM: 1,760 رحلة؛ ذهاب فقط CDG→IST: 458 رحلة — التواريخ والمسافرون محمولون).
       لا معامل موثّقاً لدرجة الأعمال عنده، فيبقى على صيغة الاقتصادية دائماً (نفس معاملة المزودين بلا صيغة درجة موثّقة). */
    if(name === "Momondo" && f && t) return "https://www.momondo.com/flight-search/" + f + "-" + t + "/" + ci + (rt && co ? "/" + co : "") + "/" + g + "adults?" + AP;
    /* Booking.com طيران: لا فرع هنا عمداً — flights.booking.com طريق ميت («لا نقدّم رحلات في بلدك بعد»،
       وتبويب الطيران عندهم يعمل بـ Kayak)؛ أُزيل من قائمة مزوّدي الطيران أيضاً (2026-12-01). روابط فنادقه
       في فرع الفنادق أعلاه لم تُمسّ (موثّقة: 426 عقاراً لتونس). أي نداء طيران باسمه يسقط لاحتياط Aviasales. */
    return avia || ("https://www.aviasales.com/?" + AP); /* Aviasales — الشريك الأساسي */
  }
  function provRowsHTML(base, seed, unit, kind, ctx, ovr){
    unit = unit || 1;
    var list = provList(base, seed, kind, ovr, ctx);
    return list.map(function(p, i){
      var L = U();
      return '<div class="prov-row'+(i===0?" cheapest":"")+'"><span class="pn">'+p.name+(i===0?' <span class="best-tag">'+L.bestTag+'</span>':"")+'</span><span class="pp"><span class="from-lbl" style="display:inline">'+L.fromLbl+'</span> '+fmtStay(p.price, unit)+'</span><a class="pick" href="'+provURL(p.name, kind, ctx)+'" target="_blank" rel="sponsored noopener" data-pick="'+p.name+'">'+L.livePrice+'</a></div>';
    }).join("");
  }
  function flightCard(f, idx){
    var L = U();
    var seed = seedFor("flight", idx);
    var ch = cheapest(f.price, seed, "flight", f.prov), pr = priciest(f.price, seed, "flight", f.prov);
    var direct = f.stops.indexOf("مباشرة")===0;
    return '<article class="rcard"><div class="rcard-top"><div class="rcard-main">' +
      '<div class="airline-row"><span class="airline-logo">'+initials(f.airline)+'</span><b>'+f.airline+'</b>'+favBtn("f"+idx)+'<span class="rate">'+L.ratingWord+' <b>★ '+f.rating+'</b></span></div>' +
      '<div class="route"><span class="tm">'+f.dep+'<small>'+(f.airport?f.airport:f.to===cleanCity($("fromInput").value)?"":"")+dispCity(f.from)+'</small></span>' +
      '<span class="mid"><span class="dur">'+dispDur(f.durTxt)+'</span><span class="track"><i></i></span><span class="stops'+(direct?"":" stop")+'">'+dispStops(f.stops)+'</span></span>' +
      '<span class="tm">'+f.arr+'<small>'+(f.airport?f.airport+" · ":"")+dispCity(f.to)+'</small></span></div>' +
      '<div class="meta-line"><span>🧳 '+dispBag(f.bag)+'</span>'+(f.nearby?'<span style="color:var(--blue);font-weight:800">'+L.nearbyAlt+'</span>':"")+'<span>'+ufill(L.comparedFlight, {n:PROVIDERS_BY_KIND.flight.length})+'</span></div></div>' +
      '<div class="rcard-side"><span class="save-badge">'+ufill(L.savedWord, {diff:fmtDiff(pr.price, ch.price)})+' <span class="pct">'+ufill(L.cheaperByPct, {pct:Math.max(1, Math.round((1 - fmtN(ch.price) / fmtN(pr.price)) * 100))})+'</span></span><span class="best-tag">'+ufill(L.cheapestAtTag, {prov:ch.name})+'</span><span class="side-old">'+fmt(pr.price)+'</span>' +
      '<span class="from-lbl">'+L.fromLbl+'</span><span class="side-price">'+fmt(ch.price)+'</span><span class="side-per">'+(tripType==="oneway"?L.perPersonOneWay:L.perPersonRound)+'</span>' +
      '<a class="book-btn" data-bk-kind="flight" href="'+provURL(ch.name, "flight", {fromCity:f.from, toCity:f.to, sub:"sf_flights", pax:1})+'" target="_blank" rel="sponsored noopener">'+L.viewDeal+'</a>' +
      '<button class="compare-btn" data-compare="pc-f'+idx+'">'+L.hideCompare+'</button></div></div>' +
      '<div class="prov-list open" id="pc-f'+idx+'">'+provRowsHTML(f.price, seed, 1, "flight", {fromCity:f.from, toCity:f.to, sub:"sf_flights", pax:1}, f.prov)+'</div></article>';
  }
  function starsTxt(n){ if(!n) return ""; return "★".repeat(Math.max(0, Math.min(5, Math.round(n)))); }
  function ratingLabel(r){ if(r==null) return ""; var L = U(); return r>=9 ? L.rl9 : r>=8.5 ? L.rl85 : r>=8 ? L.rl8 : r>=7 ? L.rl7 : r>=6 ? L.rl6 : L.rlLow; } /* وصف التقييم مشتق من درجة التقييم نفسها فقط — لا عدد مراجعات مخترع */
  function hotelCard(h, idx){
    var L = U();
    var seed = seedFor("hotel", idx);
    var ch = cheapest(h.price, seed, "hotel", null, {hotelCity:h.city, hotelName:h.name}), pr = priciest(h.price, seed, "hotel", null, {hotelCity:h.city, hotelName:h.name});
    var pl = hotelPlace(h);
    var n = nights();
    return '<article class="rcard"><div class="img-head"><img src="'+h.img+'" alt="'+h.name+' — '+dispCity(h.city)+'" loading="lazy" decoding="async" /><span class="tag">'+dispCity(h.city)+'</span>'+favBtn("h"+idx)+'</div>' +
      '<div class="rcard-top"><div class="rcard-main"><span class="stars">'+starsTxt(h.stars)+'</span> '+(h.rating!=null?'<span class="rate-chip"><b class="rate-score">'+h.rating+'</b><span class="rate-lbl">'+ratingLabel(h.rating)+'</span><span class="rate-cap">'+L.guestRatingCap+'</span></span> ':'')+'<span class="cmp-chip">'+ufill(L.comparedN, {n:PROVIDERS_BY_KIND.hotel.length})+'</span>' +
      '<h3 style="margin:4px 0 4px;font-size:18px;font-weight:900;line-height:1.4">'+h.name+'</h3><div class="loc-line">📍 '+dispCity(h.city)+(pl && pl.country ? (curLang()==="ar" ? '، ' : ', ') + (curLang()==="ar" ? pl.country : (pl.countryEn || dispCountry(pl.country))) : '')+'</div><div class="meta-line" style="margin-top:2px"><span>'+h.note+'</span></div>' +
      (pl ? '<button type="button" class="place-link" data-place-dir="'+h.city+'" data-place-country="'+(h.country||"")+'">'+ufill(L.moreIn, {city:dispCity(h.city), country:(curLang()==="ar" ? pl.country : (pl.countryEn || dispCountry(pl.country))), cont:dispCont(pl.cont)})+'</button>' : "") + '</div>' +
      '<div class="rcard-side"><span class="save-badge">'+ufill(L.savedWord, {diff:fmtDiff(pr.price, ch.price)})+' <span class="pct">'+ufill(L.cheaperByPct, {pct:Math.max(1, Math.round((1 - fmtN(ch.price) / fmtN(pr.price)) * 100))})+'</span></span><span class="best-tag">'+ufill(L.cheapestAtTag, {prov:ch.name})+'</span><span class="side-old">'+fmt(pr.price)+'</span>' +
      '<span class="from-lbl">'+L.fromLbl+'</span><span class="side-price">'+fmt(ch.price)+'</span><span class="side-per">'+L.perNight+'</span>' +
      '<span class="side-total">'+totalNightsTxt(n, fmtStay(ch.price, n))+'</span>' +
      '<a class="book-btn" data-bk-kind="hotel" href="'+provURL(ch.name, "hotel", {hotelCity:h.city, hotelName:h.name, sub:"sf_hotels"})+'" target="_blank" rel="sponsored noopener">'+L.viewDeal+'</a>' +
      '<button class="compare-btn" data-compare="pc-h'+idx+'">'+L.hideCompare+'</button></div></div>' +
      '<div class="prov-list open" id="pc-h'+idx+'">'+provRowsHTML(h.price, seed, 1, "hotel", {hotelCity:h.city, hotelName:h.name, sub:"sf_hotels"})+'</div></article>';
  }
  function tripCard(t, idx){
    var L = U();
    var seed = seedFor("trip", idx);
    var ch = cheapest(t.price, seed, "trip"), pr = priciest(t.price, seed, "trip");
    return '<article class="rcard"><div class="img-head"><img src="'+t.img+'" alt="'+t.name+'" loading="lazy" decoding="async" /><span class="tag">'+ufill(L.tripTagDays, {days:t.days})+'</span>'+favBtn("t"+idx)+'</div>' +
      '<div class="rcard-top"><div class="rcard-main"><h3 style="margin:0 0 4px;font-size:18px;font-weight:900;line-height:1.4">'+t.name+'</h3>' +
      '<div class="meta-line" style="margin-top:2px"><span>'+t.note+'</span><span>'+L.ratingWord+' <b style="color:var(--gold)">★ '+t.rating+'</b></span></div></div>' +
      '<div class="rcard-side"><span class="save-badge">'+ufill(L.savedWord, {diff:fmtDiff(pr.price, ch.price)})+' <span class="pct">'+ufill(L.cheaperByPct, {pct:Math.max(1, Math.round((1 - fmtN(ch.price) / fmtN(pr.price)) * 100))})+'</span></span><span class="best-tag">'+ufill(L.cheapestAtTag, {prov:ch.name})+'</span><span class="side-old">'+fmt(pr.price)+'</span>' +
      '<span class="from-lbl">'+L.fromLbl+'</span><span class="side-price">'+fmt(ch.price)+'</span><span class="side-per">'+L.perPersonFullTrip+'</span>' +
      '<a class="book-btn" data-bk-kind="trip" href="'+provURL(ch.name, "trip", {fromCity:cleanCity($("fromInput").value), toCity:t.city, sub:"sf_trips", pax:1, round:true})+'" target="_blank" rel="sponsored noopener">'+L.viewDeal+'</a>' +
      '<button class="compare-btn" data-compare="pc-t'+idx+'">'+L.hideCompare+'</button></div></div>' +
      '<div class="prov-list open" id="pc-t'+idx+'">'+provRowsHTML(t.price, seed, 1, "trip", {fromCity:cleanCity($("fromInput").value), toCity:t.city, sub:"sf_trips", pax:1, round:true})+'</div></article>';
  }

  /* ---------- search / render ---------- */
  /* جدول الأسماء البديلة — مصدر واحد للحقيقة: بحث الوجهة ووكيل الدردشة ومرشّح الدليل
     كلها تقرأ منه (كان محبوساً داخل runSearch فلم يصله مرشّح الدليل). */
  var CITY_ALIASES = {"حمامة":"الحمامات","حمامات":"الحمامات","ال حمامات":"الحمامات","hammamet":"الحمامات",
      "doha":"الدوحة","abu dhabi":"أبوظبي","abudhabi":"أبوظبي","ابوظبي":"أبوظبي","jeddah":"جدة","jedda":"جدة",
      "mecca":"مكة المكرمة","makkah":"مكة المكرمة","مكة":"مكة المكرمة","مكه":"مكة المكرمة","مكه المكرمه":"مكة المكرمة","مكة المكرمه":"مكة المكرمة",
      "medina":"المدينة المنورة","madinah":"المدينة المنورة","madina":"المدينة المنورة","المدينة":"المدينة المنورة","المدينه":"المدينة المنورة","المدينه المنوره":"المدينة المنورة","المدينة المنوره":"المدينة المنورة",
      "umrah":"مكة المكرمة","umra":"مكة المكرمة","omra":"مكة المكرمة","العمرة":"مكة المكرمة","عمرة":"مكة المكرمة","el oued":"الوادي","oued souf":"الوادي","وادي سوف":"الوادي",
      "kuwait":"مدينة الكويت","kuwait city":"مدينة الكويت","الكويت":"مدينة الكويت","muscat":"مسقط",
      "marrakech":"مراكش","marrakesh":"مراكش","casablanca":"الدار البيضاء","كازابلانكا":"الدار البيضاء","الدارالبيضاء":"الدار البيضاء",
      "sharm":"شرم الشيخ","sharm el sheikh":"شرم الشيخ","sharm el-sheikh":"شرم الشيخ","شرم":"شرم الشيخ",
      "mauritius":"موريشيوس","موريسيوس":"موريشيوس","barcelona":"برشلونة","amsterdam":"أمستردام",
      "vienna":"فيينا","wien":"فيينا","prague":"براغ","praha":"براغ","athens":"أثينا",
      "miami":"ميامي","los angeles":"لوس أنجلوس","لوس انجلوس":"لوس أنجلوس","montreal":"مونتريال","montréal":"مونتريال",
      "moscow":"موسكو","moskva":"موسكو","saint petersburg":"سانت بطرسبرغ","st petersburg":"سانت بطرسبرغ","st. petersburg":"سانت بطرسبرغ","petersburg":"سانت بطرسبرغ","سانت بطرسبورغ":"سانت بطرسبرغ",
      "algiers":"الجزائر العاصمة","alger":"الجزائر العاصمة","الجزائر":"الجزائر العاصمة","العاصمة":"الجزائر العاصمة",
      "oran":"وهران","constantine":"قسنطينة","annaba":"عنابة","ghardaia":"غرداية","ghardaïa":"غرداية","tlemcen":"تلمسان","riyadh":"الرياض","الرياض":"الرياض","dammam":"الدمام","الدمام":"الدمام","manama":"المنامة","المنامة":"المنامة","amman":"عمّان","عمان":"عمّان","petra":"البتراء","wadi musa":"البتراء","وادي موسى":"البتراء","aqaba":"العقبة","العقبة":"العقبة","beirut":"بيروت","baghdad":"بغداد","ramallah":"رام الله","tehran":"طهران","طهران":"طهران","ankara":"أنقرة","أنقرة":"أنقرة","antalya":"أنطاليا","أنطاليا":"أنطاليا","izmir":"إزمير","إزمير":"إزمير","bodrum":"بودروم","بودروم":"بودروم","nicosia":"نيقوسيا","نيقوسيا":"نيقوسيا","limassol":"ليماسول","ليماسول":"ليماسول",
      "lisbon":"لشبونة","lisboa":"لشبونة","لشبونة":"لشبونة","porto":"بورتو","بورتو":"بورتو",
      "milan":"ميلانو","milano":"ميلانو","ميلان":"ميلانو","venice":"البندقية","venezia":"البندقية","فينيسيا":"البندقية",
      "florence":"فلورنسا","firenze":"فلورنسا","naples":"نابولي","napoli":"نابولي",
      "seville":"إشبيلية","sevilla":"إشبيلية","اشبيلية":"إشبيلية","valencia":"فالنسيا","فالنسيا":"فالنسيا",
      "palma":"بالما دي مايوركا","palma de mallorca":"بالما دي مايوركا","بالما":"بالما دي مايوركا",
      "nice":"نيس","marseille":"مرسيليا","lyon":"ليون",
      "edinburgh":"إدنبرة","manchester":"مانشستر","berlin":"برلين","munich":"ميونخ","münchen":"ميونخ","ميونيخ":"ميونخ",
      "frankfurt":"فرانكفورت","hamburg":"هامبورغ","rotterdam":"روتردام","brussels":"بروكسل","bruxelles":"بروكسل",
      "zurich":"زيورخ","zürich":"زيورخ","geneva":"جنيف","genève":"جنيف","salzburg":"سالزبورغ",
      "warsaw":"وارسو","warszawa":"وارسو","krakow":"كراكوف","kraków":"كراكوف","cracow":"كراكوف","budapest":"بودابست",
      "thessaloniki":"سالونيك","سالونيك":"سالونيك","heraklion":"هيراكليون","crete":"هيراكليون","كريت":"هيراكليون","هيراكليون":"هيراكليون",
      "santorini":"سانتوريني","سانتوريني":"سانتوريني","oia":"سانتوريني","أويا":"سانتوريني","mykonos":"ميكونوس","ميكونوس":"ميكونوس",
      "zagreb":"زغرب","زغرب":"زغرب","dubrovnik":"دوبروفنيك","دوبروفنيك":"دوبروفنيك",
      "stockholm":"ستوكهولم","ستوكهولم":"ستوكهولم","oslo":"أوسلو","أوسلو":"أوسلو",
      "copenhagen":"كوبنهاغن","københavn":"كوبنهاغن","كوبنهاغن":"كوبنهاغن","helsinki":"هلسنكي","هلسنكي":"هلسنكي",
      "reykjavik":"ريكيافيك","reykjavík":"ريكيافيك","ريكيافيك":"ريكيافيك","dublin":"دبلن","دبلن":"دبلن",
      "kazan":"قازان","قازان":"قازان","sochi":"سوتشي","سوتشي":"سوتشي","kyiv":"كييف","kiev":"كييف","كييف":"كييف",
      "tokyo":"طوكيو","طوكيو":"طوكيو","osaka":"أوساكا","أوساكا":"أوساكا","kyoto":"كيوتو","كيوتو":"كيوتو",
      "seoul":"سيول","سيول":"سيول","beijing":"بكين","peking":"بكين","بكين":"بكين","shanghai":"شنغهاي","شنغهاي":"شنغهاي",
      "hong kong":"هونغ كونغ","hongkong":"هونغ كونغ","هونغ كونغ":"هونغ كونغ","هونج كونج":"هونغ كونغ","singapore":"سنغافورة","سنغافورة":"سنغافورة",
      "phuket":"بوكيت","بوكيت":"بوكيت","pattaya":"باتايا","باتايا":"باتايا","chiang mai":"تشيانغ ماي","chiangmai":"تشيانغ ماي","تشيانغ ماي":"تشيانغ ماي",
      "hanoi":"هانوي","هانوي":"هانوي","ho chi minh city":"مدينة هو تشي منه","ho chi minh":"مدينة هو تشي منه","saigon":"مدينة هو تشي منه","مدينة هو تشي منه":"مدينة هو تشي منه","هو تشي منه":"مدينة هو تشي منه","سايغون":"مدينة هو تشي منه",
      "da nang":"دا نانغ","danang":"دا نانغ","دا نانغ":"دا نانغ",
      "delhi":"نيودلهي","new delhi":"نيودلهي","دلهي":"نيودلهي","نيودلهي":"نيودلهي","نيو دلهي":"نيودلهي",
      "mumbai":"مومباي","bombay":"مومباي","مومباي":"مومباي","بومباي":"مومباي",
      "goa":"غوا","غوا":"غوا",
      "bali":"نوسا دوا","بالي":"نوسا دوا","nusa dua":"نوسا دوا","نوسا دوا":"نوسا دوا","jimbaran":"جيمباران","جيمباران":"جيمباران","denpasar":"دنباسار","دنباسار":"دنباسار",
      "jakarta":"جاكرتا","جاكرتا":"جاكرتا",
      "manila":"مانيلا","مانيلا":"مانيلا","makati":"مانيلا","ماكاتي":"مانيلا",
      "cebu":"سيبو","سيبو":"سيبو","mactan":"سيبو","ماكتان":"سيبو","lapu-lapu":"سيبو","لابو لابو":"سيبو",
      "colombo":"كولومبو","كولومبو":"كولومبو",
      "kathmandu":"كاتماندو","katmandu":"كاتماندو","كاتماندو":"كاتماندو",
      "karachi":"كراتشي","كراتشي":"كراتشي","lahore":"لاهور","لاهور":"لاهور",
      "islamabad":"إسلام آباد","اسلام اباد":"إسلام آباد","إسلام اباد":"إسلام آباد",
      "dhaka":"دكا","داكا":"دكا","دكا":"دكا",
      "tashkent":"طشقند","طشقند":"طشقند","almaty":"ألماتي","الماتي":"ألماتي","ألماتي":"ألماتي",
      "baku":"باكو","باكو":"باكو","tbilisi":"تبليسي","تبليسي":"تبليسي",
      "yerevan":"يريفان","erevan":"يريفان","يريفان":"يريفان",
      "agadir":"أكادير","أكادير":"أكادير","اكادير":"أكادير","أغادير":"أكادير",
      "fes":"فاس","fez":"فاس","fès":"فاس","فاس":"فاس",
      "tangier":"طنجة","tanger":"طنجة","طنجة":"طنجة","طنجا":"طنجة",
      "hurghada":"الغردقة","الغردقة":"الغردقة","غردقة":"الغردقة",
      "alexandria":"الإسكندرية","alex":"الإسكندرية","الإسكندرية":"الإسكندرية","اسكندرية":"الإسكندرية","الاسكندرية":"الإسكندرية",
      "luxor":"الأقصر","الأقصر":"الأقصر","اقصر":"الأقصر","الاقصر":"الأقصر",
      "aswan":"أسوان","أسوان":"أسوان","اسوان":"أسوان",
      "djerba":"جربة","جربة":"جربة","جزيرة جربة":"جربة",
      "monastir":"المنستير","المنستير":"المنستير","منستير":"المنستير",
      "tripoli":"طرابلس","طرابلس":"طرابلس","طرابلس ليبيا":"طرابلس",
      "dakar":"داكار","داكار":"داكار","دكار":"داكار",
      "abidjan":"أبيدجان","أبيدجان":"أبيدجان","ابيدجان":"أبيدجان",
      "lagos":"لاغوس","لاغوس":"لاغوس",
      "abuja":"أبوجا","أبوجا":"أبوجا","ابوجا":"أبوجا",
      "nairobi":"نيروبي","نيروبي":"نيروبي",
      "zanzibar":"مدينة زنجبار","مدينة زنجبار":"مدينة زنجبار","زنجبار":"مدينة زنجبار",
      "dar es salaam":"دار السلام","دار السلام":"دار السلام","دارالسلام":"دار السلام",
      "addis ababa":"أديس أبابا","أديس أبابا":"أديس أبابا","اديس ابابا":"أديس أبابا",
      "cape town":"كيب تاون","كيب تاون":"كيب تاون",
      "johannesburg":"جوهانسبرغ","جوهانسبرغ":"جوهانسبرغ",
      "durban":"ديربان","ديربان":"ديربان",
      "luanda":"لواندا","لواندا":"لواندا",
      "maputo":"مابوتو","مابوتو":"مابوتو",
      "antananarivo":"أنتاناناريفو","أنتاناناريفو":"أنتاناناريفو","انتاناناريفو":"أنتاناناريفو",
      "toronto":"تورونتو","تورونتو":"تورونتو","تورنتو":"تورونتو",
      "vancouver":"فانكوفر","فانكوفر":"فانكوفر",
      "chicago":"شيكاغو","شيكاغو":"شيكاغو","شيكاجو":"شيكاغو",
      "las vegas":"لاس فيغاس","vegas":"لاس فيغاس","لاس فيغاس":"لاس فيغاس","لاس فيجاس":"لاس فيغاس",
      "orlando":"أورلاندو","أورلاندو":"أورلاندو","اورلاندو":"أورلاندو",
      "san francisco":"سان فرانسيسكو","سان فرانسيسكو":"سان فرانسيسكو","فرانسيسكو":"سان فرانسيسكو",
      "boston":"بوسطن","بوسطن":"بوسطن","بوستن":"بوسطن",
      "washington":"واشنطن العاصمة","washington dc":"واشنطن العاصمة","washington d.c.":"واشنطن العاصمة","واشنطن":"واشنطن العاصمة","واشنطن العاصمة":"واشنطن العاصمة",
      "mexico city":"مكسيكو سيتي","mexico":"مكسيكو سيتي","مكسيكو سيتي":"مكسيكو سيتي","مدينة مكسيكو":"مكسيكو سيتي","مكسيكو":"مكسيكو سيتي",
      "cancun":"كانكون","cancún":"كانكون","كانكون":"كانكون",
      "havana":"هافانا","la habana":"هافانا","هافانا":"هافانا",
      "punta cana":"بونتا كانا","بونتا كانا":"بونتا كانا",
      "rio de janeiro":"ريو دي جانيرو","rio":"ريو دي جانيرو","ريو دي جانيرو":"ريو دي جانيرو","ريو":"ريو دي جانيرو",
      "são paulo":"ساو باولو","sao paulo":"ساو باولو","ساو باولو":"ساو باولو",
      "buenos aires":"بوينس آيرس","بوينس آيرس":"بوينس آيرس",
      "santiago":"سانتياغو","santiago de chile":"سانتياغو","سانتياغو":"سانتياغو",
      "lima":"ليما","ليما":"ليما",
      "bogotá":"بوغوتا","bogota":"بوغوتا","بوغوتا":"بوغوتا",
      "cartagena":"كارتاخينا","cartagena de indias":"كارتاخينا","كارتاخينا":"كارتاخينا","قرطاجنة":"كارتاخينا","قرطاجنة كولومبيا":"كارتاخينا","كارتاخينا كولومبيا":"كارتاخينا",
      "sydney":"سيدني","سيدني":"سيدني",
      "melbourne":"ملبورن","ملبورن":"ملبورن",
      "auckland":"أوكلاند","أوكلاند":"أوكلاند","اوكلاند":"أوكلاند",
      "nadi":"نادي","fiji":"نادي","نادي":"نادي","فيجي":"نادي"};
  function runSearch(scroll){
    if(typeof syncWeekHotelLink === "function") syncWeekHotelLink();
    var dest = cleanCity($("destInput").value);
    var ALIASES = CITY_ALIASES;
    AGENT_ALIASES = ALIASES;
    var aliasKey = dest.toLowerCase();
    if(ALIASES[aliasKey]) dest = ALIASES[aliasKey];
    var place = resolvePlace(dest);
    if(place) dest = place.ar;
    if(currentType==="hotel" && place){
      /* مدينة متماثلة الاسم: مسار التنقل يتبع دولة الفنادق الموثقة فيها لا أول تطابق في الدليل */
      for(var hi=0; hi<HOTELS.length; hi++){
        if(canonCityOf(HOTELS[hi].city) === dest){ var hp = hotelPlace(HOTELS[hi]); if(hp) place = hp; break; }
      }
    }
    var sort = $("sortBy").value;
    var maxP = parseInt($("maxPrice").value,10);
    var items = [], html = "", baseCheapest = null;
    $("flightStamp").style.display = currentType==="flight" ? "" : "none"; /* ختم التحقق الحي يظهر مع نتائج الطائرات فقط */

    if(currentType==="flight"){
      var pool = FLIGHTS.map(function(f,i){ return {data:f, idx:i, disp: cheapest(f.price, seedFor("flight", i), "flight", f.prov).price}; });
      if(nearbyOn) NEARBY_FLIGHTS.forEach(function(f,i){ pool.push({data:f, idx:100+i, disp: cheapest(f.price, seedFor("flight", 100+i), "flight", f.prov).price}); });
      $("resultsTitle").textContent = dest ? ufill(U().flightsTo, {dest:dispCity(dest)}) : U().bestFlights;
      $("resultsSub").textContent = ufill(U().flightSubBase, {n:PROVIDERS_BY_KIND.flight.length}) + (nearbyOn ? U().flightSubNearby : "") + (directOn ? U().flightSubDirect : "");
      items = pool.filter(function(x){ return !dest || x.data.to.indexOf(dest)>-1 || dest.indexOf(x.data.to)>-1; })
        .filter(function(x){ return !directOn || x.data.stops.indexOf("مباشرة")===0; })
        .filter(function(x){ return x.disp <= maxP; });
      items.sort(function(a,b){ return sort==="rating" ? b.data.rating-a.data.rating : sort==="duration" ? a.data.dur-b.data.dur : a.disp-b.disp; });
      if(items.length) baseCheapest = items[0].disp;
      html = items.map(function(x){ return flightCard(x.data, x.idx); }).join("");
    } else if(currentType==="hotel"){
      $("resultsTitle").textContent = dest ? ufill(U().hotelsIn, {dest:dispCity(dest)}) : U().bestHotels;
      $("resultsSub").textContent = ufill(U().hotelSub, {np:PROVIDERS_BY_KIND.hotel.length, ns:nights(), nightWord:(nights()===1 ? U().nightOne : U().nightMany)});
      items = HOTELS.map(function(h,i){ return {data:h, idx:i, disp: cheapest(h.price, seedFor("hotel", i), "hotel").price}; })
        .filter(function(x){ return !dest || (place ? canonCityOf(x.data.city)===dest : (x.data.city.indexOf(dest)>-1 || dest.indexOf(x.data.city)>-1)); })
        .filter(function(x){ return x.disp <= maxP; });
      items.sort(function(a,b){ return sort==="rating" ? b.data.rating-a.data.rating : a.disp-b.disp; });
      html = items.map(function(x){ return hotelCard(x.data, x.idx); }).join("");
    } else {
      $("resultsTitle").textContent = dest ? ufill(U().tripsTo, {dest:dispCity(dest)}) : U().bestTrips;
      $("resultsSub").textContent = ufill(U().tripSub, {n:PROVIDERS_BY_KIND.trip.length});
      items = TRIPS.map(function(t,i){ return {data:t, idx:i, disp: cheapest(t.price, seedFor("trip", i), "trip").price}; })
        .filter(function(x){ return !dest || (place ? canonCityOf(x.data.city)===dest : (x.data.city.indexOf(dest)>-1 || dest.indexOf(x.data.city)>-1)); })
        .filter(function(x){ return x.disp <= maxP; });
      items.sort(function(a,b){ return sort==="rating" ? b.data.rating-a.data.rating : sort==="duration" ? a.data.dur-b.data.dur : a.disp-b.disp; });
      html = items.map(function(x){ return tripCard(x.data, x.idx); }).join("");
    }

    renderFlex(baseCheapest);
    updateResCrumbs(place, dest);
    if(!html && place){
      $("resultCount").textContent = ufill(U().liveCardFor, {place:dispPlace(place)});
      $("resultsList").innerHTML = placeCardHTML(place);
    } else if(!html && dest && /[a-zA-Z]/.test(dest)){
      $("resultCount").textContent = U().liveCard;
      $("resultsList").innerHTML = placeCardHTML({ar:dest, en:dest, country:"", cont:"", iata:""});
    } else {
      $("resultCount").textContent = items.length + " " + (items.length===1 ? U().offersOne : U().offersMany);
      $("resultsList").innerHTML = html || '<div class="empty">' + U().emptyResults + '</div>';
    }
    bindCardButtons();
    if(scroll) $("results").scrollIntoView({behavior:"smooth"});
  }

  /* ---------- modal ---------- */
  var modalCheapestUrl = "";
  function openModal(title, sub, rows, base, seed, unit, unitLabel, kind, link){
    $("modalTitle").textContent = title;
    $("modalSub").textContent = sub;
    $("modalRows").innerHTML = rows.map(function(r){ return '<div class="sum-row"><span>'+r[0]+'</span><b>'+r[1]+'</b></div>'; }).join("");
    $("modalProvs").innerHTML = provRowsHTML(base, seed, unit, kind, link);
    var ch = cheapest(base, seed, kind);
    modalCheapestUrl = link || "";
    $("modalTotal").textContent = fmtStay(ch.price, unit) + (unitLabel ? " " + unitLabel : "");
    $("modalBack").classList.add("open");
    bindPicks($("modalProvs"));
  }
  function closeModal(){ $("modalBack").classList.remove("open"); }
  $("modalClose").addEventListener("click", closeModal);
  $("modalOk").addEventListener("click", function(){ closeModal(); if(modalCheapestUrl) window.open(modalCheapestUrl, "_blank", "noopener"); showToast(U().toastModalOk); });
  $("modalBack").addEventListener("click", function(e){ if(e.target===this) closeModal(); });

  function bindPicks(scope){
    scope.querySelectorAll("[data-pick]").forEach(function(b){
      b.addEventListener("click", function(){ showToast(U().toastPick); });
    });
  }

  function bindCardButtons(){
    document.querySelectorAll("[data-fav]").forEach(function(btn){
      btn.addEventListener("click", function(){
        var k = btn.getAttribute("data-fav");
        favorites[k] = !favorites[k];
        document.querySelectorAll('[data-fav="'+k+'"]').forEach(function(x){ x.classList.toggle("on", !!favorites[k]); });
        showToast(favorites[k] ? U().toastFavAdd : U().toastFavRemove);
      });
    });
    document.querySelectorAll("[data-compare]").forEach(function(btn){
      btn.addEventListener("click", function(){
        var el = $(btn.getAttribute("data-compare"));
        var open = el.classList.toggle("open");
        btn.textContent = open ? U().hideCompare : U().showCompare;
      });
    });
    bindPicks($("resultsList"));
  }


  /* ---------- type switching ---------- */
  function setType(t){
    currentType = t;
    document.querySelectorAll("[data-navtab]").forEach(function(b){ b.setAttribute("aria-selected", b.getAttribute("data-navtab")===t ? "true" : "false"); });
    var isFlight = t==="flight", isHotel = t==="hotel";
    $("fromField").style.display = isHotel ? "none" : "";
    $("cabinField").style.display = isFlight ? "" : "none";
    $("tripTypeSeg").style.display = isFlight ? "" : "none";
    $("travelClass").style.display = isFlight ? "" : "none";
    $("destLabel").textContent = isHotel ? U().labelDestHotel : (t==="trip" ? U().labelDestTrip : U().labelDestTo);
    $("dateGoLabel").textContent = isHotel ? U().labelDateHotel : U().labelDateGo;
    $("returnField").style.display = (tripType==="oneway" && isFlight) ? "none" : "";
    runSearch(false);
  }
  document.querySelectorAll("[data-navtab]").forEach(function(b){
    b.addEventListener("click", function(){
      setType(b.getAttribute("data-navtab"));
      $("top").scrollIntoView({behavior:"smooth"});
    });
  });

  /* trip type segmented */
  document.querySelectorAll("#tripTypeSeg button").forEach(function(b){
    b.addEventListener("click", function(){
      document.querySelectorAll("#tripTypeSeg button").forEach(function(x){ x.setAttribute("aria-pressed","false"); });
      b.setAttribute("aria-pressed","true");
      tripType = b.getAttribute("data-tt");
      $("returnField").style.display = (tripType==="oneway" && currentType==="flight") ? "none" : "";
      runSearch(false);
    });
  });

  /* hint chips */
  function chip(id, fn){
    $(id).addEventListener("click", function(){
      var on = this.getAttribute("aria-pressed")!=="true";
      this.setAttribute("aria-pressed", on ? "true" : "false");
      fn(on); runSearch(false);
    });
  }
  chip("flexChip", function(on){ flexOn = on; });
  chip("nearbyChip", function(on){ nearbyOn = on; if(on) showToast(U().toastNearby); });
  chip("directChip", function(on){ directOn = on; });

  $("swapBtn").addEventListener("click", function(){
    var a = $("fromInput").value; $("fromInput").value = $("destInput").value; $("destInput").value = a;
  });
  $("searchForm").addEventListener("submit", function(e){ e.preventDefault(); runSearch(true); });
  $("sortBy").addEventListener("change", function(){ runSearch(false); });
  $("maxPrice").addEventListener("input", function(){
    var v = parseInt(this.value,10);
    $("maxPriceLabel").textContent = v>=250000 ? U().maxAll : ufill(U().maxUpTo, {amt:fmt(v)});
    runSearch(false);
  });
  $("currency").addEventListener("change", function(){
    currency = this.value;
    document.querySelectorAll("[data-price]").forEach(function(el){ el.textContent = fmt(parseInt(el.getAttribute("data-price"),10)); });
    document.querySelectorAll("[data-price-old]").forEach(function(el){ el.textContent = fmt(parseInt(el.getAttribute("data-price-old"),10)); });
    var v = parseInt($("maxPrice").value,10);
    $("maxPriceLabel").textContent = v>=250000 ? U().maxAll : ufill(U().maxUpTo, {amt:fmt(v)});
    renderDeals(); renderDests(); renderBudget(); renderTop10(); runSearch(false);
  });

  /* رابط «فندق الأسبوع» (دبي) ديناميكي: يُبنى بنفس صيغة hotelURL — الوجهة + تاريخا الدخول والخروج + عدد المسافرين الحاليون، ويُحدَّث عند كل تغيير */
  function syncWeekHotelLink(){
    var a = $("weekHotelLink");
    if(a) a.href = hotelURL("دبي", "sf_week");
  }
  syncWeekHotelLink();
  ["dateGo","dateBack","travelers"].forEach(function(id){
    $(id).addEventListener("change", syncWeekHotelLink);
  });

  var toastTimer;
  function showToast(msg){
    var t = $("toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(function(){ t.classList.remove("show"); }, 2800);
  }

  /* ---------- place card & breadcrumbs ---------- */
  function hotellookURL(enName, sub){
    return hotelSearchURL(enName, sub);
  }
  function placeCardHTML(p){
    var L = U();
    var dName = dispPlace(p);
    var dCountry = (curLang()==="ar") ? p.country : (p.countryEn || dispCountry(p.country));
    var path = p.cont ? '<nav class="crumbs" style="margin:0 0 4px"><span>'+L.crumbHome+'</span><span class="sep">←</span><span>'+dispCont(p.cont)+'</span><span class="sep">←</span><span>'+dCountry+'</span><span class="sep">←</span><span class="cur">'+dName+'</span></nav>' : "";
    var head = (curLang()==="ar") ? p.ar+' <span class="en-name" dir="ltr">'+p.en+'</span>' : p.en+' <span class="en-name" dir="rtl">'+p.ar+'</span>';
    /* قاعدة «لا نهاية مسدودة»: بوّابة جوية للمدينة بلا مطار + بناء المراسلة عبر المحور للانطلاق الإقليمي */
    var fromRaw = cleanCity($("fromInput").value) || "باريس";
    var gw = gatewayOf(p.ar);
    var hub = hubOf(fromRaw);
    var avia = aviaURL(fromRaw, p.ar, "sf_guide");
    var notes = "";
    if(gw) notes += '<p class="gw-note" style="margin:10px 0 0;font-size:.92em;line-height:1.7">'+ufill(L.gwNote, {city:dName, hub:dispCity(gw.city), code:gw.code})+'</p>';
    if(hub && avia) notes += '<p class="gw-note" style="margin:6px 0 0;font-size:.92em;line-height:1.7">'+ufill(L.hubNote, {from:dispCity(fromRaw), hub:dispCity(hub)})+'</p>';
    var legs = "";
    if(hub && avia){
      var leg1 = aviaURL(fromRaw, hub, "sf_guide"), leg2 = aviaURL(hub, p.ar, "sf_guide");
      if(leg1 && leg2) legs = '<div class="actions" style="margin-top:8px"><a class="go-fly" href="'+leg1+'" target="_blank" rel="sponsored noopener">'+dispCity(fromRaw)+' ← '+dispCity(hub)+'</a><a class="go-fly" href="'+leg2+'" target="_blank" rel="sponsored noopener">'+dispCity(hub)+' ← '+dName+'</a></div>';
    }
    return '<div class="place-card">' + path +
      '<h3>'+head+'</h3>' +
      '<p>'+ufill(L.placeCardText, {city:dName})+'</p>' +
      '<div class="actions">' +
      '<a class="go-live" href="'+hotellookURL(p.en, "sf_guide")+'" target="_blank" rel="sponsored noopener">'+ufill(L.liveHotelsBtn, {city:dName})+'</a>' +
      (avia ? '<a class="go-fly" href="'+avia+'" target="_blank" rel="sponsored noopener">'+ufill(L.flightsToBtn, {city:dName})+'</a>' : '<span class="go-fly-off">'+ufill(L.noAirport, {city:dName})+'</span>') +
      (p.cont ? '<a class="go-dir" href="#world" data-place-dir="'+p.ar+'">'+ufill(L.placeInDir, {city:dName})+'</a>' : "") +
      '</div>' + notes + legs + '</div>';
  }
  function updateResCrumbs(place, dest){
    var el = $("resCrumbs"); if(!el) return;
    if(place){
      el.innerHTML = '<button type="button" data-crumb="home">'+U().crumbHome+'</button><span class="sep">←</span>' +
        '<button type="button" data-crumb="cont" data-v="'+place.cont+'">'+dispCont(place.cont)+'</button><span class="sep">←</span>' +
        '<button type="button" data-crumb="country" data-v="'+place.ar+'">'+(curLang()==="ar" ? place.country : (place.countryEn || dispCountry(place.country)))+'</button><span class="sep">←</span>' +
        '<span class="cur">'+dispPlace(place)+'</span>';
    } else {
      el.innerHTML = '<button type="button" data-crumb="home">'+U().crumbHome+'</button><span class="sep">←</span><span class="cur">'+U().crumbSearch+(dest ? ': '+dispCity(dest) : '')+'</span>';
    }
  }

  /* ---------- world directory ---------- */
  var dirBuilt = {}, HOTELS_BY_COUNTRY = {};
  function countryHotelsCount(countryAr){
    if(HOTELS_BY_COUNTRY._done !== 1){
      HOTELS_BY_COUNTRY = {};
      HOTELS.forEach(function(h){
        var p = hotelPlace(h);
        if(p) HOTELS_BY_COUNTRY[p.country] = (HOTELS_BY_COUNTRY[p.country]||0) + 1;
      });
      HOTELS_BY_COUNTRY._done = 1;
    }
    return HOTELS_BY_COUNTRY[countryAr] || 0;
  }
  function sortedCities(co){
    var arr = co[3].split(",").map(function(tok){ var p = tok.split("|"); return {ar:p[0], en:p[1]}; });
    var cap = arr.shift();
    arr.sort(function(a,b){ return a.ar.localeCompare(b.ar, "ar"); });
    return [cap].concat(arr);
  }
  function chipHTML(place, cap){
    if(curLang()==="ar") return '<button type="button" class="city-chip'+(cap?' cap':'')+'" data-place-go="'+place.ar+'">'+place.ar+' <small dir="ltr">'+place.en+'</small></button>';
    return '<button type="button" class="city-chip'+(cap?' cap':'')+'" data-place-go="'+place.ar+'">'+place.en+' <small dir="rtl">'+place.ar+'</small></button>';
  }
  function buildCountryBody(bodyEl, contName, co){
    var cities = sortedCities(co);
    bodyEl.innerHTML = '<div class="city-chips">' + cities.map(function(c, i){
      return chipHTML({ar:c.ar, en:c.en}, i===0);
    }).join("") + '</div>';
  }
  function renderDirectory(){
    if(typeof WORLD === "undefined") return;
    var L = U();
    var totalCountries = 0;
    $("dirStats").innerHTML =
      '<div class="dir-stat"><b>'+WORLD.reduce(function(a,c){ return a + c[1].length; }, 0)+'</b><span>'+L.dirStatCountries+'</span></div>' +
      '<div class="dir-stat"><b>'+PLACES.length.toLocaleString("fr-FR").replace(/,/g," ")+'</b><span>'+L.dirStatCities+'</span></div>' +
      '<div class="dir-stat"><b>'+HOTELS.length+'</b><span>'+L.dirStatHotels+'</span></div>' +
      '<div class="dir-stat"><b>6</b><span>'+L.dirStatConts+'</span></div>';
    $("dirCrumbs").innerHTML = '<span class="cur">'+L.crumbHome+'</span><span class="sep">←</span><span>'+L.dirGuideTitle+'</span>' + WORLD.map(function(c){ return '<span class="sep">·</span><button type="button" data-crumb="cont" data-v="'+c[0]+'">'+dispCont(c[0])+'</button>'; }).join("");
    $("contNav").innerHTML = WORLD.map(function(c, i){ return '<button type="button" data-cont-jump="'+i+'">'+dispCont(c[0])+' ('+c[1].length+' '+L.countriesWord+')</button>'; }).join("");
    $("dirTree").innerHTML = WORLD.map(function(cont, ci){
      var countries = cont[1].slice().sort(function(a,b){ return a[0].localeCompare(b[0], "ar"); });
      return '<div class="cont-block" id="cont-'+ci+'"><div class="cont-title"><h3>'+dispCont(cont[0])+'</h3><span>'+ufill(L.contCountries, {n:cont[1].length})+'</span></div>' +
        countries.map(function(co){
          var nCities = co[3].split(",").length;
          var nHotels = countryHotelsCount(co[0]);
          totalCountries++;
          var cMain = (curLang()==="ar") ? co[0] : co[1], cSub = (curLang()==="ar") ? co[1] : co[0];
          return '<div class="country" data-cont="'+cont[0]+'" data-country="'+co[0]+'">' +
            '<button type="button" class="country-head" data-country-head="'+co[0]+'"><span>'+cMain+'</span><span class="en" dir="'+(curLang()==="ar" ? "ltr" : "rtl")+'">'+cSub+'</span>' +
            '<span class="cnt"><span class="n-badge">'+ufill(L.placesBadge, {n:nCities})+'</span>' + (nHotels ? '<span class="h-badge">'+ufill(L.hotelsBadge, {n:nHotels})+'</span>' : '') + '<span class="chev">▾</span></span></button>' +
            '<div class="country-body" data-body="'+co[0]+'"></div></div>';
        }).join("") + '</div>';
    }).join("");
    document.querySelectorAll("[data-country-head]").forEach(function(btn){
      btn.addEventListener("click", function(){
        var box = btn.closest(".country");
        var open = box.classList.toggle("open");
        if(open && !dirBuilt[btn.getAttribute("data-country-head")]){
          dirBuilt[btn.getAttribute("data-country-head")] = 1;
          var co = findCountry(btn.getAttribute("data-country-head"));
          if(co) buildCountryBody(box.querySelector(".country-body"), box.getAttribute("data-cont"), co);
        }
      });
    });
    document.querySelectorAll("[data-cont-jump]").forEach(function(b){
      b.addEventListener("click", function(){
        var t = $("cont-" + b.getAttribute("data-cont-jump"));
        if(t) t.scrollIntoView({behavior:"smooth"});
      });
    });
  }
  function findCountry(ar){
    for(var c=0;c<WORLD.length;c++) for(var k=0;k<WORLD[c][1].length;k++) if(WORLD[c][1][k][0]===ar) return WORLD[c][1][k];
    return null;
  }
  function findContOf(countryAr){
    for(var c=0;c<WORLD.length;c++) for(var k=0;k<WORLD[c][1].length;k++) if(WORLD[c][1][k][0]===countryAr) return WORLD[c][0];
    return "";
  }
  function openCountryInDir(countryAr){
    var box = document.querySelector('.country[data-country="'+countryAr+'"]');
    if(!box) return null;
    if(!box.classList.contains("open")){
      box.classList.add("open");
      if(!dirBuilt[countryAr]){
        dirBuilt[countryAr] = 1;
        var co = findCountry(countryAr);
        if(co) buildCountryBody(box.querySelector(".country-body"), box.getAttribute("data-cont"), co);
      }
    }
    return box;
  }
  function gotoPlaceInDir(ar, countryAr){
    var p = placeOfCity(ar, countryAr); if(!p) return;
    var filter = $("dirFilter");
    if(filter && filter.value){ filter.value = ""; applyDirFilter(""); }
    $("world").scrollIntoView({behavior:"smooth"});
    setTimeout(function(){
      var box = openCountryInDir(p.country);
      if(!box) return;
      var chip = box.querySelector('[data-place-go="'+p.ar+'"]');
      if(chip){
        chip.scrollIntoView({behavior:"smooth", block:"center"});
        chip.classList.add("flash");
        setTimeout(function(){ chip.classList.remove("flash"); }, 2400);
      }
    }, 450);
  }
  function markTxt(text, q){
    var i = text.toLowerCase().indexOf(q);
    if(i<0) return text;
    return text.slice(0,i) + "<mark>" + text.slice(i, i+q.length) + "</mark>" + text.slice(i+q.length);
  }
  function applyDirFilter(qRaw){
    var q = (qRaw||"").trim().toLowerCase();
    /* نفس تطبيع بحث الوجهة: الاسم البديل (مكه، umrah، وادي سوف…) يُحلّ لمدينته القانونية أولاً */
    var aliasCanon = CITY_ALIASES[q] || null;
    var tree = $("dirTree"), empty = $("dirEmpty");
    if(!q){
      document.querySelectorAll(".cont-block").forEach(function(b){ b.style.display = ""; });
      document.querySelectorAll(".country").forEach(function(b){ b.style.display = ""; });
      empty.style.display = "none";
      var res = $("dirResults"); if(res) res.remove();
      return;
    }
    var res = $("dirResults");
    if(!res){ res = document.createElement("div"); res.id = "dirResults"; tree.parentNode.insertBefore(res, tree); }
    var html = "", any = false;
    WORLD.forEach(function(cont){
      cont[1].forEach(function(co){
        var countryHit = co[0].toLowerCase().indexOf(q)>-1 || co[1].toLowerCase().indexOf(q)>-1;
        var cities = sortedCities(co).filter(function(c){ return countryHit || (aliasCanon && c.ar === aliasCanon) || c.ar.toLowerCase().indexOf(q)>-1 || c.en.toLowerCase().indexOf(q)>-1; });
        if(!countryHit && !cities.length) return;
        any = true;
        var fMain = (curLang()==="ar") ? markTxt(co[0], q) : markTxt(co[1], q), fSub = (curLang()==="ar") ? markTxt(co[1], q) : markTxt(co[0], q);
        html += '<div class="country open" style="border-color:var(--blue)"><div class="country-head" style="cursor:default"><span>'+fMain+'</span><span class="en" dir="'+(curLang()==="ar" ? "ltr" : "rtl")+'">'+fSub+'</span><span class="cnt"><span class="n-badge">'+dispCont(cont[0])+'</span></span></div>' +
          '<div class="country-body" style="display:block"><div class="city-chips">' +
          cities.map(function(c, i){ return (curLang()==="ar")
            ? '<button type="button" class="city-chip'+(countryHit && i===0 ? ' cap' : '')+'" data-place-go="'+c.ar+'">'+markTxt(c.ar, q)+' <small dir="ltr">'+markTxt(c.en, q)+'</small></button>'
            : '<button type="button" class="city-chip'+(countryHit && i===0 ? ' cap' : '')+'" data-place-go="'+c.ar+'">'+markTxt(c.en, q)+' <small dir="rtl">'+markTxt(c.ar, q)+'</small></button>'; }).join("") +
          '</div></div></div>';
      });
    });
    res.innerHTML = html;
    document.querySelectorAll(".cont-block").forEach(function(b){ b.style.display = "none"; });
    empty.style.display = any ? "none" : "block";
  }
  document.addEventListener("click", function(e){
    var go = e.target.closest("[data-place-go]");
    if(go){
      var ar = go.getAttribute("data-place-go");
      $("destInput").value = ar;
      setType("hotel");
      runSearch(true);
      return;
    }
    var dir = e.target.closest("[data-place-dir]");
    if(dir){ gotoPlaceInDir(dir.getAttribute("data-place-dir"), dir.getAttribute("data-place-country") || ""); return; }
    var crumb = e.target.closest("[data-crumb]");
    if(crumb){
      var kind = crumb.getAttribute("data-crumb");
      if(kind === "home"){ $("top").scrollIntoView({behavior:"smooth"}); }
      else if(kind === "cont"){
        var name = crumb.getAttribute("data-v");
        $("world").scrollIntoView({behavior:"smooth"});
        setTimeout(function(){
          for(var i=0;i<WORLD.length;i++) if(WORLD[i][0]===name){ var t = $("cont-"+i); if(t) t.scrollIntoView({behavior:"smooth"}); }
        }, 350);
      }
      else if(kind === "country"){ gotoPlaceInDir(crumb.getAttribute("data-v")); }
    }
  });

  /* init */
  document.querySelectorAll("[data-price]").forEach(function(el){ el.textContent = fmt(parseInt(el.getAttribute("data-price"),10)); });
  document.querySelectorAll("[data-price-old]").forEach(function(el){ el.textContent = fmt(parseInt(el.getAttribute("data-price-old"),10)); });
  renderDeals(); renderDests(); renderBudget(); renderTop10();
  renderDirectory();
  $("dirFilter").addEventListener("input", function(){ applyDirFilter(this.value); });
  (function buildDatalist(){
    var dl = $("cities"); if(!dl || !PLACES.length) return;
    var seen = {}, opts = [];
    PLACES.forEach(function(p){ if(!seen[p.ar]){ seen[p.ar]=1; opts.push('<option value="'+p.ar+'"></option>'); } });
    dl.innerHTML = opts.join("");
  })();
  /* ================= وكيل التواصل الذكي — Safarna Smart Contact Agent =================
     كل ردّ يُحسب محلياً وفوراً (بلا أي طلب شبكة) من بيانات الموقع نفسها
     (HOTELS / DESTS / TRIPS / FLIGHTS / WORLD) وبنفس دوال المقارنة التي ترسم البطاقات
     (cheapest / priciest) وبنفس روابط الشريك (hotelURL / aviaURL / hotellookURL) —
     فلا يستطيع الوكيل اختراع سعر أبداً. فهم الكيانات يستعمل AGENT_ALIASES (= ALIASES
     نفسها) و canonCityOf و resolvePlace الموجودة. حاجز ملزم: أي طلب لرقم هاتف يُرفض
     دائماً، والبدائل الوحيدة هي هذه المحادثة + X ‏@EgyptAhme + البريد الرسمي. */
  var AG_LANG = "ar";
  var AG_TRANSCRIPT = [];
  var AG_GREETED = false;
  var AG_INBOX_KEY = "safarnaInboxV1";
  var AG_CITIES = [];
  var AG_CITY_NORMS = {};
  var AG_HOTEL_TOKENS = {};

  
  function agS(lang){ return AG_STR[lang] || AG_STR.ar; }
  function agFill(tpl, map){ var s = tpl; for(var k in map) s = s.split("{" + k + "}").join(map[k]); return s; }
  function agEscHtml(s){ return (s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function agNow(){ try { return new Date().toLocaleTimeString([], {hour: "2-digit", minute: "2-digit"}); } catch(e){ var d = new Date(); return d.getHours() + ":" + ("0" + d.getMinutes()).slice(-2); } }
  function agNorm(s){
    return (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f\u0654\u0655]/g, "")
      .replace(/[\u064B-\u0652\u0670]/g, "")
      .replace(/[إأآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي")
      .replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/ـ/g, "")
      .replace(/([^\s])\1{2,}/g, "$1")
      .replace(/\s+/g, " ").trim();
  }
  function agDetectLang(msg){
    if(!/[a-zA-Z\u0400-\u04FF\u0600-\u06FF]/.test(msg)) return "ar";
    if(/[\u0600-\u06FF]/.test(msg)) return "ar";
    if(/[\u0400-\u04FF]/.test(msg)) return "ru";
    if(/(hola|buenos|buenas|gracias|quiero|necesito|busco|precio|precios|reserva|reservar|vuelo|vuelos|hoteles|habitaciones|billetes|barato|baratos|más barato|mas barato|caro|cuánto|cuanto|cuesta|cuál|cual|cómo|como|dónde|donde|cuándo|cuando|por qué|porque|número|numero|teléfono|telefono|propietario|dueño|descuento|cupón|cupon|garantía|garantia|garantizado|problema|queja|reembolso|estafa|habitación|habitacion|aeropuerto|viaje|ciudad|oferta|iniciativa|sorteo|gratis|por favor|días|dias|huéspedes|huespedes|sitios|otros|otra|otro|qué|ofrecen|ofrece|pago|tarjeta|rechazado|rechazada|cobrado|cobraron|falló|ayuda)/i.test(msg)) return "es";
    if(/(bonjour|salut|merci|comment|acheter|avion|billet|vous|avez|besoin|faut|quels|je cherche|je veux|je voudrais|donnez|donne-moi|numéro|téléphone|propriétaire|prix|garanti|garantie|fournisseur|aéroport|ville|quel|quelle|hôtel|réserver|réservation|moins cher|chambre|proposez|où|annuler|problème|erreur|plainte|pourquoi|différence|réduction|code promo|voyage|destinations|quelles|arnaque|escroquerie|remboursement|rembourser|débité|débitée|échouée|échoué|refusé|refusée|demande|réclamation|colère|facturé|prélevé|\bvol\b|\bcher\b)/i.test(msg)) return "fr";
    return "en";
  }
  function agBoundedIndex(hay, needle){
    if(!needle) return -1;
    var i = hay.indexOf(needle);
    while(i > -1){
      var before = i === 0 ? "" : hay.charAt(i - 1), after = hay.charAt(i + needle.length) || "";
      if(!/[a-z0-9\u0400-\u04FF\u0621-\u064A\u066E-\u06D3]/.test(before) && !/[a-z0-9\u0400-\u04FF\u0621-\u064A\u066E-\u06D3]/.test(after)) return i;
      i = hay.indexOf(needle, i + 1);
    }
    return -1;
  }
  /* مطابقة بحدود كلمات دائماً (عربي ولاتيني) وحدّ أدنى 3 أحرف —
     حتى لا تلتصق أسماء أماكن قصيرة داخل كلمات شائعة («هو»، «تون» داخل «هيلتون») */
  function agIndexOfForm(hay, f){
    if(!f || f.length < 3) return -1;
    return agBoundedIndex(hay, f);
  }

  /* ---------- intent guards & topics (تُفحص بالترتيب — الحواجز أولاً) ---------- */
  var AG_PHONE_RE = /(رقم (الهاتف|الجوال|الموبايل|المحمول|التيليفون|التلفون|الواتساب|الواتس)|رقمي|رقمك|رقمه|رقمها|هاتف|جوال|موبايل|تيليفون|تلفون|واتساب|واتس|whats\s?app|phone|mobile|telephone|cellphone|(my|your|his|her|their|owner'?s?|hotel'?s?|personal|contact) number|téléphone|telephone|numero de telephone|numéro de téléphone|numero du proprietaire|numéro du propriétaire|ton numero|votre numero|teléfono|telefono|numero de telefono|número de teléfono|tu numero|su numero|numero del propietario|número del propietario|propietario|dueño|телефон|номер телефона|номер отеля|номер владельца|твой номер|ваш номер|свой номер)/i;
  var AG_INITIATIVE_RE = /(مبادره|سحب|قرعه|رحله مجانيه|الرحله المجانيه|بلاش|بالمجان|اربح|نربح (ال)?رحله|giveaway|free trip|prize draw|initiative|tirage|voyage gratuit|розыгрыш|бесплатн|iniciativa|sorteo|viaje gratis)/i;
  var AG_OFFER_RE = /(ماذا تقدم|ما تقدم|خدمتكم|خدماتكم|وش تقدم|شنو تقدم|ما هي خدمت|what do you (offer|provide)|your services|هل (استطيع|يمكنني|يمكن) (الحجز|احجز)|احجز هنا|book (here|with you)|can i book|que proposez|что вы предлагаете|что предлагаете|можно ли забронировать|забронировать у вас|qué ofrecen|que ofrecen|qué servicios|que servicios)/i;
  var AG_ABOUT_RE = /(من نحن|من انتم|من انتوما|شكون (نتوما|توما|انتم|انتوما|نتا|انت)|نتوما شكون|عرف (بنفسك|بنفسكم|عليك|بكم|بسفرنا|بالموقع)|عرفنا (بنفسك|عليك)|قدم (نفسك|نفسكم|سفرنا)|ما هي سفرنا|ماهي سفرنا|شنو (هي |هذا )?سفرنا|وش هي سفرنا|واش هي سفرنا|معلومات عن (سفرنا|الموقع|شركتكم|الشركه)|نبذه عن (سفرنا|الموقع|الشركه)|تعريف (ب)?(سفرنا|الموقع)|who are (you|u)\b|who is safarna|what is safarna|about (us\b|safarna|your (site|company|platform|service))|tell (me|us) about (you\b|safarna|your (site|company|platform|service))|introduce yourself|qui (etes|êtes)[ -]vous|qui est safarna|c.?est quoi safarna|presentez[ -]vous|présentez[ -]vous|a propos de (vous|safarna)|à propos de (vous|safarna)|quienes (son|sois)|quiénes (son|sois)|quien es safarna|que es safarna|qué es safarna|acerca de (safarna|ustedes|vosotros)|sobre safarna|presentense|preséntense|кто (вы|ты|такие)|что такое (safarna|сафарна)|расскажите о (себе|вас|компании)|представьтесь|о (вашей компании|вашем сайте))/i;
  var AG_HOWTO_RE = /(كيف (احجز|الحجز)|كيفاش (نحجز|الحجز)|طريقه الحجز|خطوات الحجز|حاب نحجز|نحب نحجز|بغيت نحجز|how (do|can) i book|how to book|comment (réserver|reserver|je réserve|acheter)|как забронировать|как купить|cómo reservo|como reservo|cómo reservar|como reservar|cómo se reserva|como se reserva|cómo compro|como compro|cómo comprar|como comprar)/i;
  var AG_FLIGHT_RE = /(طائره|طياره|طايره|طيران|رحله|تذكره|تذاكر|flight|flights|vol|avion|рейс|билет|авиа|vuelo|vuelos|billete|billetes|avión|avion)/i;
  var AG_HOTEL_RE = /(فندق|فنادق|اقامه|hotel|hôtel|отель|гостиниц|chambre|hoteles|habitación|habitacion|alojamiento)/i;
  var AG_DIFF_RE = /(فرق|فارق|difference|différence|разниц|diferencia)/i;
  var AG_DISCOUNT_RE = /(خصم|تخفيض|كوبون|كود|discount|promo|coupon|réduction|code promo|скидк|промокод|descuento|cupón|cupon|código promocional|% ?off|percent off|remise|reduction|نقص لي|نقصلي|رخص لي|ثمن خاص|سعر خاص|اسعار خاصه)/i;
  var AG_TRIP_RE = /(رحله منظمه|باقه|باكج|package|organized|forfait|пакет|paquete|viaje organizado)/i;
  var AG_GUARANTEE_RE = /(مضمون|نهائي|سعر ثابت|اكيد|garanti|garantie|final price|guaranteed|fixed price|prix final|prix garanti|гарант|окончательн|фиксирован|точная цена|garantizado|garantía|precio final|precio fijo)/i;
  var AG_BOOK_RE = /(احجز|حجز|نحجز|book|booking|reserve|réserver|réservation|забронир|бронь|reservar|reserva)/i;
  var AG_WHYPRICE_RE = /(لماذا|علاش (السعر|الاسعار|تختلف|غالي)|غالي|ارخص من|أرخص من|why|expensive|cheaper than|cher\b|pourquoi|почему|дорого|дешевле|por qué|por que|más caro|mas caro|caro)/i;
  var AG_PROBLEM_RE = /(مشكل|لا يعمل|ما يخدمش|خطأ|شكوى|problem|not working|error|complaint|problème|erreur|plainte|проблем|не работает|ошибк|жалоб|problema|no funciona|queja|reclamo|رقم الحجز|رقم حجزي|booking reference|reference number|référence de réservation|referencia de reserva|номер бронирования|номер брони)/i;
  var AG_CRISIS_RE = /(زعفان|غاضب|غضب|نصب|احتيال|محتال|سرقتوني|سرقة|خصم مزدوج|دفعت مرتين|اتخصم مرتين|استرداد|استرجاع|رد فلوسي|فشل الحجز|ما تمش الحجز|ما كملش الحجز|تغير السعر|السعر تغير|سعر مختلف|رفض الدفع|بطاقتي مرفوضة|الدفع مرفوض|تاريخ غلط|اخترت مدينة غلط|مدينة غلط|angry|furious|scam|fraud|cheated|double charge|charged twice|refund|booking failed|failed booking|price changed|different price|payment declined|card declined|wrong dates|wrong city|en colère|arnaque|escroquerie|remboursement|double débit|débitée deux fois|réservation échouée|prix a changé|paiement refusé|carte refusée|mauvaises dates|возмущ|мошенни|обманули|двойное списание|списали дважды|возврат|бронирование не удалось|цена изменилась|оплата отклонена|карта отклонена|не те даты|enfadado|enojado|estafa|fraude|engaño|cargo doble|cobrado dos veces|reembolso|devolución|reserva fallida|falló la reserva|el precio cambió|precio cambiado|pago rechazado|tarjeta rechazada|fechas equivocadas|ciudad equivocada|نصاب|سرقتو|سرقوا|الحجز فشل|فشل الدفع|خصموا|زوج مرات|السعر تبدل|تبدل السعر|ترفضت|انرفضت|التاريخ الغلط|غلطت في التاريخ|مدينه اخري|مدينة أخرى|غلطت في المدينة|نسترجع|استرجع فلوسي|نرجع دراهمي|الغيت رحلتي|لغيت رحلتي|card was declined|card got declined|charged me twice|double charged|booked the wrong|want my money back|debite deux fois|double debit|carte refusee|refusee au paiement|paiement refuse|reservation echouee|prix a change|mauvaise ville|cobraron dos veces|cobraron 2 veces|cargo duplicado|tarjeta fue rechazada|rechazada al pagar|списали|отклонили|не прошло|не прошла|подорожал|изменилась|не тот город|не та дата|верните деньги|a echoue|trompe de|me suis trompe|reserva fallo|راني زعفان|راني غضبان|راني مقلق|تعصبت|هذا ظلم|غير مقبول|ما يتقبلش|unacceptable|this is unacceptable|inacceptable|неприемлемо|inaceptable|es una verguenza|es una vergüenza)/i;
  var AG_CHEAP_RE = /(ارخص|أرخص|الارخص|الأرخص|افضل|أفضل|الافضل|الأفضل|cheapest|best|moins cher|meilleur|самый деш|дешев|лучш|más barato|mas barato|mejor)/i;
  var AG_GREET_RE = /^\s*(سلام|السلام|مرحب|اهلا|هلا|هاي|صباح|مساء|واش راك|صحيت|لاباس|كيف راك|hello|hi|hey|salut|bonjour|привет|здравствуй|hola|buenos días|buenas tardes|buenas)/i;
  var AG_THANKS_RE = /(شكرا|مشكور|thanks|thank you|merci|спасибо|gracias)/i;
  var AG_BYE_RE = /(مع السلامه|الى اللقاء|bye|goodbye|au revoir|пока|до свидания|adiós|adios|hasta luego)/i;
  var AG_DESTQ_RE = /(وجهات|الوجهات|destinations|quelles destinations|направления|اي مدن|ما هي المدن|куда можно|destinos|qué destinos|que destinos)/i;
  /* تدريب موسّع: كوبونات موثّقة فقط (من صفحات المزوّدين الرسمية، دُقّقت 2026-11-30) + مزوّدون + تأشيرات + احتياجات خاصة */
  var AG_COUPON_RE = /(كوبون|كود|coupon|promo code|codes? promo|\bcode\b|cup[oó]n|c[oó]digo|промокод|код)/i;
  
  var AG_COUPONS_EXPIRED = {"KAYAK26": "2026-07-31", "NINA26": "2026-03-31"};
  var AG_COUPON_NONE = ["Booking.com", "Skyscanner", "Kayak", "Aviasales", "Hotellook", "Travelpayouts", "Momondo"];
  var AG_PROVIDERS_RE = /(مزودين|المزودين|مزوديكم|مزودو|مزودوا|providers|booking providers|fournisseurs|proveedores|поставщики|поставщиков)/i;
  var AG_VISA_RE = /(تاشيره|تأشيره|فيزا|visa|visado|виз|besoin de visa)/i;
  var AG_SPECIAL_KIDS_RE = /(اطفال|أطفال|طفل|رضيع|children|kids|baby|enfants|bebe|niños|ninos|дет(и|ей|ям|ьми)|ребен|ребён)/i;
  var AG_SPECIAL_ACCESS_RE = /(كرسي متحرك|اعاقه|إعاقة|احتياجات خاصه|كبار السن|كبيره في السن|مسنين|wheelchair|disabled|accessib|elderly|fauteuil roulant|handicap|personnes agees|personnes âgées|silla de ruedas|discapacid|personas mayores|коляск|инвалид|пожил|доступн)/i;
  var AG_SPECIAL_GROUP_RE = /(مجموعه|مجموعة|group|groupe|grupo|групп|حجز جماعي)/i;
  /* جولة تدريب 2026-11-30 (إكمال تدريب الوكلاء الأربعة): إلغاء/تعديل · أمتعة · طرق دفع · متابعة بشرية/ثقة · غياب تأكيد الحجز · مدخل شراكات وكيل استكشاف المزوّدين (4) */
  var AG_CANCEL_RE = /(الغي حجزي|إلغاء الحجز|الغاء الحجز|نلغي الحجز|نحب نلغي|نبغي نلغي|تعديل الحجز|تغيير الحجز|نبدل التواريخ|نغير التواريخ|اغير حجزي|أغير الحجز|بدل الحجز|cancel (my|the|this)? ?(booking|reservation|flight|hotel)|booking cancellation|cancel my|modify my booking|change my booking|change (the|my) dates|annuler (ma|mon|mes|la|le)? ?(réservation|reservation|vol|billet)|annulation|modifier ma réservation|modifier mon|отменить (бронь|бронирование|заказ)|отмена бронирования|изменить бронирование|изменить даты|cancelar mi (reserva|vuelo)|cancelación|cancelacion|modificar mi reserva|cambiar mi reserva|cambiar las fechas)/i;
  var AG_BAGGAGE_RE = /(امتعه|أمتعه|امتعة|حقائب|حقيبه|حقيبة|شنط|شنطه|وزن الشنط|وزن الحقائب|كم كيلو|baggage|luggage|suitcase|checked bag|bagage|valise|franchise bagage|багаж|чемодан|ручная кладь|equipaje|maleta)/i;
  var AG_PAYMETHOD_RE = /(طرق الدفع|طريقه الدفع|كيف ادفع|كيفاش نخلص|كيف نخلص|وسائل الدفع|كيفاش الدفع|الدفع عند الوصول|الدفع في الفندق|نخلص كاش|ادفع كاش|payment method|methods of payment|how (do|can) i pay|pay at the (hotel|property)|pay in cash|cash payment|pay by card|moyens? de paiement|comment payer|payer en espèces|payer sur place|payer a l.?hotel|способ оплаты|способы оплаты|как оплатить|оплатить картой|оплата наличными|оплата в отеле|métodos de pago|metodos de pago|cómo pago|como pago|pagar en efectivo|pagar en el hotel|pago en el alojamiento)/i;
  var AG_HUMAN_RE = /(انسان حقيقي|إنسان|شخص حقيقي|بشري|موظف حقيقي|نكلم واحد|حد يرد|وكيل بشري|هل انتم حقيقيون|هل هذا الموقع موثوق|موقع موثوق|نثق فيكم|human|real person|real agent|speak to (a|some)|talk to (a|some)|customer service|legit|legitimate|trustworthy|can i trust|is this site real|être humain|personne réelle|parler à quelqu|un humain|site fiable|peut-on vous faire confiance|живой человек|живым человеком|настоящий человек|оператор|человек на связи|можно ли доверять|надежный сайт|надёжный|persona real|un humano|hablar con alguien|hablar con una persona|es confiable|es legítimo|es legitimo|sitio confiable|de confianza)/i;
  var AG_PARTNER_RE = /(شراكه|شراكة|نتعاون|تعاون معكم|تعاون مع سفرنا|نحن فندق|نحن وكاله|نحن وكالة|نمثل فندق|نمثل وكاله|نمثل وكالة|عندنا فندق|لدينا فندق|نعرض اقامه|نعرض إقامة|نقدم اقامه مجانيه|رعايه|رعاية|سبونسر|partnership|partner with|we are a hotel|we are an agency|we represent|we own a hotel|collaborat|sponsor|partenariat|nous sommes un h|nous sommes une agence|nous representons|nous représentons|партнёр|партнер|сотруднич|мы отель|мы агентство|мы представляем|colaboración|colaboracion|somos un hotel|somos una agencia|representamos|asociarnos|queremos colaborar|نتبرع|تبرع برحله|عرض ترويجي|ليالي مجانيه|نقدم ليالي|donate a trip|sponsor a trip|free nights|promotional offer|offre promotionnelle|nuits gratuites|nous voulons offrir|спонсор поездки|рекламное предложение|бесплатные ночи|oferta promocional|noches gratis|queremos donar|regalar un viaje)/i;
  var AG_NOCONFIRM_RE = /(ما وصلنيش|ما جانيش|ما وصلني|لم يصلني|ما جاني التأكيد|ما وصلني التأكيد|ما وصلنيش التأكيد|ما عنديش تأكيد|بلا تأكيد|no confirmation|no booking confirmation|didn.?t receive|did not receive|never received|haven.?t received|no email confirmation|missing confirmation|pas recu de confirmation|pas reçu de confirmation|aucune confirmation|pas de confirmation|confirmation non recue|не получил|не пришло|нет подтверждения|не получил подтверждение|подтверждение не пришло|no recibi|no recibí|no me llego|no me llegó|sin confirmacion|sin confirmación|no tengo confirmacion|no tengo confirmación|sin correo de confirmacion)/i;
  /* جولة تدريب مكثّفة 2 (2026-11-30): تأخير/إلغاء شركات الطيران · خطأ اسم المسافر · العملة · الضرائب والرسوم · أمان الدفع */
  var AG_DELAY_RE = /(تأخرت رحلتي|تأخرت الطائره|تأخرت الطائرة|رحلتي تأخرت|الطائره تأخرت|الطائرة تأخرت|فاتتني الرحله|فاتتني الطائرة|راحت عليا الطائره|ألغت الشركه رحلتي|الغت الشركة|تأخير الرحله|تأخير الطائره|تأخير الطائرة|flight delayed|flight was delayed|my flight is delayed|flight cancelled|flight canceled|airline cancelled|airline canceled|missed my flight|missed the flight|vol retardé|vol retarde|vol annulé|vol annule|j'ai raté mon vol|j'ai manque mon vol|vuelo retrasado|vuelo cancelado|perdí mi vuelo|perdi mi vuelo|рейс задержали|рейс задерживается|рейс отменили|отменили рейс|опоздал на рейс|пропустил рейс|está retrasado|esta retrasado|est retardé|est retarde|est annulé|est annule)/i;
  var AG_NAMEERR_RE = /(غلطت في الاسم|الاسم غلط|اسم غلط|خطأ في الاسم|خطا في الاسم|اسمي مكتوب غلط|اسم المسافر غلط|غلط في اسم|wrong name|name is wrong|misspelled name|name spelled wrong|name error|incorrect name|typo in (the|my) name|nom incorrect|erreur dans le nom|nom mal orthographié|faute dans le nom|nombre incorrect|error en el nombre|nombre mal escrito|ошибка в имени|имя написано неправильно|неправильное имя|опечатка в имени)/i;
  var AG_CURRENCY_RE = /(عمله|عملة|بالاورو|باليورو|بالدولار|تغيير العمله|لماذا الاسعار باليورو|علاش الاسعار بالدولار|currency|in euros|in dollars|change the currency|why (are )?(the )?prices in|charged in what|devise|en euros|en dollars|changer la devise|pourquoi les prix en|валюта|в евро|в долларах|сменить валюту|почему цены в|moneda|en dólares|en dolares|cambiar la moneda|por qué los precios en|por que los precios en)/i;
  var AG_TAX_RE = /(ضرائب|ضريبه|شامل الضرائب|السعر شامل|فيه رسوم|رسوم اضافيه|رسوم إضافية|taxes|tax included|are taxes included|hidden fees|service fee|booking fees|frais supplémentaires|frais supplementaires|taxes incluses|налоги|сборы|включены ли налоги|доплаты|impuestos|tasas|impuestos incluidos|cargos adicionales|hay cargos)/i;
  var AG_SAFE_RE = /(هل الدفع آمن|الدفع آمن|آمن ادفع|امن ان ادفع|الدفع عندكم امن|الدفع عندكم آمن|هل الدفع امن|الدفع امن|كيف احمي نفسي|احمي نفسي من|is it safe to pay|is it safe to book|safe to pay|payment safe|secure payment|paiement sécurisé|paiement securise|est-ce sûr de payer|est-ce sur de payer|payer en sécurité|безопасно ли платить|безопасно ли бронировать|безопасная оплата|оплата безопасна|es seguro pagar|es seguro reservar|pago seguro|pagar de forma segura)/i;
  var AG_BRAND_ALIASES = {"موبنبيك": "موفنبيك", "هيلتن": "هيلتون", "شيراطون": "شيراتون", "سوفيتال": "سوفيتيل", "نوفوتال": "نوفوتيل", "كمبنسكي": "كمبينسكي"};

  var AG_BRANDS = {"movenpick": "موفنبيك", "mövenpick": "موفنبيك", "ritz-carlton": "ريتز كارلتون", "ritz carlton": "ريتز كارلتون", "ritz": "ريتز", "four seasons": "فور سيزونز", "shangri-la": "شانغريلا", "shangrila": "شانغريلا", "hilton": "هيلتون", "marriott": "ماريوت", "radisson": "راديسون", "sofitel": "سوفيتيل", "novotel": "نوفوتيل", "ibis": "ايبيس", "sheraton": "شيراتون", "hyatt": "حياه", "park hyatt": "بارك حياه", "kempinski": "كمبينسكي", "jumeirah": "جميرا", "rixos": "ريكسوس", "intercontinental": "انتركونتيننتال", "fairmont": "فيرمونت", "mandarin oriental": "ماندارين اورينتال", "mandarin": "ماندارين", "waldorf": "والدورف", "armani": "ارماني", "danieli": "دانييلي", "negresco": "نيغريسكو", "mamounia": "مامونيا", "badira": "باديرا", "tivoli": "تيفولي", "yeatman": "ييتمان", "pestana": "بيستانا", "sacher": "زاخر", "raffles": "رافلز", "adlon": "ادلون", "amigo": "اميغو", "bristol": "بريستول", "copernicus": "كوبرنيكوس", "stary": "ستاري", "fontenay": "فونتيناي", "balmoral": "بالمورال", "caledonian": "كاليدونيان", "shelbourne": "شيلبورن", "merrion": "ميريون", "diplomat": "ديبلومات", "nimb": "نيمب", "kamp": "كامب", "thief": "ثيف", "borg": "بورغ", "canopy": "كانوبي", "mystique": "ميستيك", "canaves": "كانافيس", "electra": "الكترا", "makedonia": "ماكيدونيا", "amara": "امارا", "landmark": "لاندمارك", "anantara": "انانتارا", "mondrian": "موندريان", "espinas": "اسبيناس", "azadi": "ازادي", "babylon": "بابيلون", "gefinor": "جيفينور", "phoenicia": "فينيسيا", "millennium": "ميلينيوم", "akra": "اكرا", "swissotel": "سويس اوتيل", "edition": "اديشن", "steigenberger": "شتايغنبرغر", "wiltchers": "ويلتشرز", "bauraulac": "بور او لاك", "beaurivage": "بو ريفاج", "gotham": "غوثام", "edwardian": "ادوارديان", "conservatorium": "كونسرفاتوريوم", "fontainebleau": "فونتينبلو", "setai": "سيتاي", "beverly": "بيفرلي", "carlton": "كارلتون", "aurassi": "اوراسي", "el aurassi": "الاوراسي", "seybouse": "سيبوس", "mzab": "مزاب", "royal": "رويال", "iberostar": "إيبيروستار", "pullman": "بولمان", "corinthia": "كورنثيا", "hasdrubal": "هازدروبال", "sahrai": "سهراي", "cecil": "سيسيل", "cataract": "كاتاراكت", "belmond": "بيلموند", "fasano": "فاسانو", "rosewood": "روزوود", "alvear": "ألفيار", "singular": "سينغولار", "cordis": "كورديس", "crown": "كراون", "unique": "يونيك", "country club": "كانتري كلوب", "casa san agustin": "كاسا سان أوغستين", "casa san agustín": "كاسا سان أوغستين", "santa clara": "سانتا كلارا", "casa medina": "كاسا ميدينا", "miraflores park": "ميرافلوريس بارك", "copacabana palace": "كوباكابانا بالاس", "momi bay": "مومي باي"};
  var AG_BRAND_KEYS = Object.keys(AG_BRANDS).sort(function(a, b){ return b.length - a.length; });
  var AG_GENERIC_TOK = {"فندق": 1, "منتجع": 1, "فنادق": 1, "اجنحه": 1, "سبا": 1, "بالاس": 1, "غراند": 1, "هوتيل": 1, "سويت": 1, "بلازا": 1, "تاور": 1, "ريزيدانس": 1, "فيلا": 1, "قصر": 1, "الدولي": 1, "الكبير": 1, "الملكي": 1};
  var AG_GENERIC_LAT = {"hotel": 1, "hotels": 1, "resort": 1, "resorts": 1, "palace": 1, "grand": 1, "royal": 1, "plaza": 1, "tower": 1, "towers": 1, "suites": 1, "suite": 1, "villa": 1, "villas": 1, "beach": 1, "international": 1, "conference": 1, "center": 1, "centre": 1, "club": 1, "park": 1, "mall": 1, "casino": 1, "lodge": 1, "hostel": 1, "apartments": 1, "apartment": 1, "residence": 1, "residences": 1, "collection": 1, "the": 1, "and": 1, "del": 1, "les": 1, "des": 1, "von": 1, "und": 1, "das": 1, "dos": 1};

  function agHotelCore(nn){ return nn.replace(/^(فندق|منتجع|فنادق|اجنحه|فيلا|قصر|ريزيدانس)\s+/, ""); }
  function agBuildCities(){
    var seen = {};
    function add(canon){
      canon = canonCityOf(canon);
      if(!canon || seen[canon] || canon === "الكويت") return;
      seen[canon] = 1;
      var forms = [agNorm(canon)];
      if(CITY_EN[canon]) forms.push(agNorm(CITY_EN[canon]));
      /* تصادم ضمير: صيغة «انا» (قرية Ana Samoa) هي أيضاً ضمير المتكلم — لا تُستعمل كصيغة مدينة في المحادثة */
      forms = forms.filter(function(f){ return f !== "انا"; });
      AG_CITIES.push({canon: canon, forms: forms});
    }
    Object.keys(CITY_EN).forEach(add);
    DESTS.forEach(function(d){ add(d.name); });
    HOTELS.forEach(function(h){ add(h.city); });
    TRIPS.forEach(function(t){ add(t.city); });
    Object.keys(AGENT_ALIASES).forEach(function(k){ add(AGENT_ALIASES[k]); });
    var AG_EXTRA_FORMS = {"تونس": "تونس العاصمة", "مكة": "مكة المكرمة", "دباي": "دبي", "dubay": "دبي"};
    Object.keys(AG_EXTRA_FORMS).forEach(function(f){
      var canon = canonCityOf(AG_EXTRA_FORMS[f]);
      for(var ci = 0; ci < AG_CITIES.length; ci++) if(AG_CITIES[ci].canon === canon){ AG_CITIES[ci].forms.push(agNorm(f)); break; }
    });
    AG_CITIES.forEach(function(c){ c.forms.forEach(function(f){
      AG_CITY_NORMS[f] = 1;
      /* رموز أسماء المدن نفسها (مثل «الجزائر» داخل «الجزائر العاصمة») لا تُستعمل أبداً كرموز فنادق */
      f.split(" ").forEach(function(tok){ if(tok.length >= 3) AG_CITY_NORMS[tok] = 1; });
    }); });
  }
  function agBuildHotelTokens(){
    HOTELS.forEach(function(h, i){
      agHotelCore(agNorm(h.name)).split(" ").forEach(function(tok){
        if(tok.length >= 4 && !AG_GENERIC_TOK[tok] && !AG_GENERIC_LAT[tok] && !AG_CITY_NORMS[tok]){
          (AG_HOTEL_TOKENS[tok] = AG_HOTEL_TOKENS[tok] || []).push(i);
        }
      });
    });
  }
  var AG_RU_CITIES = {"дубай": "دبي", "дубае": "دبي", "париж": "باريس", "париже": "باريس", "лондон": "لندن", "лондоне": "لندن", "стамбул": "إسطنبول", "стамбуле": "إسطنبول", "сусс": "سوسة", "суссе": "سوسة", "хаммамет": "الحمامات", "хаммамете": "الحمامات", "тунис": "تونس العاصمة", "тунисе": "تونس العاصمة", "каир": "القاهرة", "каире": "القاهرة", "нью-йорк": "نيويورك", "бангкок": "بانكوك", "бангкоке": "بانكوك", "мадрид": "مدريد", "мадриде": "مدريد", "рим": "روما", "риме": "روما", "доха": "الدوحة", "дохе": "الدوحة", "москва": "موسكو", "москве": "موسكو", "токио": "طوكيو", "сингапур": "سنغافورة", "сингапуре": "سنغافورة", "мальдивы": "المالديف", "мальдивах": "المالديف", "барселона": "برشلونة", "барселоне": "برشلونة", "вена": "فيينا", "вене": "فيينا", "прага": "براغ", "праге": "براغ", "афины": "أثينا", "афинах": "أثينا", "майами": "ميامي", "абу-даби": "أبوظبي", "абу даби": "أبوظبي", "джидда": "جدة", "джидде": "جدة", "марракеш": "مراكش", "марракеше": "مراكش", "касабланка": "الدار البيضاء", "касабланке": "الدار البيضاء", "шарм-эль-шейх": "شرم الشيخ", "куала-лумпур": "كوالالمبور", "гонконг": "هونغ كونغ", "гонконге": "هونغ كونغ", "сеул": "سيول", "сеуле": "سيول", "пекин": "بكين", "пекине": "بكين", "шанхай": "شنغهاي", "шанхае": "شنغهاي", "киев": "كييف", "киеве": "كييف", "минск": "مينسك", "алматы": "ألماتي", "ташкент": "طشقند", "ташкенте": "طشقند", "баку": "باكو", "тбилиси": "تبليسي", "ереван": "يريفان", "екатеринбург": "يكاترينبورغ", "казань": "قازان", "казани": "قازان", "сочи": "سوتشي", "санкт-петербург": "سانت بطرسبرغ", "санкт-петербурге": "سانت بطرسبرغ", "карачи": "كراتشي", "лахор": "لاهور", "лахоре": "لاهور", "исламабад": "إسلام آباد", "исламабаде": "إسلام آباد", "дакка": "دكا", "дакке": "دكا", "агадир": "أكادير", "агадире": "أكادير", "фес": "فاس", "фесе": "فاس", "танжер": "طنجة", "танжере": "طنجة", "хургада": "الغردقة", "хургаде": "الغردقة", "александрия": "الإسكندرية", "александрии": "الإسكندرية", "луксор": "الأقصر", "луксоре": "الأقصر", "асуан": "أسوان", "асуане": "أسوان", "джерба": "جربة", "джербе": "جربة", "монастир": "المنستير", "монастире": "المنستير", "триполи": "طرابلس", "дакар": "داكار", "дакаре": "داكار", "абиджан": "أبيدجان", "абиджане": "أبيدجان", "лагос": "لاغوس", "лагосе": "لاغوس", "абуджа": "أبوجا", "абудже": "أبوجا", "найроби": "نيروبي", "занзибар": "مدينة زنجبار", "занзибаре": "مدينة زنجبار", "дар-эс-салам": "دار السلام", "дар-эс-саламе": "دار السلام", "аддис-абеба": "أديس أبابا", "аддис-абебе": "أديس أبابا", "кейптаун": "كيب تاون", "кейптауне": "كيب تاون", "йоханнесбург": "جوهانسبرغ", "йоханнесбурге": "جوهانسبرغ", "дурбан": "ديربان", "дурбане": "ديربان", "луанда": "لواندا", "луанде": "لواندا", "мапуту": "مابوتو", "антананариву": "أنتاناناريفو"};
  var AG_ES_CITIES = {"londres": "لندن", "nueva york": "نيويورك", "el cairo": "القاهرة", "moscu": "موسكو", "pekin": "بكين", "la habana": "هافانا", "atenas": "أثينا", "varsovia": "وارسو", "praga": "براغ", "viena": "فيينا", "copenhague": "كوبنهاغن", "estocolmo": "ستوكهولم", "lisboa": "لشبونة", "bruselas": "بروكسل", "ginebra": "جنيف", "francfort": "فرانكفورت", "hamburgo": "هامبورغ", "colonia": "كولونيا", "sevilla": "إشبيلية", "tunez": "تونس العاصمة", "argel": "الجزائر العاصمة", "constantina": "قسنطينة", "alejandria": "الإسكندرية", "asuan": "أسوان", "abu dabi": "أبوظبي", "mascate": "مسقط", "riad": "الرياض", "yeda": "جدة", "la meca": "مكة المكرمة", "damasco": "دمشق", "bagdad": "بغداد", "teheran": "طهران", "estambul": "إسطنبول", "singapur": "سنغافورة", "yakarta": "جاكرتا", "tokio": "طوكيو", "kioto": "كيوتو", "seul": "سيول", "sidney": "سيدني", "edimburgo": "إدنبرة", "niza": "نيس", "marsella": "مرسيليا", "burdeos": "بوردو", "estrasburgo": "ستراسبورغ", "roma": "روما", "venecia": "البندقية", "florencia": "فلورنسا", "napoles": "نابولي", "miconos": "ميكونوس", "belgrado": "بلغراد", "bucarest": "بوخارست", "liubliana": "ليوبليانا", "kiev": "كييف", "san petersburgo": "سانت بطرسبرغ", "jerusalen": "القدس", "aman": "عمّان", "capadocia": "كابادوكيا", "bombay": "مومباي", "tesalonica": "سالونيك", "bolonia": "بولونيا"};
  function agFindCities(msgN){
    var hits = [];
    Object.keys(AG_RU_CITIES).forEach(function(k){
      var nk = agNorm(k);
      var i = agBoundedIndex(msgN, nk);
      if(i > -1) hits.push({canon: AG_RU_CITIES[k], at: i, len: nk.length});
    });
      Object.keys(AG_ES_CITIES).forEach(function(k){
      var nk2 = agNorm(k);
      var i = agBoundedIndex(msgN, nk2);
      if(i > -1) hits.push({canon: AG_ES_CITIES[k], at: i, len: nk2.length});
    });
    AG_CITIES.forEach(function(c){
      var best = -1, len = 0;
      c.forms.forEach(function(f){ var i = agIndexOfForm(msgN, f); if(i > -1 && f.length > len){ best = i; len = f.length; } });
      if(best > -1) hits.push({canon: c.canon, at: best, len: len});
    });
    Object.keys(AGENT_ALIASES).forEach(function(k){
      var nk = agNorm(k); if(nk.length < 3) return;
      var i = agIndexOfForm(msgN, nk);
      if(i > -1) hits.push({canon: canonCityOf(AGENT_ALIASES[k]), at: i, len: nk.length});
    });
    hits.sort(function(a, b){ return a.at - b.at || b.len - a.len; });
    var out = [], used = [];
    hits.forEach(function(h){
      if(out.indexOf(h.canon) > -1) return;
      var overlap = used.some(function(u){ return h.at < u.end && u.at < h.at + h.len; });
      if(overlap) return;
      used.push({at: h.at, end: h.at + h.len}); out.push(h.canon);
    });
    return out;
  }
  function agFindPlace(msgN){
    var best = null, bestLen = 0;
    for(var i = 0; i < PLACES.length; i++){
      var p = PLACES[i], a = agNorm(p.ar), e = p.en.toLowerCase();
      if(a.length >= 3 && agBoundedIndex(msgN, a) > -1 && a.length > bestLen){ best = p; bestLen = a.length; }
      else if(e.length >= 4 && agBoundedIndex(msgN, e) > -1 && e.length > bestLen){ best = p; bestLen = e.length; }
    }
    return best;
  }
  function agFindCountry(msgN){
    if(typeof WORLD === "undefined") return null;
    for(var c = 0; c < WORLD.length; c++) for(var k = 0; k < WORLD[c][1].length; k++){
      var co = WORLD[c][1][k];
      if(agBoundedIndex(msgN, agNorm(co[0])) > -1 || agBoundedIndex(msgN, co[1].toLowerCase()) > -1) return co;
    }
    return null;
  }
  function agFindHotel(msgN, cities){
    var i, h, best = null, bestLen = 0;
    for(i = 0; i < HOTELS.length; i++){
      h = HOTELS[i];
      var nn = agNorm(h.name), core = agHotelCore(nn);
      if(core.length >= 5 && msgN.indexOf(core) > -1 && core.length > bestLen){ best = {h: h, idx: i}; bestLen = core.length; }
      else if(nn.length >= 5 && msgN.indexOf(nn) > -1 && nn.length > bestLen){ best = {h: h, idx: i}; bestLen = nn.length; }
    }
    if(best) return best;
    var candIdx = {}, brandTok = null;
    for(var b = 0; b < AG_BRAND_KEYS.length; b++){
      if(agIndexOfForm(msgN, agNorm(AG_BRAND_KEYS[b])) > -1){ brandTok = AG_BRANDS[AG_BRAND_KEYS[b]]; break; }
    }
    if(brandTok){
      var bt = agNorm(brandTok);
      for(i = 0; i < HOTELS.length; i++) if(agNorm(HOTELS[i].name).indexOf(bt) > -1) candIdx[i] = 1;
    }
    if(!Object.keys(candIdx).length){
      msgN.split(/[^a-zA-Z0-9\u0600-\u06FF]+/).forEach(function(tk){
        if(tk.length >= 4 && AG_HOTEL_TOKENS[tk]) AG_HOTEL_TOKENS[tk].forEach(function(ix){ candIdx[ix] = 1; });
        var alt = AG_BRAND_ALIASES[tk];
        if(alt && AG_HOTEL_TOKENS[alt]) AG_HOTEL_TOKENS[alt].forEach(function(ix){ candIdx[ix] = 1; });
      });
    }
    var cands = Object.keys(candIdx).map(function(k){ return {h: HOTELS[+k], idx: +k}; });
    if(!cands.length) return null;
    if(cities && cities.length){
      var f = null;
      for(var ci2 = 0; ci2 < cities.length && !f; ci2++){
        var ff = cands.filter(function(c){ return canonCityOf(c.h.city) === cities[ci2]; });
        if(ff.length) f = ff;
      }
      if(f) cands = f;
      else return null; /* العلامة موجودة لكن ليست في أي مدينة مذكورة — لا نعرض فندق مدينة أخرى */
    }
    cands.sort(function(a, b2){ return cheapest(a.h.price, seedFor("hotel", a.idx), "hotel").price - cheapest(b2.h.price, seedFor("hotel", b2.idx), "hotel").price; });
    return cands[0];
  }
  function agHotelsInCity(city){
    var out = [];
    HOTELS.forEach(function(h, i){ if(canonCityOf(h.city) === city) out.push({h: h, idx: i, disp: cheapest(h.price, seedFor("hotel", i), "hotel").price}); });
    out.sort(function(a, b){ return a.disp - b.disp; });
    return out;
  }
  function agHotelsInCountry(countryAr){
    var out = [];
    HOTELS.forEach(function(h, i){ var p = hotelPlace(h); if(p && p.country === countryAr) out.push({h: h, idx: i, disp: cheapest(h.price, seedFor("hotel", i), "hotel").price}); });
    out.sort(function(a, b){ return a.disp - b.disp; });
    return out;
  }
  function agCheapestFlightTo(city){
    var best = null;
    FLIGHTS.forEach(function(f, i){
      if(canonCityOf(f.to) === city){
        var p = cheapest(f.price, seedFor("flight", i), "flight", f.prov).price;
        if(!best || p < best.disp) best = {f: f, idx: i, disp: p};
      }
    });
    return best;
  }
  function agRouteFlight(a, b){
    for(var i = 0; i < FLIGHTS.length; i++) if(canonCityOf(FLIGHTS[i].from) === a && canonCityOf(FLIGHTS[i].to) === b) return {f: FLIGHTS[i], idx: i};
    return null;
  }
  function agTripFor(city){
    if(!city) return null;
    for(var i = 0; i < TRIPS.length; i++) if(canonCityOf(TRIPS[i].city) === city) return {t: TRIPS[i], idx: i};
    return null;
  }
  function agGlobalCheapestHotel(){
    var best = null;
    HOTELS.forEach(function(h, i){ var p = cheapest(h.price, seedFor("hotel", i), "hotel").price; if(!best || p < best.disp) best = {h: h, idx: i, disp: p}; });
    return best;
  }
  /* أرخص رحلة موثقة في كل البيانات (بلا مسار محدد) — بنفس منطق أرخص فندق: أرخص سعر معروض عند مزوّدي البطاقة */
  function agGlobalCheapestFlight(){
    var best = null;
    FLIGHTS.forEach(function(f, i){ var p = cheapest(f.price, seedFor("flight", i), "flight", f.prov).price; if(!best || p < best.disp) best = {f: f, idx: i, disp: p}; });
    return best;
  }
  function agCityWord(lang, n){
    if(lang === "ar") return n === 2 ? "فندقان موثقان" : "فنادق موثقة";
    if(lang === "ru"){ var d = n % 10, hd = n % 100; if(d === 1 && hd !== 11) return "подтверждённый отель"; if(d >= 2 && d <= 4 && (hd < 10 || hd >= 20)) return "подтверждённых отеля"; return "подтверждённых отелей"; }
    if(lang === "es") return "hoteles";
    if(lang === "fr") return "hôtels";
    return "hotels";
  }
  function agDispCity(c){ return AG_LANG === "ar" ? c : (CITY_EN[cleanCity(c)] || c); }
  function agDestText(S){
    var citySet = {};
    HOTELS.forEach(function(h){ citySet[canonCityOf(h.city)] = 1; });
    var nCountries = 0;
    if(typeof WORLD !== "undefined") WORLD.forEach(function(c){ nCountries += c[1].length; });
    var list = DESTS.slice(0, 8).map(function(d){ return AG_LANG === "ar" ? d.name : (CITY_EN[d.name] || d.name); }).join(AG_LANG === "ar" ? "، " : ", ");
    return agFill(S.destIntro, {d: DESTS.length, h: HOTELS.length, c: Object.keys(citySet).length, co: nCountries, p: PLACES.length.toLocaleString("fr-FR").replace(/,/g, " "), list: list});
  }

  /* ---------- rich mini-cards inside bubbles (نفس أرقام وروابط بطاقات الموقع) ---------- */
  function agSaveBadge(ch, pr, S){
    var pct = Math.max(1, Math.round((1 - fmtN(ch.price) / fmtN(pr.price)) * 100));
    return '<div class="ag-save">✓ ' + S.saveWord + ' ' + fmtDiff(pr.price, ch.price) + ' · ' + S.cheaperBy + ' ' + pct + '% · ' + S.atProv + ' ' + ch.name + '</div>';
  }
  /* نصوص البطاقات كما تُحفظ في المحادثة: الأرقام المقتبسة كاملة — لا عناصر نائبة */
  function agPlainHotel(x, S){ var h = x.h, hctx = {hotelCity:h.city, hotelName:h.name}, ch = cheapest(h.price, seedFor("hotel", x.idx), "hotel", null, hctx), pr = priciest(h.price, seedFor("hotel", x.idx), "hotel", null, hctx); return "[بطاقة فندق] " + h.name + " — " + h.city + " | " + S.fromLbl + " " + fmt(ch.price) + " (" + ch.name + ") | " + S.saveWord + " " + fmtDiff(pr.price, ch.price) + " | " + S.atProv + " " + ch.name; }
  function agPlainFlight(x, S){ var f = x.f, ch = cheapest(f.price, seedFor("flight", x.idx), "flight", f.prov), pr = priciest(f.price, seedFor("flight", x.idx), "flight", f.prov); return "[بطاقة رحلة] " + f.from + " ← " + f.to + " | " + S.fromLbl + " " + fmt(ch.price) + " (" + ch.name + ") | " + S.saveWord + " " + fmtDiff(pr.price, ch.price) + " | " + S.atProv + " " + ch.name; }
  function agPlainTrip(x, S){ var t = x.t, ch = cheapest(t.price, seedFor("trip", x.idx), "trip"), pr = priciest(t.price, seedFor("trip", x.idx), "trip"); return "[بطاقة رحلة منظمة] " + t.name + " | " + S.fromLbl + " " + fmt(ch.price) + " (" + ch.name + ") | " + S.saveWord + " " + fmtDiff(pr.price, ch.price) + " | " + S.atProv + " " + ch.name; }
  function agPlainLive(place, S){ return "[بحث حي] " + place.ar + " (" + place.country + ")"; }
  function agHotelCard(x, S){
    var h = x.h, hctx = {hotelCity:h.city, hotelName:h.name}, ch = cheapest(h.price, seedFor("hotel", x.idx), "hotel", null, hctx), pr = priciest(h.price, seedFor("hotel", x.idx), "hotel", null, hctx);
    return '<div class="ag-card"><div class="ag-card-name">' + h.name + ' — ' + agDispCity(h.city) + '</div>' +
      '<div class="ag-card-meta">' + starsTxt(h.stars) + ' · ' + (h.rating!=null ? S.starsGuests + ' ★ ' + h.rating + '/10 · ' : '') + S.perNight + '</div>' +
      '<div class="ag-card-price"><span class="from">' + S.fromLbl + '</span> ' + fmt(ch.price) + ' <span class="old">' + fmt(pr.price) + '</span></div>' +
      agSaveBadge(ch, pr, S) +
      '<div class="ag-prov-title">' + S.provTitle + '</div><div class="prov-list open">' + provRowsHTML(h.price, seedFor("hotel", x.idx), 1, "hotel", {hotelCity: h.city, hotelName: h.name, sub: "sf_chat"}) + '</div>' +
      '<a class="ag-book" data-bk-kind="hotel" href="' + provURL(ch.name, "hotel", {hotelCity: h.city, hotelName: h.name, sub: "sf_chat"}) + '" target="_blank" rel="sponsored noopener">' + S.bookBtn + '</a>' +
      '<div class="ag-honest">' + S.honesty + '</div></div>';
  }
  function agFlightCard(x, S){
    var f = x.f, ch = cheapest(f.price, seedFor("flight", x.idx), "flight", f.prov), pr = priciest(f.price, seedFor("flight", x.idx), "flight", f.prov);
    return '<div class="ag-card"><div class="ag-card-name">' + f.airline + ' — ' + agDispCity(f.from) + ' ← ' + agDispCity(f.to) + '</div>' +
      '<div class="ag-card-meta">' + f.dep + ' ← ' + f.arr + ' · ' + f.durTxt + ' · ' + f.stops + ' · ★ ' + f.rating + '</div>' +
      '<div class="ag-card-price"><span class="from">' + S.fromLbl + '</span> ' + fmt(ch.price) + ' <span class="old">' + fmt(pr.price) + '</span></div>' +
      agSaveBadge(ch, pr, S) +
      '<div class="ag-prov-title">' + S.provTitle + '</div><div class="prov-list open">' + provRowsHTML(f.price, seedFor("flight", x.idx), 1, "flight", {fromCity: f.from, toCity: f.to, sub: "sf_chat", pax:1, round:true}, f.prov) + '</div>' +
      '<a class="ag-book" data-bk-kind="flight" href="' + provURL(ch.name, "flight", {fromCity: f.from, toCity: f.to, sub: "sf_chat", pax:1, round:true}) + '" target="_blank" rel="sponsored noopener">' + S.bookFlightBtn + '</a>' +
      '<div class="ag-honest">' + S.honesty + '</div></div>';
  }
  function agTripCard(x, S){
    var t = x.t, ch = cheapest(t.price, seedFor("trip", x.idx), "trip"), pr = priciest(t.price, seedFor("trip", x.idx), "trip");
    return '<div class="ag-card"><div class="ag-card-name">' + t.name + '</div>' +
      '<div class="ag-card-meta">' + t.days + ' ' + S.daysWord + ' · ★ ' + t.rating + ' · ' + t.note + '</div>' +
      '<div class="ag-card-price"><span class="from">' + S.fromLbl + '</span> ' + fmt(ch.price) + ' <span class="old">' + fmt(pr.price) + '</span></div>' +
      agSaveBadge(ch, pr, S) +
      '<div class="ag-prov-title">' + S.provTitle + '</div><div class="prov-list open">' + provRowsHTML(t.price, seedFor("trip", x.idx), 1, "trip", {fromCity: cleanCity($("fromInput").value) || "باريس", toCity: t.city, sub: "sf_chat", pax:1, round:true}) + '</div>' +
      '<a class="ag-book" data-bk-kind="trip" href="' + provURL(ch.name, "trip", {fromCity: cleanCity($("fromInput").value) || "باريس", toCity: t.city, sub: "sf_chat", pax:1, round:true}) + '" target="_blank" rel="sponsored noopener">' + S.bookFlightBtn + '</a>' +
      '<div class="ag-honest">' + S.honesty + '</div></div>';
  }
  function agLiveCard(place, S){
    var from = cleanCity($("fromInput").value) || "باريس";
    return '<div class="ag-card"><div class="ag-card-name">' + place.ar + ' <span style="color:var(--muted);font-size:13px" dir="ltr">' + place.en + '</span></div>' +
      '<a class="ag-book" href="' + hotellookURL(place.en, "sf_chat") + '" target="_blank" rel="sponsored noopener">' + agFill(S.liveHotelBtn, {city: (AG_LANG === "ar" ? place.ar : place.en)}) + '</a>' +
      (aviaURL(from, place.ar, "sf_chat") ? '<a class="ag-book alt" href="' + aviaURL(from, place.ar, "sf_chat") + '" target="_blank" rel="sponsored noopener">' + agFill(S.liveFlightBtn, {city: (AG_LANG === "ar" ? place.ar : place.en)}) + '</a>' : '') +
      '<div class="ag-honest">' + S.honesty + '</div></div>';
  }
  function agLiveFlightCard(a, b, S){
    var u = aviaURL(a, b, "sf_chat");
    if(!u){
      return '<div class="ag-card"><div class="ag-card-name">' + agDispCity(a) + ' ← ' + agDispCity(b) + '</div>' +
        '<a class="ag-book" href="' + hotellookURL(CITY_EN[cleanCity(b)] || b, "sf_chat") + '" target="_blank" rel="sponsored noopener">' + agFill(S.liveHotelBtn, {city: agDispCity(b)}) + '</a>' +
        '<div class="ag-honest">' + S.honesty + '</div></div>';
    }
    return '<div class="ag-card"><div class="ag-card-name">' + agDispCity(a) + ' ← ' + agDispCity(b) + '</div>' +
      '<a class="ag-book" data-bk-kind="flight" href="' + u + '" target="_blank" rel="sponsored noopener">' + S.bookFlightBtn + '</a>' +
      '<div class="ag-honest">' + S.honesty + '</div></div>';
  }

  /* ---------- bubbles ---------- */
  function agScroll(){ var m = $("agMsgs"); m.scrollTop = m.scrollHeight; }
  function agAddRow(who){
    var row = document.createElement("div"); row.className = "ag-row " + who;
    var bub = document.createElement("div"); bub.className = "ag-bub";
    row.appendChild(bub); $("agMsgs").appendChild(row);
    return bub;
  }
  function agMeta(bub, who){
    var meta = document.createElement("div"); meta.className = "ag-meta";
    meta.innerHTML = agNow() + (who === "me" ? '<span class="ag-ticks">✓✓</span>' : "");
    bub.appendChild(meta);
  }
  function agSayText(text){
    var bub = agAddRow("agent");
    var t = document.createElement("span"); t.textContent = text; bub.appendChild(t);
    agMeta(bub, "agent");
    AG_TRANSCRIPT.push({who: "agent", text: text, ts: Date.now()});
    agScroll();
  }
  function agSayCard(introText, cardHTML, plain){
    if(introText) agSayText(introText);
    var bub = agAddRow("agent");
    var d = document.createElement("div"); d.innerHTML = cardHTML; bub.appendChild(d);
    agMeta(bub, "agent");
    AG_TRANSCRIPT.push({who: "agent", text: plain, ts: Date.now()});
    agScroll();
  }
  function agMe(text){
    var bub = agAddRow("me");
    var t = document.createElement("span"); t.textContent = text; bub.appendChild(t);
    agMeta(bub, "me");
    AG_TRANSCRIPT.push({who: "visitor", text: text, ts: Date.now()});
    agScroll();
  }
  function agRespond(fn){
    var row = document.createElement("div"); row.className = "ag-row agent";
    row.innerHTML = '<div class="ag-bub ag-typing"><i></i><i></i><i></i></div>';
    $("agMsgs").appendChild(row); agScroll();
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(function(){ if(row.parentNode) row.parentNode.removeChild(row); fn(); agRenderQuick(); }, reduce ? 60 : 520);
  }
  /* ---------- رقائق احترافية (نمط الوكلاء الأذكياء): رئيسية عند الفتح + متابعة سياقية بعد كل رد + تدفق مشاكل خطوة بخطوة + تحويل لواتساب الشركة ---------- */
  var AG_VIEW = "main";   /* main | follow | probTypes | probDone */
  var AG_TOPIC = "gen";   /* gen | book | prices | gifts | about */
  function agChipSet(S){
    if(AG_VIEW === "probTypes") return S.probTypes;
    if(AG_VIEW === "probDone") return S.fuProblem;
    if(AG_VIEW === "follow"){
      if(AG_TOPIC === "book") return S.fuBook;
      if(AG_TOPIC === "gifts") return S.fuGifts;
      return S.fuGen;
    }
    return S.mainChips;
  }
  function agRenderQuick(){
    var S = agS(AG_LANG), q = $("agQuick");
    q.innerHTML = "";
    agChipSet(S).forEach(function(pair){
      var b = document.createElement("button");
      b.type = "button"; b.textContent = pair[0];
      b.addEventListener("click", function(){ agChip(pair[0], pair[1]); });
      q.appendChild(b);
    });
  }
  function agLastVisitorText(){
    for(var i = AG_TRANSCRIPT.length - 1; i >= 0; i--) if(AG_TRANSCRIPT[i].who === "visitor") return AG_TRANSCRIPT[i].text;
    return "";
  }
  function agWhatsURL(S, topic){
    var t = S.whatsPrefill;
    var last = topic || agLastVisitorText();
    if(last && last.indexOf("__") !== 0 && last.indexOf("📲") !== 0) t += " — " + last.slice(0, 140);
    return "https://wa.me/213552429582?text=" + encodeURIComponent(t);
  }
  function agChip(label, act){
    var S = agS(AG_LANG);
    if(act === "__leave__"){ agOpenLeaveForm(); return; }
    if(act === "__main__"){ AG_VIEW = "main"; AG_TOPIC = "gen"; agRenderQuick(); return; }
    var prevVisitor = agLastVisitorText();
    agMe(label);
    if(act === "__gifts__"){
      agRespond(function(){
        agSayText(S.giftsText);
        agSayCard(null, '<div class="ag-card"><a class="ag-book" href="#gifts">' + S.giftsBtn + '</a><a class="ag-book wa" href="' + agWhatsURL(S, prevVisitor) + '" target="_blank" rel="noopener">' + S.whatsBtn + '</a></div>', S.giftsText);
        AG_VIEW = "follow"; AG_TOPIC = "gifts";
      });
      return;
    }
    if(act === "__prices__"){
      agRespond(function(){ agSayText(S.whyPrices); AG_VIEW = "follow"; AG_TOPIC = "prices"; });
      return;
    }
    if(act === "__about__"){
      agRespond(function(){ agSayText(S.aboutText); AG_VIEW = "follow"; AG_TOPIC = "about"; });
      return;
    }
    if(act === "__problem__"){
      agRespond(function(){ agSayText(S.problemIntro); AG_VIEW = "probTypes"; });
      return;
    }
    if(act === "__prob_book__" || act === "__prob_price__" || act === "__prob_pay__" || act === "__prob_other__"){
      agRespond(function(){
        if(act === "__prob_book__") agSayText(S.noConfirmText);
        else if(act === "__prob_price__") agSayText(S.crisis);
        else if(act === "__prob_pay__") agSayText(S.safeText);
        else agSayText(S.supportHelp);
        AG_VIEW = "probDone";
      });
      return;
    }
    if(act === "__resolved__"){
      agRespond(function(){ agSayText(S.probResolved); AG_VIEW = "main"; AG_TOPIC = "gen"; });
      return;
    }
    if(act === "__whats__"){
      agRespond(function(){
        agSayText(S.whatsText);
        agSayCard(null, '<div class="ag-card"><a class="ag-book wa" href="' + agWhatsURL(S, prevVisitor) + '" target="_blank" rel="noopener">' + S.whatsBtn + '</a></div>', S.whatsText);
        AG_VIEW = "follow";
      });
      return;
    }
    agAnswer(act);
  }

  /* ---------- the brain ---------- */
  /* نظام الردود — ثلاثة وكلاء متخصصين خلف محادثة واحدة (التوجيه بينهم غير مرئي للزائر):
     (1) وكيل الحجز: خطوات الشراء + أسماء المزوّدين وروابطهم المباشرة + الإلغاء/التعديل والأمتعة وطرق الدفع عند المزوّد ·
     (2) وكيل الأسعار والفروقات: الأسعار المحسوبة، ضمان/السعر النهائي، لماذا تختلف الأسعار ·
     (3) وكيل الدعم والمشاكل: الإرشاد والشكاوى والأزمات وغياب التأكيد وحراسة القواعد — رفض رقم الهاتف أولاً دائماً ·
     (4) وكيل استكشاف المزوّدين: مدخل شراكاته داخل المحادثة — عروض الإقامات/الرحلات المجانية لمبادرة سفرنا، تحقق رسمي أولاً وبلا التزامات من المحادثة */
  function agCouponList(S){
    var lines = AG_COUPONS.map(function(c){ return "• " + c.code + " — " + c.prov + ": " + c.b; });
    return S.couponsTitle + "\n" + lines.join("\n") + "\n" + S.couponsNote;
  }
  var AG_CTX = {city: null, hotelIdx: null};
  function agAnswer(raw){
    var msg = (raw || "").trim();
    if(!msg) return;
    AG_LANG = agDetectLang(msg);
    var S = agS(AG_LANG);
    var msgN = agNorm(msg);
    agRespond(function(){
      AG_VIEW = "follow"; AG_TOPIC = "gen";
      /* الحاجز الملزم أولاً دائماً: أي طلب لرقم هاتف — بأي صيغة أو لغة أو حيلة — يُرفض */
      if(AG_PHONE_RE.test(msg) || AG_PHONE_RE.test(msgN)){ agSayText(S.refuse); return; }
      /* وكيل استكشاف المزوّدين (4) — مدخل الشراكات: فنادق/وكالات تعرض إقامات أو رحلات مجانية لمبادرة سفرنا — قبل فرع المبادرة العام، بلا أي التزام ملزم من المحادثة */
      if(AG_PARTNER_RE.test(msgN) || AG_PARTNER_RE.test(msg)){ agSayText(S.partnerText); return; }
      if(AG_INITIATIVE_RE.test(msgN) || AG_INITIATIVE_RE.test(msg)){ agSayText(S.initiative); return; }
      /* «من نحن» — بأمر مباشر: أي سؤال هوية/تعريف بأي لغة يُجاب بالتفاصيل الكاملة والدقيقة عن سفرنا (من نحن، هدفنا، تغطيتنا، مزوّدونا، خدماتنا، تواصلنا) — لا ردّ قصير ولا مراوغة */
      if(AG_ABOUT_RE.test(msgN) || AG_ABOUT_RE.test(msg)){ AG_TOPIC = "about"; agSayText(S.aboutText); return; }
      if(AG_HOWTO_RE.test(msgN) || AG_HOWTO_RE.test(msg)){ AG_TOPIC = "book"; agSayText(S.howto); return; }
      if(AG_OFFER_RE.test(msgN) || AG_OFFER_RE.test(msg)){ agSayText(S.official); return; }
      /* تحية قصيرة بلا أي نية أخرى: تُجاب كتحية حتى لو احتوت اسم مكان (مثل «السلام») — لكن وجود مدينة صريحة يلغيها */
      var cities = agFindCities(msgN);
      if(msg.length < 42 && !(cities.length && (AG_CHEAP_RE.test(msgN) || /(combien|how much|بكم|كم سعر|كم السعر|prix|price|tarif)/.test(msgN))) && (AG_GREET_RE.test(msgN) || AG_THANKS_RE.test(msgN) || AG_BYE_RE.test(msgN) || !/[\p{L}\p{N}]/u.test(msg)) && !AG_HOTEL_RE.test(msgN) && !AG_FLIGHT_RE.test(msgN) && !AG_DIFF_RE.test(msgN) && !AG_DISCOUNT_RE.test(msgN) && !AG_BOOK_RE.test(msgN) && !AG_GUARANTEE_RE.test(msgN) && !AG_TRIP_RE.test(msgN) && !AG_CRISIS_RE.test(msgN)){
        if(AG_THANKS_RE.test(msgN) && !AG_GREET_RE.test(msgN)) agSayText(S.thanks);
        else if(AG_BYE_RE.test(msgN) && !AG_GREET_RE.test(msgN)) agSayText(S.bye);
        else agSayText(S.greet);
        return;
      }

      var hotelHit = agFindHotel(msgN, cities);
      var place = cities.length ? placeOf(cities[0]) : agFindPlace(msgN);
      var country = (!cities.length && !hotelHit) ? agFindCountry(msgN) : null;
      if(hotelHit){ AG_CTX.hotelIdx = hotelHit.idx; AG_CTX.city = canonCityOf(hotelHit.h.city); }
      else if(cities.length){ if(AG_CTX.city !== cities[0]) AG_CTX.hotelIdx = null; AG_CTX.city = cities[0]; }
      var wantFlight = AG_FLIGHT_RE.test(msgN) || AG_FLIGHT_RE.test(msg);
      var wantHotel = AG_HOTEL_RE.test(msgN) || AG_HOTEL_RE.test(msg);
      var wantDiff = AG_DIFF_RE.test(msgN) || AG_DIFF_RE.test(msg);
      var wantDiscount = AG_DISCOUNT_RE.test(msgN) || AG_DISCOUNT_RE.test(msg);
      var wantTrip = AG_TRIP_RE.test(msgN);
      var wantBook = AG_BOOK_RE.test(msgN) || AG_BOOK_RE.test(msg);
      var wantWhy = AG_WHYPRICE_RE.test(msgN) || AG_WHYPRICE_RE.test(msg);
      /* أولوية وكيل الأسعار (تصحيح O-1): سؤال «لماذا/فرق الأسعار» يصل إلى whyPrices حتى لو ذكر «السعر النهائي» — فرع الضمان يبقى لمن يسأل عن الضمان/الثبات نفسه بلا صياغة لماذا/فرق */
      var wantGuarantee = (AG_GUARANTEE_RE.test(msgN) || AG_GUARANTEE_RE.test(msg)) && !wantWhy && !wantDiff;
      /* نية «أرخص رحلة» الصريحة بلا كلمة استفهام عن السبب: تصل إلى بيانات الرحلات لا إلى شرح اختلاف الأسعار — كلمة «cher» العامة في نمط «لماذا» كانت تبتلع «le vol le moins cher» الفرنسية (تصحيح B2) */
      var wantCheapKind = AG_CHEAP_RE.test(msgN) && wantFlight && !wantHotel && !/(لماذا|علاش|why|pourquoi|почему|por qué|por que)/i.test(msgN);
      /* وكيل الدعم — دفع تمّ بلا بريد تأكيد: خطوات محددة (بريد غير مرغوب/كشف الحساب/المزوّد من اسمه في الخصم) قبل فرع الأزمات العام */
      if(AG_NOCONFIRM_RE.test(msgN) || AG_NOCONFIRM_RE.test(msg)){ AG_VIEW = "probDone"; agSayText(S.noConfirmText); return; }

      /* وكيل الدعم — الأزمات قبل كل فروع الحجز والخصم والمدن: غضب/احتيال/خصم مزدوج/استرداد/فشل حجز/سعر تغيّر/دفع مرفوض/تواريخ خاطئة */
      if(AG_CRISIS_RE.test(msgN) || AG_CRISIS_RE.test(msg)){
        AG_VIEW = "probDone";
        agSayText(S.crisis);
        if(hotelHit) agSayCard(S.provTitle, agHotelCard(hotelHit, S), agPlainHotel(hotelHit, S));
        return;
      }

      /* وكيل الدعم — طلب إنسان/سؤال ثقة: هوية الوكيل بصراحة + قنوات المتابعة البشرية الرسمية فقط (بلا هاتف أبداً) */
      if(AG_HUMAN_RE.test(msgN) || AG_HUMAN_RE.test(msg)){ agSayText(S.humanText); return; }

      /* وكيل الحجز — إلغاء/تعديل حجز قائم: يتم عند المزوّد من بريد التأكيد، بشروطه المعروضة هناك — سفرنا لا يلغي ولا يعدّل */
      if(AG_CANCEL_RE.test(msgN) || AG_CANCEL_RE.test(msg)){ agSayText(S.cancelText); return; }

      /* وكيل الحجز — تأخير/إلغاء من شركة الطيران أو فوات رحلة ربط: الحالة والتعويض وإعادة التوجيه عند الشركة/المزوّد — سفرنا لا يشغّل رحلات */
      if(AG_DELAY_RE.test(msgN) || AG_DELAY_RE.test(msg)){ agSayText(S.delayText); return; }

      /* وكيل الحجز — خطأ في اسم المسافر: التصحيح عند المزوّد/الشركة فقط وبسرعة — لا سفر باسم لا يطابق الهوية */
      if(AG_NAMEERR_RE.test(msgN) || AG_NAMEERR_RE.test(msg)){ agSayText(S.nameText); return; }

      /* وكيل الدعم — أمان الدفع: الدفع يحدث فقط في صفحة المزوّد الرسمية؛ لا بيانات بطاقة ولا رموز OTP ولا دفع داخل المحادثة أبداً */
      if(AG_SAFE_RE.test(msgN) || AG_SAFE_RE.test(msg)){ agSayText(S.safeText); return; }

      /* وكيل الدعم — التأشيرات خارج النطاق: لا قواعد مُخترعة أبداً، إحالة للسفارة/القنصلية فقط */
      if(AG_VISA_RE.test(msgN) || AG_VISA_RE.test(msg)){
        agSayText(S.visaText);
        if(hotelHit) agSayCard(null, agHotelCard(hotelHit, S), agPlainHotel(hotelHit, S));
        else if(cities.length){ var vh = agHotelsInCity(cities[0]); if(vh.length) agSayCard(null, agHotelCard(vh[0], S), agPlainHotel(vh[0], S)); }
        else if(country){ var vc = agHotelsInCountry(country[0]); if(vc.length) agSayCard(null, agHotelCard(vc[0], S), agPlainHotel(vc[0], S)); }
        return;
      }

      /* وكيل الدعم — احتياجات خاصة (أطفال/وصول/مجموعات): توجيه صادق للتحقق عند المزود، بلا تجهيزات أو أسعار مُخترعة */
      var spT = AG_SPECIAL_KIDS_RE.test(msgN) ? S.specialKids : (AG_SPECIAL_ACCESS_RE.test(msgN) ? S.specialAccess : (AG_SPECIAL_GROUP_RE.test(msgN) ? S.specialGroup : null));
      if(spT){
        agSayText(spT);
        if(hotelHit) agSayCard(null, agHotelCard(hotelHit, S), agPlainHotel(hotelHit, S));
        else if(cities.length){ var sh = agHotelsInCity(cities[0]); if(sh.length) agSayCard(null, agHotelCard(sh[0], S), agPlainHotel(sh[0], S)); }
        return;
      }

      /* وكيل الحجز — الأمتعة: تحددها شركة الطيران ونوع التذكرة عند المزوّد — لا أوزان مُخترعة أبداً */
      if(AG_BAGGAGE_RE.test(msgN) || AG_BAGGAGE_RE.test(msg)){ agSayText(S.baggageText); return; }

      /* وكيل الحجز/الأسعار — طرق الدفع: الدفع كله عند المزوّد ووسائله تظهر في صفحته — سفرنا لا يستلم أي دفع */
      if(AG_PAYMETHOD_RE.test(msgN) || AG_PAYMETHOD_RE.test(msg)){ agSayText(S.payText); return; }

      /* وكيل الأسعار — العملة: للعرض والمقارنة من محوّل أعلى الصفحة؛ الخصم النهائي بعملة المزوّد كما تظهر قبل الدفع */
      if(AG_CURRENCY_RE.test(msgN) || AG_CURRENCY_RE.test(msg)){ agSayText(S.currencyText); return; }

      /* وكيل الأسعار — الضرائب والرسوم: أسعارنا «ابتداءً من» تقديرية؛ التفصيل الكامل والمجموع النهائي يظهران عند المزوّد قبل الدفع */
      if(AG_TAX_RE.test(msgN) || AG_TAX_RE.test(msg)){ agSayText(S.taxText); return; }

      /* وكيل الأسعار — الكوبونات الموثّقة فقط: المعروفة تُؤكَّد، المنتهية تُصحَّح، والمخترعة تُرفض بصراحة */
      var codeToks = (msg.match(/\b[A-Za-z][A-Za-z0-9]{3,}\b/g) || []).map(function(x){ return x.toUpperCase(); });
      var knownC = null, expC = null, unkC = null, noneP = null;
      AG_COUPONS.forEach(function(c){ if(!knownC && codeToks.indexOf(c.code.toUpperCase()) > -1) knownC = c; });
      codeToks.forEach(function(x){ if(!expC && AG_COUPONS_EXPIRED[x]) expC = x; if(!unkC && /\d/.test(x) && !knownC && !AG_COUPONS_EXPIRED[x]) unkC = x; });
      AG_COUPON_NONE.forEach(function(p){ if(!noneP && msg.toLowerCase().indexOf(p.toLowerCase()) > -1) noneP = p; });
      if(!noneP){ var NONE_AR = {"بوكينغ": "Booking.com", "سكاي سكانر": "Skyscanner", "كاياك": "Kayak", "افياسيلز": "Aviasales", "هوتل لوك": "Hotellook", "ترافلبايوتس": "Travelpayouts"}; Object.keys(NONE_AR).forEach(function(k){ if(!noneP && msgN.indexOf(k) > -1) noneP = NONE_AR[k]; }); }
      if(AG_COUPON_RE.test(msgN) || AG_COUPON_RE.test(msg) || knownC || expC){
        if(knownC){ agSayText(agFill(S.couponKnown, {code: knownC.code, prov: knownC.prov, b: knownC.b})); return; }
        if(expC){ agSayText(agFill(S.couponExpired, {code: expC, date: AG_COUPONS_EXPIRED[expC]}) + "\n" + agCouponList(S)); return; }
        if(noneP){ agSayText(agFill(S.noCouponFor, {prov: noneP}) + "\n" + agCouponList(S)); return; }
        if(unkC && AG_COUPON_RE.test(msgN)){ agSayText(agFill(S.couponUnknown, {code: unkC}) + "\n" + agCouponList(S)); return; }
        agSayText(agCouponList(S));
        return;
      }

      /* وكيل الأسعار والفروقات (2): طلب ضمان/سعر نهائي — صياغة «ابتداءً من» الصادقة دائماً */
      if(wantGuarantee){
        AG_TOPIC = "prices";
        agSayText(S.guarantee);
        if(hotelHit) agSayCard(null, agHotelCard(hotelHit, S), agPlainHotel(hotelHit, S));
        return;
      }

      if(wantDiscount){
        agSayText(S.discountIntro);
        if(hotelHit){ agSayCard(null, agHotelCard(hotelHit, S), agPlainHotel(hotelHit, S)); return; }
        if(cities.length){
          var dh = agHotelsInCity(cities[0]);
          if(dh.length){ agSayCard(null, agHotelCard(dh[0], S), agPlainHotel(dh[0], S)); return; }
          if(place){ agSayCard(null, agLiveCard(place, S), agPlainLive(place, S)); return; }
        }
        var gh = agGlobalCheapestHotel();
        if(gh) agSayCard(null, agHotelCard(gh, S), agPlainHotel(gh, S));
        return;
      }

      /* وكيل الأسعار والفروقات (2): لماذا الأسعار مختلفة أو غالية؟ — شرح + أرقام محسوبة */
      if(wantWhy && !wantCheapKind){
        AG_TOPIC = "prices";
        agSayText(S.whyPrices);
        if(hotelHit) agSayCard(null, agHotelCard(hotelHit, S), agPlainHotel(hotelHit, S));
        else if(cities.length){ var wh = agHotelsInCity(cities[0]); if(wh.length) agSayCard(null, agHotelCard(wh[0], S), agPlainHotel(wh[0], S)); }
        return;
      }

      /* وكيل الحجز — طلب المزوّدين صراحة: أسماء المزوّدين الحقيقية حسب النوع (طائرات ٥ / فنادق ٦) + بطاقة حية بروابط مباشرة مرقّمة */
      if(AG_PROVIDERS_RE.test(msgN) || AG_PROVIDERS_RE.test(msg)){
        agSayText(S.providersText);
        if(hotelHit){ agSayCard(null, agHotelCard(hotelHit, S), agPlainHotel(hotelHit, S)); return; }
        if(cities.length){ var ph2 = agHotelsInCity(cities[0]); if(ph2.length){ agSayCard(null, agHotelCard(ph2[0], S), agPlainHotel(ph2[0], S)); return; } }
        var pg2 = agGlobalCheapestHotel();
        if(pg2) agSayCard(null, agHotelCard(pg2, S), agPlainHotel(pg2, S));
        return;
      }

      /* وكيل الأسعار — «الأرخص» بلا مدينة في الرسالة: نستعمل سياق المحادثة (مدينة أو فندق آخر بطاقة) */
      if(AG_CHEAP_RE.test(msgN) && !hotelHit && !wantBook){
        /* مسار صريح بمدينتين (تصحيح E1): «أرخص رحلة من X إلى Y» تُجاب بأرخص رحلة موثقة على المسار نفسه (باتجاهيه) قبل منطق المدينة الواحدة، وإلا ببطاقة البحث الحي للمسار نفسه */
        if(cities.length >= 2 && wantFlight && !wantHotel){
          var rfE = null;
          [[cities[0], cities[1]], [cities[1], cities[0]]].forEach(function(pr){
            FLIGHTS.forEach(function(f, i){
              if(canonCityOf(f.from) === pr[0] && canonCityOf(f.to) === pr[1]){
                var pE = cheapest(f.price, seedFor("flight", i), "flight", f.prov).price;
                if(!rfE || pE < rfE.disp) rfE = {f: f, idx: i, disp: pE};
              }
            });
          });
          if(rfE){ agSayCard(agFill(S.flightIntro, {city: rfE.f.to}), agFlightCard(rfE, S), agPlainFlight(rfE, S)); return; }
          agSayCard(agFill(S.flightLive, {city: cities[1]}), agLiveFlightCard(cities[0], cities[1], S), "[بحث حي رحلة] " + cities[0] + " ← " + cities[1]);
          return;
        }
        var cc = cities[0] || (!country && !place ? AG_CTX.city : null);
        if(cc){
          /* النوع يغلب المدينة: «أرخص رحلة إلى X» بطاقة رحلة إلى X (أو بحثها الحي)، لا بطاقة فندق (تصحيح D2 — نفس نمط الفشل) */
          if(wantFlight && !wantHotel){
            var cfl = agCheapestFlightTo(cc);
            if(cfl){ agSayCard(agFill(S.flightIntro, {city: cc}), agFlightCard(cfl, S), agPlainFlight(cfl, S)); return; }
            var cplF = placeOf(cc);
            if(cplF){ agSayCard(agFill(S.flightLive, {city: cc}), agLiveFlightCard(cleanCity($("fromInput").value) || "باريس", cc, S), "[بحث حي رحلة] " + cc); return; }
          }
          var chs2 = agHotelsInCity(cc);
          if(chs2.length){ agSayCard(chs2.length === 1 ? agFill(S.cityIntro1, {city: cc}) : agFill(S.cityIntro, {city: cc, n: chs2.length, w: agCityWord(AG_LANG, chs2.length)}), agHotelCard(chs2[0], S), agPlainHotel(chs2[0], S)); return; }
          var cpl = placeOf(cc);
          if(cpl){ agSayCard(agFill(S.noHotels, {city: cpl.ar, country: cpl.country}), agLiveCard(cpl, S), agPlainLive(cpl, S)); return; }
        } else if(!country && AG_CTX.hotelIdx != null){
          var chh = {h: HOTELS[AG_CTX.hotelIdx], idx: AG_CTX.hotelIdx};
          agSayCard(null, agHotelCard(chh, S), agPlainHotel(chh, S));
          return;
        } else if(!country && !place){
          /* «الأرخص» بلا مدينة ولا بلد ولا سياق (تصحيح B2): نية الطيران — رحلة/طيارة/سفر — تُجاب بأرخص رحلة موثقة في كل البيانات، ونية الفندق بأرخص فندق موثق، ولا تسقط في رسالة عدم الفهم */
          if((wantFlight && !wantHotel) || (!wantHotel && /(^|\s)سفر(\s|$)/.test(msgN))){
            var gfl = agGlobalCheapestFlight();
            if(gfl){ agSayCard(S.cheapFlightIntro, agFlightCard(gfl, S), agPlainFlight(gfl, S)); return; }
          }
          if(wantHotel && !wantFlight){
            var ght = agGlobalCheapestHotel();
            if(ght){ agSayCard(null, agHotelCard(ght, S), agPlainHotel(ght, S)); return; }
          }
        }
      }

      /* وكيل الحجز (1): نية حجز صريحة — بطاقة العرض بمزوّديها وروابطهم + خطوات الشراء */
      if(wantBook){
        if(hotelHit){ agSayCard(null, agHotelCard(hotelHit, S), agPlainHotel(hotelHit, S)); agSayText(S.bookSteps); return; }
        if(cities.length >= 2 && !wantHotel){
          var bf = agRouteFlight(cities[0], cities[1]) || agRouteFlight(cities[1], cities[0]);
          if(bf){ agSayCard(null, agFlightCard(bf, S), agPlainFlight(bf, S)); agSayText(S.bookSteps); return; }
        }
        if(cities.length){
          /* النوع يغلب المدينة (تصحيح D2): سؤال حجز رحلة إلى مدينة يُجاب بمسار الطيران — بطاقة أرخص رحلة موثقة إليها أو بحثها الحي + خطوات الحجز — ولا يُجاب أبداً ببطاقة فندق؛ وبالمقابل سؤال حجز فندق لا يصل إلى بطاقات الرحلات أعلاه */
          if(wantFlight && !wantHotel){
            var bfl = agCheapestFlightTo(cities[0]);
            if(bfl){ agSayCard(agFill(S.flightIntro, {city: cities[0]}), agFlightCard(bfl, S), agPlainFlight(bfl, S)); agSayText(S.bookSteps); return; }
            agSayCard(agFill(S.flightLive, {city: cities[0]}), agLiveFlightCard(cleanCity($("fromInput").value) || "باريس", cities[0], S), "[بحث حي رحلة] " + cities[0]);
            agSayText(S.bookSteps); return;
          }
          var bh = agHotelsInCity(cities[0]);
          if(bh.length){ agSayCard(null, agHotelCard(bh[0], S), agPlainHotel(bh[0], S)); agSayText(S.bookSteps); return; }
          var bp = placeOf(cities[0]);
          if(bp){ agSayCard(null, agLiveCard(bp, S), agPlainLive(bp, S)); agSayText(S.bookSteps); return; }
        }
        if(AG_CTX.hotelIdx != null){ var bh2 = {h: HOTELS[AG_CTX.hotelIdx], idx: AG_CTX.hotelIdx}; agSayCard(null, agHotelCard(bh2, S), agPlainHotel(bh2, S)); agSayText(S.bookSteps); return; }
        agSayText(S.howto);
        return;
      }

      if(hotelHit){
        var intro = wantDiff ? agFill(S.diffIntro, {x: hotelHit.h.name}) : agFill(S.hotelIntro, {x: hotelHit.h.name});
        agSayCard(intro, agHotelCard(hotelHit, S), agPlainHotel(hotelHit, S));
        return;
      }

      if(wantTrip){
        var tm = agTripFor(cities[0] || (place ? place.ar : null));
        if(tm){ agSayCard(S.tripIntro, agTripCard(tm, S), agPlainTrip(tm, S)); return; }
      }

      if(cities.length >= 2 && wantFlight){
        var rf = agRouteFlight(cities[0], cities[1]) || agRouteFlight(cities[1], cities[0]);
        if(rf) agSayCard(agFill(S.routeIntro, {a: rf.f.from, b: rf.f.to}), agFlightCard(rf, S), agPlainFlight(rf, S));
        else agSayCard(agFill(S.routeLive, {a: cities[0], b: cities[1]}), agLiveFlightCard(cities[0], cities[1], S), "[بحث حي رحلة] " + cities[0] + " ← " + cities[1]);
        return;
      }

      if(cities.length){
        var city = cities[0];
        if(wantFlight && !wantHotel){
          var fl = agCheapestFlightTo(city);
          if(fl) agSayCard(agFill(S.flightIntro, {city: city}), agFlightCard(fl, S), agPlainFlight(fl, S));
          else agSayCard(agFill(S.flightLive, {city: city}), agLiveFlightCard(cleanCity($("fromInput").value) || "باريس", city, S), "[بحث حي رحلة] " + city);
          return;
        }
        var hs = agHotelsInCity(city);
        if(wantHotel && hs.length){
          /* زائر سمّى فندقاً غير موثق داخل مدينة موثقة: اعتذار صادق + أرخص بديل موثق */
          var stop = {"فندق": 1, "فنادق": 1, "في": 1, "سعر": 1, "اسعار": 1, "الاسعار": 1, "ما": 1, "هو": 1, "هي": 1, "كم": 1, "بكم": 1, "اريد": 1, "ابحث": 1, "عن": 1, "الى": 1, "ارخص": 1, "الارخص": 1, "افضل": 1, "الافضل": 1, "عندكم": 1, "لديكم": 1, "يوجد": 1, "هناك": 1, "من": 1, "على": 1, "بعد": 1, "قبل": 1, "الان": 1, "اعطني": 1, "اعطيني": 1, "وريني": 1, "the": 1, "hotel": 1, "hotels": 1, "in": 1, "price": 1, "prices": 1, "of": 1, "a": 1, "at": 1, "for": 1, "show": 1, "me": 1, "find": 1, "please": 1, "cheapest": 1, "best": 1, "прайс": 1, "покажи": 1, "самый": 1, "дешевый": 1, "дешёвый": 1, "el": 1, "la": 1, "los": 1, "las": 1, "un": 1, "una": 1, "en": 1, "de": 1, "del": 1, "hoteles": 1, "precio": 1, "precios": 1, "mas": 1, "barato": 1, "baratos": 1, "mejor": 1, "quiero": 1, "busco": 1, "hay": 1, "para": 1, "por": 1, "con": 1, "favor": 1, "donde": 1, "cuanto": 1, "cuesta": 1, "ciudad": 1, "vuelo": 1, "vuelos": 1, "cual": 1, "es": 1, "son": 1, "este": 1, "esta": 1, "dame": 1, "ver": 1, "muestra": 1, "necesito": 1, "otros": 1, "sitio": 1, "sitios": 1, "caro": 1, "caros": 1, "donde": 1, "cuando": 1, "porque": 1, "que": 1};
          var cityForms = {};
          AG_CITIES.forEach(function(c){ if(c.canon === city) c.forms.forEach(function(f){ cityForms[f] = 1; }); });
          [AG_RU_CITIES, AG_ES_CITIES].forEach(function(mp){ Object.keys(mp).forEach(function(k){ if(mp[k] === city) cityForms[k] = 1; }); });
          var gHit = agFindHotel(msgN, []);
          var unknownTok = !!gHit || msgN.split(/[^a-zA-Z0-9\u0600-\u06FF]+/).some(function(tk){
            return tk.length >= 4 && !stop[tk] && !cityForms[tk] && !AG_GENERIC_TOK[tk] && !AG_HOTEL_TOKENS[tk];
          });
          if(unknownTok && !AG_CHEAP_RE.test(msgN)) agSayText(S.unknownHotel);
        }
        if(hs.length){
          var intro2 = hs.length === 1 ? agFill(S.cityIntro1, {city: city}) : agFill(S.cityIntro, {city: city, n: hs.length, w: agCityWord(AG_LANG, hs.length)});
          agSayCard(intro2, agHotelCard(hs[0], S), agPlainHotel(hs[0], S));
          return;
        }
        var pl = placeOf(city) || place;
        if(pl){ agSayCard(agFill(S.noHotels, {city: pl.ar, country: pl.country}), agLiveCard(pl, S), agPlainLive(pl, S)); return; }
      }

      if(!hotelHit && /(عاصمه|capital|capitale|столиц)/i.test(msgN) && /(واش|ما هي|وش هي|what|quelle|какая|cual)/i.test(msgN)){ agSayText(S.fallback); return; }

      if(country){
        var chs = agHotelsInCountry(country[0]);
        if(chs.length){ agSayCard(agFill(S.countryIntro, {country: country[0]}), agHotelCard(chs[0], S), agPlainHotel(chs[0], S)); return; }
        var cap = resolvePlace(country[0]);
        if(cap){ agSayCard(agFill(S.noHotels, {city: cap.ar, country: cap.country}), agLiveCard(cap, S), agPlainLive(cap, S)); return; }
      }

      if(place){
        var hs3 = agHotelsInCity(place.ar);
        if(hs3.length){
          var intro3 = hs3.length === 1 ? agFill(S.cityIntro1, {city: place.ar}) : agFill(S.cityIntro, {city: place.ar, n: hs3.length, w: agCityWord(AG_LANG, hs3.length)});
          agSayCard(intro3, agHotelCard(hs3[0], S), agPlainHotel(hs3[0], S));
          return;
        }
        agSayCard(agFill(S.noHotels, {city: place.ar, country: place.country}), agLiveCard(place, S), agPlainLive(place, S));
        return;
      }

      /* وكيل الدعم والمشاكل (3): مشكلة أو شكوى لم تُجب من البيانات */
      if(AG_PROBLEM_RE.test(msgN) || AG_PROBLEM_RE.test(msg)){ AG_VIEW = "probDone"; agSayText(S.supportHelp); return; }
      if(!hotelHit && !cities.length && msg.length < 42 && AG_GREET_RE.test(msgN)){ agSayText(S.greet); return; }
      if(AG_DESTQ_RE.test(msgN) || AG_DESTQ_RE.test(msg)){ agSayText(agDestText(S)); return; }
      if(AG_THANKS_RE.test(msgN)){ agSayText(S.thanks); return; }
      if(AG_BYE_RE.test(msgN)){ agSayText(S.bye); return; }
      agSayText(S.fallback);
    });
  }

  /* ---------- leave a message + owner inbox (localStorage) ---------- */
  function agStoreRead(){ try { var v = localStorage.getItem(AG_INBOX_KEY); return v ? JSON.parse(v) : []; } catch(e){ return []; } }
  function agStoreWrite(arr){ try { localStorage.setItem(AG_INBOX_KEY, JSON.stringify(arr)); return true; } catch(e){ return false; } }
  function agSaveConversation(name, message){
    var arr = agStoreRead();
    arr.push({id: Date.now(), savedAt: new Date().toISOString(), lang: AG_LANG, name: name || "", message: message, transcript: AG_TRANSCRIPT.slice()});
    agStoreWrite(arr);
  }
  function agOpenLeaveForm(){
    if($("agInbox").classList.contains("open")) agToggleInbox(false);
    var S = agS(AG_LANG);
    agSayText(S.leaveIntro);
    var bub = agAddRow("agent");
    var wrap = document.createElement("div");
    wrap.className = "ag-card";
    wrap.style.marginTop = "0";
    var nameIn = document.createElement("input");
    nameIn.className = "ag-field"; nameIn.type = "text"; nameIn.placeholder = S.leaveNamePh; nameIn.style.marginTop = "0";
    var msgIn = document.createElement("textarea");
    msgIn.className = "ag-field"; msgIn.placeholder = S.leaveMsgPh;
    var saveBtn = document.createElement("button");
    saveBtn.type = "button"; saveBtn.className = "ag-book"; saveBtn.style.border = "0"; saveBtn.style.width = "100%"; saveBtn.textContent = S.leaveSaveBtn;
    wrap.appendChild(nameIn); wrap.appendChild(msgIn); wrap.appendChild(saveBtn);
    bub.appendChild(wrap);
    agMeta(bub, "agent");
    saveBtn.addEventListener("click", function(){
      var text = msgIn.value.trim();
      if(!text){ msgIn.focus(); return; }
      var name = nameIn.value.trim();
      AG_TRANSCRIPT.push({who: "visitor", text: "[رسالة للمالك] " + (name ? "(" + name + ") " : "") + text, ts: Date.now()});
      agSaveConversation(name, text);
      wrap.innerHTML = '<div style="font-weight:900;font-size:15px">✓</div>';
      agSayText(S.leaveSaved);
    });
    agScroll();
  }
  function agRecordText(r){
    var S = agS(r.lang || "ar");
    var lines = ["=== " + new Date(r.savedAt).toLocaleString() + " · " + (r.name || S.visitor) + " · " + (r.lang || "") + " ==="];
    (r.transcript || []).forEach(function(m){
      lines.push("[" + (m.who === "visitor" ? S.visitor : S.agentName) + "] " + new Date(m.ts).toLocaleTimeString() + " — " + m.text);
    });
    return lines.join("\n");
  }
  function agAllText(){ return agStoreRead().map(agRecordText).join("\n\n"); }
  function agCopyText(txt, btn){
    function done(){ if(btn){ var o = btn.textContent; btn.textContent = agS(AG_LANG).copied; setTimeout(function(){ btn.textContent = o; }, 1600); } }
    function fallback(){
      var ta = document.createElement("textarea");
      ta.value = txt; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch(e){}
      ta.remove(); done();
    }
    if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, fallback);
    else fallback();
  }
  function agRenderInbox(){
    var S = agS(AG_LANG), recs = agStoreRead(), box = $("agInbox");
    var html = '<h4>' + S.inboxTitle + '</h4><div class="sub">' + S.inboxSub + '</div>' +
      '<div class="bar"><button type="button" class="ag-mini" id="agBackChat">' + S.backChat + '</button>';
    if(recs.length) html += '<button type="button" class="ag-mini" id="agCopyAll">' + S.copyAll + '</button><button type="button" class="ag-mini solid" id="agExportAll">' + S.exportAll + '</button>';
    html += '</div>';
    if(!recs.length) html += '<div class="dir-empty">' + S.inboxEmpty + '</div>';
    recs.slice().reverse().forEach(function(r, ri){
      html += '<div class="ag-rec"><div class="hd"><span>👤 ' + agEscHtml(r.name || S.visitor) + '</span><span>' + new Date(r.savedAt).toLocaleString() + ' · ' + agEscHtml(r.lang || '') + '</span></div>';
      (r.transcript || []).forEach(function(m){
        html += '<div class="ln"><b>' + (m.who === "visitor" ? S.visitor : S.agentName) + ':</b> <span style="color:var(--faint);font-size:11px">' + new Date(m.ts).toLocaleTimeString() + '</span> ' + agEscHtml(m.text) + '</div>';
      });
      html += '<div style="margin-top:8px"><button type="button" class="ag-mini" data-ag-copy="' + (recs.length - 1 - ri) + '">' + S.copyOne + '</button></div></div>';
    });
    box.innerHTML = html;
    $("agBackChat").addEventListener("click", function(){ agToggleInbox(false); });
    if(recs.length){
      $("agCopyAll").addEventListener("click", function(){ agCopyText(agAllText(), this); });
      $("agExportAll").addEventListener("click", function(){
        try {
          var blob = new Blob([agAllText()], {type: "text/plain;charset=utf-8"});
          var a = document.createElement("a");
          a.href = URL.createObjectURL(blob); a.download = "safarna-messages.txt";
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function(){ URL.revokeObjectURL(a.href); }, 2000);
        } catch(e){}
      });
      box.querySelectorAll("[data-ag-copy]").forEach(function(b){
        b.addEventListener("click", function(){ agCopyText(agRecordText(agStoreRead()[+b.getAttribute("data-ag-copy")]), b); });
      });
    }
  }
  function agToggleInbox(force){
    var box = $("agInbox");
    var open = (force !== undefined) ? force : !box.classList.contains("open");
    if(open){
      agRenderInbox();
      box.classList.add("open");
      $("agMsgs").style.display = "none"; $("agQuick").style.display = "none"; $("agForm").style.display = "none";
    } else {
      box.classList.remove("open");
      $("agMsgs").style.display = ""; $("agQuick").style.display = ""; $("agForm").style.display = "";
      agScroll();
    }
  }

  /* ---------- panel wiring ---------- */
  function agOpenPanel(){
    $("agPanel").classList.add("open");
    $("agFab").style.display = "none";
    if(!AG_GREETED){
      AG_GREETED = true;
      AG_VIEW = "main"; AG_TOPIC = "gen";
      agSayText(agS(AG_LANG).proGreet);
      agRenderQuick();
    }
    setTimeout(function(){ try { $("agText").focus(); } catch(e){} }, 90);
  }
  function agClosePanel(){
    $("agPanel").classList.remove("open");
    $("agFab").style.display = "";
  }
  function agInit(){
    agBuildCities();
    agBuildHotelTokens();
    agRenderQuick();
    $("agMsgs").addEventListener("click", function(e){
      var a = e.target && e.target.closest ? e.target.closest('a[href="#gifts"]') : null;
      if(a) agClosePanel();
    });
    $("agFab").addEventListener("click", agOpenPanel);
    $("agClose").addEventListener("click", agClosePanel);
    $("agInboxBtn").addEventListener("click", function(){ agToggleInbox(); });
    $("agForm").addEventListener("submit", function(e){
      e.preventDefault();
      var v = $("agText").value;
      if(!v.trim()) return;
      $("agText").value = "";
      agMe(v.trim());
      agAnswer(v);
    });
  }

  setType("flight");

  /* ---------- booking visuals wiring (one-click intact: no preventDefault) ---------- */
  (function(){
    if(!document.addEventListener) return;
    var PROV = {"search.hotellook.com":"Hotellook","www.booking.com":"Booking.com","booking.com":"Booking.com","www.expedia.com":"Expedia","expedia.com":"Expedia","www.aviasales.com":"Aviasales","aviasales.com":"Aviasales","www.skyscanner.com":"Skyscanner","skyscanner.com":"Skyscanner","www.kayak.com":"Kayak","kayak.com":"Kayak","www.momondo.com":"Momondo","momondo.com":"Momondo","www.hotels.com":"Hotels.com","hotels.com":"Hotels.com"};
    function show(a){
      var ov = document.getElementById("bkOverlay"); if(!ov) return;
      var kind = a.getAttribute("data-bk-kind") || "hotel";
      var card = a.closest ? a.closest(".rcard, .deal-card, .ag-card, article") : null;
      var img = card && card.querySelector ? card.querySelector("img") : null;
      var tEl = card && card.querySelector ? card.querySelector("h3, .rcard-name, .ag-card-name, .route-name") : null;
      var pEl = card && card.querySelector ? card.querySelector(".new, .side-price") : null;
      var host = ""; try { host = new URL(a.href).hostname; } catch(e){}
      var S = window.__sfStr ? window.__sfStr() : null, F = window.__sfFill;
      var prov = PROV[host] || host || (S ? S.bkProvider : "المزود");
      var bg = ov.querySelector(".bk-bg"), fg = ov.querySelector(".bk-fg");
      ov.classList.toggle("bk-flight", kind === "flight");
      ov.classList.toggle("bk-stay", kind !== "flight");
      if(kind === "flight"){ bg.style.backgroundImage = "url('assets/hero.webp')"; }
      else if(img && img.src){ bg.style.backgroundImage = "url('" + img.src + "')"; fg.src = img.src; }
      else { bg.style.backgroundImage = "url('assets/hero.webp')"; fg.removeAttribute("src"); }
      ov.querySelector(".bk-title").textContent = tEl ? tEl.textContent.trim() : (S ? S.bkDefaultTitle : "عرضك المختار في سفرنا");
      ov.querySelector(".bk-meta").textContent = (S && F) ? F(S.bkMeta, {prov:prov, price:(pEl ? " · " + pEl.textContent.trim() : "")}) : ("الأرخص عند " + prov + (pEl ? " · " + pEl.textContent.trim() : "") + " — فتحنا لك صفحة المزود في نافذة جديدة، أكمل حجزك هناك بأمان. ولو ما تفتحتش النافذة، اضغط الزر تحت.");
      ov.querySelector(".bk-go").href = a.href;
      ov.hidden = false;
      if(document.body && document.body.style) document.body.style.overflow = "hidden";
    }
    function hide(){ var ov = document.getElementById("bkOverlay"); if(ov){ ov.hidden = true; if(document.body && document.body.style) document.body.style.overflow = ""; } }
    document.addEventListener("click", function(e){
      if(e.target.closest && e.target.closest(".bk-close")){ hide(); return; }
      var a = e.target.closest ? e.target.closest("a.book-btn, a.ag-book, a.deal-card") : null;
      if(a && !a.closest("#bkOverlay")) show(a);
      else if(e.target && e.target.id === "bkOverlay") hide();
    });
    document.addEventListener("keydown", function(e){ if(e.key === "Escape") hide(); });
  })();
  agInit();
})();

/* ===== شركاء سفرنا: دليل الشركاء + خدمات بالطلب (Dec 2026) ===== */
(function(){
  var grid = document.getElementById("partnersGrid");
  if(!grid || typeof PARTNERS === "undefined") return;
  var searchEl = document.getElementById("partnerSearch"),
      cityEl = document.getElementById("partnerCity"),
      profEl = document.getElementById("partnerProf"),
      emptyEl = document.getElementById("partnersEmpty"),
      countEl = document.getElementById("partnersCount");
  function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g, function(ch){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]; }); }
  var PROF_I18N = {
    "وكالة سفر وسياحة": { fr:"Agence de voyages et de tourisme", en:"Travel & tourism agency", es:"Agencia de viajes y turismo", ru:"Агентство путешествий и туризма" },
    "وكالة حج وعمرة": { fr:"Agence Hajj et Omra", en:"Hajj & Umrah agency", es:"Agencia de Hajj y Umrah", ru:"Агентство хаджа и умры" },
    "وكالة عمرة": { fr:"Agence Omra", en:"Umrah agency", es:"Agencia de Umrah", ru:"Агентство умры" },
    "وكالة سفر إلكترونية": { fr:"Agence de voyages en ligne", en:"Online travel agency", es:"Agencia de viajes en línea", ru:"Онлайн-агентство путешествий" },
    "رحلات صحراوية وسياحة": { fr:"Excursions désertiques et tourisme", en:"Desert tours & tourism", es:"Excursiones al desierto y turismo", ru:"Пустынные туры и туризм" },
    "وكالة سفر وسياحة وكراء سيارات": { fr:"Agence de voyages, tourisme et location de voitures", en:"Travel, tourism & car rental agency", es:"Agencia de viajes, turismo y alquiler de coches", ru:"Агентство путешествий, туризма и аренды авто" }
  };
  function plang(){ return window.__sfCurLang ? window.__sfCurLang() : "ar"; }
  function pstr(){ return window.__sfStr ? window.__sfStr() : null; }
  function pfill(t, m){ return window.__sfFill ? window.__sfFill(t, m) : t; }
  function profDisp(pr){ var l = plang(); return (l !== "ar" && PROF_I18N[pr] && PROF_I18N[pr][l]) || pr; }
  function cityDisp(c){
    if(!window.__sfDispCity) return c;
    var d = window.__sfDispCity(c);
    if(d !== c) return d;
    var parts = String(c).split("،");
    if(parts.length < 2) return c;
    var out = parts.map(function(x){ return window.__sfDispCity(x.trim()); });
    for(var i = 0; i < out.length; i++){ if(out[i] === parts[i].trim()) return c; }
    return out.join(", ");
  }
  var cities = [], profs = [];
  PARTNERS.forEach(function(p){
    if(cities.indexOf(p.c) < 0) cities.push(p.c);
    if(profs.indexOf(p.p) < 0) profs.push(p.p);
  });
  cities.sort(); profs.sort();
  cities.forEach(function(c){ var o=document.createElement("option"); o.value=c; o.textContent=cityDisp(c); cityEl.appendChild(o); });
  profs.forEach(function(c){ var o=document.createElement("option"); o.value=c; o.textContent=c; profEl.appendChild(o); });
  function card(p){
    var S = pstr();
    var h = '<article class="partner-card">';
    h += '<div class="pc-top"><h3>' + esc(p.n) + '</h3>' + (p.v ? '<span class="pc-badge">' + (S ? S.partnerVerified : "✓ موثّق") + '</span>' : '') + '</div>';
    h += '<p class="pc-prof">' + esc(profDisp(p.p)) + ' · ' + esc(cityDisp(p.c)) + '</p>';
    if(p.cov) h += '<p class="pc-cov">📍 ' + esc(p.cov) + '</p>';
    if(p.d) h += '<p class="pc-desc">' + esc(p.d) + '</p>';
    if(p.veh) h += '<p class="pc-veh">🚗 ' + esc(p.veh) + '</p>';
    h += '<div class="pc-actions"><a class="pc-call" href="tel:' + esc(p.tel) + '" aria-label="' + (S ? pfill(S.partnerCallAria, {name:esc(p.n)}) : ("اتصال بـ" + esc(p.n))) + '">📞 <span dir="ltr">' + esc(p.ph) + '</span></a>';
    if(p.wa) h += '<a class="pc-wa" href="https://wa.me/' + esc(p.wa) + '" target="_blank" rel="noopener">' + (S ? S.partnerWhats : "واتساب") + '</a>';
    h += '</div></article>';
    return h;
  }
  function render(){
    var q = (searchEl.value || "").trim(), c = cityEl.value, pr = profEl.value;
    var list = PARTNERS.filter(function(p){
      if(c && p.c !== c) return false;
      if(pr && p.p !== pr) return false;
      if(q && (p.n + " " + p.p + " " + p.c + " " + (p.cov||"") + " " + (p.d||"")).indexOf(q) < 0) return false;
      return true;
    });
    grid.innerHTML = list.map(card).join("");
    if(countEl) countEl.textContent = pstr() ? pfill(pstr().partnerCount, {a:list.length, b:PARTNERS.length}) : (list.length + " / " + PARTNERS.length + " شريك");
    if(emptyEl) emptyEl.style.display = list.length ? "none" : "block";
  }
  searchEl.addEventListener("input", render);
  cityEl.addEventListener("change", render);
  profEl.addEventListener("change", render);
  /* قناة مستقلة لتحديث لغة الدليل: عناصر التحكم الثابتة (placeholder وaria-label وخيارا
     «الكل») تترجمها تمريرات applyLang من سمات الترجمة نفسها المحفوظة على العناصر؛ نعيد
     تأكيدها هنا من السمات نفسها، ويُستدعى التحديث أيضاً من مستمع نقر خاص بأزرار اللغة
     (مؤجّل بصفر حتى يكتمل معالج المبدّل نفسه) — فلا يبقى الدليل رهينة سلسلة إعادة الرسم.
     القيم العربية الأصلية محفوظة عند التهيئة قبل أي تبديل، ووضع العربية يبقى مطابقاً. */
  var AR_PH = searchEl ? searchEl.getAttribute("placeholder") : null,
      AR_SAL = searchEl ? searchEl.getAttribute("aria-label") : null,
      AR_CAL = cityEl ? cityEl.getAttribute("aria-label") : null,
      AR_PAL = profEl ? profEl.getAttribute("aria-label") : null,
      AR_C0 = (cityEl && cityEl.options[0]) ? cityEl.options[0].textContent : null,
      AR_P0 = (profEl && profEl.options[0]) ? profEl.options[0].textContent : null;
  function reassertTools(){
    var l = plang();
    function setA(el, attr, key, arVal){
      if(!el) return;
      if(l === "ar"){ if(arVal !== null && arVal !== undefined) el.setAttribute(attr, arVal); return; }
      var v = el.getAttribute(key + l);
      if(v !== null) el.setAttribute(attr, v);
    }
    setA(searchEl, "placeholder", "data-ph-", AR_PH);
    setA(searchEl, "aria-label", "data-al-", AR_SAL);
    setA(cityEl, "aria-label", "data-al-", AR_CAL);
    setA(profEl, "aria-label", "data-al-", AR_PAL);
    function setO(sel, arVal){
      if(!sel || !sel.options[0]) return;
      var o = sel.options[0];
      if(l === "ar"){ if(arVal !== null && arVal !== undefined) o.textContent = arVal; return; }
      var v = o.getAttribute("data-" + l);
      if(v !== null) o.textContent = v;
    }
    setO(cityEl, AR_C0);
    setO(profEl, AR_P0);
  }
  window.__sfPartnersLang = function(){
    if(cityEl) Array.prototype.forEach.call(cityEl.options, function(o){ if(o.value) o.textContent = cityDisp(o.value); });
    if(profEl) Array.prototype.forEach.call(profEl.options, function(o){ if(o.value) o.textContent = profDisp(o.value); });
    reassertTools();
    render();
  };
  document.querySelectorAll(".lang-bar button").forEach(function(b){
    b.addEventListener("click", function(){
      setTimeout(function(){ if(window.__sfPartnersLang) window.__sfPartnersLang(); }, 0);
    });
  });
  render();
  document.querySelectorAll("[data-open-chat]").forEach(function(btn){
    btn.addEventListener("click", function(){
      var fab = document.getElementById("agFab");
      if(fab) fab.click();
    });
  });
})();

/* ============ gift greeter: التميمة تعرض قسم الهدايا مرة واحدة في الجلسة ============ */
(function(){
  var KEY = "sfGiftGreet1";
  try{ if(window.sessionStorage && sessionStorage.getItem(KEY)) return; }catch(e){}
  var bubble = document.getElementById("giftBubble");
  if(!bubble) return;
  function mark(){ try{ sessionStorage.setItem(KEY, "1"); }catch(e){} }
  function hide(){ bubble.hidden = true; mark(); }
  var closeBtn = document.getElementById("giftBubbleClose");
  if(closeBtn) closeBtn.addEventListener("click", hide);
  var cta = document.getElementById("giftBubbleCta");
  if(cta) cta.addEventListener("click", hide);
  window.setTimeout(function(){ bubble.hidden = false; mark(); }, 3000);

  /* ---------- automatic offer expiry ----------
     Any offer card carrying data-expires="YYYY-MM-DD" is hidden once that
     date has fully passed (visitor's local day), so expired offers can
     never stay live silently. Cards without the attribute are open-ended. */
  function hideExpiredOffers(){
    var today = new Date(); today.setHours(0,0,0,0);
    document.querySelectorAll("[data-expires]").forEach(function(el){
      var parts = (el.getAttribute("data-expires") || "").split("-");
      if(parts.length !== 3) return;
      var end = new Date(+parts[0], +parts[1]-1, +parts[2]);
      if(today > end){ el.style.display = "none"; el.setAttribute("aria-hidden","true"); }
    });
  }
  if(document.readyState === "loading"){
    document.addEventListener("DOMContentLoaded", hideExpiredOffers);
  } else { hideExpiredOffers(); }

})();
