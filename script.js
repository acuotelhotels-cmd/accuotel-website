(function () {
  "use strict";
  const WHATSAPP_NUMBER = "919009690032";
  const today = new Date();
  const todayString = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, "0"), String(today.getDate()).padStart(2, "0")].join("-");
  document.querySelectorAll("[data-current-year]").forEach((node) => { node.textContent = String(new Date().getFullYear()); });
  const bookingUrlParams = new URLSearchParams(window.location.search);
  const bookingHotelParam = bookingUrlParams.get("hotel");
  document.querySelectorAll('[data-booking-mode="direct"] select[name="hotel"]').forEach((select) => {
    if (bookingHotelParam && Array.from(select.options).some((option) => option.value === bookingHotelParam)) {
      select.value = bookingHotelParam;
    }
  });

  document.querySelectorAll("[data-booking-form]").forEach((form) => {
    const checkin = form.elements.namedItem("checkin");
    const checkout = form.elements.namedItem("checkout");
    const feedback = form.querySelector("[data-form-feedback]");
    if (checkin) checkin.min = todayString;
    if (checkout) checkout.min = todayString;
    if (checkin && checkout) {
      checkin.addEventListener("change", () => {
        checkout.min = checkin.value || todayString;
        if (checkout.value && checkin.value && checkout.value <= checkin.value) checkout.value = "";
      });
    }
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const values = new FormData(form);
      const name = String(values.get("name") || "").trim();
      const phone = String(values.get("phone") || "").trim();
      const hotel = form.dataset.propertyMode === "fixed"
        ? String(form.querySelector('input[name="hotel"]')?.value || "").trim()
        : String(values.get("hotel") || "").trim();
      const arrival = String(values.get("checkin") || "");
      const departure = String(values.get("checkout") || "");
      const guests = String(values.get("guests") || "");
      const phoneDigits = phone.replace(/\D/g, "");
      if (!hotel) { if (feedback) feedback.textContent = "Please select a hotel."; return; }
      if (phoneDigits.length < 10 || phoneDigits.length > 15) { if (feedback) feedback.textContent = "Please enter a valid mobile number."; return; }
      if (arrival < todayString) { if (feedback) feedback.textContent = "Check-in date cannot be in the past."; return; }
      if (departure <= arrival) { if (feedback) feedback.textContent = "Check-out must be after check-in."; return; }

      let message;
      if (form.dataset.bookingMode === "direct") {
        const rooms = String(values.get("rooms") || "");
        const roomPreference = String(values.get("roomPreference") || "Any available room");
        const adults = String(values.get("adults") || "");
        const children = String(values.get("children") || "0");
        const email = String(values.get("email") || "").trim();
        const specialRequests = String(values.get("specialRequests") || "").trim();
        const consent = values.get("bookingConsent") === "yes";
        if (!rooms || !adults || children === "") { if (feedback) feedback.textContent = "Please complete room and guest details."; return; }
        if (!consent) { if (feedback) feedback.textContent = "Please confirm that you understand the booking request process."; return; }
        message = [
          "DIRECT BOOKING REQUEST — ACCUOTEL HOTELS",
          "Hotel: " + hotel,
          "Check-in: " + arrival,
          "Check-out: " + departure,
          "Rooms requested: " + rooms,
          "Room preference: " + roomPreference,
          "Adults: " + adults,
          "Children: " + children,
          "Lead guest: " + name,
          "Mobile: " + phone,
          email ? "Email: " + email : "",
          specialRequests ? "Special requests: " + specialRequests : "",
          "",
          "Please check live availability, share the applicable rate and confirm the reservation. I understand this request is not confirmed until Accuotel Hotels replies."
        ].filter(Boolean).join("\n");
      } else {
        message = [
          "Hello Accuotel Hotels, I would like to enquire about a stay.",
          "Hotel: " + hotel,
          "Guest name: " + name,
          "Mobile: " + phone,
          "Check-in: " + arrival,
          "Check-out: " + departure,
          "Guests: " + guests,
          "Please confirm availability and booking details."
        ].join("\n");
      }
      const whatsappUrl = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(message);
      if (feedback) feedback.textContent = form.dataset.bookingMode === "direct" ? "Opening WhatsApp with your booking request…" : "Opening WhatsApp with your enquiry details…";
      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    });
  });
  // Rotate the homepage hero through the three active hotel properties.
  const heroImage = document.querySelector("[data-hero-slideshow]");
  if (heroImage) {
    const hotelSlides = [
      { name: "Accuotel Inn Lavish Villa", image: "assets/images/lavish-exterior.webp", position: "center 52%" },
      { name: "Accuotel Inn Saurabh", image: "assets/images/saurabh-exterior.webp", position: "center 38%" },
      { name: "Accuotel Inn SVL", image: "assets/images/svl1.jpg", position: "center 50%" }
    ];
    const heroCaption = document.querySelector("[data-hero-caption]");
    let activeSlide = Math.floor(Math.random() * hotelSlides.length);

    // Preload the property photos to keep transitions smooth.
    hotelSlides.forEach((slide) => {
      const preload = new Image();
      preload.src = slide.image;
    });

    const showHotelSlide = (slideIndex, immediate) => {
      const slide = hotelSlides[slideIndex];
      const applySlide = () => {
        heroImage.style.backgroundImage = 'url("' + slide.image + '")';
        heroImage.style.backgroundPosition = slide.position;
        heroImage.setAttribute("aria-label", slide.name);
        if (heroCaption) heroCaption.textContent = slide.name + " · Indore";
        heroImage.style.opacity = "1";
      };

      if (immediate) {
        applySlide();
      } else {
        heroImage.style.opacity = "0";
        window.setTimeout(applySlide, 300);
      }
    };

    // Pick a different starting property on each visit, then rotate every 6 seconds.
    showHotelSlide(activeSlide, true);
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.setInterval(() => {
        activeSlide = (activeSlide + 1) % hotelSlides.length;
        showHotelSlide(activeSlide, false);
      }, 6000);
    }
  }

})();