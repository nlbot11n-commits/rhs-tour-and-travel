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
// HTML RESPONSE
// =====================================================

function html(body, status = 200, headers = {}) {
  return new Response(body, {
    status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      ...headers
    }
  });
}


// =====================================================
// CLEAN TEXT
// =====================================================

function clean(value, max = 500) {
  return String(value ?? "")
    .trim()
    .slice(0, max);
}


// =====================================================
// RANDOM ID
// =====================================================

function randomId(length = 12) {
  const bytes = crypto.getRandomValues(
    new Uint8Array(length)
  );

  return Array.from(bytes)
    .map(b => b.toString(16).padStart(2, "0"))
    .join("")
    .slice(0, length);
}


// =====================================================
// PASSWORD / SECRET HASH
// =====================================================

async function sha256(text) {
  const data = encoder.encode(text);

  const hash =
    await crypto.subtle.digest(
      "SHA-256",
      data
    );

  return Array.from(
    new Uint8Array(hash)
  )
    .map(b =>
      b.toString(16).padStart(2, "0")
    )
    .join("");
}


// =====================================================
// CONSTANT TIME COMPARE
// =====================================================

function safeEqual(a, b) {
  if (
    typeof a !== "string" ||
    typeof b !== "string"
  ) {
    return false;
  }

  if (a.length !== b.length) {
    return false;
  }

  let result = 0;

  for (let i = 0; i < a.length; i++) {
    result |=
      a.charCodeAt(i) ^
      b.charCodeAt(i);
  }

  return result === 0;
}


// =====================================================
// SESSION TOKEN
// =====================================================

async function makeSessionToken(env, email) {
  const secret =
    String(env.SESSION_SECRET || "").trim();

  if (!secret) {
    throw new Error(
      "SESSION_SECRET is not configured."
    );
  }

  const payload = {
    email: clean(email, 160),
    exp:
      Math.floor(Date.now() / 1000) +
      SESSION_SECONDS
  };

  const body =
    btoa(
      JSON.stringify(payload)
    )
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");

  const key =
    await crypto.subtle.importKey(
      "raw",
      encoder.encode(secret),
      {
        name: "HMAC",
        hash: "SHA-256"
      },
      false,
      ["sign"]
    );

  const signature =
    await crypto.subtle.sign(
      "HMAC",
      key,
      encoder.encode(body)
    );

  const sig =
    btoa(
      String.fromCharCode(
        ...new Uint8Array(signature)
      )
    )
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");

  return `${body}.${sig}`;
}


// =====================================================
// VERIFY SESSION
// =====================================================

