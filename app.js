// =====================================================
// RHS TOUR AND TRAVELS
// APP.JS
// =====================================================

const RHS_WHATSAPP_NUMBER = "8801353895907";

const RHS_FACEBOOK_URL =
  "https://www.facebook.com/share/19zwvpPRVj/";


// =====================================================
// ELEMENTS
// =====================================================

const grid =
  document.getElementById("packageGrid");

const select =
  document.getElementById("packageSelect");

const bookingForm =
  document.getElementById("bookingForm");


// =====================================================
// PACKAGE DATA
// =====================================================

let packages = [];


// =====================================================
// LANGUAGE
// =====================================================

let currentLanguage =
  localStorage.getItem("rhsLanguage") || "en";


// =====================================================
// LANGUAGE TEXT
// =====================================================

const translations = {

  en: {

    navHome: "Home",
    navPackages: "Packages",
    navAbout: "About",
    navContact: "Contact",

    bookNow: "Book Now",
    choosePackage: "Choose Package",

    customerName: "Your Name",
    phone: "Phone Number",
    email: "Email Address",
    travelDate: "Travel Date",
    travellers: "Travellers",
    message: "Message",

    submitBooking: "Continue Booking",

    bookingSuccess:
      "Your booking has been created successfully.",

    bookingError:
      "Your booking could not be saved.",

    requiredError:
      "Please complete all required booking fields.",

    whatsapp:
      "Continue with WhatsApp",

    payment:
      "Continue to Payment",

    total:
      "Estimated Total",

    advance:
      "Advance Payment",

    perPerson:
      "per person"

  },

  bn: {

    navHome: "হোম",
    navPackages: "প্যাকেজ",
    navAbout: "আমাদের সম্পর্কে",
    navContact: "যোগাযোগ",

    bookNow: "বুক করুন",
    choosePackage: "প্যাকেজ নির্বাচন করুন",

    customerName: "আপনার নাম",
    phone: "ফোন নম্বর",
    email: "ইমেইল ঠিকানা",
    travelDate: "ভ্রমণের তারিখ",
    travellers: "ভ্রমণকারী",
    message: "বার্তা",

    submitBooking:
      "বুকিং চালিয়ে যান",

    bookingSuccess:
      "আপনার বুকিং সফলভাবে তৈরি হয়েছে।",

    bookingError:
      "আপনার বুকিং সংরক্ষণ করা যায়নি।",

    requiredError:
      "দয়া করে সব প্রয়োজনীয় তথ্য পূরণ করুন।",

    whatsapp:
      "WhatsApp দিয়ে চালিয়ে যান",

    payment:
      "পেমেন্টে যান",

    total:
      "আনুমানিক মোট",

    advance:
      "অগ্রিম পেমেন্ট",

    perPerson:
      "জনপ্রতি"

  }

};


// =====================================================
// TRANSLATION HELPER
// =====================================================

function t(key) {

  return (
    translations[currentLanguage]?.[key] ||
    translations.en[key] ||
    key
  );

}


// =====================================================
// LANGUAGE SWITCHER
// =====================================================

function createLanguageSwitcher() {

  const existing =
    document.getElementById("rhsLanguageSwitcher");

  if (existing) return;

  const switcher =
    document.createElement("button");

  switcher.id =
    "rhsLanguageSwitcher";

  switcher.type =
    "button";

  switcher.textContent =
    currentLanguage === "en"
      ? "বাংলা"
      : "English";

  switcher.style.position =
    "fixed";

  switcher.style.right =
    "18px";

  switcher.style.bottom =
    "18px";

  switcher.style.zIndex =
    "9999";

  switcher.style.padding =
    "10px 15px";

  switcher.style.border =
    "none";

  switcher.style.borderRadius =
    "999px";

  switcher.style.cursor =
    "pointer";

  switcher.style.fontWeight =
    "700";

  switcher.style.background =
    "#0b3b35";

  switcher.style.color =
    "#fff";

  switcher.addEventListener(
    "click",
    () => {

      currentLanguage =
        currentLanguage === "en"
          ? "bn"
          : "en";

      localStorage.setItem(
        "rhsLanguage",
        currentLanguage
      );

      switcher.textContent =
        currentLanguage === "en"
          ? "বাংলা"
          : "English";

      updateLanguage();

    }
  );

  document.body.appendChild(
    switcher
  );

}


