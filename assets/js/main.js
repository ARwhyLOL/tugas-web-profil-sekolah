/* SMK Brantas Karangkates - skrip bersama untuk semua halaman */
(function () {
  "use strict";

  /* Isi alamat layanan formulir (misalnya Formspree) agar pesan terkirim otomatis.
     Biarkan kosong untuk menampilkan pesan siap salin. */
  var FORM_ENDPOINT = "";

  /* Indeks pencarian: tambahkan halaman baru di sini. */
  var PAGES = [
    {
      title: "Beranda",
      url: "index.html",
      text: "SMK Brantas Karangkates sekolah menengah kejuruan swasta Sumberpucung Kabupaten Malang teaching factory lulusan siap kerja pengumuman penerimaan peserta didik baru",
    },
    {
      title: "Profil Sekolah",
      url: "profil.html",
      text: "profil sekolah visi misi kepala sekolah Mintaasih Utami sejarah dies natalis The Boundless Ocean jurusan listrik 1995",
    },
    {
      title: "Jurusan",
      url: "jurusan.html",
      text: "program keahlian jurusan teknik kendaraan ringan teknik bisnis sepeda motor teknik listrik teaching factory",
    },
    {
      title: "Kontak",
      url: "kontak.html",
      text: "kontak alamat Jl. Lolaras 14 Karangkates Sumberpucung Kabupaten Malang formulir pesan pertanyaan pendaftaran",
    },
  ];

  function $(sel, root) {
    return (root || document).querySelector(sel);
  }
  function $all(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }

  /* Menu seluler dan submenu */
  var toggle = $(".menu-toggle");
  var menu = $("#menu");
  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }
  $all(".has-sub > a").forEach(function (a) {
    a.addEventListener("click", function (e) {
      if (window.matchMedia("(max-width: 860px)").matches) {
        var li = a.parentElement;
        if (!li.classList.contains("open")) {
          e.preventDefault();
          li.classList.add("open");
        }
      }
    });
  });

  /* Slider beranda */
  var hero = $("[data-slider]");
  if (hero) {
    var slides = $all(".slide", hero);
    var dots = $(".dots", hero);
    var index = 0,
      timer = null;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    slides.forEach(function (_, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", "Slide " + (i + 1));
      b.addEventListener("click", function () {
        show(i);
        restart();
      });
      dots.appendChild(b);
    });

    function show(i) {
      index = (i + slides.length) % slides.length;
      slides.forEach(function (s, n) {
        s.classList.toggle("is-active", n === index);
      });
      $all("button", dots).forEach(function (b, n) {
        b.setAttribute("aria-current", n === index ? "true" : "false");
      });
    }
    function restart() {
      if (timer) clearInterval(timer);
      if (!reduce)
        timer = setInterval(function () {
          show(index + 1);
        }, 6000);
    }
    $(".hero-prev", hero).addEventListener("click", function () {
      show(index - 1);
      restart();
    });
    $(".hero-next", hero).addEventListener("click", function () {
      show(index + 1);
      restart();
    });
    hero.addEventListener("mouseenter", function () {
      if (timer) clearInterval(timer);
    });
    hero.addEventListener("mouseleave", restart);
    hero.classList.add("ready");
    show(0);
    restart();
  }

  /* Halaman pencarian */
  var resultsBox = $("#hasil-cari");
  if (resultsBox) {
    var q = (new URLSearchParams(location.search).get("q") || "").trim();
    var qInput = $("#q-cari");
    if (qInput) qInput.value = q;
    var words = q.toLowerCase().split(/\s+/).filter(Boolean);
    var found = !words.length
      ? []
      : PAGES.filter(function (p) {
          var hay = (p.title + " " + p.text).toLowerCase();
          return words.every(function (w) {
            return hay.indexOf(w) !== -1;
          });
        });
    $("#ringkas-cari").textContent = !q
      ? "Ketik kata kunci pada kolom pencarian."
      : found.length
        ? found.length + " halaman cocok dengan “" + q + "”."
        : "Tidak ada halaman yang cocok dengan “" + q + "”.";
    found.forEach(function (p) {
      var a = document.createElement("a");
      a.href = p.url;
      var h = document.createElement("h3");
      h.textContent = p.title;
      var d = document.createElement("p");
      d.textContent = p.text.slice(0, 120) + "…";
      a.appendChild(h);
      a.appendChild(d);
      resultsBox.appendChild(a);
    });
  }

  /* Formulir kontak */
  var form = $("#form-kontak");
  if (form) {
    var status = $("#status-form");
    var err = function (id, msg) {
      $("#err-" + id).textContent = msg;
    };

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var nama = form.nama.value.trim();
      var email = form.email.value.trim();
      var pesan = form.pesan.value.trim();
      var valid = true;
      err("nama", "");
      err("email", "");
      err("pesan", "");
      err("setuju", "");
      if (!nama) {
        err("nama", "Isi nama lengkap Anda.");
        valid = false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        err("email", "Tulis alamat surel yang valid, misalnya nama@contoh.com.");
        valid = false;
      }
      if (pesan.length < 10) {
        err("pesan", "Tulis pesan minimal 10 karakter.");
        valid = false;
      }
      if (!form.setuju.checked) {
        err("setuju", "Centang persetujuan agar kami dapat membalas pesan Anda.");
        valid = false;
      }
      status.hidden = true;
      if (!valid) return;

      var data = {
        keperluan: form.keperluan.value,
        pengirim: form.status.value,
        nama: nama,
        email: email,
        telepon: form.telp.value.trim(),
        pesan: pesan,
      };

      if (FORM_ENDPOINT) {
        fetch(FORM_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(data),
        })
          .then(function (r) {
            if (!r.ok) throw new Error("gagal");
            status.className = "status ok";
            status.textContent =
              "Pesan terkirim. Terima kasih, pihak sekolah akan membalas ke " + email + ".";
            form.reset();
            status.hidden = false;
          })
          .catch(function () {
            status.className = "status fail";
            status.textContent = "Pesan belum terkirim. Periksa koneksi Anda lalu coba lagi.";
            status.hidden = false;
          });
        return;
      }

      var teks =
        "Keperluan: " +
        data.keperluan +
        "\nPengirim: " +
        data.pengirim +
        "\nNama: " +
        data.nama +
        "\nSurel: " +
        data.email +
        (data.telepon ? "\nTelepon: " + data.telepon : "") +
        "\n\n" +
        data.pesan;
      status.className = "status info";
      status.innerHTML = "";
      var p = document.createElement("p");
      p.textContent =
        "Formulir belum terhubung ke layanan pengiriman, jadi pesan belum terkirim. Salin teks berikut dan sampaikan ke pihak sekolah.";
      var pre = document.createElement("pre");
      pre.textContent = teks;
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn ghost";
      btn.textContent = "Salin pesan";
      btn.addEventListener("click", function () {
        var done = function (ok) {
          btn.textContent = ok ? "Tersalin" : "Pilih teks lalu salin manual";
        };
        try {
          navigator.clipboard.writeText(teks).then(
            function () {
              done(true);
            },
            function () {
              done(false);
            },
          );
        } catch (e) {
          done(false);
        }
      });
      status.appendChild(p);
      status.appendChild(pre);
      status.appendChild(btn);
      status.hidden = false;
    });
  }
})();
