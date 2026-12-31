
      var SHEET_ID = "1Icy0A_OnpMQ5SUVISbCXF4c8yeWXgTUUJ60J3qpHHoQ";
      var TABS = ["Resources"];
      var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

      function setTheme(theme) {
        var mode = theme === "light" ? "light" : "dark";
        document.documentElement.dataset.theme = mode;
        try { localStorage.setItem("theme69g", mode); } catch (e) {}
        var themeColor = document.querySelector('meta[name="theme-color"]');
        if (themeColor) themeColor.content = mode === "light" ? "#f7f6f2" : "#060a14";
        document.querySelectorAll("[data-theme-choice]").forEach(function (choice) {
          choice.setAttribute("aria-pressed", String(choice.dataset.themeChoice === mode));
        });
      }

      function esc(s) {
        return String(s == null ? "" : s)
          .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
      }

      // gviz returns dates either as "2026-11-29" text or Date(2026,10,29) objects.
      function cellVal(cell) {
        if (!cell) return "";
        if (cell.f != null && cell.f !== "") return String(cell.f);
        var v = cell.v;
        if (v == null) return "";
        if (typeof v === "string" && /^Date\(/.test(v)) {
          var m = v.match(/Date\((\d+),(\d+),(\d+)/);
          if (m) return m[1] + "-" + String(+m[2] + 1).padStart(2, "0") + "-" + String(m[3]).padStart(2, "0");
        }
        return String(v);
      }

      function fetchTab(tab) {
        var url = "https://docs.google.com/spreadsheets/d/" + SHEET_ID +
          "/gviz/tq?tqx=out:json&headers=1&sheet=" + encodeURIComponent(tab) +
          "&_=" + Date.now();
        return fetch(url).then(function (r) {
          if (!r.ok) throw new Error("HTTP " + r.status);
          return r.text();
        }).then(function (text) {
          var start = text.indexOf("{");
          var end = text.lastIndexOf("}");
          if (start < 0 || end < 0) throw new Error("Bad response");
          var json = JSON.parse(text.slice(start, end + 1));
          var table = json.table || {};
          var labels = (table.cols || []).map(function (c) { return (c.label || "").trim(); });
          var rows = (table.rows || []).map(function (row) {
            var obj = {};
            labels.forEach(function (label, i) {
              obj[label] = cellVal(row.c ? row.c[i] : null).trim();
            });
            return obj;
          });
          return rows.filter(function (row) {
            return Object.keys(row).some(function (k) { return row[k] !== ""; });
          });
        });
      }

      function fmtDate(d) {
        if (!d) return "";
        return d.getDate() + " " + MONTHS[d.getMonth()] + " " + d.getFullYear();
      }

      var state = { Resources: null };

      function renderResources() {
        var body = document.getElementById("resourceBody");
        var rows = state.Resources;
        if (!rows) { body.innerHTML = errorBox("Resources"); return; }
        document.getElementById("resourceCount").textContent = rows.length + (rows.length === 1 ? " item" : " items");
        if (!rows.length) { body.innerHTML = emptyBox("No resources yet. Add rows to the Resources tab of the Sheet."); return; }
        body.innerHTML = '<div class="res-grid">' + rows.map(function (r) {
          var link = r.Link && /^https?:\/\//i.test(r.Link) ? r.Link : "";
          return '<article class="res"><div class="tags">' +
            (r.Course ? '<span class="tag">' + esc(r.Course) + '</span>' : "") +
            (r.Type ? '<span class="tag neutral">' + esc(r.Type) + '</span>' : "") + '</div>' +
            '<h3>' + esc(r.Title) + '</h3>' + (r.Note ? '<p>' + esc(r.Note) + '</p>' : "") +
            (link ? '<a class="open-btn" href="' + esc(link) + '" target="_blank" rel="noopener">Open ↗</a>' : "") + '</article>';
        }).join("") + "</div>";
      }

      function emptyBox(msg) { return '<div class="state">' + esc(msg) + "</div>"; }
      function errorBox(tab) {
        return '<div class="state">Could not load the <b>' + esc(tab) + '</b> tab from the Sheet. Check your connection, or that the Sheet is still shared as “Anyone with the link can view”.' +
          '<br><button class="retry" type="button" onclick="loadAll()">Try again</button></div>';
      }

      var loading = false;
      var lastOkTime = null;

      function loadAll() {
        if (loading) return;
        loading = true;
        var btn = document.getElementById("refreshBtn");
        btn.classList.add("loading");
        document.getElementById("updatedLabel").textContent = "Refreshing from the Sheet…";
        var failed = [];
        var jobs = TABS.map(function (tab) {
          return fetchTab(tab).then(function (rows) {
            state[tab] = rows;
          }).catch(function () {
            failed.push(tab);
            // Keep the last good data on screen; only a tab that has
            // never loaded successfully stays in its error state.
            if (!Array.isArray(state[tab])) state[tab] = null;
          });
        });
        Promise.all(jobs).then(function () {
          loading = false;
          btn.classList.remove("loading");
          var now = new Date();
          var hh = String(now.getHours()).padStart(2, "0"), mm = String(now.getMinutes()).padStart(2, "0");
          var label = document.getElementById("updatedLabel");
          if (!failed.length) {
            lastOkTime = hh + ":" + mm;
            label.textContent = "Data from the Sheet · updated " + lastOkTime + " · auto-refreshes every 5 min";
          } else if (lastOkTime) {
            label.textContent = "Refresh failed for " + failed.join(", ") + " — showing last good data from " + lastOkTime;
          } else {
            label.textContent = "Could not reach the Sheet (" + failed.join(", ") + ") · " + hh + ":" + mm;
          }
          renderResources();
        });
      }

      (function init() {
        var savedTheme = "dark";
        try {
          savedTheme = localStorage.getItem("theme69g") || savedTheme;
        } catch (e) {}
        setTheme(savedTheme);
        var now = new Date();
        var dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
        var todayLabel = document.getElementById("todayLabel");
        if (todayLabel) todayLabel.textContent = dayNames[now.getDay()] + ", " + fmtDate(now);
        document.getElementById("menuToggle").addEventListener("click", function () {
          var menu = document.getElementById("menuPanel");
          menu.hidden = !menu.hidden;
          this.setAttribute("aria-expanded", String(!menu.hidden));
        });
        document.addEventListener("click", function (event) {
          if (!event.target.closest("#menuPanel, #menuToggle")) {
            var menu = document.getElementById("menuPanel");
            menu.hidden = true;
            document.getElementById("menuToggle").setAttribute("aria-expanded", "false");
          }
        });
        document.addEventListener("keydown", function (event) {
          if (event.key === "Escape") {
            document.getElementById("menuPanel").hidden = true;
            document.getElementById("menuToggle").setAttribute("aria-expanded", "false");
          }
        });
        document.querySelectorAll("[data-theme-choice]").forEach(function (choice) {
          choice.addEventListener("click", function () { setTheme(this.dataset.themeChoice); });
        });
        var refreshButton = document.getElementById("refreshBtn");
        if (refreshButton) {
          refreshButton.addEventListener("click", loadAll);
          loadAll();
          setInterval(loadAll, 5 * 60 * 1000);
        }
      })();

      (function () {
        var canvas = document.getElementById("net");
        var ctx = canvas.getContext("2d");
        var root = document.documentElement;
        var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
        var width = 0, height = 0, dpr = 1, points = [];
        var color = [110, 231, 183], mouseX = -9999, mouseY = -9999, tick = 0, raf = 0;

        function updateColor() {
          var match = /^#?([0-9a-f]{6})$/i.exec(getComputedStyle(root).getPropertyValue("--accent").trim());
          if (match) {
            var value = parseInt(match[1], 16);
            color = [value >> 16 & 255, value >> 8 & 255, value & 255];
          }
        }
        function resize() {
          dpr = Math.min(devicePixelRatio || 1, 2);
          width = canvas.width = Math.round(innerWidth * dpr);
          height = canvas.height = Math.round(innerHeight * dpr);
          var count = Math.round(Math.min(85, innerWidth * innerHeight / 15000));
          points = Array.from({ length: count }, function () {
            return {
              x: Math.random() * width, y: Math.random() * height,
              vx: (Math.random() - .5) * .35 * dpr, vy: (Math.random() - .5) * .35 * dpr,
              radius: (Math.random() * 1.3 + .7) * dpr
            };
          });
        }
        function draw() {
          ctx.clearRect(0, 0, width, height);
          if (++tick % 90 === 0) updateColor();
          var light = root.dataset.theme === "light";
          var link = 150 * dpr, repel = 130 * dpr;
          var dotAlpha = light ? .55 : .8, lineAlpha = light ? .22 : .32;
          var red = color[0], green = color[1], blue = color[2];
          points.forEach(function (point) {
            point.x += point.vx; point.y += point.vy;
            if (point.x < 0 || point.x > width) point.vx *= -1;
            if (point.y < 0 || point.y > height) point.vy *= -1;
            var dx = point.x - mouseX * dpr, dy = point.y - mouseY * dpr;
            var distance = Math.hypot(dx, dy);
            if (distance < repel && distance > 0) {
              point.x += dx / distance * (repel - distance) * .02;
              point.y += dy / distance * (repel - distance) * .02;
            }
          });
          ctx.lineWidth = dpr;
          for (var i = 0; i < points.length; i++) {
            var first = points[i];
            for (var j = i + 1; j < points.length; j++) {
              var second = points[j];
              var distance = Math.hypot(first.x - second.x, first.y - second.y);
              if (distance < link) {
                ctx.strokeStyle = "rgba(" + red + "," + green + "," + blue + "," + ((1 - distance / link) * lineAlpha) + ")";
                ctx.beginPath(); ctx.moveTo(first.x, first.y); ctx.lineTo(second.x, second.y); ctx.stroke();
              }
            }
            var mouseDistance = Math.hypot(first.x - mouseX * dpr, first.y - mouseY * dpr);
            if (mouseDistance < link * 1.2) {
              ctx.strokeStyle = "rgba(" + red + "," + green + "," + blue + "," + ((1 - mouseDistance / (link * 1.2)) * lineAlpha * 2) + ")";
              ctx.beginPath(); ctx.moveTo(first.x, first.y); ctx.lineTo(mouseX * dpr, mouseY * dpr); ctx.stroke();
            }
          }
          ctx.fillStyle = "rgba(" + red + "," + green + "," + blue + "," + dotAlpha + ")";
          points.forEach(function (point) {
            ctx.beginPath(); ctx.arc(point.x, point.y, point.radius, 0, 6.283); ctx.fill();
          });
        }
        function animate() { draw(); raf = requestAnimationFrame(animate); }

        resize();
        updateColor();
        if (reduce) draw(); else animate();
        var resizeTimer;
        addEventListener("resize", function () {
          clearTimeout(resizeTimer);
          resizeTimer = setTimeout(function () { resize(); if (reduce) draw(); }, 150);
        });
        addEventListener("pointermove", function (event) {
          mouseX = event.clientX; mouseY = event.clientY;
        }, { passive: true });
        document.addEventListener("pointerleave", function () { mouseX = mouseY = -9999; });
        document.addEventListener("visibilitychange", function () {
          if (reduce) return;
          if (document.hidden) cancelAnimationFrame(raf); else animate();
        });
      })();