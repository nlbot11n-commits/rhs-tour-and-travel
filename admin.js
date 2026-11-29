const $ = id => document.getElementById(id);


// =====================================================
// API HELPER
// =====================================================

async function api(path, options = {}) {

  const token =
    localStorage.getItem("rhs_admin_token") || "";

  const headers = {
    "content-type": "application/json",
    ...(options.headers || {})
  };

  // Add admin authorization token
  if (token) {
    headers["Authorization"] =
      `Bearer ${token}`;
  }

  const response = await fetch(`/api${path}`, {
    ...options,
    headers
  });

  const data =
    await response.json().catch(() => ({
      error: "Unexpected server response"
    }));


  // Unauthorized
  if (response.status === 401) {

    localStorage.removeItem(
      "rhs_admin_token"
    );

    // Don't redirect while checking login
    if (
      path !== "/admin/login" &&
      path !== "/admin/me"
    ) {

      const dashboard =
        $("dashboard");

      const loginPanel =
        $("loginPanel");

      if (dashboard) {
        dashboard.hidden = true;
      }

      if (loginPanel) {
        loginPanel.hidden = false;
      }
    }

    throw new Error(
      data.error || "Unauthorized"
    );
  }


  if (!response.ok) {

    throw new Error(
      data.error || "Request failed"
    );
  }


  return data;
}


// =====================================================
// DASHBOARD
// =====================================================

function showDashboard() {

  $("loginPanel").hidden =
    true;

  $("dashboard").hidden =
    false;


  loadBookings();
  loadPackages();
  loadGallery();
}


// =====================================================
// CHECK SESSION
// =====================================================

async function checkSession() {

  try {

    await api("/admin/me");

    showDashboard();

  } catch {

    localStorage.removeItem(
      "rhs_admin_token"
    );

    $("loginPanel").hidden =
      false;

    $("dashboard").hidden =
      true;
  }
}


// =====================================================
// LOGIN
// =====================================================

$("loginForm").addEventListener(
  "submit",
  async function(e) {

    e.preventDefault();


    const form =
      e.currentTarget;

    const message =
      $("loginMessage");


    message.textContent =
      "Signing in…";


    const f =
      new FormData(form);


    try {

      const data =
        await api("/admin/login", {
          method: "POST",

          body:
            JSON.stringify({
              email:
                f.get("email"),

              password:
                f.get("password")
            })
        });


      // =================================================
      // SAVE SESSION TOKEN
      // =================================================

      const token =
        data.token ||
        data.sessionToken ||
        data.session_token ||
        data.accessToken ||
        data.access_token ||
        "";


      if (token) {

        localStorage.setItem(
          "rhs_admin_token",
          token
        );

      }


      form.reset();


      message.textContent =
        "";


      showDashboard();

    } catch (err) {

      message.textContent =
        err.message;
    }

  }
);


// =====================================================
// LOGOUT
// =====================================================

$("logout").addEventListener(
  "click",
  async () => {

    try {

      await api("/admin/logout", {
        method: "POST",
        body: "{}"
      });

    } finally {

      localStorage.removeItem(
        "rhs_admin_token"
      );


      $("dashboard").hidden =
        true;

      $("loginPanel").hidden =
        false;
    }

  }
);


// =====================================================
// REFRESH
// =====================================================

$("refresh").addEventListener(
  "click",
  () => {

    loadBookings();
    loadPackages();
    loadGallery();

  }
);


// =====================================================
// PAYMENT STATUS LABEL
// =====================================================

function paymentStatusLabel(status) {

  switch (status) {

    case "paid":
      return "🟢 Paid";

    case "submitted":
      return "🟡 Submitted";

    case "rejected":
      return "🔴 Rejected";

    default:
      return "⚪ Unpaid";
  }
}


// =====================================================
// PAYMENT METHOD LABEL
// =====================================================

function paymentMethodLabel(method) {

  switch (method) {

    case "bkash":
      return "bKash";

    case "nagad":
      return "Nagad";

    case "qr":
      return "Bangla QR";

    default:
      return "—";
  }
}


// =====================================================
// CUSTOMER WHATSAPP NUMBER
// =====================================================