// =====================================================
// UPDATE LANGUAGE
// =====================================================

function updateLanguage() {

  document
    .querySelectorAll("[data-en]")
    .forEach(el => {

      const en =
        el.getAttribute("data-en");

      const bn =
        el.getAttribute("data-bn");

      if (currentLanguage === "bn") {

        if (bn) {
          el.textContent = bn;
        }

      } else {

        if (en) {
          el.textContent = en;
        }

      }

    });


  if (typeof renderPackages === "function") {

    renderPackages();

  }

}


// =====================================================
// LOAD PACKAGES
// =====================================================

async function loadPackages() {

  try {

    const response =
      await fetch("/api/packages", {
        cache: "no-store"
      });

    const data =
      await response.json();

    if (!data.ok) {

      throw new Error(
        data.error ||
        "Could not load packages."
      );

    }

    packages =
      Array.isArray(data.packages)
        ? data.packages.map(p => ({

            id:
              p.id,

            name:
              p.name || "",

            category:
              p.category || "",

            price:
              Number(p.price) || 0,

            oldPrice:
              Number(
                p.old_price ||
                p.oldPrice
              ) || 0,

            tag:
              p.tag || "",

            image:
              p.image || "",

            desc:
              p.description ||
              p.desc ||
              "",

            priceLabel:
              p.price_label ||
              p.priceLabel ||
              ""

          }))
        : [];

    renderPackages();

    populatePackageSelect();

  } catch (error) {

    console.error(
      "PACKAGE LOAD ERROR:",
      error
    );

    if (grid) {

      grid.innerHTML = `
        <div style="
          padding:30px;
          text-align:center;
        ">
          <h3>Packages unavailable</h3>
          <p>
            Please refresh the page and try again.
          </p>
        </div>
      `;

    }

  }

}


// =====================================================
// RENDER PACKAGES
// =====================================================

function renderPackages() {

  if (!grid) return;

  if (!packages.length) {

    grid.innerHTML = `
      <div style="
        padding:30px;
        text-align:center;
      ">
        No packages available.
      </div>
    `;

    return;

  }


  grid.innerHTML =
    packages
      .map(p => {

        const price =
          Number(p.price) || 0;

        const oldPrice =
          Number(p.oldPrice) || 0;

        const image =
          p.image ||
          "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1200&q=80";


        return `

          <article class="package-card">

            <div class="package-image">

              <img
                src="${escapeHtml(image)}"
                alt="${escapeHtml(p.name)}"
                loading="lazy"
              >

              ${
                p.tag
                  ? `
                    <span class="package-tag">
                      ${escapeHtml(p.tag)}
                    </span>
                  `
                  : ""
              }

            </div>


            <div class="package-content">

              ${
                p.category
                  ? `
                    <div class="package-category">
                      ${escapeHtml(p.category)}
                    </div>
                  `
                  : ""
              }


              <h3>
                ${escapeHtml(p.name)}
              </h3>


              ${
                p.desc
                  ? `
                    <p>
                      ${escapeHtml(p.desc)}
                    </p>
                  `
                  : ""
              }


              <div class="package-price">

                ${
                  oldPrice > price
                    ? `
                      <span class="old-price">
                        ৳${formatMoney(oldPrice)}
                      </span>
                    `
                    : ""
                }

                ${
                  price > 0
                    ? `
                      <strong>
                        ৳${formatMoney(price)}
                      </strong>
                    `
                    : `
                      <strong>
                        Contact Us
                      </strong>
                    `
                }

              </div>


              <button
                type="button"
                class="package-book-btn"
                onclick="selectPackage('${escapeAttribute(p.id)}')"
              >
                ${t("bookNow")}
              </button>

            </div>

          </article>

        `;

      })
      .join("");

}


// =====================================================
// POPULATE PACKAGE SELECT
// =====================================================

function populatePackageSelect() {

  if (!select) return;

  const currentValue =
    select.value;


  select.innerHTML = `

    <option value="">
      ${t("choosePackage")}
    </option>

    ${
      packages
        .map(p => `
          <option value="${escapeAttribute(p.id)}">
            ${escapeHtml(p.name)}
          </option>
        `)
        .join("")
    }

  `;


  if (
    currentValue &&
    packages.some(
      p => String(p.id) === String(currentValue)
    )
  ) {

    select.value =
      currentValue;

  }

}


