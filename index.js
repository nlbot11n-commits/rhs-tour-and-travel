const encoder = new TextEncoder();

const SESSION_SECONDS = 8 * 60 * 60;

// Receipt links remain valid for 1 year
const RECEIPT_SECONDS = 365 * 24 * 60 * 60;


// =====================================================
// JSON RESPONSE
// =====================================================

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...headers
    }
  });
}


// =====================================================
// COOKIE
// =====================================================

function cookie(request, name) {
  const raw = request.headers.get("Cookie") || "";

  const parts = raw.split(";");

  for (const part of parts) {
    const item = part.trim();

    if (item.startsWith(name + "=")) {
      return decodeURIComponent(
        item.slice(name.length + 1)
      );
    }
  }

  return "";
}


// =====================================================
// BASE64
// =====================================================

function b64(bytes) {
  let result = "";

  for (const byte of new Uint8Array(bytes)) {
    result += String.fromCharCode(byte);
  }

  return btoa(result)
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}


// =====================================================
// SIGN
// =====================================================

async function sign(value, secret) {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    {
      name: "HMAC",
      hash: "SHA-256"
    },
    false,
    ["sign"]
  );

  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(value)
  );

  return b64(signature);
}


// =====================================================
// CREATE ADMIN TOKEN
// =====================================================

async function makeToken(env) {
  const payload = b64(
    encoder.encode(
      JSON.stringify({
        email: env.ADMIN_EMAIL,
        exp:
          Math.floor(Date.now() / 1000) +
          SESSION_SECONDS
      })
    )
  );

  const signature = await sign(
    payload,
    env.SESSION_SECRET
  );

  return payload + "." + signature;
}


// =====================================================
// CREATE RECEIPT TOKEN
// =====================================================

async function makeReceiptToken(
  env,
  bookingId
) {
  const payload = b64(
    encoder.encode(
      JSON.stringify({
        bid: bookingId,
        exp:
          Math.floor(Date.now() / 1000) +
          RECEIPT_SECONDS
      })
    )
  );

  const signature = await sign(
    "receipt." + payload,
    env.SESSION_SECRET
  );

  return payload + "." + signature;
}


// =====================================================
// VERIFY RECEIPT TOKEN
// =====================================================

async function verifyReceiptToken(
  token,
  env
) {
  if (
    !token ||
    !env.SESSION_SECRET
  ) {
    return null;
  }

  const parts = token.split(".");

  if (parts.length !== 2) {
    return null;
  }

  const payload = parts[0];
  const signature = parts[1];

  if (!payload || !signature) {
    return null;
  }

  const expected =
    await sign(
      "receipt." + payload,
      env.SESSION_SECRET
    );

  if (
    signature.length !==
    expected.length
  ) {
    return null;
  }

  let difference = 0;

  for (
    let i = 0;
    i < signature.length;
    i++
  ) {
    difference |=
      signature.charCodeAt(i) ^
      expected.charCodeAt(i);
  }

  if (difference !== 0) {
    return null;
  }

  try {
    const decoded = atob(
      payload
        .replace(/-/g, "+")
        .replace(/_/g, "/")
    );

    const data =
      JSON.parse(decoded);

    if (
      !data.bid ||
      !data.exp
    ) {
      return null;
    }

    if (
      data.exp <=
      Math.floor(Date.now() / 1000)
    ) {
      return null;
    }

    return data.bid;

  } catch (error) {
    return null;
  }
}


// =====================================================
// CHECK ADMIN SESSION
// =====================================================

async function validSession(
  request,
  env
) {
  if (!env.SESSION_SECRET) {
    return false;
  }

  const token = cookie(
    request,
    "rhs_admin"
  );

  const parts =
    token.split(".");

  if (parts.length !== 2) {
    return false;
  }

  const payload = parts[0];
  const signature = parts[1];

  if (!payload || !signature) {
    return false;
  }

  const expected =
    await sign(
      payload,
      env.SESSION_SECRET
    );

  if (
    signature.length !==
    expected.length
  ) {
    return false;
  }

  let difference = 0;

  for (
    let i = 0;
    i < signature.length;
    i++
  ) {
    difference |=
      signature.charCodeAt(i) ^
      expected.charCodeAt(i);
  }

  if (difference !== 0) {
    return false;
  }

  try {
    const decoded = atob(
      payload
        .replace(/-/g, "+")
        .replace(/_/g, "/")
    );

    const data =
      JSON.parse(decoded);

    if (
      data.email !==
      env.ADMIN_EMAIL
    ) {
      return false;
    }

    if (
      data.exp <=
      Math.floor(Date.now() / 1000)
    ) {
      return false;
    }

    return true;

  } catch (error) {
    return false;
  }
}


