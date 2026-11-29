// RHS contact details
const RHS_WHATSAPP_NUMBER = "8801353895907";
const RHS_FACEBOOK_URL = "https://www.facebook.com/share/19zwvpPRVj/";


// =========================
// PACKAGE DATA
// =========================

let packages = [];


// =========================
// ELEMENTS
// =========================

const grid =
  document.getElementById("packageGrid");

const select =
  document.getElementById("packageSelect");


// =========================
// MONEY FORMAT
// =========================

function money(n) {
  return "৳" +
    Number(n).toLocaleString("en-BD");
}


// =========================
// LOAD PACKAGES
// =========================

async function loadPackages() {

  try {

    const response =
      await fetch("/api/packages");

    const data =
      await response.json();

    if (!response.ok) {

      throw new Error(
        data.error ||
        "Could not load packages."
      );

    }

    packages =
      (data.packages || []).map(p => ({

        id: p.id,

        name: p.name,

        category: p.category,

        price: p.price,

        oldPrice: p.old_price,

        tag: p.tag,

        image: p.image,

        desc: p.description,

        priceLabel:
          p.price_label || "From"

      }));


    renderPackages();

    loadPackageSelect();


  } catch (error) {

    console.error(
      "Package loading error:",
      error
    );


    if (grid) {

      grid.innerHTML =
        "<p>Tour packages could not be loaded. Please try again later.</p>";

    }

  }

}


// =========================
// RENDER PACKAGES
// =========================

function renderPackages(filter = "all") {

  if (!grid) return;

  grid.innerHTML = "";


  const filtered =
    packages.filter(p =>
      filter === "all" ||
      p.category === filter
    );


  if (!filtered.length) {

    grid.innerHTML =
      "<p>No tour packages available.</p>";

    return;

  }


  filtered.forEach(p => {

    const card =
      document.createElement("article");


    card.className =
      "package-card";


    card.innerHTML = `

      <div
        class="package-image"
        style="background-image:url('${p.image}')"
      >

        <span class="tag">
          ${p.tag || ""}
        </span>

      </div>


      <div class="package-body">

        <h3>
          ${p.name}
        </h3>


        <p>
          ${p.desc || ""}
        </p>


        <div class="package-meta">

          <div class="price">

            <small>
              ${p.priceLabel || "From"}
            </small>


            <b>

              ${
                p.price !== null &&
                p.price !== undefined &&
                p.price !== ""
                  ? money(p.price)
                  : "Contact us"
              }


              ${
                p.price !== null &&
                p.price !== undefined &&
                p.price !== ""
                  ? "<span> / person</span>"
                  : ""
              }

            </b>


            ${
              p.oldPrice
                ? `<small>
                    Seasonal reference:
                    ${money(p.oldPrice)}
                  </small>`
                : ""
            }

          </div>


          <button
            class="card-book"
            data-book="${p.id}"
            type="button"
          >
            Book now →
          </button>

        </div>

      </div>

    `;


    grid.appendChild(card);

  });

}


// =========================
// PACKAGE SELECT
// =========================

function loadPackageSelect() {

  if (!select) return;


  select.innerHTML =
    '<option value="">Select a tour package</option>';


  packages.forEach(p => {

    const option =
      document.createElement("option");


    option.value =
      p.id;


    option.textContent =
      p.name;


    select.appendChild(option);

  });

}


// =========================
// FILTERS
// =========================

const filters =
  document.getElementById("filters");


if (filters) {

  filters.addEventListener(
    "click",
    e => {

      const button =
        e.target.closest(
          "[data-filter]"
        );


      if (!button) return;


      document
        .querySelectorAll(".filter")
        .forEach(x =>
          x.classList.remove("active")
        );


      button.classList.add("active");


      renderPackages(
        button.dataset.filter
      );

    }
  );

}


// =========================
// PACKAGE BOOK BUTTON
// =========================

if (grid) {

  grid.addEventListener(
    "click",
    e => {

      const button =
        e.target.closest(
          "[data-book]"
        );


      if (!button) return;


      if (select) {

        select.value =
          button.dataset.book;

      }


      const contact =
        document.getElementById("contact");


      if (contact) {

        contact.scrollIntoView({
          behavior: "smooth"
        });

      }

    }
  );

}


// =========================
// MOBILE MENU
// =========================

const menuToggle =
  document.getElementById("menuToggle");


const nav =
  document.getElementById("nav");


if (menuToggle && nav) {

  menuToggle.addEventListener(
    "click",
    () =>
      nav.classList.toggle("open")
  );

}


document
  .querySelectorAll("#nav a")
  .forEach(a => {

    a.addEventListener(
      "click",
      () => {

        if (nav) {

          nav.classList.remove("open");

        }

      }
    );

  });


// =========================
// YEAR
// =========================

const year =
  document.getElementById("year");


if (year) {

  year.textContent =
    new Date().getFullYear();

}


// =========================
// BOOKING FORM
// =========================

const bookingForm =
  document.getElementById("bookingForm");