function whatsappNumber(phone) {

  let value =
    String(phone || "")
      .replace(/\D/g, "");


  if (!value) {
    return "";
  }


  // Bangladesh local number
  // 018XXXXXXXX -> 88018XXXXXXXX

  if (
    value.startsWith("01") &&
    value.length === 11
  ) {

    return "88" + value;
  }


  // Already international

  if (
    value.startsWith("880")
  ) {

    return value;
  }


  return value;
}


// =====================================================
// GET RECEIPT LINK
// =====================================================

async function getReceiptUrl(bookingId) {

  const data =
    await api(
      `/admin/bookings/${encodeURIComponent(
        bookingId
      )}/receipt`
    );


  return data.receiptUrl;
}


// =====================================================
// OPEN RECEIPT
// =====================================================

async function openReceipt(booking) {

  try {

    const receiptUrl =
      await getReceiptUrl(
        booking.booking_id
      );


    window.open(
      receiptUrl,
      "_blank"
    );

  } catch (err) {

    $("loadMessage").textContent =
      err.message;
  }
}


// =====================================================
// SEND RECEIPT — WHATSAPP
// =====================================================

async function sendReceipt(booking) {

  try {

    const receiptUrl =
      await getReceiptUrl(
        booking.booking_id
      );


    const message =
      `Hello ${booking.customer_name},

Your booking with RHS TOUR & TRAVELS has been confirmed and your payment has been received.

Booking Reference: ${booking.booking_id}
Package: ${booking.package_name}
Travel Date: ${booking.travel_date}
People: ${booking.people}

🧾 Your official payment receipt:
${receiptUrl}

Thank you for choosing RHS TOUR & TRAVELS.
Explore • Travel • Discover`;


    const phone =
      whatsappNumber(
        booking.phone
      );


    // Customer WhatsApp

    if (phone) {

      const whatsappUrl =
        "https://wa.me/" +
        phone +
        "?text=" +
        encodeURIComponent(
          message
        );


      window.open(
        whatsappUrl,
        "_blank"
      );


      return;
    }


    // Fallback

    const genericUrl =
      "https://wa.me/?text=" +
      encodeURIComponent(
        message
      );


    window.open(
      genericUrl,
      "_blank"
    );

  } catch (err) {

    $("loadMessage").textContent =
      err.message;
  }
}


// =====================================================
// SEND RECEIPT — EMAIL
// =====================================================

async function sendReceiptEmail(
  booking,
  button
) {

  if (!booking.email) {

    $("loadMessage").textContent =
      "This customer does not have an email address.";

    return;
  }


  const yes =
    confirm(
      `Send the official receipt to:\n\n${booking.email}\n\nBooking: ${booking.booking_id}`
    );


  if (!yes) {
    return;
  }


  const originalText =
    button.textContent;


  button.disabled =
    true;

  button.textContent =
    "📧 Sending…";


  $("loadMessage").textContent =
    "Sending receipt email…";


  try {

    const data =
      await api(
        `/admin/bookings/${encodeURIComponent(
          booking.booking_id
        )}/email-receipt`,
        {
          method: "POST",
          body: "{}"
        }
      );


    $("loadMessage").textContent =
      data.message ||
      `Receipt sent successfully to ${booking.email}.`;


    button.textContent =
      "✅ Email Sent";


    setTimeout(() => {

      button.textContent =
        originalText;

      button.disabled =
        false;

    }, 3000);


  } catch (err) {

    $("loadMessage").textContent =
      "Email failed: " +
      err.message;


    button.textContent =
      originalText;

    button.disabled =
      false;
  }
}


// =====================================================
// BOOKINGS
// =====================================================

