
// Objekt som hanterar personliga uppgifter
const state = {
    name: "",
    email: "",
    date: "",
    time: ""
}

// Simulerad backend med redan bokade tider, justera datum för testning
const unavailableTimeSlots = {
    "2026-06-07": ["07:30","08:00", "08:30", "09:00", "09:30"],
    "2026-06-08": ["07:30", "08:00", "08:30"]
};


//Översättningsobjekt för svenska och engelska
const translations = {
    sv: {
        darkModeToggle: "🌙",
        lightModeToggle: "☀️",
        nameRequired: "Namn är obligatoriskt.",
        invalidName: "Ange för och efternamn.",
        emailRequired: "Email är obligatoriskt.",
        invalidEmail: "Ange en giltig emailadress, exempel@exempeldom.com",
        formError: "Formuläret innehåller fel.",
        selectTime: "Välj datum och tid.",
        selectedSlot: (time) => `Vald tid ${time}`,
        firstAvailable: (time, date) => `Första lediga tid hittad ${time} den ${date}`,
        searchingNext: "Inga lediga tider idag, söker nästa dag...",
        noSlots: "Inga tillgängliga tider de kommande dagarna",
        noDate: "Datum ej valt, söker efter första tillgängliga tid",
        bookingConfirmed: "Bokning bekräftad",
        chooseDate: "Välj datum",
        chooseTime: "Välj tid",
        availableSlots: "Tillgängliga tider",
        continue: "Fortsätt",
        firstAvailableButton: "Första lediga tid",
        reviewName: "Namn",
        reviewEmail: "Email",
        reviewDate: "Datum",
        reviewTime: "Tid",
        skipTitle: "Fortsätt till innehållet",
        headerTitle: "Vaccinationsbokning",
        headTitle: "Tillgänglig Vaccinationsbokning",
        listStepOne: "1. Personuppgifter",
        listStepTwo: "2. Bokning",
        listStepThree: "3. Granska uppgifter",
        listStepFour: "4. Bokningsbekräftelse",
        headerStepOne: "Personuppgifter",
        nameLabel: "Fullständigt namn:",
        emailLabel: "Email:",
        firstAvailableSpan: "Första tillgängliga lediga tid",
        headerVerifyDetails: "Kontrollera dina uppgifter",
        confirmBooking: "Bekräfta bokning",
        headerConfirmation: "Bokning genomförd",
        confirmationParagraph: (email) => `Din tid är nu bokad. Bekräftelse skickas även till ${email}.`,
        resetSel: "Vald tid nollställd på grund av datumändring",
        back: "Tillbaka",
        confMessage: `Fejkmail: Hej ${state.name}! Du har bokat vaccinering på @location den ${state.date} klockan ${state.time}. 
        Din boknings referensnummber är ${generateId()}. Kom 5 minuter före utsatt tid och medtag giltig legitimation.`
    },
    en: {
        darkModeToggle: "🌙",
        lightModeToggle: "☀️",
        nameRequired: "Name is required",
        invalidName: "Enter first and last name",
        emailRequired: "Email is required",
        invalidEmail: "Enter a valid email address, example@exampledom.com",
        formError: "The form contains errors",
        selectTime: "Select a date and time",
        selectedSlot: (time) => `Selected time ${time}`,
        firstAvailable: (time, date) => `First available time is ${time} on ${date}`,
        searchingNext: "No times today, checking upcoming days",
        noSlots: "No available times in the upcoming days...",
        noDate: "No date selected, searching for first available time",
        bookingConfirmed: "Booking confirmed",
        chooseDate: "Select date",
        chooseTime: "Select a time slot",
        availableSlots: "Available time slots",
        continue: "Continue",
        firstAvailableButton: "First available time",
        reviewName: "Name",
        reviewEmail: "Email",
        reviewDate: "Date",
        reviewTime: "Time",
        skipTitle: "Continue to site",
        headerTitle: "Vaccination booking",
        headTitle: "Accessible vaccine booking",
        listStepOne: "1. Personal info",
        listStepTwo: "2. Booking",
        listStepThree: "3. Verify details",
        listStepFour: "4. Booking confirmation",
        headerStepOne: "Personal info",
        nameLabel: "Full name:",
        emailLabel: "Email:",
        firstAvailableSpan: "First available time slot",
        headerVerifyDetails: "Verify details",
        confirmBooking: "Verify booking",
        headerConfirmation: "Booking successful",
        confirmationParagraph: (email) => `Your appointment is booked. A confirmation has been sent to ${email}.`,
        resetSel: "Time selection cleared due to date change",
        back: "Back",
        confMessage: `Mock Email: Hello ${state.name}! You shall be vaccinated at @location the ${state.date} at ${state.time}. 
        Your booking reference number is ${generateId()}. Please be at the @location at least 5 minutes before the appointment.
        Bring a valid identification.`
    }
}