if (bookingForm) {

  bookingForm.addEventListener(
    "submit",
    async e => {

      e.preventDefault();


      const form =
        e.currentTarget;


      const f =
        new FormData(form);


      // Get selected package

      const selectedPackageId =
        select
          ? select.value
          : "";


      const p =
        packages.find(
          x =>
            x.id ===
            selectedPackageId
        );


      if (!p) {

        alert(
          "Please select a tour package."
        );

        return;

      }


      // Find which button was clicked

      const bookingMethod =
        e.submitter
          ? e.submitter.value
          : "whatsapp";


      const status =
        document.getElementById(
          "formStatus"
        );


      // Temporary reference
      // Server will generate the real booking ID

      const temporaryId =
        "RHS-" +
        Date.now()
          .toString(36)
          .toUpperCase();


      // Calculate amount

      const people =
        Number(
          f.get("people") || 1
        );


      const packagePrice =
        Number(p.price || 0);


      const totalAmount =
        packagePrice * people;


      const advanceAmount =
        Math.ceil(
          totalAmount * 0.5
        );


      // WhatsApp message

      const msg = [

        "Assalamu Alaikum, RHS TOUR AND TRAVELS.",

        "I would like to request a tour booking.",

        `Booking reference: ${temporaryId}`,

        `Package: ${p.name}`,

        `Name: ${f.get("name") || ""}`,

        `Phone: ${f.get("phone") || ""}`,

        `Travel date: ${f.get("date") || ""}`,

        `Travellers: ${people}`,

        `Package price: ${
          p.price !== null &&
          p.price !== undefined &&
          p.price !== ""
            ? money(p.price) +
              " per person"
            : "Price to be confirmed"
        }`,

        `Estimated total: ${
          totalAmount > 0
            ? money(totalAmount)
            : "To be confirmed"
        }`,

        `Estimated 50% advance: ${
          advanceAmount > 0
            ? money(advanceAmount)
            : "To be confirmed"
        }`,

        `Email: ${
          f.get("email") ||
          "Not provided"
        }`,

        `Message: ${
          f.get("message") ||
          "None"
        }`,

        "Please confirm availability and payment instructions."

      ].join("\n");


      if (status) {

        status.textContent =
          "Submitting your booking…";

      }


      // Disable buttons while submitting

      const buttons =
        bookingForm.querySelectorAll(
          "button[type='submit']"
        );


      buttons.forEach(button => {

        button.disabled = true;

      });


      try {

        // =========================
        // SAVE BOOKING
        // =========================

        const response =
          await fetch(
            "/api/bookings",
            {
              method: "POST",

              headers: {
                "content-type":
                  "application/json"
              },

              body:
                JSON.stringify({

                  packageId:
                    p.id,

                  packageName:
                    p.name,

                  name:
                    f.get("name"),

                  phone:
                    f.get("phone"),

                  date:
                    f.get("date"),

                  people:
                    people,

                  email:
                    f.get("email"),

                  message:
                    f.get("message")

                })

            }
          );


        const data =
          await response.json();


        if (!response.ok) {

          throw new Error(
            data.error ||
            "Could not save the booking."
          );

        }


        const savedId =
          data.bookingId;


        // =========================
        // WHATSAPP BOOKING
        // =========================

        if (
          bookingMethod ===
          "whatsapp"
        ) {

          const whatsappMsg =
            msg.replace(
              `Booking reference: ${temporaryId}`,
              `Booking reference: ${savedId}`
            );


          window.open(
            `https://wa.me/${RHS_WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappMsg)}`,
            "_blank",
            "noopener"
          );


          if (status) {

            status.textContent =
              `Booking ${savedId} saved. WhatsApp is opening. Your booking is not confirmed until RHS staff confirms it.`;

          }


          form.reset();


          if (select) {

            select.value = "";

          }


          return;

        }


        // =========================
        // ONLINE PAYMENT
        // =========================

        if (
          bookingMethod ===
          "payment"
        ) {

          if (
            !p.price ||
            Number(p.price) <= 0
          ) {

            if (status) {

              status.textContent =
                `Booking ${savedId} saved, but this package does not have a fixed online payment amount yet. Please contact RHS on WhatsApp.`;

            }


            const paymentMessage = [

              "Assalamu Alaikum, RHS TOUR AND TRAVELS.",

              `Booking reference: ${savedId}`,

              `Package: ${p.name}`,

              `Name: ${f.get("name")}`,

              `Phone: ${f.get("phone")}`,

              `Travel date: ${f.get("date")}`,

              `Travellers: ${people}`,

              "I want to make an advance payment."

            ].join("\n");


            window.open(
              `https://wa.me/${RHS_WHATSAPP_NUMBER}?text=${encodeURIComponent(paymentMessage)}`,
              "_blank",
              "noopener"
            );


            form.reset();


            if (select) {

              select.value = "";

            }


            return;

          }


          // Temporary payment page
          // Real gateway will be connected next

          const paymentUrl =
            `/payment.html?booking=${encodeURIComponent(savedId)}&package=${encodeURIComponent(p.id)}&amount=${encodeURIComponent(advanceAmount)}&name=${encodeURIComponent(f.get("name") || "")}&phone=${encodeURIComponent(f.get("phone") || "")}`;


          if (status) {

            status.textContent =
              `Booking ${savedId} saved. Opening secure payment page…`;

          }


          window.location.href =
            paymentUrl;


          return;

        }


      } catch (err) {

        console.error(
          "Booking error:",
          err
        );


        if (status) {

          status.textContent =
            `Your booking could not be saved: ${err.message}. Please try again.`;

        }

      } finally {

        buttons.forEach(button => {

          button.disabled = false;

        });

      }

    }
  );

}


// =========================
// START
// =========================

loadPackages();
