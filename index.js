const encoder = new TextEncoder();

const SESSION_SECONDS = 8 * 60 * 60;


// =========================
// JSON RESPONSE
// =========================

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


// =========================
// COOKIE
// =========================

function cookie(request, name) {
  const raw = request.headers.get("Cookie") || "";

  const part = raw
    .split(";")
    .map(x => x.trim())
    .find(x => x.startsWith(name + "="));

  return part
    ? decodeURIComponent(part.slice(name.length + 1))
    : "";
}


// =========================
// BASE64URL
// =========================

function b64(bytes) {
  let s = "";

  for (const b of new Uint8Array(bytes)) {
    s += String.fromCharCode(b);
  }

  return btoa(s)
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}


// =========================
// SIGN
// =========================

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

  return b64(
    await crypto.subtle.sign(
      "HMAC",
      key,
      encoder.encode(value)
    )
  );
}


// =========================
// CREATE ADMIN TOKEN
// =========================

async function makeToken(env) {
  const payload = b64(
    encoder.encode(
      JSON.stringify({
        email: env.ADMIN_EMAIL,
        exp: Math.floor(Date.now() / 1000) + SESSION_SECONDS
      })
    )
  );

  const signature = await sign(
    payload,
    env.SESSION_SECRET
  );

  return payload + "." + signature;
}


// =========================
// VALIDATE ADMIN SESSION
// =========================

async function validSession(request, env) {
  if (!env.SESSION_SECRET) {
    return false;
  }

  const token = cookie(request, "rhs_admin");

  const parts = token.split(".");

  if (parts.length !== 2) {
    return false;
  }

  const payload = parts[0];
  const sig = parts[1];

  if (!payload || !sig) {
    return false;
  }

  const expected = await sign(
    payload,
    env.SESSION_SECRET
  );

  if (sig.length !== expected.length) {
    return false;
  }

  let diff = 0;

  for (let i = 0; i < sig.length; i++) {
    diff |= sig.charCodeAt(i) ^ expected.charCodeAt(i);
  }

  if (diff) {
    return false;
  }

  try {
    const base64 = payload
      .replace(/-/g, "+")
      .replace(/_/g, "/");

    const p = JSON.parse(atob(base64));

    return (
      p.email === env.ADMIN_EMAIL &&
      p.exp > Math.floor(Date.now() / 1000)
    );

  } catch {
    return false;
  }
}


// =========================
// SESSION COOKIE
// =========================

function sessionCookie(value, maxAge = SESSION_SECONDS) {
  return (
    `rhs_admin=${encodeURIComponent(value)}; ` +
    `HttpOnly; Secure; SameSite=Strict; ` +
    `Path=/; Max-Age=${maxAge}`
  );
}


// =========================
// READ REQUEST BODY
// =========================

async function body(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}


// =========================
// CLEAN INPUT
// =========================

function clean(value, max = 300) {
  return typeof value === "string"
    ? value.trim().slice(0, max)
    : "";
}


// =====================================================
// API HANDLER
// =====================================================