const form = document.getElementById("personal-form");
const bookingStep = document.getElementById("booking-step");
const reviewStep = document.getElementById("review-step");
const confirmationStep = document.getElementById("confirmation-step");
const liveRegion = document.getElementById("aria-live");

const nameInput = form.name;
const emailInput = form.email;

const dateInput = document.getElementById("date");
const slots = Array.from(document.querySelectorAll(".slot"));
const langSelect = document.getElementById("langSelect");
const firstSlotButton = document.getElementById("first-available");
const reviewButton = document.getElementById("to-review")
const confirmButton = document.getElementById("confirm")
const lightToggleButton = document.getElementById("toggleLightModeButton");

const root = document.documentElement;
const savedTheme = localStorage.getItem("theme");
const backToStepOneButton = document.getElementById("to-personal-form")
const backToStepTwoButton = document.getElementById("to-booking-step")

let currentLanguage = localStorage.getItem("lang") || "sv";
initialize()

//Lyssnare
firstSlotButton.addEventListener("click", firstSlotButtonListener);
langSelect.addEventListener("change", langSelectListener);
form.addEventListener("submit", personalInfoSubmit);

slots.forEach(button => {
    button.addEventListener("click", handleSlotSelection);
});
dateInput.addEventListener("change", handleDateChange);
reviewButton.addEventListener("click", handleReviewClick);
confirmButton.addEventListener("click", handleConfirmClick);
lightToggleButton.addEventListener("click", toggleLightMode)

backToStepOneButton.addEventListener("click", backToStepOne)
backToStepTwoButton.addEventListener("click", backToStepTwo)

//Returnfunktion för att återgå till steg 1 från steg 2
function backToStepOne(){
    nameInput.textContent = state.name;
    emailInput.textContent = state.email;
    setStepVisibility(bookingStep,form);
    document.getElementById("progressStepTwo").removeAttribute("aria-current", "step")
    document.getElementById("progressStepOne").setAttribute("aria-current", "step")
}

//Returfunktion för att återgå till steg 2 från steg 3
function backToStepTwo(){
    dateInput.textContent = state.date;
    setStepVisibility(reviewStep, bookingStep);
    document.getElementById("progressStepThree").removeAttribute("aria-current", "step")
    document.getElementById("progressStepTwo").setAttribute("aria-current", "step")

    slots.forEach(slot => {
        if(slot.textContent === state.time){
            const button = slot
            button.setAttribute("aria-checked", "true")
            button.focus()
            announceMessage(liveRegion, t("selectedSlot", state.time))
        }
    });
}

//Initialiseringsfunktion som hämtar light/darkmode och översätter sidan beroende på valt språk
function initialize(){
   const theme = savedTheme || "light";
    root.setAttribute("data-theme", theme);
    lightToggleButton.setAttribute("aria-pressed", theme === "dark");
    if (theme === "dark") {
        lightToggleButton.textContent = "☀️";
        lightToggleButton.setAttribute("aria-label", t("lightModeToggle"));
    } else {
        lightToggleButton.textContent = "🌙";
        lightToggleButton.setAttribute("aria-label", t("darkModeToggle"));
    }
    translatePage();
    generateId();
    langSelect.value = currentLanguage;
    document.documentElement.lang = currentLanguage;
}

/** Hittar valt datum eller sätter idag som valt datum.
 *  Söker sedan framåt (30 dagar) och väljer den första tillgängliga tiden,
 *  eller avbryter och ger feedback ifall ingen ledig tid finns.
 *  Uppdaterar state-objektet med tid och datum, samt ui.
 */
function firstSlotButtonListener() {
    let selectedDate = ensureSelectedDate(dateInput, state);
    const times = getSlotTimes();
    const { foundTime, selectedDate: updatedDate } =
        findNextAvailableSlot(times, selectedDate);
    if (!foundTime) {
        announceMessage(liveRegion, t("noSlots"));
        return;
    }
    dateInput.value = updatedDate;
    updateSlotAvailability(updatedDate);
    const foundSlot = findSlotButton(slots, foundTime);

    if (!foundSlot) {
        announceMessage(liveRegion, t("noSlots"));
        return;
    }
    updateSlotSelection(slots, foundSlot);
    updateStateAndAnnounce(state, updatedDate, foundSlot, liveRegion, t);
}

