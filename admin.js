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
// API
// =====================================================

async function api(path, options = {}) {

  const token =
    localStorage.getItem(TOKEN_KEY);

  const headers = {
    "content-type": "application/json",
    ...(options.headers || {})
  };

  if (token) {
    headers.Authorization =
      `Bearer ${token}`;
  }

  const response =
    await fetch(`/api${path}`, {
      ...options,
      headers
    });

  let data = {};

  try {
    data =
      await response.json();
  } catch {
    data = {};
  }

  if (response.status === 401) {

    localStorage.removeItem(
      TOKEN_KEY
    );

    showLogin();

    throw new Error(
      data.error ||
      "Unauthorized."
    );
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
// LOGIN
// =====================================================

function showLogin() {

  $("loginPanel").hidden =
    false;

  $("dashboard").hidden =
    true;
}


function showDashboard() {

  $("loginPanel").hidden =
    true;

  $("dashboard").hidden =
    false;
}


// =====================================================
// LOGIN FORM
// =====================================================

$("loginForm").addEventListener(
  "submit",
  async function (event) {

    event.preventDefault();

    const loginForm =
      event.currentTarget;

    const email =
      String(
        loginForm.elements.email.value
      ).trim();

    const password =
      String(
        loginForm.elements.password.value
      );

    const message =
      $("loginMessage");

    message.textContent =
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

      if (
        !data ||
        !data.token
      ) {

        throw new Error(
          "The server did not return a login token."
        );
      }

      localStorage.setItem(
        TOKEN_KEY,
        data.token
      );

      message.textContent =
        "Verifying login…";

      await api(
        "/admin/bookings"
      );

      loginForm.reset();

      message.textContent =
        "";

      showDashboard();

      await loadAll();

    } catch (error) {

      console.error(
        "ADMIN LOGIN ERROR:",
        error
      );

      localStorage.removeItem(
        TOKEN_KEY
      );

      showLogin();

      message.textContent =
        error.message ||
        "Login failed.";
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
// SESSION CHECK
// =====================================================

async function checkSession() {

  const token =
    localStorage.getItem(
      TOKEN_KEY
    );

  if (!token) {

    showLogin();

    return;
  }

  try {

    await api(
      "/admin/bookings"
    );

    showDashboard();

    await loadAll();

  } catch (error) {

    console.error(
      "SESSION ERROR:",
      error
    );

    localStorage.removeItem(
      TOKEN_KEY
    );

    showLogin();
  }
}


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

    console.error(
      "DASHBOARD LOAD ERROR:",
      error
    );

    $("loadMessage").textContent =
      error.message ||
      "Unable to load dashboard.";
  }
}


// =====================================================
// CUSTOMER ENQUIRY / BOOKINGS
// =====================================================

async function loadBookings() {

  const data =
    await api(
      "/admin/bookings"
    );

  const bookings =
    Array.isArray(data.bookings)
      ? data.bookings
      : [];

  updateStats(
    bookings
  );

  const tbody =
    $("bookingRows");

  tbody.innerHTML =
    "";

  if (!bookings.length) {

    const tr =
      document.createElement("tr");

    const td =
      document.createElement("td");

    td.colSpan =
      10;

    td.textContent =
      "No customer enquiries yet.";

    tr.appendChild(
      td
    );

    tbody.appendChild(
      tr
    );

    return;
  }


  bookings.forEach(
    function (booking) {

      const tr =
        document.createElement("tr");


      // -------------------------------------------------
      // BOOKING ID
      // -------------------------------------------------

      tr.appendChild(
        cell(
          booking.booking_id
        )
      );


      // -------------------------------------------------
      // CUSTOMER
      // -------------------------------------------------

      const customer =
        document.createElement("td");

      const customerName =
        document.createElement("strong");

      customerName.textContent =
        booking.customer_name ||
        "—";

      customer.appendChild(
        customerName
      );

      customer.appendChild(
        document.createElement("br")
      );

      const phone =
        document.createElement("span");

      phone.textContent =
        booking.phone ||
        "No phone";

      customer.appendChild(
        phone
      );

      if (booking.email) {

        customer.appendChild(
          document.createElement("br")
        );

        const email =
          document.createElement("span");

        email.textContent =
          booking.email;

        customer.appendChild(
          email
        );
      }

      if (booking.message) {

        customer.appendChild(
          document.createElement("br")
        );

        const message =
          document.createElement("small");

        message.textContent =
          `Message: ${booking.message}`;

        customer.appendChild(
          message
        );
      }

      tr.appendChild(
        customer
      );


      // -------------------------------------------------
      // PACKAGE
      // -------------------------------------------------

      tr.appendChild(
        cell(
          booking.package_name
        )
      );


      // -------------------------------------------------
      // TRAVEL DATE
      // -------------------------------------------------

      tr.appendChild(
        cell(
          formatDate(
            booking.travel_date
          )
        )
      );


      // -------------------------------------------------
      // PEOPLE
      // -------------------------------------------------

      tr.appendChild(
        cell(
          booking.people
        )
      );


      // -------------------------------------------------
      // PAYMENT METHOD
      // -------------------------------------------------

      tr.appendChild(
        cell(
          booking.payment_method ||
          "Not submitted"
        )
      );


      // -------------------------------------------------
      // TRANSACTION ID
      // -------------------------------------------------

      tr.appendChild(
        cell(
          booking.transaction_id ||
          "—"
        )
      );


      // -------------------------------------------------
      // PAYMENT
      // -------------------------------------------------

      const payment =
        document.createElement("td");

      payment.appendChild(
        createPaymentControls(
          booking
        )
      );

      tr.appendChild(
        payment
      );


      // -------------------------------------------------
      // BOOKING STATUS
      // -------------------------------------------------

      const statusTd =
        document.createElement("td");

      const status =
        document.createElement("select");

      [
        "pending",
        "confirmed",
        "completed",
        "cancelled"
      ].forEach(
        function (value) {

          const option =
            document.createElement(
              "option"
            );

          option.value =
            value;

          option.textContent =
            capitalize(value);

          if (
            booking.status === value
          ) {

            option.selected =
              true;
          }

          status.appendChild(
            option
          );
        }
      );

      status.addEventListener(
        "change",
        async function () {

          status.disabled =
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
                    status.value
                })
              }
            );

            booking.status =
              status.value;

            updateStats(
              bookings
            );

          } catch (error) {

            alert(
              error.message
            );

            status.value =
              booking.status;

          } finally {

            status.disabled =
              false;
          }
        }
      );

      statusTd.appendChild(
        status
      );

      tr.appendChild(
        statusTd
      );


      // -------------------------------------------------
      // ACTIONS
      // -------------------------------------------------

      const actions =
        document.createElement("td");

      const created =
        document.createElement("small");

      created.textContent =
        formatDateTime(
          booking.created_at
        );

      actions.appendChild(
        created
      );


      const buttons =
        document.createElement("div");

      buttons.className =
        "admin-actions";


      // -------------------------------------------------
      // RECEIPT
      // -------------------------------------------------

      const receipt =
        document.createElement("button");

      receipt.type =
        "button";

      receipt.textContent =
        "Receipt";

      receipt.addEventListener(
        "click",
        function () {

          openReceipt(
            booking.booking_id
          );
        }
      );

      buttons.appendChild(
        receipt
      );


      // -------------------------------------------------
      // EMAIL RECEIPT
      // -------------------------------------------------

      const email =
        document.createElement("button");

      email.type =
        "button";

      email.textContent =
        "Email";

      email.className =
        "secondary";

      email.disabled =
        !booking.email;

      email.addEventListener(
        "click",
        function () {

          sendReceiptEmail(
            booking,
            email
          );
        }
      );

      buttons.appendChild(
        email
      );


      // -------------------------------------------------
      // WHATSAPP
      // -------------------------------------------------

      const whatsapp =
        document.createElement("button");

      whatsapp.type =
        "button";

      whatsapp.textContent =
        "WhatsApp";

      whatsapp.className =
        "secondary";

      whatsapp.addEventListener(
        "click",
        function () {

          openWhatsApp(
            booking
          );
        }
      );

      buttons.appendChild(
        whatsapp
      );


      actions.appendChild(
        buttons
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
// PAYMENT CONTROLS
// =====================================================

function createPaymentControls(
  booking
) {

  const wrapper =
    document.createElement("div");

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


  if (
    booking.full_amount !== undefined &&
    booking.full_amount !== null
  ) {

    const amount =
      document.createElement("small");

    amount.style.display =
      "block";

    amount.textContent =
      `Total: ${formatPrice(
        booking.full_amount
      )}`;

    wrapper.appendChild(
      amount
    );
  }

  if (
    booking.advance_amount !== undefined &&
    booking.advance_amount !== null
  ) {

    const advance =
      document.createElement("small");

    advance.style.display =
      "block";

    advance.textContent =
      `Advance: ${formatPrice(
        booking.advance_amount
      )}`;

    wrapper.appendChild(
      advance
    );
  }

  if (
    booking.due_amount !== undefined &&
    booking.due_amount !== null
  ) {

    const due =
      document.createElement("small");

    due.style.display =
      "block";

    due.textContent =
      `Due: ${formatPrice(
        booking.due_amount
      )}`;

    wrapper.appendChild(
      due
    );
  }


  const buttons =
    document.createElement("div");

  buttons.className =
    "admin-actions";


  const paid =
    document.createElement("button");

  paid.type =
    "button";

  paid.textContent =
    "Mark paid";

  paid.addEventListener(
    "click",
    function () {

      updatePayment(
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
    function () {

      updatePayment(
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
      button => {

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

  } catch (error) {

    alert(
      error.message ||
      "Payment update failed."
    );

  } finally {

    buttons
      .querySelectorAll("button")
      .forEach(
        button => {

          button.disabled =
            false;
        }
      );
  }
}


// =====================================================
// OPEN CUSTOMER RECEIPT
// =====================================================

async function openReceipt(
  bookingId
) {

  try {

    const data =
      await api(
        `/admin/bookings/${encodeURIComponent(
          bookingId
        )}/receipt`
      );

    const receiptUrl =
      data.receiptUrl ||
      data.receipt_url;

    if (!receiptUrl) {

      throw new Error(
        data?.error ||
        "Receipt link not available."
      );
    }

    window.open(
      receiptUrl,
      "_blank"
    );

  } catch (error) {

    console.error(
      "OPEN RECEIPT ERROR:",
      error
    );

    alert(
      error.message ||
      "Unable to open receipt."
    );
  }
}


// =====================================================
// SEND RECEIPT BY EMAIL
// =====================================================

async function sendReceiptEmail(
  booking,
  button
) {

  button.disabled =
    true;

  button.textContent =
    "Sending…";

  try {

    const data =
      await api(
        `/admin/bookings/${encodeURIComponent(
          booking.booking_id
        )}/email-receipt`,
        {
          method: "POST",

          body: JSON.stringify({})
        }
      );

    if (
      data &&
      data.ok === false
    ) {

      throw new Error(
        data.error ||
        "Receipt email could not be sent."
      );
    }

    alert(
      `Receipt sent to ${booking.email}`
    );

  } catch (error) {

    console.error(
      "SEND RECEIPT EMAIL ERROR:",
      error
    );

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

  window.open(
    `https://wa.me/${phone}?text=${encodeURIComponent(
      message
    )}`,
    "_blank"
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
// PACKAGES
// =====================================================

async function loadPackages() {

  const data =
    await api(
      "/packages"
    );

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

    tbody.innerHTML =
      `<tr>
        <td colspan="4">
          No packages yet.
        </td>
      </tr>`;

    return;
  }


  packages.forEach(
    function (p) {

      const tr =
        document.createElement("tr");


      // -------------------------------------------------
      // PACKAGE NAME
      // -------------------------------------------------

      tr.appendChild(
        cell(
          p.name ||
          p.id
        )
      );


      // -------------------------------------------------
      // PRICE
      // -------------------------------------------------

      tr.appendChild(
        cell(
          formatPrice(
            p.price
          )
        )
      );


      // -------------------------------------------------
      // CATEGORY
      // -------------------------------------------------

      tr.appendChild(
        cell(
          capitalize(
            p.category ||
            "—"
          )
        )
      );


      // -------------------------------------------------
      // ACTIONS
      // -------------------------------------------------

      const action =
        document.createElement("td");


      const buttons =
        document.createElement("div");

      buttons.className =
        "admin-actions";


      // -------------------------------------------------
      // EDIT BUTTON
      // -------------------------------------------------

      const edit =
        document.createElement("button");

      edit.type =
        "button";

      edit.textContent =
        "Edit";

      edit.addEventListener(
        "click",
        function () {

          editPackage(
            p
          );
        }
      );

      buttons.appendChild(
        edit
      );


      // -------------------------------------------------
      // DELETE BUTTON
      // -------------------------------------------------

      const button =
        document.createElement("button");

      button.type =
        "button";

      button.className =
        "secondary";

      button.textContent =
        "Delete";

      button.addEventListener(
        "click",
        function () {

          deletePackage(
            p
          );
        }
      );

      buttons.appendChild(
        button
      );


      action.appendChild(
        buttons
      );

      tr.appendChild(
        action
      );


      tbody.appendChild(
        tr
      );

    }
  );
}


// =====================================================
// EDIT PACKAGE
// =====================================================

function editPackage(
  p
) {

  $("packageId").value =
    p.id || "";

  $("packageEditId").value =
    p.id || "";

  $("packageName").value =
    p.name || "";

  $("packageCategory").value =
    p.category || "";

  $("packagePrice").value =
    p.price === null ||
    p.price === undefined
      ? ""
      : p.price;

  $("packageOldPrice").value =
    p.old_price === null ||
    p.old_price === undefined
      ? ""
      : p.old_price;

  $("packageTag").value =
    p.tag || "";

  $("packageImage").value =
    p.image || "";

  $("packageDescription").value =
    p.description || "";

  if ($("packagePriceLabel")) {

    $("packagePriceLabel").value =
      p.price_label ||
      "From";
  }

  $("packageSave").textContent =
    "Update Package";

  $("packageMessage").textContent =
    `Editing: ${p.name || p.id}`;

  const section =
    $("package-editing");

  if (section) {

    section.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }
}


// =====================================================
// PACKAGE FORM
// =====================================================

$("packageForm").addEventListener(
  "submit",
  async function (event) {

    event.preventDefault();

    const editing =
      Boolean(
        $("packageEditId").value.trim()
      );

    $("packageMessage").textContent =
      editing
        ? "Updating package…"
        : "Saving package…";

    try {

      await api(
        "/admin/packages",
        {
          method: "POST",

          body: JSON.stringify({

            id:
              $("packageId").value.trim(),

            name:
              $("packageName").value.trim(),

            category:
              $("packageCategory").value,

            price:
              $("packagePrice").value === ""
                ? null
                : Number(
                    $("packagePrice").value
                  ),

            oldPrice:
              $("packageOldPrice").value === ""
                ? null
                : Number(
                    $("packageOldPrice").value
                  ),

            tag:
              $("packageTag").value.trim(),

            image:
              $("packageImage").value.trim(),

            description:
              $("packageDescription").value.trim(),

            priceLabel:
              $("packagePriceLabel")
                ? $("packagePriceLabel").value
                : "From"
          })
        }
      );


      $("packageMessage").textContent =
        editing
          ? "Package updated successfully."
          : "Package added successfully.";


      clearPackageForm();


      await loadPackages();


    } catch (error) {

      $("packageMessage").textContent =
        error.message;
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

  if ($("packagePriceLabel")) {

    $("packagePriceLabel").value =
      "From";
  }

  $("packageSave").textContent =
    "Add Package";

  $("packageMessage").textContent =
    "";
}


// =====================================================
// DELETE PACKAGE
// =====================================================

async function deletePackage(
  p
) {

  if (
    !confirm(
      `Delete "${p.name || p.id}"?`
    )
  ) {

    return;
  }

  try {

    await api(
      `/admin/packages/${encodeURIComponent(
        p.id
      )}`,
      {
        method: "DELETE"
      }
    );

    await loadPackages();

  } catch (error) {

    alert(
      error.message
    );
  }
}


// =====================================================
// GALLERY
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
        document.createElement("div");

      card.className =
        "gallery-admin-item";

      const image =
        document.createElement("img");

      image.src =
        item.image_url ||
        "";

      image.alt =
        item.title ||
        "Gallery image";

      const title =
        document.createElement("p");

      title.textContent =
        item.title ||
        "Untitled";

      const button =
        document.createElement("button");

      button.type =
        "button";

      button.className =
        "secondary";

      button.textContent =
        "Delete";

      button.addEventListener(
        "click",
        function () {

          deleteGallery(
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
        button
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

    $("galleryMessage").textContent =
      "Saving photo…";

    try {

      await api(
        "/admin/gallery",
        {
          method: "POST",

          body: JSON.stringify({

            image_url:
              $("galleryImage")
                .value
                .trim(),

            title:
              $("galleryCaption")
                .value
                .trim()
          })
        }
      );

      $("galleryMessage").textContent =
        "Photo added successfully.";

      clearGalleryForm();

      await loadGallery();

    } catch (error) {

      $("galleryMessage").textContent =
        error.message;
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
      error.message
    );
  }
}


// =====================================================
// HELPERS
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

  return `৳${number.toLocaleString(
    "en-BD"
  )}`;
}


// =====================================================
// START
// =====================================================

showLogin();

checkSession();
