(function () {
  "use strict";
  const WHATSAPP_NUMBER = "919009690032";
  const RATE_CONFIG = {
    "Accuotel Inn Lavish Villa": { rooms: { "Deluxe": { "EP - Room only": 1200, "CP - Breakfast": 1500 } } },
    "Accuotel Inn Saurabh": { rooms: {
      "Deluxe": { "EP - Room only": 1100, "CP - Breakfast": 1350 },
      "Family": { "EP - Room only": 1500, "CP - Breakfast": 2100 }
    } },
    "Accuotel Inn SVL": { rooms: { "Standard": { "EP - Room only": 1200 }, "Family": { "EP - Room only": 1600 } }, occupancyRates: { "Standard": { "Single occupancy": 1100, "Double occupancy": 1200 }, "Family": { "Single occupancy": 1400, "Double occupancy": 1600 } }, extraPersonRate: 800 }
  };
  const formatINR = (n) => new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(n);
  const toDateString = (d) => [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
  const todayString = toDateString(new Date());
  document.querySelectorAll("[data-current-year]").forEach(n=>{n.textContent=String(new Date().getFullYear());});
  const params = new URLSearchParams(window.location.search);
  const hotelParam = params.get("hotel");

  document.querySelectorAll("[data-booking-form]").forEach(form=>{
    const checkin=form.elements.namedItem("checkin"), checkout=form.elements.namedItem("checkout");
    const feedback=form.querySelector("[data-form-feedback]");
    const direct=form.dataset.bookingMode==="direct";
    const hotelSelect=form.elements.namedItem("hotel");
    const roomSelect=form.elements.namedItem("roomCategory");
    const mealSelect=form.elements.namedItem("mealPlan");
    const rateLabel=form.querySelector("[data-rate-per-night]");
    const estimateLabel=form.querySelector("[data-rate-estimate]");
    const occupancySelect=form.elements.namedItem("occupancy");
    const extraPersonsSelect=form.elements.namedItem("extraPersons");
    const occupancyFields=form.querySelector("[data-occupancy-fields]");
    const extraPersonNote=form.querySelector("[data-extra-person-note]");
    if(checkin)checkin.min=todayString;
    if(checkout)checkout.min=todayString;
    const nightsCount=()=>{
      if(!checkin?.value||!checkout?.value)return 0;
      const [y1,m1,d1]=checkin.value.split("-").map(Number),[y2,m2,d2]=checkout.value.split("-").map(Number);
      return Math.round((Date.UTC(y2,m2-1,d2)-Date.UTC(y1,m1-1,d1))/86400000);
    };
    const setOpts=(select,values,placeholder)=>{
      if(!select)return;
      select.replaceChildren();
      const first=document.createElement("option");first.value="";first.textContent=placeholder;first.disabled=true;first.selected=true;select.appendChild(first);
      values.forEach(v=>{const o=document.createElement("option");o.value=v;o.textContent=v;select.appendChild(o);});
    };
    const currentRate=()=>{
      const config=RATE_CONFIG[hotelSelect?.value||""];
      if(config?.occupancyRates) return config.occupancyRates[roomSelect?.value||""]?.[occupancySelect?.value||"Double occupancy"] ?? null;
      return config?.rooms?.[roomSelect?.value||""]?.[mealSelect?.value||""] ?? null;
    };
    const currentExtraPersonRate=()=>RATE_CONFIG[hotelSelect?.value||""]?.extraPersonRate||0;
    const currentExtraPersons=()=>Number(extraPersonsSelect?.value||0);
    const updatePrice=()=>{
      if(!direct)return;
      if(!hotelSelect?.value||!roomSelect?.value||!mealSelect?.value){
        if(rateLabel)rateLabel.textContent="Select a hotel, room and meal plan";
        if(estimateLabel)estimateLabel.textContent="Select stay dates and rooms to calculate an estimate.";
        return;
      }
      const rate=currentRate();
      if(rate===null){
        if(rateLabel)rateLabel.textContent="Current rate on request";
        if(estimateLabel)estimateLabel.textContent="Our team will quote the current rate before confirming the booking.";
        return;
      }
      const occupancy=occupancySelect?.value||"Double occupancy";
      const extras=currentExtraPersons(),extraRate=currentExtraPersonRate();
      if(rateLabel)rateLabel.textContent=formatINR(rate)+" / room / night"+(RATE_CONFIG[hotelSelect.value]?.occupancyRates?" ("+occupancy+")":"");
      const nights=nightsCount(),rv=String(form.elements.namedItem("rooms")?.value||"1"),rc=rv==="5+"?5:Number(rv);
      if(nights>0){
        const base=rate*nights*rc,extra=extras*extraRate*nights*rc,total=base+extra;
        const extraText=extra>0?" Includes "+formatINR(extra)+" extra-person charges.":"";
        if(estimateLabel)estimateLabel.textContent="Estimated total: "+formatINR(total)+" for "+nights+" night(s), "+rv+" room(s)."+extraText+" Final price is subject to team confirmation.";
      }else if(estimateLabel)estimateLabel.textContent="Select check-in and check-out dates to calculate your estimated stay total.";
    };
    const updateMeals=()=>{
      if(!direct||!hotelSelect||!roomSelect||!mealSelect)return;
      const plans=Object.keys(RATE_CONFIG[hotelSelect.value]?.rooms?.[roomSelect.value]||{});
      setOpts(mealSelect,plans,"Select a meal plan");
      if(plans.length===1)mealSelect.value=plans[0];
      updatePrice();
    };
    const updateRooms=()=>{
      if(!direct||!hotelSelect||!roomSelect||!mealSelect)return;
      const config=RATE_CONFIG[hotelSelect.value];
      const rooms=Object.keys(config?.rooms||{});
      if(occupancyFields)occupancyFields.hidden=!config?.occupancyRates;
      if(extraPersonNote)extraPersonNote.hidden=!config?.extraPersonRate;
      if(occupancySelect)occupancySelect.value="Double occupancy";
      if(extraPersonsSelect)extraPersonsSelect.value="0";
      setOpts(roomSelect,rooms,"Select a room category");setOpts(mealSelect,[],"Select room first");
      if(rooms.length===1)roomSelect.value=rooms[0];
      if(roomSelect.value)updateMeals();else updatePrice();
    };
    if(direct&&hotelSelect){
      hotelSelect.addEventListener("change",updateRooms);
      roomSelect?.addEventListener("change",updateMeals);mealSelect?.addEventListener("change",updatePrice);
      occupancySelect?.addEventListener("change",updatePrice);extraPersonsSelect?.addEventListener("change",updatePrice);
      form.elements.namedItem("rooms")?.addEventListener("change",updatePrice);
      if(hotelParam&&Array.from(hotelSelect.options).some(o=>o.value===hotelParam))hotelSelect.value=hotelParam;
      if(hotelSelect.value)updateRooms();
    }
    if(checkin&&checkout){
      checkin.addEventListener("change",()=>{checkout.min=checkin.value||todayString;if(checkout.value&&checkin.value&&checkout.value<=checkin.value)checkout.value="";updatePrice();});
      checkout.addEventListener("change",updatePrice);
    }
    form.addEventListener("submit",event=>{
      event.preventDefault();if(!form.reportValidity())return;
      const values=new FormData(form),name=String(values.get("name")||"").trim(),phone=String(values.get("phone")||"").trim();
      const hotel=form.dataset.propertyMode==="fixed"?String(form.querySelector('input[name="hotel"]')?.value||"").trim():String(values.get("hotel")||"").trim();
      const arrival=String(values.get("checkin")||""),departure=String(values.get("checkout")||""),digits=phone.replace(/\D/g,"");
      if(!hotel){if(feedback)feedback.textContent="Please select a hotel.";return;}
      if(digits.length<10||digits.length>15){if(feedback)feedback.textContent="Please enter a valid mobile number.";return;}
      if(arrival<todayString){if(feedback)feedback.textContent="Check-in date cannot be in the past.";return;}
      if(departure<=arrival){if(feedback)feedback.textContent="Check-out must be after check-in.";return;}
      let message;
      if(direct){
        const rooms=String(values.get("rooms")||""),category=String(values.get("roomCategory")||""),plan=String(values.get("mealPlan")||"");
        const adults=String(values.get("adults")||""),children=String(values.get("children")||"0");
        const email=String(values.get("email")||"").trim(),special=String(values.get("specialRequests")||"").trim();
        if(!rooms||!category||!plan||!adults){if(feedback)feedback.textContent="Please complete room and guest details.";return;}
        if(values.get("bookingConsent")!=="yes"){if(feedback)feedback.textContent="Please confirm the booking request process.";return;}
        const rate=currentRate(),nights=nightsCount(),roomCount=rooms==="5+"?5:Number(rooms);
        const occupancy=occupancySelect?.value||"Double occupancy";
        const extraPersons=currentExtraPersons(),extraRate=currentExtraPersonRate();
        const rateText=rate===null?"Current rate to be quoted by Accuotel team":formatINR(rate)+" per room per night"+(RATE_CONFIG[hotel]?.occupancyRates?" ("+occupancy+")":"");
        const estimate=rate===null||!nights?"To be quoted by Accuotel team":formatINR((rate+extraPersons*extraRate)*nights*roomCount)+" estimated total for "+nights+" night(s), "+rooms+" room(s)";
        message=[
          "DIRECT BOOKING REQUEST — ACCUOTEL HOTELS","Hotel: "+hotel,"Room category: "+category,"Meal plan: "+plan,"Occupancy: "+occupancy,
          "Extra persons per room: "+extraPersons,"Extra-person rate: "+(extraRate?formatINR(extraRate)+" per extra person per room per night":"As applicable / confirm with team"),
          "Rate: "+rateText,"Estimated stay amount: "+estimate,
          "Check-in: "+arrival,"Check-out: "+departure,"Rooms requested: "+rooms,"Adults: "+adults,"Children: "+children,"Lead guest: "+name,"Mobile: "+phone,
          email?"Email: "+email:"",special?"Special requests: "+special:"",
          "","Please check live inventory, confirm the final rate and send me a booking reference. This request is pending and is not confirmed until Accuotel Hotels sends written confirmation."
        ].filter(Boolean).join("\n");
      }else{
        message=["Hello Accuotel Hotels, I would like to enquire about a stay.","Hotel: "+hotel,"Guest name: "+name,"Mobile: "+phone,"Check-in: "+arrival,"Check-out: "+departure,"Guests: "+String(values.get("guests")||""),"Please confirm availability and booking details."].join("\n");
      }
      if(feedback)feedback.textContent=direct?"Opening WhatsApp with your booking request…":"Opening WhatsApp with your enquiry details…";
      window.open("https://wa.me/"+WHATSAPP_NUMBER+"?text="+encodeURIComponent(message),"_blank","noopener,noreferrer");
    });
  });

  const heroImage=document.querySelector("[data-hero-slideshow]");
  if(heroImage){
    const slides=[
      {name:"Accuotel Inn Lavish Villa",image:"assets/images/lavish-exterior.webp",position:"center 52%"},
      {name:"Accuotel Inn Saurabh",image:"assets/images/saurabh-exterior.webp",position:"center 38%"},
      {name:"Accuotel Inn SVL",image:"assets/images/svl1.jpg",position:"center 50%"}
    ];
    const caption=document.querySelector("[data-hero-caption]");let active=Math.floor(Math.random()*slides.length);
    slides.forEach(s=>{const img=new Image();img.src=s.image;});
    const show=(i,immediate)=>{
      const slide=slides[i],apply=()=>{heroImage.style.backgroundImage='url("'+slide.image+'")';heroImage.style.backgroundPosition=slide.position;heroImage.setAttribute("aria-label",slide.name);if(caption)caption.textContent=slide.name+" · Indore";heroImage.style.opacity="1";};
      if(immediate)apply();else{heroImage.style.opacity="0";window.setTimeout(apply,300);}
    };
    show(active,true);
    if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches)window.setInterval(()=>{active=(active+1)%slides.length;show(active,false);},6000);
  }
})();