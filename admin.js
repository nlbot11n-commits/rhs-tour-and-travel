// =====================================================
// RHS TOUR AND TRAVELS
// ADMIN.JS
// =====================================================

const TOKEN_KEY = "rhs_admin_token";


// =====================================================
// ELEMENT HELPER
// =====================================================

function $(id) {
  return document.getElementById(id);
}


// =====================================================
// API HELPER
// =====================================================

async function api(path, options = {}) {

  const token = localStorage.getItem(TOKEN_KEY);

  const headers = {
    "content-type": "application/json",
    ...(options.headers || {})
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`/api${path}`, {
    ...options,
    headers
  });

  let data = {};

  try {
    data = await response.json();
  } catch {
    data = {};
  }

  if (response.status === 401) {

    localStorage.removeItem(TOKEN_KEY);

    showLogin();

    throw new Error("Unauthorized. Please sign in again.");
  }

  if (!response.ok) {

    throw new Error(
      data.error ||
      data.message ||
      `Request failed (${response.status})`
    );
  }

  return data;
}


// =====================================================
// SHOW LOGIN
// =====================================================

function showLogin() {

  $("loginPanel").hidden = false;
  $("dashboard").hidden = true;

  $("loginMessage").textContent = "";

}


// =====================================================
// SHOW DASHBOARD
// =====================================================

function showDashboard() {

  $("loginPanel").hidden = true;
  $("dashboard").hidden = false;

}


// =====================================================
// CHECK SESSION
// =====================================================

async function checkSession() {

  const token =
    localStorage.getItem(TOKEN_KEY);

  if (!token) {

    showLogin();

    return;
  }

  try {

    await api("/admin/bookings");

    showDashboard();

    await loadAll();

  } catch (error) {

    console.error(
      "Session check failed:",
      error
    );

    localStorage.removeItem(TOKEN_KEY);

    showLogin();

  }

}


// =====================================================
// LOGIN
// =====================================================

$("loginForm").addEventListener(
  "submit",
  async function (event) {

    event.preventDefault();

    // IMPORTANT:
    // Save the form element before await.
    // This prevents the "reading reset of null" error.

    const loginForm =
      event.currentTarget;

    const form =
      new FormData(loginForm);

    const email =
      String(
        form.get("email") || ""
      ).trim();

    const password =
      String(
        form.get("password") || ""
      );


    $("loginMessage").textContent =
      "Signing in…";


    try {

      const data =
        await api(
          "/admin/login",
          {
            method: "POST",

            body: JSON.stringify({
              email,
              password
            })
          }
        );


      if (!data.token) {

        throw new Error(
          "Login succeeded but no session token was returned."
        );

      }


      // Save authentication token

      localStorage.setItem(
        TOKEN_KEY,
        data.token
      );


      // Reset the saved form reference

      loginForm.reset();


      $("loginMessage").textContent =
        "";


      showDashboard();


      await loadAll();


    } catch (error) {

      console.error(
        "Login error:",
        error
      );

      $("loginMessage").textContent =
        error.message ||
        "Unable to sign in.";

    }

  }
);


// =====================================================
// LOGOUT
// =====================================================

$("logout").addEventListener(
  "click",
  function () {

    localStorage.removeItem(
      TOKEN_KEY
    );

    showLogin();

  }
);


// =====================================================
// REFRESH
// =====================================================

$("refresh").addEventListener(
  "click",
  async function () {

    await loadAll();

  }
);


// =====================================================
// LOAD ALL
// =====================================================

async function loadAll() {

  $("loadMessage").textContent =
    "Loading…";

  try {

    await Promise.all([
      loadBookings(),
      loadPackages(),
      loadGallery()
    ]);

    $("loadMessage").textContent =
      "";

  } catch (error) {

    console.error(error);

    $("loadMessage").textContent =
      error.message ||
      "Unable to load dashboard.";

  }

}


// =====================================================
// LOAD BOOKINGS
// =====================================================

