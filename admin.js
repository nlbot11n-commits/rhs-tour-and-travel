const $ = id => document.getElementById(id);

async function api(path, options = {}) {
  const response = await fetch(`/api${path}`, {
    ...options,
    headers: {
      "content-type": "application/json",
      ...(options.headers || {})
    }
  });

  const data = await response.json().catch(() => ({
    error: "Unexpected server response"
  }));

  if (!response.ok) {
    throw new Error(data.error || "Request failed");
  }

  return data;
}


// =========================
// DASHBOARD
// =========================

function showDashboard() {
  $("loginPanel").hidden = true;
  $("dashboard").hidden = false;

  loadBookings();
  loadPackages();
  loadGallery();
}


async function checkSession() {
  try {
    await api("/admin/me");
    showDashboard();
  } catch {
    $("loginPanel").hidden = false;
    $("dashboard").hidden = true;
  }
}


// =========================
// LOGIN
// =========================

$("loginForm").addEventListener("submit", async function(e) {
  e.preventDefault();

  const form = e.currentTarget;
  const message = $("loginMessage");

  message.textContent = "Signing in…";

  const f = new FormData(form);

  try {
    await api("/admin/login", {
      method: "POST",
      body: JSON.stringify({
        email: f.get("email"),
        password: f.get("password")
      })
    });

    form.reset();

    showDashboard();

  } catch (err) {
    message.textContent = err.message;
  }
});


// =========================
// LOGOUT
// =========================

$("logout").addEventListener("click", async () => {
  try {
    await api("/admin/logout", {
      method: "POST",
      body: "{}"
    });
  } finally {
    $("dashboard").hidden = true;
    $("loginPanel").hidden = false;
  }
});


$("refresh").addEventListener("click", () => {
  loadBookings();
  loadPackages();
  loadGallery();
});


// =========================
// BOOKINGS
// =========================

async function loadBookings() {
  $("loadMessage").textContent = "Loading bookings…";

  try {
    const { bookings } = await api("/admin/bookings");

    $("total").textContent = bookings.length;

    $("pending").textContent =
      bookings.filter(x => x.status === "pending").length;

    $("confirmed").textContent =
      bookings.filter(x => x.status === "confirmed").length;

    $("cancelled").textContent =
      bookings.filter(x => x.status === "cancelled").length;

    const body = $("bookingRows");

    body.replaceChildren();

    if (!bookings.length) {
      body.innerHTML =
        '<tr><td colspan="7">No enquiries received yet.</td></tr>';
    }

    for (const b of bookings) {

      const tr = document.createElement("tr");

      const vals = [
        b.booking_id,
        `${b.customer_name}\n${b.phone}`,
        b.package_name,
        b.travel_date,
        b.people,
        new Date(b.created_at).toLocaleString()
      ];

      for (const val of vals) {

        const td = document.createElement("td");

        td.textContent = val;

        tr.appendChild(td);
      }


      const td = document.createElement("td");

      const sel = document.createElement("select");


      for (const s of [
        "pending",
        "confirmed",
        "cancelled"
      ]) {

        const o = document.createElement("option");

        o.value = s;

        o.textContent =
          s[0].toUpperCase() + s.slice(1);

        sel.appendChild(o);
      }


      sel.value = b.status;


      sel.addEventListener("change", async () => {

        sel.disabled = true;

        try {

          await api(
            `/admin/bookings/${encodeURIComponent(b.booking_id)}`,
            {
              method: "PATCH",
              body: JSON.stringify({
                status: sel.value
              })
            }
          );

          await loadBookings();

        } catch (err) {

          $("loadMessage").textContent =
            err.message;

          sel.value = b.status;

          sel.disabled = false;
        }
      });


      td.appendChild(sel);

      tr.appendChild(td);

      body.appendChild(tr);
    }

    $("loadMessage").textContent = "";

  } catch (err) {

    $("loadMessage").textContent =
      err.message;
  }
}


// =========================
// PACKAGES
// =========================

async function loadPackages() {

  const body = $("packageRows");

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


      const packageTd =
        document.createElement("td");

      packageTd.textContent =
        `${p.name} (${p.id})`;

      tr.appendChild(packageTd);


      const priceTd =
        document.createElement("td");

      priceTd.textContent =
        p.price == null
          ? "Ask for price"
          : `${p.price} BDT`;

      tr.appendChild(priceTd);


      const categoryTd =
        document.createElement("td");

      categoryTd.textContent =
        p.category;

      tr.appendChild(categoryTd);


      const actionTd =
        document.createElement("td");


      const editButton =
        document.createElement("button");

      editButton.textContent =
        "Edit";

      editButton.className =
        "secondary";


      editButton.addEventListener("click", () => {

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
          top: $("packageForm").offsetTop,
          behavior: "smooth"
        });

      });


      const deleteButton =
        document.createElement("button");

      deleteButton.textContent =
        "Delete";

      deleteButton.className =
        "secondary";


      deleteButton.addEventListener("click", async () => {

        const yes =
          confirm(
            `Delete "${p.name}"?`
          );

        if (!yes) return;


        try {

          await api(
            `/admin/packages/${encodeURIComponent(p.id)}`,
            {
              method: "DELETE"
            }
          );

          await loadPackages();

        } catch (err) {

          $("packageMessage").textContent =
            err.message;
        }

      });


      actionTd.appendChild(editButton);

      actionTd.appendChild(deleteButton);

      tr.appendChild(actionTd);

      body.appendChild(tr);
    }

  } catch (err) {

    body.innerHTML =
      `<tr><td colspan="4">${err.message}</td></tr>`;
  }
}


// =========================
// PACKAGE FORM
// =========================

$("packageForm").addEventListener(
  "submit",
  async function(e) {

    e.preventDefault();

    const editId =
      $("packageEditId").value.trim();

    const data = {

      id: $("packageId").value.trim(),

      name: $("packageName").value.trim(),

      category:
        $("packageCategory").value,

      price:
        $("packagePrice").value,

      oldPrice:
        $("packageOldPrice").value,

      tag:
        $("packageTag").value.trim(),

      priceLabel:
        $("packagePriceLabel").value.trim(),

      image:
        $("packageImage").value.trim(),

      description:
        $("packageDescription").value.trim()
    };


    $("packageMessage").textContent =
      editId
        ? "Updating package…"
        : "Adding package…";


    try {

      if (editId) {

        await api(
          `/admin/packages/${encodeURIComponent(editId)}`,
          {
            method: "PATCH",
            body: JSON.stringify(data)
          }
        );

      } else {

        await api(
          "/admin/packages",
          {
            method: "POST",
            body: JSON.stringify(data)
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


// =========================
// CLEAR PACKAGE FORM
// =========================

function clearPackageForm() {

  $("packageForm").reset();

  $("packageEditId").value = "";

  $("packageId").disabled = false;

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


// =========================
// GALLERY
// =========================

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

          if (!yes) return;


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


// =========================
// GALLERY FORM
// =========================

$("galleryForm").addEventListener(
  "submit",
  async function(e) {

    e.preventDefault();


    const editId =
      $("galleryEditId").value.trim();


    const data = {

      image:
        $("galleryImage").value.trim(),

      caption:
        $("galleryCaption").value.trim()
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
            body: JSON.stringify(data)
          }
        );

      } else {

        await api(
          "/admin/gallery",
          {
            method: "POST",
            body: JSON.stringify(data)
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


// =========================
// CLEAR GALLERY FORM
// =========================

function clearGalleryForm() {

  $("galleryForm").reset();

  $("galleryEditId").value = "";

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


// START
checkSession();