async function loadBookings() {

  $("loadMessage").textContent =
    "Loading bookings…";


  try {

    const { bookings } =
      await api(
        "/admin/bookings"
      );


    // =================================================
    // DASHBOARD COUNTS
    // =================================================

    $("total").textContent =
      bookings.length;


    $("pending").textContent =
      bookings.filter(
        x =>
          x.status === "pending"
      ).length;


    $("confirmed").textContent =
      bookings.filter(
        x =>
          x.status === "confirmed"
      ).length;


    $("cancelled").textContent =
      bookings.filter(
        x =>
          x.status === "cancelled"
      ).length;


    const body =
      $("bookingRows");


    body.replaceChildren();


    if (!bookings.length) {

      body.innerHTML =
        '<tr><td colspan="10">No enquiries received yet.</td></tr>';

      $("loadMessage").textContent =
        "";

      return;
    }


    // =================================================
    // EACH BOOKING
    // =================================================

    for (const b of bookings) {

      const tr =
        document.createElement("tr");


      // =================================================
      // REFERENCE
      // =================================================

      const referenceTd =
        document.createElement("td");

      referenceTd.textContent =
        b.booking_id;

      tr.appendChild(
        referenceTd
      );


      // =================================================
      // CUSTOMER
      // =================================================

      const customerTd =
        document.createElement("td");

      customerTd.textContent =
        `${b.customer_name}\n${b.phone}${b.email ? "\n" + b.email : ""}`;

      customerTd.style.whiteSpace =
        "pre-line";

      tr.appendChild(
        customerTd
      );


      // =================================================
      // PACKAGE
      // =================================================

      const packageTd =
        document.createElement("td");

      packageTd.textContent =
        b.package_name;

      tr.appendChild(
        packageTd
      );


      // =================================================
      // TRAVEL DATE
      // =================================================

      const dateTd =
        document.createElement("td");

      dateTd.textContent =
        b.travel_date;

      tr.appendChild(
        dateTd
      );


      // =================================================
      // PEOPLE
      // =================================================

      const peopleTd =
        document.createElement("td");

      peopleTd.textContent =
        b.people;

      tr.appendChild(
        peopleTd
      );


      // =================================================
      // PAYMENT METHOD
      // =================================================

      const paymentMethodTd =
        document.createElement("td");

      paymentMethodTd.textContent =
        paymentMethodLabel(
          b.payment_method
        );

      tr.appendChild(
        paymentMethodTd
      );


      // =================================================
      // TRANSACTION ID
      // =================================================

      const transactionTd =
        document.createElement("td");

      transactionTd.textContent =
        b.transaction_id || "—";


      transactionTd.style.fontWeight =
        b.transaction_id
          ? "700"
          : "400";


      tr.appendChild(
        transactionTd
      );


      // =================================================
      // PAYMENT STATUS
      // =================================================

      const paymentStatusTd =
        document.createElement("td");


      const paymentStatusText =
        document.createElement("div");


      paymentStatusText.textContent =
        paymentStatusLabel(
          b.payment_status
        );


      paymentStatusTd.appendChild(
        paymentStatusText
      );


      // =================================================
      // PAYMENT ACTIONS
      // =================================================

      if (
        b.payment_status === "submitted" ||
        b.payment_status === "paid" ||
        b.payment_status === "rejected"
      ) {

        const paymentActions =
          document.createElement("div");


        paymentActions.style.marginTop =
          "8px";


        // =================================================
        // MARK PAID
        // =================================================

        const paidButton =
          document.createElement("button");


        paidButton.type =
          "button";


        paidButton.textContent =
          "Mark Paid";


        paidButton.className =
          "secondary";


        paidButton.addEventListener(
          "click",
          async () => {

            const yes =
              confirm(
                `Mark payment for ${b.booking_id} as PAID?`
              );


            if (!yes) {
              return;
            }


            paidButton.disabled =
              true;


            try {

              await api(
                `/admin/bookings/${encodeURIComponent(
                  b.booking_id
                )}/payment`,
                {
                  method: "PATCH",

                  body:
                    JSON.stringify({
                      paymentStatus:
                        "paid"
                    })
                }
              );


              await loadBookings();

            } catch (err) {

              $("loadMessage").textContent =
                err.message;


              paidButton.disabled =
                false;
            }

          }
        );


        // =================================================
        // REJECT PAYMENT
        // =================================================

        const rejectButton =
          document.createElement("button");


        rejectButton.type =
          "button";


        rejectButton.textContent =
          "Reject";


        rejectButton.className =
          "secondary";


        rejectButton.addEventListener(
          "click",
          async () => {

            const yes =
              confirm(
                `Reject payment for ${b.booking_id}?`
              );


            if (!yes) {
              return;
            }


            rejectButton.disabled =
              true;


            try {

              await api(
                `/admin/bookings/${encodeURIComponent(
                  b.booking_id
                )}/payment`,
                {
                  method: "PATCH",

                  body:
                    JSON.stringify({
                      paymentStatus:
                        "rejected"
                    })
                }
              );


              await loadBookings();

            } catch (err) {

              $("loadMessage").textContent =
                err.message;


              rejectButton.disabled =
                false;
            }

          }
        );


        paymentActions.appendChild(
          paidButton
        );


        paymentActions.appendChild(
          rejectButton
        );


        // =================================================
        // RECEIPT BUTTONS
        // =================================================

        if (
          b.payment_status === "paid" &&
          b.status === "confirmed"
        ) {

          // ===============================================
          // VIEW RECEIPT
          // ===============================================

          const receiptButton =
            document.createElement("button");


          receiptButton.type =
            "button";


          receiptButton.textContent =
            "🧾 View Receipt";


          receiptButton.className =
            "secondary";


          receiptButton.style.marginTop =
            "6px";


          receiptButton.addEventListener(
            "click",
            () => {

              openReceipt(b);

            }
          );


          // ===============================================
          // WHATSAPP RECEIPT
          // ===============================================

          const sendButton =
            document.createElement("button");


          sendButton.type =
            "button";


          sendButton.textContent =
            "📱 Send Receipt";


          sendButton.className =
            "secondary";


          sendButton.style.marginTop =
            "6px";


          sendButton.addEventListener(
            "click",
            () => {

              sendReceipt(b);

            }
          );


          // ===============================================
          // EMAIL RECEIPT
          // ===============================================

          const emailButton =
            document.createElement("button");


          emailButton.type =
            "button";


          emailButton.textContent =
            "📧 Send Email";


          emailButton.className =
            "secondary";


          emailButton.style.marginTop =
            "6px";


          // No email available

          if (!b.email) {

            emailButton.disabled =
              true;


            emailButton.title =
              "Customer email address is not available";
          }


          emailButton.addEventListener(
            "click",
            () => {

              sendReceiptEmail(
                b,
                emailButton
              );

            }
          );


          paymentActions.appendChild(
            receiptButton
          );


          paymentActions.appendChild(
            sendButton
          );


          paymentActions.appendChild(
            emailButton
          );
        }


        paymentStatusTd.appendChild(
          paymentActions
        );
      }


      tr.appendChild(
        paymentStatusTd
      );


      // =================================================
      // BOOKING STATUS
      // =================================================

      const bookingStatusTd =
        document.createElement("td");


      const sel =
        document.createElement("select");


      for (
        const s of [
          "pending",
          "confirmed",
          "cancelled"
        ]
      ) {

        const o =
          document.createElement(
            "option"
          );


        o.value =
          s;


        o.textContent =
          s[0].toUpperCase() +
          s.slice(1);


        sel.appendChild(o);
      }


      sel.value =
        b.status;


      sel.addEventListener(
        "change",
        async () => {

          sel.disabled =
            true;


          try {

            await api(
              `/admin/bookings/${encodeURIComponent(
                b.booking_id
              )}`,
              {
                method: "PATCH",

                body:
                  JSON.stringify({
                    status:
                      sel.value
                  })
              }
            );


            await loadBookings();

          } catch (err) {

            $("loadMessage").textContent =
              err.message;


            sel.value =
              b.status;


            sel.disabled =
              false;
          }

        }
      );


      bookingStatusTd.appendChild(
        sel
      );


      tr.appendChild(
        bookingStatusTd
      );


      // =================================================
      // RECEIVED
      // =================================================

      const receivedTd =
        document.createElement("td");


      receivedTd.textContent =
        new Date(
          b.created_at
        ).toLocaleString();


      tr.appendChild(
        receivedTd
      );


      body.appendChild(
        tr
      );
    }


    $("loadMessage").textContent =
      "";

  } catch (err) {

    $("loadMessage").textContent =
      err.message;
  }
}