async function loadBookings() {

  const data =
    await api("/admin/bookings");

  const bookings =
    Array.isArray(data.bookings)
      ? data.bookings
      : [];


  updateStats(bookings);


  const tbody =
    $("bookingRows");

  tbody.innerHTML =
    "";


  if (!bookings.length) {

    const tr =
      document.createElement("tr");

    const td =
      document.createElement("td");

    td.colSpan = 10;

    td.textContent =
      "No customer enquiries yet.";

    tr.appendChild(td);

    tbody.appendChild(tr);

    return;
  }


  bookings.forEach(
    function (booking) {

      const tr =
        document.createElement("tr");


      // =================================================
      // REFERENCE
      // =================================================

      tr.appendChild(
        cell(
          booking.booking_id
        )
      );


      // =================================================
      // CUSTOMER
      // =================================================

      const customerTd =
        document.createElement("td");


      const customerName =
        document.createElement("strong");

      customerName.textContent =
        booking.customer_name ||
        "—";

      customerTd.appendChild(
        customerName
      );


      const contact =
        document.createElement("div");

      contact.className =
        "small";

      contact.textContent =
        `${booking.phone || ""}${
          booking.email
            ? " • " + booking.email
            : ""
        }`;

      customerTd.appendChild(
        contact
      );


      if (booking.message) {

        const message =
          document.createElement("div");

        message.className =
          "small";

        message.textContent =
          booking.message;

        customerTd.appendChild(
          message
        );

      }


      tr.appendChild(
        customerTd
      );


      // =================================================
      // PACKAGE
      // =================================================

      tr.appendChild(
        cell(
          booking.package_name
        )
      );


      // =================================================
      // TRAVEL DATE
      // =================================================

      tr.appendChild(
        cell(
          formatDate(
            booking.travel_date
          )
        )
      );


      // =================================================
      // PEOPLE
      // =================================================

      tr.appendChild(
        cell(
          booking.people
        )
      );


      // =================================================
      // PAYMENT METHOD
      // =================================================

      tr.appendChild(
        cell(
          booking.payment_method ||
          "Not submitted"
        )
      );


      // =================================================
      // TRANSACTION ID
      // =================================================

      tr.appendChild(
        cell(
          booking.transaction_id ||
          "—"
        )
      );


      // =================================================
      // PAYMENT STATUS
      // =================================================

      const paymentTd =
        document.createElement("td");

      paymentTd.appendChild(
        createPaymentControls(
          booking
        )
      );

      tr.appendChild(
        paymentTd
      );


      // =================================================
      // BOOKING STATUS
      // =================================================

      const statusTd =
        document.createElement("td");


      const select =
        document.createElement("select");

      select.className =
        "status-select";


      [
        "pending",
        "confirmed",
        "cancelled"
      ].forEach(
        function (status) {

          const option =
            document.createElement(
              "option"
            );

          option.value =
            status;

          option.textContent =
            capitalize(status);

          if (
            booking.status === status
          ) {

            option.selected =
              true;

          }

          select.appendChild(
            option
          );

        }
      );


      select.addEventListener(
        "change",
        async function () {

          const newStatus =
            select.value;

          select.disabled =
            true;


          try {

            await api(
              "/admin/bookings",
              {
                method: "PATCH",

                body: JSON.stringify({

                  booking_id:
                    booking.booking_id,

                  status:
                    newStatus

                })
              }
            );


            booking.status =
              newStatus;


            updateStats(
              bookings
            );


            $("loadMessage")
              .textContent =
              "Booking status updated.";


          } catch (error) {

            alert(
              error.message ||
              "Unable to update booking."
            );


            select.value =
              booking.status ||
              "pending";

          } finally {

            select.disabled =
              false;

          }

        }
      );


      statusTd.appendChild(
        select
      );

      tr.appendChild(
        statusTd
      );


      // =================================================
      // RECEIVED / ACTIONS
      // =================================================

      const actionTd =
        document.createElement("td");


      const received =
        document.createElement("div");

      received.className =
        "small";

      received.textContent =
        formatDateTime(
          booking.created_at
        );

      actionTd.appendChild(
        received
      );


      const actions =
        document.createElement("div");

      actions.className =
        "admin-actions";


      // =================================================
      // RECEIPT
      // =================================================

      const receiptButton =
        document.createElement("button");

      receiptButton.type =
        "button";

      receiptButton.className =
        "secondary";

      receiptButton.textContent =
        "Receipt";


      receiptButton.addEventListener(
        "click",
        function () {

          openReceipt(
            booking.booking_id
          );

        }
      );


      actions.appendChild(
        receiptButton
      );


      // =================================================
      // EMAIL
      // =================================================

      const emailButton =
        document.createElement("button");

      emailButton.type =
        "button";

      emailButton.className =
        "secondary";

      emailButton.textContent =
        "Email";

      emailButton.disabled =
        !booking.email;


      emailButton.addEventListener(
        "click",
        function () {

          sendReceiptEmail(
            booking,
            emailButton
          );

        }
      );


      actions.appendChild(
        emailButton
      );


      // =================================================
      // WHATSAPP
      // =================================================

      const whatsappButton =
        document.createElement("button");

      whatsappButton.type =
        "button";

      whatsappButton.className =
        "secondary";

      whatsappButton.textContent =
        "WhatsApp";


      whatsappButton.addEventListener(
        "click",
        function () {

          openWhatsApp(
            booking
          );

        }
      );


      actions.appendChild(
        whatsappButton
      );


      actionTd.appendChild(
        actions
      );


      tr.appendChild(
        actionTd
      );


      tbody.appendChild(
        tr
      );

    }
  );

}