/** Söker efter första lediga tiden inom 30 dagar, returnerar tid och datum eller null om 
 *  ingen ledig tid finns.
 */
function findNextAvailableSlot(times, startDate, maxDays = 30) {
    let selectedDate = startDate;
    let safetyCounter = 0;

    while (safetyCounter < maxDays) {
        let currentMinutes;
        if (isToday(selectedDate)) {
            currentMinutes = getCurrentMinutes();
        } 
        else {
            currentMinutes = null;
        }
        const foundSlot = times.find(time =>
            isSlotAvailable(selectedDate, time, currentMinutes));
        if (foundSlot) {
            return { foundTime: foundSlot, selectedDate };
        }
        selectedDate = getTomorrow(selectedDate);
        safetyCounter++;
    }
    return { foundTime: null, selectedDate };
}

//Returnerar button-element som matchar vald tid
function findSlotButton(slots, time){
    return slots.find(btn => btn.textContent.trim() === time)
}

//Uppdaterar aria-attribut och grafik för att visa vald tid
function updateSlotSelection(slots, selectedSlot) {
    slots.forEach(b => b.setAttribute("aria-checked", "false"));
    selectedSlot.setAttribute("aria-checked", "true");
    selectedSlot.focus();
}

/*Uppdaterar state-objekt med valt datum och tid,
* samt annonserar detta för skärmläsare
*/
function updateStateAndAnnounce(state, selectedDate, slot, liveRegion, t) {
    state.date = selectedDate;
    state.time = slot.textContent.trim();
    announceMessage(liveRegion, t("firstAvailable", state.time, state.date));
}

/** Uppdaterar språk och sparar till localStorage,
 *  översätter sidan till korresponderande språk.
 */
function langSelectListener(e){
    currentLanguage = e.target.value
    localStorage.setItem("lang", currentLanguage);
    document.documentElement.lang = currentLanguage;
    translatePage();
    updateDynamicContent();
}

//Översätter html-element som har "data-i18n"-attribut
function translatePage() {
    document.querySelectorAll("[data-i18n]").forEach(elem => {
        if(elem === "toggleLightButton"){
            return;
        }
        const key = elem.getAttribute("data-i18n");
        elem.textContent = t(key);
    });
}

//Uppdaterar innehåll vid språkbyte
function updateDynamicContent() {
    if (!reviewStep.hidden) {
        document.getElementById("review-content").innerHTML = renderReview(state, t);
    }
   announceMessage(liveRegion, t("headerTitle"));
}

//Hämtar översättning beroende på språk och nyckel
function t(key, ...args) {
    const value = translations[currentLanguage][key];
    if (typeof value ==="function") {
        return value(...args)
    }
    else {
        return value
    }
}

/** Validerar namn och email, visar eventuella errors, 
 *  sparar namn och email till state-objektet samt
 *  går vidare till nästa steg ifall det inte finns några errors.
 */
function personalInfoSubmit(e){
    e.preventDefault();
    let hasError = false;
    const nameError = validateName(nameInput.value);
    const emailError = validateEmail(emailInput.value);

    if(nameError) {
        showError(nameInput, t(nameError));
        hasError = true;
    }
    if(emailError) {
        showError(emailInput, t(emailError));
        hasError = true;
    }
    if(hasError) {
        announceMessage(liveRegion, t("formError"));
        return;
    }
    state.name = nameInput.value;
    state.email = emailInput.value;
    setStepVisibility(form, bookingStep);
    document.getElementById("progressStepOne").removeAttribute("aria-current", "step")
    document.getElementById("progressStepTwo").setAttribute("aria-current", "step")
 }

/** Kollar ifall en tid är tillgänglig, uppdaterar då tiden
 *  och grafiken för att ge visuell feedback till användaren
 */
function handleSlotSelection(e) {
    const button = e.currentTarget;

    const time = button.textContent.trim();
    const date = dateInput.value;
    const currentMinutes = getCurrentMinutes();

    if (!isSlotAvailable(date, time, currentMinutes)) {
        announceMessage(liveRegion, t("slotUnavailable"));
        return;
    }

    slots.forEach(btn => btn.setAttribute("aria-checked", "false"));
    button.setAttribute("aria-checked", "true");
    button.focus()

    state.time = time;
    announceMessage(liveRegion, t("selectedSlot", state.time));
    /*
    const listItem = document.getElementById("progressStepTwo")
    listItem.setAttribute("clickable", "true")
    listItem.style.textDecoration = "underline";
    listItem.addEventListener("click", testLink)
    */
}

