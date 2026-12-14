(function () {
  "use strict";
  const WHATSAPP_NUMBER = "919009690032";
  const today = new Date();
  const todayString = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, "0"), String(today.getDate()).padStart(2, "0")].join("-");
  document.querySelectorAll("[data-current-year]").forEach((node) => { node.textContent = String(new Date().getFullYear()); });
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
      const message = [
        "Hello Accuotel Hotels, I would like to enquire about a stay.",
        "Hotel: " + hotel,
        "Guest name: " + name,
        "Mobile: " + phone,
        "Check-in: " + arrival,
        "Check-out: " + departure,
        "Guests: " + guests,
        "Please confirm availability and booking details."
      ].join("\n");
      const whatsappUrl = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(message);
      if (feedback) feedback.textContent = "Opening WhatsApp with your enquiry details…";
      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    });
  });
})();