// =====================================================
// TABLE CELL
// =====================================================

function cell(value) {

  const td =
    document.createElement("td");

  td.textContent =
    value === null ||
    value === undefined ||
    value === ""
      ? "—"
      : String(value);

  return td;

}


// =====================================================
// PAYMENT CONTROLS
// =====================================================

function createPaymentControls(
  booking
) {

  const wrapper =
    document.createElement("div");

  wrapper.className =
    "payment-controls";


  const status =
    document.createElement("strong");

  status.textContent =
    capitalize(
      booking.payment_status ||
      "unpaid"
    );


  wrapper.appendChild(
    status
  );


  const buttons =
    document.createElement("div");

  buttons.className =
    "admin-actions";


  // =================================================
  // MARK PAID
  // =================================================

  const paid =
    document.createElement("button");

  paid.type =
    "button";

  paid.textContent =
    "Mark paid";


  paid.addEventListener(
    "click",
    async function () {

      await updatePayment(
        booking,
        "paid",
        status,
        buttons
      );

    }
  );


  buttons.appendChild(
    paid
  );


  // =================================================
  // REJECT
  // =================================================

  const rejected =
    document.createElement("button");

  rejected.type =
    "button";

  rejected.className =
    "secondary";

  rejected.textContent =
    "Reject";


  rejected.addEventListener(
    "click",
    async function () {

      await updatePayment(
        booking,
        "rejected",
        status,
        buttons
      );

    }
  );


  buttons.appendChild(
    rejected
  );


  wrapper.appendChild(
    buttons
  );


  return wrapper;

}


// =====================================================
// UPDATE PAYMENT
// =====================================================

async function updatePayment(
  booking,
  newStatus,
  statusElement,
  buttons
) {

  buttons
    .querySelectorAll("button")
    .forEach(
      function (button) {

        button.disabled =
          true;

      }
    );


  try {

    await api(
      "/admin/bookings",
      {
        method: "PATCH",

        body: JSON.stringify({

          booking_id:
            booking.booking_id,

          payment_status:
            newStatus

        })
      }
    );


    booking.payment_status =
      newStatus;


    statusElement.textContent =
      capitalize(
        newStatus
      );


    $("loadMessage")
      .textContent =
      `Payment marked ${newStatus}.`;


  } catch (error) {

    alert(
      error.message ||
      "Unable to update payment."
    );

  } finally {

    buttons
      .querySelectorAll("button")
      .forEach(
        function (button) {

          button.disabled =
            false;

        }
      );

  }

}


// =====================================================
// RECEIPT
// =====================================================

async function openReceipt(
  bookingId
) {

  try {

    const data =
      await api(
        `/admin/receipt?booking=${encodeURIComponent(
          bookingId
        )}`
      );


    if (!data.receipt_url) {

      throw new Error(
        "Receipt link was not returned."
      );

    }


    window.open(
      data.receipt_url,
      "_blank",
      "noopener,noreferrer"
    );


  } catch (error) {

    alert(
      error.message ||
      "Unable to create receipt."
    );

  }

}


// =====================================================
// EMAIL RECEIPT
// =====================================================

async function sendReceiptEmail(
  booking,
  button
) {

  if (!booking.email) {

    alert(
      "This customer did not provide an email address."
    );

    return;
  }


  button.disabled =
    true;

  button.textContent =
    "Sending…";


  try {

    await api(
      "/admin/send-receipt-email",
      {
        method: "POST",

        body: JSON.stringify({

          booking_id:
            booking.booking_id

        })
      }
    );


    alert(
      `Receipt sent to ${booking.email}`
    );


  } catch (error) {

    alert(
      error.message ||
      "Unable to send receipt email."
    );


  } finally {

    button.disabled =
      false;

    button.textContent =
      "Email";

  }

}


// =====================================================
// WHATSAPP
// =====================================================