// =====================================================
// PACKAGES
// =====================================================

async function loadPackages() {

  const body =
    $("packageRows");


  body.innerHTML =
    '<tr><td colspan="4">Loading packages…</td></tr>';


  try {

    const { packages } =
      await api("/packages");


    body.replaceChildren();


    if (!packages.length) {

      body.innerHTML =
        '<tr><td colspan="4">No packages yet.</td></tr>';

      return;
    }


    for (const p of packages) {

      const tr =
        document.createElement("tr");


      // Package

      const packageTd =
        document.createElement("td");


      packageTd.textContent =
        `${p.name} (${p.id})`;


      tr.appendChild(
        packageTd
      );


      // Price

      const priceTd =
        document.createElement("td");


      priceTd.textContent =
        p.price == null
          ? "Ask for price"
          : `${p.price} BDT`;


      tr.appendChild(
        priceTd
      );


      // Category

      const categoryTd =
        document.createElement("td");


      categoryTd.textContent =
        p.category;


      tr.appendChild(
        categoryTd
      );


      // Actions

      const actionTd =
        document.createElement("td");


      // Edit

      const editButton =
        document.createElement("button");


      editButton.textContent =
        "Edit";


      editButton.className =
        "secondary";


      editButton.addEventListener(
        "click",
        () => {

          $("packageEditId").value =
            p.id;


          $("packageId").value =
            p.id;


          $("packageId").disabled =
            true;


          $("packageName").value =
            p.name || "";


          $("packageCategory").value =
            p.category || "hill";


          $("packagePrice").value =
            p.price == null
              ? ""
              : p.price;


          $("packageOldPrice").value =
            p.old_price == null
              ? ""
              : p.old_price;


          $("packageTag").value =
            p.tag || "";


          $("packagePriceLabel").value =
            p.price_label || "From";


          $("packageImage").value =
            p.image || "";


          $("packageDescription").value =
            p.description || "";


          $("packageSave").textContent =
            "Update Package";


          window.scrollTo({
            top:
              $("packageForm").offsetTop,

            behavior:
              "smooth"
          });

        }
      );


      // Delete

      const deleteButton =
        document.createElement("button");


      deleteButton.textContent =
        "Delete";


      deleteButton.className =
        "secondary";


      deleteButton.addEventListener(
        "click",
        async () => {

          const yes =
            confirm(
              `Delete "${p.name}"?`
            );


          if (!yes) {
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

          } catch (err) {

            $("packageMessage").textContent =
              err.message;
          }

        }
      );


      actionTd.appendChild(
        editButton
      );


      actionTd.appendChild(
        deleteButton
      );


      tr.appendChild(
        actionTd
      );


      body.appendChild(
        tr
      );
    }

  } catch (err) {

    body.innerHTML =
      `<tr><td colspan="4">${err.message}</td></tr>`;
  }
}