async function verifySession(request, env) {
  const cookie =
    request.headers.get("cookie") || "";

  const match =
    cookie.match(
      /rhs_admin_session=([^;]+)/ 
    );

  if (!match) {
    return null;
  }

  const token =
    match[1];

  const parts =
    token.split(".");

  if (parts.length !== 2) {
    return null;
  }

  const [body, signature] =
    parts;

  try {
    const secret =
      String(
        env.SESSION_SECRET || ""
      ).trim();

    if (!secret) {
      return null;
    }

    const key =
      await crypto.subtle.importKey(
        "raw",
        encoder.encode(secret),
        {
          name: "HMAC",
          hash: "SHA-256"
        },
        false,
        ["verify"]
      );

    const normalized =
      signature
        .replace(/-/g, "+")
        .replace(/_/g, "/");

    const padded =
      normalized +
      "=".repeat(
        (4 -
          normalized.length % 4) %
          4
      );

    const signatureBytes =
      Uint8Array.from(
        atob(padded),
        c => c.charCodeAt(0)
      );

    const valid =
      await crypto.subtle.verify(
        "HMAC",
        key,
        signatureBytes,
        encoder.encode(body)
      );

    if (!valid) {
      return null;
    }

    const normalizedBody =
      body
        .replace(/-/g, "+")
        .replace(/_/g, "/");

    const bodyPadded =
      normalizedBody +
      "=".repeat(
        (4 -
          normalizedBody.length % 4) %
          4
      );

    const payload =
      JSON.parse(
        atob(bodyPadded)
      );

    if (
      !payload.exp ||
      payload.exp <
        Math.floor(Date.now() / 1000)
    ) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}


// =====================================================
// REQUIRE ADMIN
// =====================================================

async function requireAdmin(request, env) {
  const session =
    await verifySession(
      request,
      env
    );

  if (!session) {
    return json(
      {
        ok: false,
        error: "Unauthorized"
      },
      401
    );
  }

  return null;
}


// =====================================================
// RECEIPT TOKEN
// =====================================================

async function makeReceiptToken(
  env,
  bookingId
) {
  const secret =
    String(
      env.SESSION_SECRET || ""
    ).trim();

  if (!secret) {
    throw new Error(
      "SESSION_SECRET is not configured."
    );
  }

  const payload = {
    bid: clean(
      bookingId,
      60
    ),
    exp:
      Math.floor(Date.now() / 1000) +
      RECEIPT_SECONDS
  };

  const body =
    btoa(
      JSON.stringify(payload)
    )
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");

  const key =
    await crypto.subtle.importKey(
      "raw",
      encoder.encode(secret),
      {
        name: "HMAC",
        hash: "SHA-256"
      },
      false,
      ["sign"]
    );

  const signature =
    await crypto.subtle.sign(
      "HMAC",
      key,
      encoder.encode(
        `receipt.${body}`
      )
    );

  const sig =
    btoa(
      String.fromCharCode(
        ...new Uint8Array(
          signature
        )
      )
    )
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");

  return `receipt.${body}.${sig}`;
}


// =====================================================
// VERIFY RECEIPT TOKEN
// =====================================================

async function verifyReceiptToken(
  token,
  env
) {
  const parts =
    String(token || "").split(".");

  if (
    parts.length !== 3 ||
    parts[0] !== "receipt"
  ) {
    return null;
  }

  const body =
    parts[1];

  const signature =
    parts[2];

  try {
    const secret =
      String(
        env.SESSION_SECRET || ""
      ).trim();

    if (!secret) {
      return null;
    }

    const key =
      await crypto.subtle.importKey(
        "raw",
        encoder.encode(secret),
        {
          name: "HMAC",
          hash: "SHA-256"
        },
        false,
        ["verify"]
      );

    const normalized =
      signature
        .replace(/-/g, "+")
        .replace(/_/g, "/");

    const padded =
      normalized +
      "=".repeat(
        (4 -
          normalized.length % 4) %
          4
      );

    const signatureBytes =
      Uint8Array.from(
        atob(padded),
        c => c.charCodeAt(0)
      );

    const valid =
      await crypto.subtle.verify(
        "HMAC",
        key,
        signatureBytes,
        encoder.encode(
          `receipt.${body}`
        )
      );

    if (!valid) {
      return null;
    }

    const normalizedBody =
      body
        .replace(/-/g, "+")
        .replace(/_/g, "/");

    const bodyPadded =
      normalizedBody +
      "=".repeat(
        (4 -
          normalizedBody.length % 4) %
          4
      );

    const payload =
      JSON.parse(
        atob(bodyPadded)
      );

    if (
      !payload.exp ||
      payload.exp <
        Math.floor(Date.now() / 1000)
    ) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}


// =====================================================
// SEND RECEIPT EMAIL WITH BREVO
// =====================================================

async function sendReceiptEmail(
  env,
  booking,
  receiptUrl
) {
  // Clean Brevo API key
  const brevoApiKey =
    String(
      env.BREVO_API_KEY || ""
    ).trim();

  if (!brevoApiKey) {
    throw new Error(
      "BREVO_API_KEY is not configured."
    );
  }

  // Check for dangerous line breaks
  if (
    /[\r\n]/.test(
      brevoApiKey
    )
  ) {
    throw new Error(
      "BREVO_API_KEY contains an invalid line break. Please recreate the Brevo API key."
    );
  }

  // Clean customer email
  const customerEmail =
    String(
      booking.email || ""
    ).trim();

  if (!customerEmail) {
    throw new Error(
      "Customer did not provide an email address."
    );
  }

  // Basic email validation
  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
      customerEmail
    )
  ) {
    throw new Error(
      "Customer email address is invalid."
    );
  }

  const customerName =
    clean(
      booking.customer_name,
      120
    ) || "Customer";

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
    ) || "—";

  const transactionId =
    clean(
      booking.transaction_id,
      100
    ) || "—";

  const people =
    Number(
      booking.people
    ) || 1;


  // Escape HTML
  const esc = value =>
    String(value ?? "")
      .replace(
        /&/g,
        "&amp;"
      )
      .replace(
        /</g,
        "&lt;"
      )
      .replace(
        />/g,
        "&gt;"
      )
      .replace(
        /"/g,
        "&quot;"
      )
      .replace(
        /'/g,
        "&#039;"
      );


  const safeName =
    esc(customerName);

  const safeBookingId =
    esc(bookingId);

  const safePackageName =
    esc(packageName);

  const safeTravelDate =
    esc(travelDate);

  const safePaymentMethod =
    esc(paymentMethod);

  const safeTransactionId =
    esc(transactionId);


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
<strong>${safeName}</strong>,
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
<strong>Booking Reference:</strong>
${safeBookingId}
</p>