async function handleApi(request, env) {

  const url = new URL(request.url);

  const path = url.pathname;

  const method = request.method;


  // ===================================================
  // PUBLIC: CREATE BOOKING
  // ===================================================

  if (
    path === "/api/bookings" &&
    method === "POST"
  ) {

    const b = await body(request);

    if (!b) {
      return json({
        error: "Invalid request."
      }, 400);
    }

    const packageId = clean(b.packageId, 60);
    const packageName = clean(b.packageName, 120);
    const name = clean(b.name, 120);
    const phone = clean(b.phone, 30);
    const date = clean(b.date, 10);
    const email = clean(b.email, 160);
    const message = clean(b.message, 1000);
    const people = Number(b.people);

    if (
      !packageId ||
      !packageName ||
      !name ||
      !phone ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !Number.isInteger(people) ||
      people < 1 ||
      people > 50 ||
      email.length > 160
    ) {
      return json({
        error: "Please check the booking details."
      }, 400);
    }

    const bookingId =
      "RHS-" +
      crypto.randomUUID()
        .slice(0, 8)
        .toUpperCase();

    await env.DB.prepare(
      "INSERT INTO bookings (booking_id,package_id,package_name,customer_name,phone,travel_date,people,email,message,status,created_at) VALUES (?,?,?,?,?,?,?,?,?,'pending',?)"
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
      bookingId
    }, 201);
  }


  // ===================================================
  // ADMIN LOGIN
  // ===================================================

  if (
    path === "/api/admin/login" &&
    method === "POST"
  ) {

    const b = await body(request);

    if (
      !env.ADMIN_EMAIL ||
      !env.ADMIN_PASSWORD ||
      !env.SESSION_SECRET
    ) {
      return json({
        error: "Admin secrets are not configured yet."
      }, 503);
    }

    if (
      !b ||
      clean(b.email, 160).toLowerCase() !==
        env.ADMIN_EMAIL.toLowerCase() ||
      typeof b.password !== "string" ||
      b.password !== env.ADMIN_PASSWORD
    ) {
      return json({
        error: "Email or password is incorrect."
      }, 401);
    }

    const token = await makeToken(env);

    return json(
      {
        ok: true
      },
      200,
      {
        "set-cookie": sessionCookie(token)
      }
    );
  }


  // ===================================================
  // ADMIN SESSION CHECK
  // ===================================================

  if (
    path === "/api/admin/me" &&
    method === "GET"
  ) {

    if (await validSession(request, env)) {
      return json({
        ok: true
      });
    }

    return json({
      error: "Please sign in."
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
        "set-cookie": sessionCookie("", 0)
      }
    );
  }


  // ===================================================
  // PUBLIC: GET PACKAGES
  // ===================================================

  if (
    path === "/api/packages" &&
    method === "GET"
  ) {

    const { results = [] } = await env.DB.prepare(
      "SELECT id,name,category,price,old_price,tag,image,description,price_label FROM packages WHERE active=1 ORDER BY created_at DESC"
    ).all();

    return json({
      packages: results
    });
  }


  // ===================================================
  // PUBLIC: GET GALLERY
  // ===================================================

  if (
    path === "/api/gallery" &&
    method === "GET"
  ) {

    const { results = [] } = await env.DB.prepare(
      "SELECT id,image,caption,created_at FROM gallery ORDER BY created_at DESC"
    ).all();

    return json({
      gallery: results
    });
  }


  // ===================================================
  // ADMIN ROUTES
  // ===================================================

  if (path.startsWith("/api/admin/")) {

    // -----------------------------------------------
    // REQUIRE ADMIN LOGIN
    // -----------------------------------------------

    if (!await validSession(request, env)) {
      return json({
        error: "Please sign in again."
      }, 401);
    }


    // =================================================
    // GET BOOKINGS
    // =================================================

    if (
      path === "/api/admin/bookings" &&
      method === "GET"
    ) {

      const { results = [] } = await env.DB.prepare(
        "SELECT booking_id,package_id,package_name,customer_name,phone,travel_date,people,email,message,status,created_at FROM bookings ORDER BY created_at DESC LIMIT 500"
      ).all();

      return json({
        bookings: results
      });
    }


    // =================================================
    // UPDATE BOOKING STATUS
    // =================================================

    const bookingMatch = path.match(
      /^\/api\/admin\/bookings\/([^/]+)$/
    );

    if (
      bookingMatch &&
      method === "PATCH"
    ) {

      const b = await body(request);

      const status = b?.status;

      if (
        ![
          "pending",
          "confirmed",
          "cancelled"
        ].includes(status)
      ) {
        return json({
          error: "Invalid status."
        }, 400);
      }

      const result = await env.DB.prepare(
        "UPDATE bookings SET status=? WHERE booking_id=?"
      )
        .bind(
          status,
          decodeURIComponent(bookingMatch[1])
        )
        .run();

      if (!result.meta.changes) {
        return json({
          error: "Booking not found."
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
      path === "/api/admin/packages" &&
      method === "POST"
    ) {

      const b = await body(request);

      const id = clean(b?.id, 60);
      const name = clean(b?.name, 120);
      const category = clean(b?.category, 30);
      const image = clean(b?.image, 1000);
      const description = clean(b?.description, 1000);
      const tag = clean(b?.tag, 80);
      const priceLabel =
        clean(b?.priceLabel, 40) || "From";

      const price =
        b?.price === "" || b?.price == null
          ? null
          : Number(b.price);

      const oldPrice =
        b?.oldPrice === "" || b?.oldPrice == null
          ? null
          : Number(b.oldPrice);

      if (
        !id ||
        !name ||
        !category ||
        !image ||
        !description ||
        (
          price !== null &&
          (
            !Number.isInteger(price) ||
            price < 0
          )
        ) ||
        (
          oldPrice !== null &&
          (
            !Number.isInteger(oldPrice) ||
            oldPrice < 0
          )
        )
      ) {
        return json({
          error: "Please check the package details."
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

      } catch (e) {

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

    const packageMatch = path.match(
      /^\/api\/admin\/packages\/([^/]+)$/
    );

    if (
      packageMatch &&
      method === "PATCH"
    ) {

      const b = await body(request);

      const id = decodeURIComponent(
        packageMatch[1]
      );

      const name = clean(b?.name, 120);
      const category = clean(b?.category, 30);
      const image = clean(b?.image, 1000);
      const description = clean(b?.description, 1000);
      const tag = clean(b?.tag, 80);

      const priceLabel =
        clean(b?.priceLabel, 40) || "From";

      const price =
        b?.price === "" || b?.price == null
          ? null
          : Number(b.price);

      const oldPrice =
        b?.oldPrice === "" || b?.oldPrice == null
          ? null
          : Number(b.oldPrice);

      if (
        !name ||
        !category ||
        !image ||
        !description ||
        (
          price !== null &&
          (
            !Number.isInteger(price) ||
            price < 0
          )
        ) ||
        (
          oldPrice !== null &&
          (
            !Number.isInteger(oldPrice) ||
            oldPrice < 0
          )
        )
      ) {
        return json({
          error: "Please check the package details."
        }, 400);
      }

      const result = await env.DB.prepare(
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

      if (!result.meta.changes) {
        return json({
          error: "Package not found."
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
      packageMatch &&
      method === "DELETE"
    ) {

      const id = decodeURIComponent(
        packageMatch[1]
      );

      const result = await env.DB.prepare(
        "DELETE FROM packages WHERE id=?"
      )
        .bind(id)
        .run();

      if (!result.meta.changes) {
        return json({
          error: "Package not found."
        }, 404);
      }

      return json({
        ok: true
      });
    }


    // =================================================
    // ADD GALLERY PHOTO
    // =================================================

    if (
      path === "/api/admin/gallery" &&
      method === "POST"
    ) {

      const b = await body(request);

      const image = clean(
        b?.image,
        1000
      );

      const caption = clean(
        b?.caption,
        200
      );

      if (!image || !caption) {
        return json({
          error:
            "Image URL and caption are required."
        }, 400);
      }

      const result = await env.DB.prepare(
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
        id: result.meta.last_row_id
      }, 201);
    }


    // =================================================
    // EDIT GALLERY PHOTO
    // =================================================

    const galleryMatch = path.match(
      /^\/api\/admin\/