// =====================================================
// SELECT PACKAGE
// =====================================================

function selectPackage(packageId) {

  if (!select) return;

  select.value =
    String(packageId);

  const contact =
    document.getElementById("contact");

  if (contact) {

    contact.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });

  }

}


// =====================================================
// FORMATTING
// =====================================================

function formatMoney(value) {

  return Number(value || 0)
    .toLocaleString("en-BD");

}


// =====================================================
// ESCAPE HTML
// =====================================================

function escapeHtml(value) {

  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

}


function escapeAttribute(value) {

  return String(value ?? "")
    .replace(/\\/g, "\\\\")
    .replace(/'/g, "\\'")
    .replace(/"/g, "&quot;");

}


// =====================================================
// GET SELECTED PACKAGE
// =====================================================

function getSelectedPackage() {

  if (!select) return null;

  const packageId =
    select.value;

  return packages.find(
    p =>
      String(p.id) ===
      String(packageId)
  ) || null;

}


// =====================================================
// PEOPLE COUNT
// =====================================================

function getPeopleCount(formData) {

  const value =
    Number(
      formData.get("people")
    );

  if (
    Number.isFinite(value) &&
    value >= 1
  ) {

    return Math.floor(value);

  }

  return 1;

}


// =====================================================
// TOTAL PRICE
// =====================================================

function calculateBookingAmounts(
  selectedPackage,
  people
) {

  const price =
    Number(
      selectedPackage?.price
    ) || 0;

  const total =
    price * people;

  const advance =
    total > 0
      ? Math.round(total * 0.5)
      : 0;

  return {
    price,
    total,
    advance
  };

}


// =====================================================
// BOOKING FORM
// =====================================================

if (bookingForm) {

  bookingForm.addEventListener(
    "submit",
    async function (event) {

      event.preventDefault();


      const form =
        event.currentTarget;


      const submitButton =
        form.querySelector(
          'button[type="submit"]'
        );


      const originalButtonText =
        submitButton
          ? submitButton.textContent
          : "";


      if (submitButton) {

        submitButton.disabled =
          true;

        submitButton.textContent =
          currentLanguage === "bn"
            ? "প্রসেস হচ্ছে..."
            : "Processing...";

      }


      try {

        // =============================================
        // CREATE FORMDATA
        // =============================================

        const f =
          new FormData(form);


        // =============================================
        // READ FORM VALUES
        // =============================================

        const customerName =
          String(
            f.get("name") || ""
          ).trim();


        const phone =
          String(
            f.get("phone") || ""
          ).trim();


        const email =
          String(
            f.get("email") || ""
          ).trim();


        const travelDate =
          String(
            f.get("date") || ""
          ).trim();


        // IMPORTANT FIX:
        // Pass FormData "f", NOT HTML form
        const people =
          getPeopleCount(f);


        const message =
          String(
            f.get("message") || ""
          ).trim();


        const selectedPackage =
          getSelectedPackage();


        // =============================================
        // VALIDATION
        // =============================================

        if (
          !customerName ||
          !phone ||
          !travelDate ||
          !selectedPackage ||
          people < 1
        ) {

          throw new Error(
            t("requiredError")
          );

        }


        // =============================================
        // CALCULATE PRICE
        // =============================================

        const amounts =
          calculateBookingAmounts(
            selectedPackage,
            people
          );


        const packageName =
          selectedPackage.name;


        // =============================================
        // SAVE BOOKING
        // =============================================

        const response =
          await fetch(
            "/api/bookings",
            {
              method: "POST",

              headers: {
                "Content-Type":
                  "application/json"
              },

              body:
                JSON.stringify({

                  customer_name:
                    customerName,

                  phone:
                    phone,

                  email:
                    email,

                  package_name:
                    packageName,

                  travel_date:
                    travelDate,

                  people:
                    people

                })

            }
          );


        const data =
          await response.json();


        // =============================================
        // CHECK SERVER RESPONSE
        // =============================================

        if (
          !response.ok ||
          !data.ok
        ) {

          throw new Error(
            data.error ||
            t("bookingError")
          );

        }


        // =============================================
        // BACKEND RETURNS booking_id
        // =============================================

        const savedId =
          data.booking_id;


        if (!savedId) {

          throw new Error(
            "Booking was created, but the booking ID was not returned."
          );

        }


        // =============================================
        // WHATSAPP MESSAGE
        // =============================================

        let whatsappMessage =

`*RHS TOUR & TRAVELS - NEW BOOKING*

*Booking ID:* ${savedId}

*Package:* ${packageName}

*Name:* ${customerName}

*Phone:* ${phone}

*Travel Date:* ${travelDate}

*Travellers:* ${people}`;


        if (
          amounts.price > 0
        ) {

          whatsappMessage +=

`

*Price per person:* ৳${formatMoney(amounts.price)}

*Estimated Total:* ৳${formatMoney(amounts.total)}

*Advance (50%):* ৳${formatMoney(amounts.advance)}`;

        }


        if (email) {

          whatsappMessage +=

`

*Email:* ${email}`;

        }


        if (message) {

          whatsappMessage +=

`

*Message:* ${message}`;

        }


        whatsappMessage +=

`

Thank you for choosing RHS TOUR & TRAVELS.`;



        // =============================================
        // PAYMENT OPTION
        // =============================================

        if (
          amounts.price > 0
        ) {

          const paymentUrl =

            `/payment.html` +
            `?booking=${encodeURIComponent(savedId)}` +
            `&package=${encodeURIComponent(selectedPackage.id)}` +
            `&amount=${encodeURIComponent(amounts.advance)}` +
            `&name=${encodeURIComponent(customerName)}` +
            `&phone=${encodeURIComponent(phone)}`;


          const goToPayment =
            confirm(

              currentLanguage === "bn"

                ? `আপনার বুকিং সফলভাবে তৈরি হয়েছে।\n\nBooking ID: ${savedId}\n\nঅগ্রিম পেমেন্ট: ৳${formatMoney(amounts.advance)}\n\nOK চাপলে পেমেন্ট পেজে যাবেন।\nCancel চাপলে WhatsApp-এ বুকিং পাঠানো হবে।`

                : `Your booking has been created successfully.\n\nBooking ID: ${savedId}\n\nAdvance payment: ৳${formatMoney(amounts.advance)}\n\nPress OK to continue to payment.\nPress Cancel to send the booking through WhatsApp.`

            );


          if (goToPayment) {

            window.location.href =
              paymentUrl;

            return;

          }

        }


        // =============================================
        // WHATSAPP
        // =============================================

        const whatsappUrl =

          `https://wa.me/${RHS_WHATSAPP_NUMBER}` +
          `?text=${encodeURIComponent(
            whatsappMessage
          )}`;


        window.open(
          whatsappUrl,
          "_blank"
        );


        // =============================================
        // SUCCESS
        // =============================================

        alert(

          currentLanguage === "bn"

            ? `বুকিং সফল হয়েছে!\n\nBooking ID: ${savedId}`

            : `Booking successful!\n\nBooking ID: ${savedId}`

        );


        // =============================================
        // RESET
        // =============================================

        form.reset();


      } catch (error) {

        console.error(
          "BOOKING ERROR:",
          error
        );


        alert(
          error?.message ||
          t("bookingError")
        );


      } finally {

        if (submitButton) {

          submitButton.disabled =
            false;

          submitButton.textContent =
            originalButtonText;

        }

      }

    }
  );

}


// =====================================================
// FACEBOOK LINK
// =====================================================

function setupFacebookLinks() {

  document
    .querySelectorAll(
      'a[href*="facebook.com"]'
    )
    .forEach(link => {

      link.href =
        RHS_FACEBOOK_URL;

      link.target =
        "_blank";

      link.rel =
        "noopener noreferrer";

    });

}


// =====================================================
// DATE MINIMUM
// =====================================================

function setupDateField() {

  const dateInput =
    document.querySelector(
      'input[name="date"]'
    );

  if (!dateInput) return;

  const today =
    new Date();

  const year =
    today.getFullYear();

  const month =
    String(
      today.getMonth() + 1
    ).padStart(2, "0");

  const day =
    String(
      today.getDate()
    ).padStart(2, "0");


  dateInput.min =
    `${year}-${month}-${day}`;

}


// =====================================================
// STARTUP
// =====================================================

createLanguageSwitcher();

setupFacebookLinks();

setupDateField();

updateLanguage();

loadPackages();