// =====================================================
// PACKAGE FORM
// =====================================================

$("packageForm").addEventListener(
  "submit",
  async function(e) {

    e.preventDefault();


    const editId =
      $("packageEditId")
        .value
        .trim();


    const data = {

      id:
        $("packageId")
          .value
          .trim(),

      name:
        $("packageName")
          .value
          .trim(),

      category:
        $("packageCategory")
          .value,

      price:
        $("packagePrice")
          .value,

      oldPrice:
        $("packageOldPrice")
          .value,

      tag:
        $("packageTag")
          .value
          .trim(),

      priceLabel:
        $("packagePriceLabel")
          .value
          .trim(),

      image:
        $("packageImage")
          .value
          .trim(),

      description:
        $("packageDescription")
          .value
          .trim()
    };


    $("packageMessage").textContent =
      editId
        ? "Updating package…"
        : "Adding package…";


    try {

      if (editId) {

        await api(
          `/admin/packages/${encodeURIComponent(
            editId
          )}`,
          {
            method: "PATCH",

            body:
              JSON.stringify(data)
          }
        );

      } else {

        await api(
          "/admin/packages",
          {
            method: "POST",

            body:
              JSON.stringify(data)
          }
        );
      }


      clearPackageForm();


      $("packageMessage").textContent =
        "Package saved successfully.";


      await loadPackages();

    } catch (err) {

      $("packageMessage").textContent =
        err.message;
    }

  }
);