// Clearar vald tid och uppdaterar tillgänglighet för tider,
function handleDateChange() {
    state.time = "";
    state.date = dateInput.value
    announceMessage(liveRegion, t("selectTime"));
    updateSlotAvailability(dateInput.value);
    slots.forEach(button => 
        button.setAttribute("aria-checked", "false"));
}

//Uppdaterar tillgänglighet för tider beroende på valt datum och aktuell tid.
function updateSlotAvailability(date) {
    const currentMinutes = getCurrentMinutes();

    slots.forEach(button => {
        const time = button.textContent.trim()
        const available = isSlotAvailable(date, time, currentMinutes);
        button.disabled = !available;
    });
}

/** Validerar datum och tid,
 *  går vidare till review-steget ifall inga errors.
 */
function handleReviewClick() {
    const timeErr = validateTime(state.time);
    const dateErr = validateDate(state.date)
    const timeError = document.getElementById("time-error");
    if (timeErr || dateErr) {
        timeError.hidden = false;
        let message = ""
        if(timeErr){
            message = timeErr
        }
        else if(dateErr){
            message = dateErr
        }
        console.log(message)
        announceMessage(liveRegion, t(message));
        return;
    }
    timeError.hidden = true;
    setStepVisibility(bookingStep, reviewStep);
    document.getElementById("progressStepTwo").removeAttribute("aria-current", "step")
    document.getElementById("progressStepThree").setAttribute("aria-current", "step")
    document.getElementById("review-content").innerHTML = renderReview(state, t);
    announceMessage(liveRegion, t("selectedSlot"));
}

/** Går vidare till confirmation-steget och 
 *  visar bekräftelsemeddelande och mock email.
 */
function handleConfirmClick() {
    const message = t("confirmationParagraph", state.email)
    setStepVisibility(reviewStep, confirmationStep);
    document.getElementById("progressStepThree").removeAttribute("aria-current", "step")
    document.getElementById("progressStepFour").setAttribute("aria-current", "step")
    document.getElementById("confirmMessage").textContent = message
    announceMessage(liveRegion, t("bookingConfirmed")+". "+ message);
    sendMockConfirmationEmail()
}

//Returnerar dagens datum formatterat som YYYY-MM-DD
function getDefaultDate() {
    return new Date().toISOString().split("T")[0];
}

// Väljer dagens datum ifall inget datum är valt, returnerar sedan datumet.
function ensureSelectedDate(dateInput, state) {
    if (!dateInput.value) {
        const today = getDefaultDate()
        dateInput.value = today
        state.date = today;
    }
    return dateInput.value
}
/* Hämtar alla tillgängliga tider från tids-buttons, returnerar array med
 * tillgängliga tider.
*/
function getSlotTimes() {
    return slots.map(btn => btn.textContent.trim());
}


/** Toggles mellan light/dark theme och sparar till 
 *  localStorage, uppdaterar button-attribut och grafik
 */
function toggleLightMode() {
    const currentTheme = root.getAttribute("data-theme");
    let newTheme;
    if (currentTheme === "dark") {
        newTheme = "light";
    } else {
        newTheme = "dark";
    }
    root.setAttribute("data-theme", newTheme);
    localStorage.setItem("theme", newTheme);
    if (newTheme === "dark") {
        lightToggleButton.textContent = "☀️";
        lightToggleButton.setAttribute("aria-label", t("lightModeToggle"));
        lightToggleButton.setAttribute("aria-pressed", "true");
    } 
    else {
        lightToggleButton.textContent = "🌙";
        lightToggleButton.setAttribute("aria-label", t("darkModeToggle"));
        lightToggleButton.setAttribute("aria-pressed", "false");
    }
}


/** Visar errormeddelandee för användaren, 
 *  hämtar html-elementets hjälptext för skärmläsaren
 */
function showError(input, message) {
    input.setAttribute("aria-invalid", "true");
    const helpId = input.getAttribute("aria-describedby");
    if(helpId) {
        const elem = document.getElementById(helpId);
        if(elem) {
            elem.textContent = message;
            elem.hidden = false;
        }
    }
}