function openWhatsApp(
  booking
) {

  const phone =
    String(
      booking.phone || ""
    ).replace(
      /\D/g,
      ""
    );


  if (!phone) {

    alert(
      "No phone number available."
    );

    return;

  }


  const message =
`Assalamu Alaikum ${booking.customer_name || ""},

RHS TOUR & TRAVELS

Booking Reference:
${booking.booking_id}

Package:
${booking.package_name}

Travel Date:
${booking.travel_date}

People:
${booking.people}

Booking Status:
${booking.status}

Payment Status:
${booking.payment_status || "unpaid"}

Thank you for choosing RHS TOUR & TRAVELS.`;


  const url =
    `https://wa.me/${phone}?text=${encodeURIComponent(
      message
    )}`;


  window.open(
    url,
    "_blank",
    "noopener,noreferrer"
  );

}


// =====================================================
// STATS
// =====================================================

function updateStats(
  bookings
) {

  $("total").textContent =
    bookings.length;


  $("pending").textContent =
    bookings.filter(
      b =>
        b.status === "pending"
    ).length;


  $("confirmed").textContent =
    bookings.filter(
      b =>
        b.status === "confirmed"
    ).length;


  $("cancelled").textContent =
    bookings.filter(
      b =>
        b.status === "cancelled"
    ).length;

}


// =====================================================
// LOAD PACKAGES
// =====================================================

async function loadPackages() {

  const data =
    await api("/packages");


  const packages =
    Array.isArray(
      data.packages
    )
      ? data.packages
      : [];


  const tbody =
    $("packageRows");


  tbody.innerHTML =
    "";


  if (!packages.length) {

    const tr =
      document.createElement("tr");

    const td =
      document.createElement("td");

    td.colSpan =
      4;

    td.textContent =
      "No packages yet.";

    tr.appendChild(td);

    tbody.appendChild(tr);

    return;

  }


  packages.forEach(
    function (p) {

      const tr =
        document.createElement("tr");


      // Package name

      const name =
        document.createElement("td");


      const strong =
        document.createElement("strong");

      strong.textContent =
        p.name ||
        p.id;


      name.appendChild(
        strong
      );


      const id =
        document.createElement("div");

      id.className =
        "small";

      id.textContent =
        p.id || "";


      name.appendChild(
        id
      );


      tr.appendChild(
        name
      );


      // Price

      const price =
        document.createElement("td");

      price.textContent =
        formatPrice(
          p.price
        );


      tr.appendChild(
        price
      );


      // Category

      tr.appendChild(
        cell(
          capitalize(
            p.category ||
            "—"
          )
        )
      );


      // Actions

      const actions =
        document.createElement("td");


      const deleteButton =
        document.createElement("button");

      deleteButton.type =
        "button";

      deleteButton.className =
        "secondary";

      deleteButton.textContent =
        "Delete";


      deleteButton.addEventListener(
        "click",
        async function () {

          await deletePackage(
            p
          );

        }
      );


      actions.appendChild(
        deleteButton
      );


      tr.appendChild(
        actions
      );


      tbody.appendChild(
        tr
      );

    }
  );

}


// =====================================================
// PACKAGE FORM
// =====================================================

$("packageForm").addEventListener(
  "submit",
  async function (event) {

    event.preventDefault();


    const message =
      $("packageMessage");


    message.textContent =
      "Saving package…";


    const packageId =
      $("packageId")
        .value
        .trim();


    const name =
      $("packageName")
        .value
        .trim();


    const category =
      $("packageCategory")
        .value;


    const price =
      $("packagePrice")
        .value;


    const oldPrice =
      $("packageOldPrice")
        .value;


    const tag =
      $("packageTag")
        .value
        .trim();


    const image =
      $("packageImage")
        .value
        .trim();


    const description =
      $("packageDescription")
        .value
        .trim();


    try {

      await api(
        "/admin/packages",
        {
          method: "POST",

          body: JSON.stringify({

            id:
              packageId,

            name:
              name,

            category:
              category,

            price:
              price === ""
                ? null
                : Number(price),

            oldPrice:
              oldPrice === ""
                ? null
                : Number(oldPrice),

            tag:
              tag,

            image:
              image,

            description:
              description

          })
        }
      );


      message.textContent =
        "Package added successfully.";


      clearPackageForm();


      await loadPackages();


    } catch (error) {

      message.textContent =
        error.message ||
        "Unable to save package.";

    }

  }
);


// =====================================================
// CLEAR PACKAGE
// =====================================================

$("packageCancel").addEventListener(
  "click",
  clearPackageForm
);


function clearPackageForm() {

  $("packageForm").reset();

  $("packageEditId").value =
    "";

  $("packagePriceLabel").value =
    "From";

  $("packageSave").textContent =
    "Add Package";

  $("packageMessage").textContent =
    "";

}