// =====================================================
// CLEAR PACKAGE FORM
// =====================================================

function clearPackageForm() {

  $("packageForm").reset();


  $("packageEditId").value =
    "";


  $("packageId").disabled =
    false;


  $("packagePriceLabel").value =
    "From";


  $("packageSave").textContent =
    "Add Package";
}


$("packageCancel").addEventListener(
  "click",
  () => {

    clearPackageForm();


    $("packageMessage").textContent =
      "";
  }
);


// =====================================================
// GALLERY
// =====================================================

async function loadGallery() {

  const box =
    $("galleryRows");


  box.innerHTML =
    "Loading gallery…";


  try {

    const { gallery } =
      await api("/gallery");


    box.replaceChildren();


    if (!gallery.length) {

      box.textContent =
        "No gallery photos yet.";

      return;
    }


    for (const item of gallery) {

      const card =
        document.createElement("div");


      card.className =
        "gallery-admin-item";


      const img =
        document.createElement("img");


      img.src =
        item.image;


      img.alt =
        item.caption;


      img.loading =
        "lazy";


      const caption =
        document.createElement("p");


      caption.textContent =
        item.caption;


      // Edit

      const edit =
        document.createElement("button");


      edit.textContent =
        "Edit";


      edit.className =
        "secondary";


      edit.addEventListener(
        "click",
        () => {

          $("galleryEditId").value =
            item.id;


          $("galleryImage").value =
            item.image;


          $("galleryCaption").value =
            item.caption;


          $("gallerySave").textContent =
            "Update Photo";


          window.scrollTo({
            top:
              $("galleryForm").offsetTop,

            behavior:
              "smooth"
          });

        }
      );


      // Delete

      const del =
        document.createElement("button");


      del.textContent =
        "Delete";


      del.className =
        "secondary";


      del.addEventListener(
        "click",
        async () => {

          const yes =
            confirm(
              "Delete this photo?"
            );


          if (!yes) {
            return;
          }


          try {

            await api(
              `/admin/gallery/${item.id}`,
              {
                method: "DELETE"
              }
            );


            await loadGallery();

          } catch (err) {

            $("galleryMessage").textContent =
              err.message;
          }

        }
      );


      card.appendChild(img);
      card.appendChild(caption);
      card.appendChild(edit);
      card.appendChild(del);


      box.appendChild(card);
    }

  } catch (err) {

    box.textContent =
      err.message;
  }
}


// =====================================================
// GALLERY FORM
// =====================================================

$("galleryForm").addEventListener(
  "submit",
  async function(e) {

    e.preventDefault();


    const editId =
      $("galleryEditId")
        .value
        .trim();


    const data = {

      image:
        $("galleryImage")
          .value
          .trim(),

      caption:
        $("galleryCaption")
          .value
          .trim()
    };


    $("galleryMessage").textContent =
      editId
        ? "Updating photo…"
        : "Adding photo…";


    try {

      if (editId) {

        await api(
          `/admin/gallery/${editId}`,
          {
            method: "PATCH",

            body:
              JSON.stringify(data)
          }
        );

      } else {

        await api(
          "/admin/gallery",
          {
            method: "POST",

            body:
              JSON.stringify(data)
          }
        );
      }


      clearGalleryForm();


      $("galleryMessage").textContent =
        "Photo saved successfully.";


      await loadGallery();

    } catch (err) {

      $("galleryMessage").textContent =
        err.message;
    }

  }
);


// =====================================================
// CLEAR GALLERY FORM
// =====================================================

function clearGalleryForm() {

  $("galleryForm").reset();


  $("galleryEditId").value =
    "";


  $("gallerySave").textContent =
    "Add Photo";
}


$("galleryCancel").addEventListener(
  "click",
  () => {

    clearGalleryForm();


    $("galleryMessage").textContent =
      "";
  }
);


// =====================================================
// START
// =====================================================

checkSession();