// =====================================================
// SESSION COOKIE
// =====================================================

function sessionCookie(
  value,
  maxAge = SESSION_SECONDS
) {
  return (
    "rhs_admin=" +
    encodeURIComponent(value) +
    "; HttpOnly; Secure; SameSite=Strict; " +
    "Path=/; Max-Age=" +
    maxAge
  );
}


// =====================================================
// READ BODY
// =====================================================

async function body(request) {
  try {
    return await request.json();
  } catch (error) {
    return null;
  }
}


// =====================================================
// CLEAN INPUT
// =====================================================

function clean(
  value,
  max = 300
) {
  if (
    typeof value !==
    "string"
  ) {
    return "";
  }

  return value
    .trim()
    .slice(0, max);
}


// =====================================================
// SEND RECEIPT EMAIL WITH BREVO
// =====================================================

async function sendReceiptEmail(
  env,
  booking,
  receiptUrl
) {
  if (!env.BREVO_API_KEY) {
    throw new Error(
      "BREVO_API_KEY is not configured."
    );
  }

  if (!booking.email) {
    throw new Error(
      "Customer did not provide an email address."
    );
  }

  const customerName =
    clean(
      booking.customer_name,
      120
    );

  const bookingId =
    clean(
      booking.booking_id,
      60
    );

  const packageName =
    clean(
      booking.package_name,
      120
    );

  const travelDate =
    clean(
      booking.travel_date,
      30
    );

  const paymentMethod =
    clean(
      booking.payment_method,
      30
    );

  const transactionId =
    clean(
      booking.transaction_id,
      100
    );


  const html = `
<!doctype html>

<html>

<head>
<meta charset="utf-8">

<meta
  name="viewport"
  content="width=device-width,initial-scale=1"
>

<title>
RHS TOUR & TRAVELS - Booking Receipt
</title>

</head>


<body
  style="
    margin:0;
    padding:0;
    background:#f5f7f5;
    font-family:Arial,Helvetica,sans-serif;
    color:#172b28;
  "
>

<div
  style="
    max-width:620px;
    margin:30px auto;
    background:#ffffff;
    border-radius:18px;
    overflow:hidden;
    border:1px solid #e3e9e5;
  "
>


  <!-- HEADER -->

  <div
    style="
      background:#0b3b35;
      color:#ffffff;
      padding:30px;
      text-align:center;
    "
  >

    <div
      style="
        font-size:34px;
        font-weight:800;
        letter-spacing:2px;
      "
    >
      RHS
    </div>

    <div
      style="
        font-size:14px;
        letter-spacing:3px;
        margin-top:4px;
      "
    >
      TOUR & TRAVELS
    </div>

    <div
      style="
        font-size:12px;
        margin-top:10px;
        opacity:.85;
      "
    >
      Explore • Travel • Discover
    </div>

  </div>


  <!-- CONTENT -->

  <div
    style="
      padding:30px;
    "
  >

    <h2
      style="
        margin-top:0;
        color:#0b3b35;
      "
    >
      Booking Receipt
    </h2>


    <p>
      Dear
      <strong>${customerName}</strong>,
    </p>


    <p>
      Alhamdulillah! Your booking with
      <strong>RHS TOUR & TRAVELS</strong>
      has been confirmed and your payment
      has been received.
    </p>


    <!-- BOOKING DETAILS -->

    <div
      style="
        background:#f5f8f5;
        border-radius:12px;
        padding:20px;
        margin:24px 0;
      "
    >

      <p style="margin:8px 0;">
        <strong>
          Booking Reference:
        </strong>
        ${bookingId}
      </p>


      <p style="margin:8px 0;">
        <strong>
          Tour Package:
        </strong>
        ${packageName}
      </p>


      <p style="margin:8px 0;">
        <strong>
          Travel Date:
        </strong>
        ${travelDate}
      </p>


      <p style="margin:8px 0;">
        <strong>
          Travellers:
        </strong>
        ${booking.people}
      </p>


      <p style="margin:8px 0;">
        <strong>
          Payment Method:
        </strong>
        ${paymentMethod}
      </p>


      <p style="margin:8px 0;">
        <strong>
          Transaction ID:
        </strong>
        ${transactionId}
      </p>


      <p
        style="
          margin:16px 0 0;
          color:#16734a;
          font-weight:700;
        "
      >
        ✓ PAYMENT PAID
      </p>

    </div>


    <!-- RECEIPT BUTTON -->

    <div
      style="
        text-align:center;
        margin:30px 0;
      "
    >

      <a
        href="${receiptUrl}"
        style="
          display:inline-block;
          background:#0b3b35;
          color:#ffffff;
          text-decoration:none;
          padding:15px 28px;
          border-radius:10px;
          font-weight:700;
        "
      >
        View Full Receipt
      </a>

    </div>


    <p
      style="
        font-size:13px;
        color:#66736e;
        line-height:1.6;
      "
    >
      You can use the receipt button above
      to view, print or save your official
      booking receipt.
    </p>


    <p
      style="
        margin-top:28px;
      "
    >
      Thank you for choosing
      <strong>
        RHS TOUR & TRAVELS
      </strong>.
    </p>

  </div>


  <!-- FOOTER -->

  <div
    style="
      background:#f5f7f5;
      padding:18px;
      text-align:center;
      font-size:12px;
      color:#71807a;
    "
  >

    RHS TOUR & TRAVELS
    <br>

    Your Journey, Our Care

  </div>


</div>

</body>
</html>
`;


  const response =
    await fetch(
      "https://api.brevo.com/v3/smtp/email",
      {
        method: "POST",

        headers: {
          "accept":
            "application/json",

          "api-key":
            env.BREVO_API_KEY,

          "content-type":
            "application/json"
        },

        body:
          JSON.stringify({

            sender: {
              name:
                "RHS TOUR & TRAVELS",

              email:
                "rhsgaming87@gmail.com"
            },

            to: [
              {
                email:
                  booking.email,

                name:
                  customerName
              }
            ],

            subject:
              `RHS TOUR & TRAVELS — Booking Receipt ${bookingId}`,

            htmlContent:
              html

          })
      }
    );


  if (!response.ok) {

    const errorText =
      await response.text();

    console.error(
      "BREVO ERROR:",
      errorText
    );

    throw new Error(
      "Could not send the receipt email."
    );
  }

  return true;
}