// =====================================================
// DELETE PACKAGE
// =====================================================

async function deletePackage(
  packageItem
) {

  if (
    !confirm(
      `Delete "${
        packageItem.name ||
        packageItem.id
      }"?`
    )
  ) {

    return;

  }


  try {

    await api(
      `/admin/packages?id=${encodeURIComponent(
        packageItem.id
      )}`,
      {
        method: "DELETE"
      }
    );


    await loadPackages();


  } catch (error) {

    alert(
      error.message ||
      "Unable to delete package."
    );

  }

}


// =====================================================
// LOAD GALLERY
// =====================================================

async function loadGallery() {

  const data =
    await api(
      "/gallery"
    );


  const gallery =
    Array.isArray(
      data.gallery
    )
      ? data.gallery
      : [];


  const container =
    $("galleryRows");


  container.innerHTML =
    "";


  if (!gallery.length) {

    container.textContent =
      "No gallery photos yet.";

    return;

  }


  gallery.forEach(
    function (item) {

      const card =
        document.createElement(
          "div"
        );


      card.className =
        "gallery-admin-item";


      const image =
        document.createElement(
          "img"
        );


      image.src =
        item.image_url ||
        "";


      image.alt =
        item.title ||
        "Gallery image";


      image.loading =
        "lazy";


      const title =
        document.createElement(
          "p"
        );


      title.textContent =
        item.title ||
        "Untitled";


      const deleteButton =
        document.createElement(
          "button"
        );


      deleteButton.type =
        "button";


      deleteButton.className =
        "secondary";


      deleteButton.textContent =
        "Delete";


      deleteButton.addEventListener(
        "click",
        async function () {

          await deleteGallery(
            item
          );

        }
      );


      card.appendChild(
        image
      );


      card.appendChild(
        title
      );


      card.appendChild(
        deleteButton
      );


      container.appendChild(
        card
      );

    }
  );

}


// =====================================================
// GALLERY FORM
// =====================================================

$("galleryForm").addEventListener(
  "submit",
  async function (event) {

    event.preventDefault();


    const message =
      $("galleryMessage");


    message.textContent =
      "Saving photo…";


    const imageUrl =
      $("galleryImage")
        .value
        .trim();


    const title =
      $("galleryCaption")
        .value
        .trim();


    try {

      await api(
        "/admin/gallery",
        {
          method: "POST",

          body: JSON.stringify({

            image_url:
              imageUrl,

            title:
              title

          })
        }
      );


      message.textContent =
        "Photo added successfully.";


      clearGalleryForm();


      await loadGallery();


    } catch (error) {

      message.textContent =
        error.message ||
        "Unable to save photo.";

    }

  }
);


// =====================================================
// CLEAR GALLERY
// =====================================================

$("galleryCancel").addEventListener(
  "click",
  clearGalleryForm
);


function clearGalleryForm() {

  $("galleryForm").reset();

  $("galleryEditId").value =
    "";

  $("gallerySave").textContent =
    "Add Photo";

  $("galleryMessage").textContent =
    "";

}


// =====================================================
// DELETE GALLERY
// =====================================================

async function deleteGallery(
  item
) {

  if (
    !confirm(
      `Delete "${
        item.title ||
        "this photo"
      }"?`
    )
  ) {

    return;

  }


  try {

    await api(
      `/admin/gallery?id=${encodeURIComponent(
        item.id
      )}`,
      {
        method: "DELETE"
      }
    );


    await loadGallery();


  } catch (error) {

    alert(
      error.message ||
      "Unable to delete photo."
    );

  }

}


// =====================================================
// HELPERS
// =====================================================

function capitalize(value) {

  const text =
    String(value || "");


  return (
    text.charAt(0).toUpperCase() +
    text.slice(1)
  );

}


function formatDate(value) {

  if (!value) {
    return "—";
  }


  try {

    return new Date(value)
      .toLocaleDateString(
        "en-GB",
        {
          day: "2-digit",
          month: "short",
          year: "numeric"
        }
      );

  } catch {

    return value;

  }

}


function formatDateTime(value) {

  if (!value) {
    return "—";
  }


  try {

    return new Date(value)
      .toLocaleString(
        "en-GB",
        {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit"
        }
      );

  } catch {

    return value;

  }

}


function formatPrice(value) {

  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {

    return "—";

  }


  const number =
    Number(value);


  if (
    Number.isNaN(number)
  ) {

    return String(value);

  }


  return `৳${number.toLocaleString("en-BD")}`;

}


// =====================================================
// START
// =====================================================

checkSession();