<p style="margin:8px 0;">
<strong>Tour Package:</strong>
${safePackageName}
</p>


<p style="margin:8px 0;">
<strong>Travel Date:</strong>
${safeTravelDate}
</p>


<p style="margin:8px 0;">
<strong>Travellers:</strong>
${people}
</p>


<p style="margin:8px 0;">
<strong>Payment Method:</strong>
${safePaymentMethod}
</p>


<p style="margin:8px 0;">
<strong>Transaction ID:</strong>
${safeTransactionId}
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


<p style="margin-top:28px;">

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


  // Send through Brevo
  const response =
    await fetch(
      "https://api.brevo.com/v3/smtp/email",
      {
        method: "POST",

        headers: {
          "accept":
            "application/json",

          "api-key":
            brevoApiKey,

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
                  customerEmail,

                name:
                  customerName
              }
            ],

            subject:
              `RHS TOUR & TRAVELS - Booking Receipt ${bookingId}`,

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
      "Brevo could not send the receipt email."
    );
  }


  return true;
}


// =====================================================
// MAIN WORKER
// =====================================================

export default {

  async fetch(
    request,
    env
  ) {

    const url =
      new URL(request.url);

    const path =
      url.pathname;

    const method =
      request.method;


    // =================================================
    // STATIC ASSETS
    // =================================================

    if (
      !path.startsWith("/api/")
    ) {

      try {

        return await env.ASSETS.fetch(
          request
        );

      } catch {

        return new Response(
          "Not Found",
          {
            status: 404
          }
        );

      }

    }


    // =================================================
    // ADMIN LOGIN
    // =================================================

    if (
      path ===
        "/api/admin/login" &&
      method === "POST"
    ) {

      try {

        const body =
          await request.json();

        const email =
          clean(
            body.email,
            160
          );

        const password =
          String(
            body.password || ""
          );


        const adminEmail =
          String(
            env.ADMIN_EMAIL || ""
          ).trim();


        const adminPassword =
          String(
            env.ADMIN_PASSWORD || ""
          );


        if (
          !email ||
          !password
        ) {

          return json(
            {
              ok: false,
              error:
                "Email and password are required."
            },
            400
          );

        }


        if (
          !safeEqual(
            email.toLowerCase(),
            adminEmail.toLowerCase()
          ) ||
          !safeEqual(
            password,
            adminPassword
          )
        ) {

          return json(
            {
              ok: false,
              error:
                "Invalid email or password."
            },
            401
          );

        }


        const token =
          await makeSessionToken(
            env,
            email
          );


        return json(
          {
            ok: true
          },
          200,
          {
            "set-cookie":
              `rhs_admin_session=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${SESSION_SECONDS}`
          }
        );

      } catch (error) {

        console.error(
          "LOGIN ERROR:",
          error
        );

        return json(
          {
            ok: false,
            error:
              "Login failed."
          },
          500
        );

      }

    }


    // =================================================
    // ADMIN LOGOUT
    // =================================================

    if (
      path ===
        "/api/admin/logout" &&
      method === "POST"
    ) {

      return json(
        {
          ok: true
        },
        200,
        {
          "set-cookie":
            "rhs_admin_session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0"
        }
      );

    }


    // =================================================
    // ADMIN SESSION CHECK
    // =================================================

    if (
      path ===
        "/api/admin/session" &&
      method === "GET"
    ) {

      const session =
        await verifySession(
          request,
          env
        );

      return json({
        ok: !!session
      });

    }


    // =================================================
    // PUBLIC BOOKING
    // =================================================

    if (
      path ===
        "/api/bookings" &&
      method === "POST"
    ) {

      try {

        const body =
          await request.json();


        const customerName =
          clean(
            body.customer_name,
            120
          );

        const phone =
          clean(
            body.phone,
            40
          );

        const email =
          clean(
            body.email,
            160
          );

        const packageName =
          clean(
            body.package_name,
            160
          );

        const travelDate =
          clean(
            body.travel_date,
            30
          );

        const people =
          Number(
            body.people
          );


        if (
          !customerName ||
          !phone ||
          !packageName ||
          !travelDate ||
          !Number.isFinite(
            people
          ) ||
          people < 1
        ) {

          return json(
            {
              ok: false,
              error:
                "Please complete all required booking fields."
            },
            400
          );

        }


        const bookingId =
          `RHS-${Date.now()
            .toString(36)
            .toUpperCase()}-${randomId(5).toUpperCase()}`;


        const now =
          new Date()
            .toISOString();


        await env.DB.prepare(
          `
          INSERT INTO bookings
          (
            booking_id,
            customer_name,
            phone,
            email,
            package_name,
            travel_date,
            people,
            status,
            payment_method,
            transaction_id,
            payment_status,
            payment_submitted_at,
            created_at
          )
          VALUES
          (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `
        )
        .bind(
          bookingId,
          customerName,
          phone,
          email || null,
          packageName,
          travelDate,
          people,
          "pending",
          "",
          "",
          "unpaid",
          "",
          now
        )
        .run();


        return json({
          ok: true,
          booking_id:
            bookingId
        });

      } catch (error) {

        console.error(
          "BOOKING ERROR:",
          error
        );

        return json(
          {
            ok: false,
            error:
              "Could not create booking."
          },
          500
        );

      }

    }


    // =================================================
    // PAYMENT SUBMISSION
    // =================================================

    if (
      path ===
        "/api/payment/submit" &&
      method === "POST"
    ) {

      try {

        const body =
          await request.json();


        const bookingId =
          clean(
            body.booking_id,
            60
          );

        const paymentMethod =
          clean(
            body.payment_method,
            30
          ).toLowerCase();

        const transactionId =
          clean(
            body.transaction_id,
            100
          );


        if (!bookingId) {

          return json(
            {
              ok: false,
              error:
                "Booking ID is required."
            },
            400
          );

        }


        if (
          ![
            "bkash",
            "nagad",
            "qr"
          ].includes(
            paymentMethod
          )
        ) {

          return json(
            {
              ok: false,
              error:
                "Invalid payment method."
            },
            400
          );

        }


        if (
          transactionId.length < 4 ||
          transactionId.length > 100
        ) {

          return json(
            {
              ok: false,
              error:
                "Invalid transaction ID."
            },
            400
          );

        }


        const booking =
          await env.DB.prepare(
            `
            SELECT
              *
            FROM bookings
            WHERE booking_id = ?
            LIMIT 1
            `
          )
          .bind(
            bookingId
          )
          .first();


        if (!booking) {

          return json(
            {
              ok: false,
              error:
                "Booking not found."
            },
            404
          );

        }


        if (
          booking.payment_status ===
          "paid"
        ) {

          return json(
            {
              ok: false,
              error:
                "This booking is already paid."
            },
            400
          );

        }


        const submittedAt =
          new Date()
            .toISOString();


        await env.DB.prepare(
          `
          UPDATE bookings
          SET
            payment_method = ?,
            transaction_id = ?,
            payment_status = ?,
            payment_submitted_at = ?
          WHERE booking_id = ?
          `
        )
        .bind(
          paymentMethod,
          transactionId,
          "submitted",
          submittedAt,
          bookingId
        )
        .run();


        return json({
          ok: true,
          message:
            "Payment submitted successfully."
        });

      } catch (error) {

        console.error(
          "PAYMENT ERROR:",
          error
        );

        return json(
          {
            ok: false,
            error:
              "Could not submit payment."
          },
          500
        );

      }

    }


    // =================================================
    // ADMIN API PROTECTION
    // =================================================

    if (
      path.startsWith(
        "/api/admin/"
      )
    ) {

      const denied =
        await requireAdmin(
          request,
          env
        );

      if (denied) {
        return denied;
      }

    }


    // =================================================
    // ADMIN BOOKINGS
    // =================================================

    if (
      path ===
        "/api/admin/bookings" &&
      method === "GET"
    ) {

      try {

        const result =
          await env.DB.prepare(
            `
            SELECT
              booking_id,
              customer_name,
              phone,
              email,
              package_name,
              travel_date,
              people,
              status,
              payment_method,
              transaction_id,
              payment_status,
              payment_submitted_at,
              created_at
            FROM bookings
            ORDER BY
              created_at DESC
            `
          )
          .all();


        return json({
          ok: true,
          bookings:
            result.results || []
        });

      } catch (error) {

        console.error(
          "GET BOOKINGS ERROR:",
          error
        );

        return json(
          {
            ok: false,
            error:
              "Could not load bookings."
          },
          500
        );

      }

    }


    // =================================================
    // ADMIN GET SINGLE BOOKING
    // =================================================

    const bookingMatch =
      path.match(
        /^\/api\/admin\/bookings\/([^/]+)$/
      );


    if (
      bookingMatch &&
      method === "GET"
    ) {

      const bookingId =
        decodeURIComponent(
          bookingMatch[1]
        );


      try {

        const booking =
          await env.DB.prepare(
            `
            SELECT *
            FROM bookings
            WHERE booking_id = ?
            LIMIT 1
            `
          )
          .bind(
            bookingId
          )
          .first();


        if (!booking) {

          return json(
            {
              ok: false,
              error:
                "Booking not found."
            },
            404
          );

        }


        return json({
          ok: true,
          booking
        });

      } catch (error) {

        return json(
          {
            ok: false,
            error:
              "Could not load booking."
          },
          500
        );

      }

    }


    // =================================================
    // ADMIN PAYMENT UPDATE
    // =================================================

    const paymentMatch =
      path.match(
        /^\/api\/admin\/bookings\/([^/]+)\/payment$/
      );


    if (
      paymentMatch &&
      method === "PATCH"
    ) {

      try {

        const bookingId =
          decodeURIComponent(
            paymentMatch[1]
          );


        const body =
          await request.json();


        const paymentStatus =
          clean(
            body.payment_status,
            30
          ).toLowerCase();


        if (
          ![
            "unpaid",
            "submitted",
            "paid",
            "rejected"
          ].includes(
            paymentStatus
          )
        ) {

          return json(
            {
              ok: false,
              error:
                "Invalid payment status."
            },
            400
          );

        }


        const existing =
          await env.DB.prepare(
            `
            SELECT *
            FROM bookings
            WHERE booking_id = ?
            LIMIT 1
            `
          )
          .bind(
            bookingId
          )
          .first();


        if (!existing) {

          return json(
            {
              ok: false,
              error:
                "Booking not found."
            },
            404
          );

        }


        await env.DB.prepare(
          `
          UPDATE bookings
          SET
            payment_status = ?
          WHERE booking_id = ?
          `
        )
        .bind(
          paymentStatus,
          bookingId
        )
        .run();


        return json({
          ok: true
        });

      } catch (error) {

        console.error(
          "PAYMENT UPDATE ERROR:",
          error
        );

        return json(
          {
            ok: false,
            error:
              "Could not update payment."
          },
          500
        );

      }

    }


    // =================================================
    // ADMIN RECEIPT URL
    // =================================================

    const receiptAdminMatch =
      path.match(
        /^\/api\/admin\/bookings\/([^/]+)\/receipt$/
      );


    if (
      receiptAdminMatch &&
      method === "GET"
    ) {

      try {

        const bookingId =
          decodeURIComponent(
            receiptAdminMatch[1]
          );


        const booking =
          await env.DB.prepare(
            `
            SELECT *
            FROM bookings
            WHERE booking_id = ?
            LIMIT 1
            `
          )
          .bind(
            bookingId
          )
          .first();


        if (!booking) {

          return json(
            {
              ok: false,
              error:
                "Booking not found."
            },
            404
          );

        }


        if (
          booking.payment_status !==
          "paid"
        ) {

          return json(
            {
              ok: false,
              error:
                "Payment must be marked paid before generating receipt."
            },
            400
          );

        }


        if (
          booking.status !==
          "confirmed"
        ) {

          return json(
            {
              ok: false,
              error:
                "Booking must be confirmed before generating receipt."
            },
            400
          );

        }


        const token =
          await makeReceiptToken(
            env,
            bookingId
          );


        const receiptUrl =
          `${url.origin}/receipt.html?token=${encodeURIComponent(token)}`;


        return json({
          ok: true,
          receiptUrl
        });

      } catch (error) {

        console.error(
          "RECEIPT ERROR:",
          error
        );

        return json(
          {
            ok: false,
            error:
              "Could not create receipt."
          },
          500
        );

      }

    }


    // =================================================
    // ADMIN SEND RECEIPT EMAIL
    // =================================================

    const emailReceiptMatch =
      path.match(
        /^\/api\/admin\/bookings\/([^/]+)\/email-receipt$/
      );


    if (
      emailReceiptMatch &&
      method === "POST"
    ) {

      try {

        const bookingId =
          decodeURIComponent(
            emailReceiptMatch[1]
          );


        const booking =
          await env.DB.prepare(
            `
            SELECT *
            FROM bookings
            WHERE booking_id = ?
            LIMIT 1
            `
          )
          .bind(
            bookingId
          )
          .first();


        if (!booking) {

          return json(
            {
              ok: false,
              error:
                "Booking not found."
            },
            404
          );

        }


        if (
          !booking.email
        ) {

          return json(
            {
              ok: false,
              error:
                "Customer did not provide an email address."
            },
            400
          );

        }


        if (
          booking.payment_status !==
          "paid"
        ) {

          return json(
            {
              ok: false,
              error:
                "Payment must be marked paid first."
            },
            400
          );

        }


        if (
          booking.status !==
          "confirmed"
        ) {

          return json(
            {
              ok: false,
              error:
                "Booking must be confirmed first."
            },
            400
          );

        }


        const token =
          await makeReceiptToken(
            env,
            bookingId
          );


        const receiptUrl =
          `${url.origin}/receipt.html?token=${encodeURIComponent(token)}`;


        await sendReceiptEmail(
          env,
          booking,
          receiptUrl
        );


        return json({
          ok: true,
          message:
            "Receipt email sent successfully."
        });

      } catch (error) {

        console.error(
          "EMAIL RECEIPT ERROR:",
          error
        );

        return json(
          {
            ok: false,
            error:
              error?.message ||
              "Could not send receipt email."
          },
          500
        );

      }

    }


    // =================================================
    // PUBLIC RECEIPT
    // =================================================

    if (
      path ===
        "/api/receipt" &&
      method === "GET"
    ) {

      try {

        const token =
          url.searchParams.get(
            "token"
          );


        const payload =
          await verifyReceiptToken(
            token,
            env
          );


        if (!payload) {

          return json(
            {
              ok: false,
              error:
                "Invalid or expired receipt link."
            },
            401
          );

        }


        const booking =
          await env.DB.prepare(
            `
            SELECT
              booking_id,
              customer_name,
              phone,
              email,
              package_name,
              travel_date,
              people,
              status,
              payment_method,
              transaction_id,
              payment_status,
              created_at
            FROM bookings
            WHERE booking_id = ?
            LIMIT 1
            `
          )
          .bind(
            payload.bid
          )
          .first();


        if (!booking) {

          return json(
            {
              ok: false,
              error:
                "Booking not found."
            },
            404
          );

        }


        if (
          booking.payment_status !==
            "paid" ||
          booking.status !==
            "confirmed"
        ) {

          return json(
            {
              ok: false,
              error:
                "Receipt is not available yet."
            },
            403
          );

        }


        return json({
          ok: true,
          booking
        });

      } catch (error) {

        console.error(
          "PUBLIC RECEIPT ERROR:",
          error
        );

        return json(
          {
            ok: false,
            error:
              "Could not load receipt."
          },
          500
        );

      }

    }


    // =================================================
    // ADMIN BOOKING UPDATE
    // =================================================

    const genericBookingMatch =
      path.match(
        /^\/api\/admin\/bookings\/([^/]+)$/
      );


    if (
      genericBookingMatch &&
      method === "PATCH"
    ) {

      try {

        const bookingId =
          decodeURIComponent(
            genericBookingMatch[1]
          );


        const body =
          await request.json();


        const fields = [];
        const values = [];


        if (
          body.customer_name !==
          undefined
        ) {

          fields.push(
            "customer_name = ?"
          );

          values.push(
            clean(
              body.customer_name,
              120
            )
          );

        }


        if (
          body.phone !==
          undefined
        ) {

          fields.push(
            "phone = ?"
          );

          values.push(
            clean(
              body.phone,
              40
            )
          );

        }


        if (
          body.email !==
          undefined
        ) {

          fields.push(
            "email = ?"
          );

          values.push(
            clean(
              body.email,
              160
            )
          );

        }


        if (
          body.package_name !==
          undefined
        ) {

          fields.push(
            "package_name = ?"
          );

          values.push(
            clean(
              body.package_name,
              160
            )
          );

        }


        if (
          body.travel_date !==
          undefined
        ) {

          fields.push(
            "travel_date = ?"
          );

          values.push(
            clean(
              body.travel_date,
              30
            )
          );

        }


        if (
          body.people !==
          undefined
        ) {

          fields.push(
            "people = ?"
          );

          values.push(
            Number(
              body.people
            ) || 1
          );

        }


        if (
          body.status !==
          undefined
        ) {

          fields.push(
            "status = ?"
          );

          values.push(
            clean(
              body.status,
              30
            )
          );

        }


        if (!fields.length) {

          return json(
            {
              ok: false,
              error:
                "No changes provided."
            },
            400
          );

        }


        values.push(
          bookingId
        );


        await env.DB.prepare(
          `
          UPDATE bookings
          SET ${fields.join(", ")}
          WHERE booking_id = ?
          `
        )
        .bind(
          ...values
        )
        .run();


        return json({
          ok: true
        });

      } catch (error) {

        console.error(
          "BOOKING UPDATE ERROR:",
          error
        );

        return json(
          {
            ok: false,
            error:
              "Could not update booking."
          },
          500
        );

      }

    }


    // =================================================
    // PACKAGES - PUBLIC
    // =================================================

    if (
      path ===
        "/api/packages" &&
      method === "GET"
    ) {

      try {

        const result =
          await env.DB.prepare(
            `
            SELECT *
            FROM packages
            ORDER BY id DESC
            `
          )
          .all();


        return json({
          ok: true,
          packages:
            result.results || []
        });

      } catch (error) {

        console.error(
          "PACKAGES ERROR:",
          error
        );

        return json(
          {
            ok: false,
            error:
              "Could not load packages."
          },
          500
        );

      }

    }


    // =================================================
    // ADMIN CREATE PACKAGE
    // =================================================

    if (
      path ===
        "/api/admin/packages" &&
      method === "POST"
    ) {

      try {

        const body =
          await request.json();


        const name =
          clean(
            body.name,
            160
          );

        const description =
          clean(
            body.description,
            1000
          );

        const price =
          Number(
            body.price
          ) || 0;

        const image =
          clean(
            body.image,
            500
          );


        if (!name) {

          return json(
            {
              ok: false,
              error:
                "Package name is required."
            },
            400
          );

        }


        await env.DB.prepare(
          `
          INSERT INTO packages
          (
            name,
            description,
            price,
            image
          )
          VALUES
          (?, ?, ?, ?)
          `
        )
        .bind(
          name,
          description,
          price,
          image
        )
        .run();


        return json({
          ok: true
        });

      } catch (error) {

        console.error(
          "CREATE PACKAGE ERROR:",
          error
        );

        return json(
          {
            ok: false,
            error:
              "Could not create package."
          },
          500
        );

      }

    }


    // =================================================
    // ADMIN UPDATE PACKAGE
    // =================================================

    const packageMatch =
      path.match(
        /^\/api\/admin\/packages\/(\d+)$/
      );


    if (
      packageMatch &&
      method === "PATCH"
    ) {

      try {

        const id =
          Number(
            packageMatch[1]
          );


        const body =
          await request.json();


        const fields = [];
        const values = [];


        if (
          body.name !==
          undefined
        ) {

          fields.push(
            "name = ?"
          );

          values.push(
            clean(
              body.name,
              160
            )
          );

        }


        if (
          body.description !==
          undefined
        ) {

          fields.push(
            "description = ?"
          );

          values.push(
            clean(
              body.description,
              1000
            )
          );

        }


        if (
          body.price !==
          undefined
        ) {

          fields.push(
            "price = ?"
          );

          values.push(
            Number(
              body.price
            ) || 0
          );

        }


        if (
          body.image !==
          undefined
        ) {

          fields.push(
            "image = ?"
          );

          values.push(
            clean(
              body.image,
              500
            )
          );

        }


        if (!fields.length) {

          return json(
            {
              ok: false,
              error:
                "No changes provided."
            },
            400
          );

        }


        values.push(
          id
        );


        await env.DB.prepare(
          `
          UPDATE packages
          SET ${fields.join(", ")}
          WHERE id = ?
          `
        )
        .bind(
          ...values
        )
        .run();


        return json({
          ok: true
        });

      } catch (error) {

        console.error(
          "UPDATE PACKAGE ERROR:",
          error
        );

        return json(
          {
            ok: false,
            error:
              "Could not update package."
          },
          500
        );

      }

    }


    // =================================================
    // ADMIN DELETE PACKAGE
    // =================================================

    if (
      packageMatch &&
      method === "DELETE"
    ) {

      try {

        const id =
          Number(
            packageMatch[1]
          );


        await env.DB.prepare(
          `
          DELETE FROM packages
          WHERE id = ?
          `
        )
        .bind(
          id
        )
        .run();


        return json({
          ok: true
        });

      } catch (error) {

        console.error(
          "DELETE PACKAGE ERROR:",
          error
        );

        return json(
          {
            ok: false,
            error:
              "Could not delete package."
          },
          500
        );

      }

    }


    // =================================================
    // GALLERY - PUBLIC
    // =================================================

    if (
      path ===
        "/api/gallery" &&
      method === "GET"
    ) {

      try {

        const result =
          await env.DB.prepare(
            `
            SELECT *
            FROM gallery
            ORDER BY id DESC
            `
          )
          .all();


        return json({
          ok: true,
          gallery:
            result.results || []
        });

      } catch (error) {

        console.error(
          "GALLERY ERROR:",
          error
        );

        return json(
          {
            ok: false,
            error:
              "Could not load gallery."
          },
          500
        );

      }

    }


    // =================================================
    // ADMIN CREATE GALLERY
    // =================================================

    if (
      path ===
        "/api/admin/gallery" &&
      method === "POST"
    ) {

      try {

        const body =
          await request.json();


        const image =
          clean(
            body.image,
            500
          );

        const title =
          clean(
            body.title,
            160
          );


        if (!image) {

          return json(
            {
              ok: false,
              error:
                "Image URL is required."
            },
            400
          );

        }


        await env.DB.prepare(
          `
          INSERT INTO gallery
          (
            image,
            title
          )
          VALUES
          (?, ?)
          `
        )
        .bind(
          image,
          title
        )
        .run();


        return json({
          ok: true
        });

      } catch (error) {

        console.error(
          "CREATE GALLERY ERROR:",
          error
        );

        return json(
          {
            ok: false,
            error:
              "Could not add gallery image."
          },
          500
        );

      }

    }


    // =================================================
    // ADMIN DELETE GALLERY
    // =================================================

    const galleryMatch =
      path.match(
        /^\/api\/admin\/gallery\/(\d+)$/
      );


    if (
      galleryMatch &&
      method === "DELETE"
    ) {

      try {

        const id =
          Number(
            galleryMatch[1]
          );


        await env.DB.prepare(
          `
          DELETE FROM gallery
          WHERE id = ?
          `
        )
        .bind(
          id
        )
        .run();


        return json({
          ok: true
        });

      } catch (error) {

        console.error(
          "DELETE GALLERY ERROR:",
          error
        );

        return json(
          {
            ok: false,
            error:
              "Could not delete gallery image."
          },
          500
        );

      }

    }


    // =================================================
    // UNKNOWN API
    // =================================================

    return json(
      {
        ok: false,
        error:
          "API endpoint not found."
      },
      404
    );

  }

};