// =====================================================
// API HANDLER
// =====================================================

async function handleApi(
  request,
  env
) {
  const url =
    new URL(request.url);

  const path =
    url.pathname;

  const method =
    request.method;


  // ===================================================
  // CREATE BOOKING
  // ===================================================

  if (
    path === "/api/bookings" &&
    method === "POST"
  ) {
    const data =
      await body(request);

    if (!data) {
      return json({
        error:
          "Invalid request."
      }, 400);
    }

    const packageId =
      clean(
        data.packageId,
        60
      );

    const packageName =
      clean(
        data.packageName,
        120
      );

    const name =
      clean(
        data.name,
        120
      );

    const phone =
      clean(
        data.phone,
        30
      );

    const date =
      clean(
        data.date,
        10
      );

    const email =
      clean(
        data.email,
        160
      );

    const message =
      clean(
        data.message,
        1000
      );

    const people =
      Number(data.people);


    const dateParts =
      date.split("-");

    const validDate =
      dateParts.length === 3 &&
      dateParts[0].length === 4 &&
      dateParts[1].length === 2 &&
      dateParts[2].length === 2;


    if (
      !packageId ||
      !packageName ||
      !name ||
      !phone ||
      !validDate ||
      !Number.isInteger(people) ||
      people < 1 ||
      people > 50
    ) {
      return json({
        error:
          "Please check the booking details."
      }, 400);
    }


    const bookingId =
      "RHS-" +
      crypto.randomUUID()
        .slice(0, 8)
        .toUpperCase();


    await env.DB.prepare(
      "INSERT INTO bookings (booking_id,package_id,package_name,customer_name,phone,travel_date,people,email,message,status,payment_status,created_at) VALUES (?,?,?,?,?,?,?,?,?,'pending','unpaid',?)"
    )
      .bind(
        bookingId,
        packageId,
        packageName,
        name,
        phone,
        date,
        people,
        email || null,
        message || null,
        new Date().toISOString()
      )
      .run();


    return json({
      ok: true,

      bookingId:
        bookingId

    }, 201);
  }


  // ===================================================
  // SUBMIT PAYMENT CONFIRMATION
  // ===================================================

  if (
    path === "/api/payment/submit" &&
    method === "POST"
  ) {
    const data =
      await body(request);


    if (!data) {
      return json({
        error:
          "Invalid request."
      }, 400);
    }


    const bookingId =
      clean(
        data.bookingId,
        50
      );

    const paymentMethod =
      clean(
        data.paymentMethod,
        30
      ).toLowerCase();

    const transactionId =
      clean(
        data.transactionId,
        100
      );


    const allowedMethods = [
      "bkash",
      "nagad",
      "qr"
    ];


    if (
      !bookingId ||
      !allowedMethods.includes(
        paymentMethod
      ) ||
      !transactionId
    ) {
      return json({
        error:
          "Please provide your booking ID, payment method and transaction ID."
      }, 400);
    }


    if (
      transactionId.length < 4 ||
      transactionId.length > 100
    ) {
      return json({
        error:
          "Please enter a valid transaction ID."
      }, 400);
    }


    const booking =
      await env.DB.prepare(
        "SELECT booking_id,payment_status FROM bookings WHERE booking_id=?"
      )
      .bind(
        bookingId
      )
      .first();


    if (!booking) {
      return json({
        error:
          "Booking not found."
      }, 404);
    }


    if (
      booking.payment_status ===
      "paid"
    ) {
      return json({
        error:
          "This booking has already been marked as paid."
      }, 400);
    }


    const result =
      await env.DB.prepare(
        "UPDATE bookings SET payment_method=?,transaction_id=?,payment_status='submitted',payment_submitted_at=? WHERE booking_id=?"
      )
      .bind(
        paymentMethod,
        transactionId,
        new Date().toISOString(),
        bookingId
      )
      .run();


    if (
      !result.meta.changes
    ) {
      return json({
        error:
          "Could not save payment confirmation."
      }, 500);
    }


    return json({
      ok: true,

      message:
        "Payment confirmation submitted successfully."

    });
  }


  // ===================================================
  // PUBLIC RECEIPT
  // ===================================================

  if (
    path === "/api/receipt" &&
    method === "GET"
  ) {
    const token =
      url.searchParams.get(
        "token"
      );

    const bookingId =
      await verifyReceiptToken(
        token,
        env
      );


    if (!bookingId) {
      return json({
        error:
          "This receipt link is invalid or expired."
      }, 401);
    }


    const booking =
      await env.DB.prepare(
        "SELECT booking_id,package_id,package_name,customer_name,phone,travel_date,people,email,message,status,payment_method,transaction_id,payment_status,payment_submitted_at,created_at FROM bookings WHERE booking_id=?"
      )
      .bind(
        bookingId
      )
      .first();


    if (!booking) {
      return json({
        error:
          "Booking not found."
      }, 404);
    }


    if (
      booking.payment_status !==
      "paid" ||
      booking.status !==
      "confirmed"
    ) {
      return json({
        error:
          "This booking is not confirmed yet."
      }, 403);
    }


    return json({

      ok: true,

      receipt: {

        receiptNumber:
          booking.booking_id,

        bookingId:
          booking.booking_id,

        packageId:
          booking.package_id,

        packageName:
          booking.package_name,

        customerName:
          booking.customer_name,

        phone:
          booking.phone,

        email:
          booking.email || "",

        travelDate:
          booking.travel_date,

        people:
          booking.people,

        message:
          booking.message || "",

        paymentMethod:
          booking.payment_method,

        transactionId:
          booking.transaction_id,

        paymentStatus:
          booking.payment_status,

        paymentSubmittedAt:
          booking.payment_submitted_at,

        bookingCreatedAt:
          booking.created_at,

        bookingStatus:
          booking.status

      }

    });
  }


  // ===================================================
  // ADMIN LOGIN
  // ===================================================

  if (
    path === "/api/admin/login" &&
    method === "POST"
  ) {
    const data =
      await body(request);


    if (
      !env.ADMIN_EMAIL ||
      !env.ADMIN_PASSWORD ||
      !env.SESSION_SECRET
    ) {
      return json({
        error:
          "Admin secrets are not configured yet."
      }, 503);
    }


    const email =
      clean(
        data?.email,
        160
      ).toLowerCase();

    const password =
      typeof data?.password ===
      "string"
        ? data.password
        : "";


    if (
      email !==
        env.ADMIN_EMAIL.toLowerCase() ||
      password !==
        env.ADMIN_PASSWORD
    ) {
      return json({
        error:
          "Email or password is incorrect."
      }, 401);
    }


    const token =
      await makeToken(env);


    return json(
      {
        ok: true
      },
      200,
      {
        "set-cookie":
          sessionCookie(token)
      }
    );
  }


  // ===================================================
  // ADMIN SESSION
  // ===================================================

  if (
    path === "/api/admin/me" &&
    method === "GET"
  ) {
    if (
      await validSession(
        request,
        env
      )
    ) {
      return json({
        ok: true
      });
    }


    return json({
      error:
        "Please sign in."
    }, 401);
  }


  // ===================================================
  // ADMIN LOGOUT
  // ===================================================

  if (
    path === "/api/admin/logout" &&
    method === "POST"
  ) {
    return json(
      {
        ok: true
      },
      200,
      {
        "set-cookie":
          sessionCookie(
            "",
            0
          )
      }
    );
  }


  // ===================================================
  // PUBLIC PACKAGES
  // ===================================================

  if (
    path === "/api/packages" &&
    method === "GET"
  ) {
    const result =
      await env.DB.prepare(
        "SELECT id,name,category,price,old_price,tag,image,description,price_label FROM packages WHERE active=1 ORDER BY created_at DESC"
      ).all();


    return json({
      packages:
        result.results || []
    });
  }


  // ===================================================
  // PUBLIC GALLERY
  // ===================================================

  if (
    path === "/api/gallery" &&
    method === "GET"
  ) {
    const result =
      await env.DB.prepare(
        "SELECT id,image,caption,created_at FROM gallery ORDER BY created_at DESC"
      ).all();


    return json({
      gallery:
        result.results || []
    });
  }


  // ===================================================
  // ADMIN ROUTES
  // ===================================================

  if (
    path.startsWith(
      "/api/admin/"
    )
  ) {
    const loggedIn =
      await validSession(
        request,
        env
      );


    if (!loggedIn) {
      return json({
        error:
          "Please sign in again."
      }, 401);
    }


    // =================================================
    // GET BOOKINGS
    // =================================================

    if (
      path ===
        "/api/admin/bookings" &&
      method === "GET"
    ) {
      const result =
        await env.DB.prepare(
          "SELECT booking_id,package_id,package_name,customer_name,phone,travel_date,people,email,message,status,payment_method,transaction_id,payment_status,payment_submitted_at,created_at FROM bookings ORDER BY created_at DESC LIMIT 500"
        ).all();


      return json({
        bookings:
          result.results || []
      });
    }


    // =================================================
    // SEND RECEIPT BY EMAIL
    // =================================================

    if (
      path.startsWith(
        "/api/admin/bookings/"
      ) &&
      path.endsWith(
        "/email-receipt"
      ) &&
      method === "POST"
    ) {
      const base =
        "/api/admin/bookings/";

      const bookingId =
        decodeURIComponent(
          path.slice(
            base.length,
            -"/email-receipt".length
          )
        );


      const booking =
        await env.DB.prepare(
          "SELECT booking_id,package_name,customer_name,phone,travel_date,people,email,status,payment_method,transaction_id,payment_status FROM bookings WHERE booking_id=?"
        )
        .bind(
          bookingId
        )
        .first();


      if (!booking) {
        return json({
          error:
            "Booking not found."
        }, 404);
      }


      if (!booking.email) {
        return json({
          error:
            "This customer did not provide an email address."
        }, 400);
      }


      if (
        booking.payment_status !==
        "paid"
      ) {
        return json({
          error:
            "Payment must be marked as paid first."
        }, 400);
      }


      if (
        booking.status !==
        "confirmed"
      ) {
        return json({
          error:
            "Booking must be confirmed first."
        }, 400);
      }


      const token =
        await makeReceiptToken(
          env,
          booking.booking_id
        );


      const receiptUrl =
        new URL(
          "/receipt.html",
          request.url
        );


      receiptUrl.searchParams.set(
        "token",
        token
      );


      try {

        await sendReceiptEmail(
          env,
          booking,
          receiptUrl.toString()
        );


        return json({

          ok: true,

          message:
            "Receipt email sent successfully."

        });

      } catch (error) {

        console.error(
          "RECEIPT EMAIL ERROR:",
          error
        );


        return json({

          error:
            error.message ||
            "Could not send receipt email."

        }, 500);
      }
    }


    // =================================================
    // GET RECEIPT LINK
    // =================================================

    if (
      path.startsWith(
        "/api/admin/bookings/"
      ) &&
      path.endsWith(
        "/receipt"
      ) &&
      method === "GET"
    ) {
      const base =
        "/api/admin/bookings/";

      const bookingId =
        decodeURIComponent(
          path.slice(
            base.length,
            -"/receipt".length
          )
        );


      const booking =
        await env.DB.prepare(
          "SELECT booking_id,status,payment_status FROM bookings WHERE booking_id=?"
        )
        .bind(
          bookingId
        )
        .first();


      if (!booking) {
        return json({
          error:
            "Booking not found."
        }, 404);
      }


      if (
        booking.payment_status !==
        "paid"
      ) {
        return json({
          error:
            "Payment must be marked as paid first."
        }, 400);
      }


      if (
        booking.status !==
        "confirmed"
      ) {
        return json({
          error:
            "Booking must be confirmed first."
        }, 400);
      }


      const token =
        await makeReceiptToken(
          env,
          booking.booking_id
        );


      const receiptUrl =
        new URL(
          "/receipt.html",
          request.url
        );


      receiptUrl.searchParams.set(
        "token",
        token
      );


      return json({

        ok: true,

        receiptUrl:
          receiptUrl.toString(),

        token:
          token

      });
    }


    // =================================================
    // UPDATE PAYMENT STATUS
    // =================================================

    if (
      path.startsWith(
        "/api/admin/bookings/"
      ) &&
      path.endsWith(
        "/payment"
      ) &&
      method === "PATCH"
    ) {
      const base =
        "/api/admin/bookings/";

      const bookingId =
        decodeURIComponent(
          path.slice(
            base.length,
            -"/payment".length
          )
        );


      const data =
        await body(request);


      const paymentStatus =
        data?.paymentStatus;


      if (
        paymentStatus !==
          "unpaid" &&
        paymentStatus !==
          "submitted" &&
        paymentStatus !==
          "paid" &&
        paymentStatus !==
          "rejected"
      ) {
        return json({
          error:
            "Invalid payment status."
        }, 400);
      }


      const result =
        await env.DB.prepare(
          "UPDATE bookings SET payment_status=? WHERE booking_id=?"
        )
        .bind(
          paymentStatus,
          bookingId
        )
        .run();


      if (
        !result.meta.changes
      ) {
        return json({
          error:
            "Booking not found."
        }, 404);
      }


      return json({
        ok: true
      });
    }


    // =================================================
    // UPDATE BOOKING STATUS
    // =================================================

    if (
      path.startsWith(
        "/api/admin/bookings/"
      ) &&
      !path.endsWith(
        "/payment"
      ) &&
      !path.endsWith(
        "/receipt"
      ) &&
      !path.endsWith(
        "/email-receipt"
      ) &&
      method === "PATCH"
    ) {
      const bookingId =
        decodeURIComponent(
          path.slice(
            "/api/admin/bookings/"
              .length
          )
        );


      const data =
        await body(request);


      const status =
        data?.status;


      if (
        status !== "pending" &&
        status !== "confirmed" &&
        status !== "cancelled"
      ) {
        return json({
          error:
            "Invalid status."
        }, 400);
      }


      const result =
        await env.DB.prepare(
          "UPDATE bookings SET status=? WHERE booking_id=?"
        )
        .bind(
          status,
          bookingId
        )
        .run();


      if (
        !result.meta.changes
      ) {
        return json({
          error:
            "Booking not found."
        }, 404);
      }


      return json({
        ok: true
      });
    }


    // =================================================
    // ADD PACKAGE
    // =================================================

    if (
      path ===
        "/api/admin/packages" &&
      method === "POST"
    ) {
      const data =
        await body(request);


      const id =
        clean(
          data?.id,
          60
        );

      const name =
        clean(
          data?.name,
          120
        );

      const category =
        clean(
          data?.category,
          30
        );

      const image =
        clean(
          data?.image,
          1000
        );

      const description =
        clean(
          data?.description,
          1000
        );

      const tag =
        clean(
          data?.tag,
          80
        );

      const priceLabel =
        clean(
          data?.priceLabel,
          40
        ) || "From";


      const price =
        data?.price === "" ||
        data?.price == null
          ? null
          : Number(data.price);


      const oldPrice =
        data?.oldPrice === "" ||
        data?.oldPrice == null
          ? null
          : Number(data.oldPrice);


      if (
        !id ||
        !name ||
        !category ||
        !image ||
        !description
      ) {
        return json({
          error:
            "Please check the package details."
        }, 400);
      }


      if (
        price !== null &&
        (
          !Number.isInteger(price) ||
          price < 0
        )
      ) {
        return json({
          error:
            "Invalid package price."
        }, 400);
      }


      if (
        oldPrice !== null &&
        (
          !Number.isInteger(oldPrice) ||
          oldPrice < 0
        )
      ) {
        return json({
          error:
            "Invalid old price."
        }, 400);
      }


      try {

        await env.DB.prepare(
          "INSERT INTO packages (id,name,category,price,old_price,tag,image,description,price_label,active,created_at) VALUES (?,?,?,?,?,?,?,?,?,1,?)"
        )
        .bind(
          id,
          name,
          category,
          price,
          oldPrice,
          tag,
          image,
          description,
          priceLabel,
          new Date().toISOString()
        )
        .run();

      } catch (error) {

        return json({
          error:
            "Could not add package. The package ID may already exist."
        }, 409);
      }


      return json({
        ok: true
      }, 201);
    }


    // =================================================
    // EDIT PACKAGE
    // =================================================

    if (
      path.startsWith(
        "/api/admin/packages/"
      ) &&
      method === "PATCH"
    ) {
      const id =
        decodeURIComponent(
          path.slice(
            "/api/admin/packages/"
              .length
          )
        );


      const data =
        await body(request);


      const name =
        clean(
          data?.name,
          120
        );

      const category =
        clean(
          data?.category,
          30
        );

      const image =
        clean(
          data?.image,
          1000
        );

      const description =
        clean(
          data?.description,
          1000
        );

      const tag =
        clean(
          data?.tag,
          80
        );

      const priceLabel =
        clean(
          data?.priceLabel,
          40
        ) || "From";


      const price =
        data?.price === "" ||
        data?.price == null
          ? null
          : Number(data.price);


      const oldPrice =
        data?.oldPrice === "" ||
        data?.oldPrice == null
          ? null
          : Number(data.oldPrice);


      if (
        !name ||
        !category ||
        !image ||
        !description
      ) {
        return json({
          error:
            "Please check the package details."
        }, 400);
      }


      if (
        price !== null &&
        (
          !Number.isInteger(price) ||
          price < 0
        )
      ) {
        return json({
          error:
            "Invalid package price."
        }, 400);
      }


      if (
        oldPrice !== null &&
        (
          !Number.isInteger(oldPrice) ||
          oldPrice < 0
        )
      ) {
        return json({
          error:
            "Invalid old price."
        }, 400);
      }


      const result =
        await env.DB.prepare(
          "UPDATE packages SET name=?,category=?,price=?,old_price=?,tag=?,image=?,description=?,price_label=? WHERE id=?"
        )
        .bind(
          name,
          category,
          price,
          oldPrice,
          tag,
          image,
          description,
          priceLabel,
          id
        )
        .run();


      if (
        !result.meta.changes
      ) {
        return json({
          error:
            "Package not found."
        }, 404);
      }


      return json({
        ok: true
      });
    }


    // =================================================
    // DELETE PACKAGE
    // =================================================

    if (
      path.startsWith(
        "/api/admin/packages/"
      ) &&
      method === "DELETE"
    ) {
      const id =
        decodeURIComponent(
          path.slice(
            "/api/admin/packages/"
              .length
          )
        );


      const result =
        await env.DB.prepare(
          "DELETE FROM packages WHERE id=?"
        )
        .bind(id)
        .run();


      if (
        !result.meta.changes
      ) {
        return json({
          error:
            "Package not found."
        }, 404);
      }


      return json({
        ok: true
      });
    }


    // =================================================
    // ADD GALLERY
    // =================================================

    if (
      path ===
        "/api/admin/gallery" &&
      method === "POST"
    ) {
      const data =
        await body(request);


      const image =
        clean(
          data?.image,
          1000
        );

      const caption =
        clean(
          data?.caption,
          200
        );


      if (
        !image ||
        !caption
      ) {
        return json({
          error:
            "Image URL and caption are required."
        }, 400);
      }


      const result =
        await env.DB.prepare(
          "INSERT INTO gallery (image,caption,created_at) VALUES (?,?,?)"
        )
        .bind(
          image,
          caption,
          new Date().toISOString()
        )
        .run();


      return json({
        ok: true,

        id:
          result.meta.last_row_id

      }, 201);
    }


    // =================================================
    // EDIT GALLERY
    // =================================================

    if (
      path.startsWith(
        "/api/admin/gallery/"
      ) &&
      method === "PATCH"
    ) {
      const id =
        Number(
          path.slice(
            "/api/admin/gallery/"
              .length
          )
        );


      const data =
        await body(request);


      const image =
        clean(
          data?.image,
          1000
        );

      const caption =
        clean(
          data?.caption,
          200
        );


      if (
        !Number.isInteger(id) ||
        id < 1 ||
        !image ||
        !caption
      ) {
        return json({
          error:
            "Please check the gallery details."
        }, 400);
      }


      const result =
        await env.DB.prepare(
          "UPDATE gallery SET image=?,caption=? WHERE id=?"
        )
        .bind(
          image,
          caption,
          id
        )
        .run();


      if (
        !result.meta.changes
      ) {
        return json({
          error:
            "Photo not found."
        }, 404);
      }


      return json({
        ok: true
      });
    }


    // =================================================
    // DELETE GALLERY
    // =================================================

    if (
      path.startsWith(
        "/api/admin/gallery/"
      ) &&
      method === "DELETE"
    ) {
      const id =
        Number(
          path.slice(
            "/api/admin/gallery/"
              .length
          )
        );


      if (
        !Number.isInteger(id) ||
        id < 1
      ) {
        return json({
          error:
            "Invalid photo ID."
        }, 400);
      }


      const result =
        await env.DB.prepare(
          "DELETE FROM gallery WHERE id=?"
        )
        .bind(
          id
        )
        .run();


      if (
        !result.meta.changes
      ) {
        return json({
          error:
            "Photo not found."
        }, 404);
      }


      return json({
        ok: true
      });
    }


    // =================================================
    // ADMIN ROUTE NOT FOUND
    // =================================================

    return json({
      error:
        "Not found."
    }, 404);
  }


  // ===================================================
  // API NOT FOUND
  // ===================================================

  return null;
}


// =====================================================
// CLOUDFLARE WORKER
// =====================================================

export default {

  async fetch(
    request,
    env
  ) {

    const url =
      new URL(request.url);


    if (
      url.pathname.startsWith(
        "/api/"
      )
    ) {

      try {

        const response =
          await handleApi(
            request,
            env
          );


        if (response) {
          return response;
        }


        return json({
          error:
            "Not found."
        }, 404);

      } catch (error) {

        console.error(
          "API ERROR:",
          error
        );


        return json({
          error:
            "Server error. Please try again."
        }, 500);
      }
    }


    return env.ASSETS.fetch(
      request
    );
  }
};