/** Tar bort errormeddelande och updaterar grafiken samt döljer hjälptext
 */
function clearError(input, helpId) {
    input.removeAttribute("aria-invalid");
    const elem = document.getElementById(helpId);
    if(elem) {
        elem.hidden = true;
    }
}

// Skapar summering för användaren till bokningskonfimreringen
function renderReview(state, t) {
    return `
        <p>${t("reviewName")}: ${state.name}</p>
        <p>${t("reviewEmail")}: ${state.email}</p>
        <p>${t("reviewDate")}: ${state.date}</p>
        <p>${t("reviewTime")}: ${state.time}</p>
    `;
}

/** Stepswitcher som används när användare går vidare/tillbaka 
 *  till nästa/föregående steg i formuläret.
 */ 
function setStepVisibility(hide, show) {
    hide.hidden = true;
    show.hidden = false;
}

/** Enklare validering som kollar ifall namnfältet innehåller två ord
 *  (För- och efternamn)
 */
function validateName(name) {
    if (!name.trim()){
        return "nameRequired";
    }
    if(name.trim().split(/\s+/).length < 2) {
        return "invalidName"
    }
    return null;
}
// Enklare validering som kollar att mailadressen innehåller "@".
function validateEmail(email) {
    if (!email.trim()){
        return "emailRequired";
    }
    if(!email.includes("@")) {
        return "invalidEmail"
    } 
    return null;
}

// Kollar att en tid är vald
function validateTime(time) {
    if (time === ""){
        return "selectTime"
    }
}

// Kollar att valt datum inte har passerats samt att datum är valt.
function validateDate(date) {
    const today = new Date().toISOString().split("T")[0]
    if(date < today){
        return "dateInPast"
    }
    if (date === ""){
        return "selectTime"
    }
}

//Annonserar meddelande i aria-live för användare av skärmläsare
function announceMessage(liveRegion, message) {
    liveRegion.textContent = "";
    requestAnimationFrame(() => {
        liveRegion.textContent = message;
    })
}

//Flyttar fokus till valt html-element
function moveFocus(elem) {
    if(elem) {
        elem.focus();
    }
}


/**Ifall vald tid är otillgänlig eller redan passerad => returneras falskt
 * annars är tiden tillgänglig och kan bli bokad, då returneras true.
 */
function isSlotAvailable(date, time, currentMinutes) {
    const minutes = timeToMinutes(time);
    const bookedSlots = unavailableTimeSlots[date];
    const isBooked = bookedSlots && bookedSlots.includes(time);
    
    if(isBooked) {
        return false;
    }
    const isPastTimeToday = isToday(date) && minutes <= currentMinutes;

    if(isPastTimeToday) {
        return false;
    }
    return true;
}

/** Kollar ifall en tid är tillgänglig från en lista med tider
 *  isf returneras tiden.
 */
function findFirstAvailable(times, date, currentMinutes) {
    return times.find(time =>
        isSlotAvailable(date, time, currentMinutes)
    );
}

// Returnerar morgondagens datum formatterad som YYYY-MM-DD
function getTomorrow(dateStr) {
    const d = new Date(dateStr);
    d.setDate(d.getDate() + 1);
    return d.toISOString().split("T")[0];
}

/** Kollar ifall dagens datum är samma som currentDate,
 *  används i kombination med getCurrentMinutes för att otillgängligöra
 *  redan passerade tider.
 */
function isToday(date) {
    return date === new Date().toISOString().split("T")[0];
}

// Konverterar hh:mm till mmm (07:30 => 450) för enklare jämförelser
function timeToMinutes(time) {
    const [h, m] = time.split(":").map(Number);
    return h * 60 + m;
}

//Konverterar tid till miunuter för att exkludera passerade tider för dagens datum
function getCurrentMinutes() {
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes();
}

// Simulerar backend som skickar ett bekräftelsesmail
function sendMockConfirmationEmail() {  
    const mock = document.getElementById("emailMock")
    
    setTimeout(() => {
        mock.removeAttribute("hidden")
        mock.textContent = t(`confMessage`)}, 3000);
}

//Simulerar ett indexerat ID som användarens bokningsreferens.
function generateId(){
    const date = new Date().toISOString().substring(3,10)
    const arr = date.split("-")
    let datePart = "B"
    for(let a in arr) {
        datePart += arr[a]
    }
    const mockBackendBookingIndex = 12345
    const id = datePart + mockBackendBookingIndex
    return id
}




