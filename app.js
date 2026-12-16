(() => {
    // 1. Footer year
    const yearEl = document.getElementById("year");
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }

    // 2. Mobile navigation toggle (never blocks or rewrites link navigation)
    const burgerBtn = document.getElementById("burgerBtn");
    const navMenu = document.getElementById("navMenu");
    if (burgerBtn && navMenu) {
        burgerBtn.addEventListener("click", () => {
            navMenu.classList.toggle("open");
        });

        navMenu.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", () => {
                navMenu.classList.remove("open");
            });
        });
    }

    // 3. Home inquiry form handler
    const GENERAL_INQUIRY_API_URL = "https://script.google.com/macros/s/AKfycbyzLweGKeoovqCqjREocOO1hJW66SS3S4m5j2cmL_OB5Kmva-BYT6MsQNLP82axzpOt/exec";
    const inquiryForm = document.getElementById("inquiryForm");
    const inquiryStatus = document.getElementById("inquiryStatus") || document.getElementById("inquiryNotice");
    if (inquiryForm && inquiryStatus) {
        inquiryForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            const submitBtn = inquiryForm.querySelector('button[type="submit"]');
            const nameVal = (document.getElementById("buyerName")?.value || "").trim();
            const companyVal = (document.getElementById("buyerCompany")?.value || "").trim();
            const emailVal = (document.getElementById("buyerEmail")?.value || "").trim();
            const categoryVal = (document.getElementById("category")?.value || "").trim();
            const detailsVal = (document.getElementById("briefNotes")?.value || "").trim();

            const originalBtnText = submitBtn ? submitBtn.textContent : "Submit Inquiry";
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = "Sending...";
            }
            inquiryStatus.style.display = "none";
            inquiryStatus.textContent = "";

            try {
                await fetch(GENERAL_INQUIRY_API_URL, {
                    method: "POST",
                    mode: "no-cors",
                    headers: { "Content-Type": "text/plain;charset=utf-8" },
                    body: JSON.stringify({
                        formType: "general",
                        name: nameVal,
                        company: companyVal,
                        email: emailVal,
                        category: categoryVal,
                        details: detailsVal,
                        page: window.location.href
                    })
                });

                inquiryStatus.style.display = "block";
                inquiryStatus.textContent = `Thank you, ${nameVal || "Partner"}. Your sourcing brief has been sent to our team.`;
                inquiryForm.reset();
            } catch (err) {
                inquiryStatus.style.display = "block";
                inquiryStatus.textContent = "Unable to send your inquiry right now. Please try again.";
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = originalBtnText;
                }
            }
        });
    }

    // 4. Partner countries & interactive 3D globe (companies.html)
    const earthWrap = document.getElementById("earthCanvasWrap");
    const countryBar = document.getElementById("countryBar");
    const partnerRows = document.getElementById("partnerRows");
    const titleEl = document.getElementById("selectedCountryTitle") || document.getElementById("marketHeading");
    const summaryEl = document.getElementById("selectedCountrySummary");
    const coordsEl = document.getElementById("globeCoords");
    const snapshotEl = document.getElementById("marketSnapshot");

    if (earthWrap && countryBar && partnerRows) {
        const markets = [
            {
                id: "uk",
                name: "United Kingdom",
                lat: 51.5,
                lon: -0.12,
                summary: "Seasonal knitwear, loungewear, and woven core programs coordinated from sourcing through shipment.",
                partners: [
                    { name: "Northgate Apparel Co.", detail: "Heavyweight jersey & fleece essentials • London" },
                    { name: "Thames Retail Group", detail: "Seasonal knit tops & lounge sets • Manchester" }
                ]
            },
            {
                id: "germany",
                name: "Germany",
                lat: 52.52,
                lon: 13.4,
                summary: "Structured outerwear, organic cotton knits, and steady replenishment runs.",
                partners: [
                    { name: "Rhein Textilvertrieb", detail: "Organic cotton basics & sweatwear • Hamburg" },
                    { name: "Alpen Mode Sourcing", detail: "Woven shirts & transitional jackets • Munich" }
                ]
            },
            {
                id: "spain",
                name: "Spain",
                lat: 40.42,
                lon: -3.7,
                summary: "Fast-moving womenswear silhouettes, lightweight linens/blends, and capsule drops.",
                partners: [
                    { name: "Iberia Knit & Woven", detail: "Womenswear tops, dresses & jersey • Madrid" },
                    { name: "Levante Garment House", detail: "Capsule lounge & soft knits • Barcelona" }
                ]
            },
            {
                id: "usa",
                name: "United States",
                lat: 40.71,
                lon: -74.0,
                summary: "Core fleece programs, custom wash developments, and full-container export deliveries.",
                partners: [
                    { name: "Hudson Street Goods", detail: "Hoodies, joggers & garment-dyed tees • New York" },
                    { name: "Pacific Coast Outfitters", detail: "Active & casual knitwear • Los Angeles" }
                ]
            },
            {
                id: "uae",
                name: "United Arab Emirates",
                lat: 25.2,
                lon: 55.27,
                summary: "Regional wholesale collections, resort/modest silhouettes, and timely air/sea dispatch.",
                partners: [
                    { name: "Gulf Meridian Trading", detail: "Seasonal resort & woven lines • Dubai" }
                ]
            },
            {
                id: "japan",
                name: "Japan",
                lat: 35.68,
                lon: 139.69,
                summary: "Detail-focused fabric handfeel, tight measurement tolerances, and small-to-mid batch runs.",
                partners: [
                    { name: "Kanto Fabric & Form", detail: "Fine gauge knits & structured staples • Tokyo" }
                ]
            }
        ];

        const DEG2RAD = Math.PI / 180;
        const TILT_MIN = -0.9;
        const TILT_MAX = 0.9;

        function clampTilt(val) {
            return Math.max(TILT_MIN, Math.min(TILT_MAX, val));
        }

        function latLonToPoint(lat, lon, radius) {
            const phi = (90 - lat) * DEG2RAD;
            const theta = (lon + 180) * DEG2RAD;
            return {
                x: -radius * Math.sin(phi) * Math.cos(theta),
                y: radius * Math.cos(phi),
                z: radius * Math.sin(phi) * Math.sin(theta)
            };
        }

        function marketToAngles(market) {
            const phi = (90 - market.lat) * DEG2RAD;
            const theta = (market.lon + 180) * DEG2RAD;
            const x = -Math.sin(phi) * Math.cos(theta);
            const z = Math.sin(phi) * Math.sin(theta);

            const yawAngle = -Math.atan2(x, z);
            const tiltAngle = clampTilt(market.lat * DEG2RAD * 0.45);
            return { yaw: yawAngle, tilt: tiltAngle };
        }

        function shortestAngle(current, target) {
            const twoPi = Math.PI * 2;
            return current + ((((target - current) % twoPi) + twoPi + Math.PI) % twoPi) - Math.PI;
        }

        let starField = null;
        let yaw = marketToAngles(markets[0]).yaw;
        let tilt = -0.2;
        let goalYaw = null;
        let goalTilt = null;
        let autoSpin = true;

        const globeFrame = earthWrap.closest(".globe-frame") || earthWrap.parentElement;
        let popupEl = document.getElementById("globePopup");
        if (!popupEl && globeFrame) {
            popupEl = document.createElement("div");
            popupEl.className = "globe-popup";
            popupEl.id = "globePopup";
            globeFrame.appendChild(popupEl);
        }

        function showGlobePopup(market) {
            if (!popupEl) return;
            const listItems = market.partners
                .map((p) => `<li><strong>${p.name}</strong> — ${p.detail}</li>`)
                .join("");

            popupEl.innerHTML = `
                <div class="globe-popup-top">
                    <h4>${market.name}</h4>
                    <button type="button" class="globe-popup-close" id="closeGlobePopup" aria-label="Close popup">✕</button>
                </div>
                <p>${market.summary}</p>
                <ul>${listItems}</ul>
            `;
            popupEl.classList.add("open");

            const closeBtn = document.getElementById("closeGlobePopup");
            if (closeBtn) {
                closeBtn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    popupEl.classList.remove("open");
                });
            }
        }

        function focusMarket(market, openPopup = false, moveToMarket = true) {
            if (titleEl) titleEl.textContent = market.name;
            if (summaryEl) summaryEl.textContent = market.summary;
            if (coordsEl) coordsEl.textContent = `Active Region: ${market.name}`;

            countryBar.querySelectorAll(".country-btn").forEach((btn) => {
                btn.classList.toggle("active", btn.dataset.id === market.id);
            });

            partnerRows.innerHTML = market.partners
                .map(
                    (p) => `
                    <div class="partner-row">
                        <strong>${p.name}</strong>
                        <span>${p.detail}</span>
                    </div>`
                )
                .join("");

            if (snapshotEl && market.snapshot) {
                snapshotEl.innerHTML = `
                    <div class="snapshot-grid">
                        <div class="snapshot-item">
                            <span>Order Cadence</span>
                            <strong>${market.snapshot.cadence}</strong>
                        </div>
                        <div class="snapshot-item">
                            <span>Dispatch Mode</span>
                            <strong>${market.snapshot.dispatch}</strong>
                        </div>
                        <div class="snapshot-item">
                            <span>Key Focus</span>
                            <strong>${market.snapshot.focus}</strong>
                        </div>
                    </div>`;
            }

            if (moveToMarket) {
                const angles = marketToAngles(market);
                goalYaw = shortestAngle(yaw, angles.yaw);
                goalTilt = angles.tilt;
            }

            if (openPopup) {
                showGlobePopup(market);
            }
        }

        countryBar.innerHTML = "";
        markets.forEach((market, idx) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "country-btn" + (idx === 0 ? " active" : "");
            btn.dataset.id = market.id;
            btn.textContent = market.name;
            btn.addEventListener("click", () => focusMarket(market, false, true));
            countryBar.appendChild(btn);
        });

        focusMarket(markets[0], false, false);

        function drawWorldOnCanvas(ctx, width, height, geoJson) {
            const oceanGrad = ctx.createLinearGradient(0, 0, 0, height);
            oceanGrad.addColorStop(0, "#09182e");
            oceanGrad.addColorStop(0.5, "#102a4c");
            oceanGrad.addColorStop(1, "#071222");
            ctx.fillStyle = oceanGrad;
            ctx.fillRect(0, 0, width, height);

            const glow1 = ctx.createRadialGradient(width * 0.28, height * 0.35, 10, width * 0.28, height * 0.35, width * 0.35);
            glow1.addColorStop(0, "rgba(16, 185, 129, 0.08)");
            glow1.addColorStop(1, "rgba(16, 185, 129, 0)");
            ctx.fillStyle = glow1;
            ctx.fillRect(0, 0, width, height);

            const glow2 = ctx.createRadialGradient(width * 0.72, height * 0.45, 10, width * 0.72, height * 0.45, width * 0.32);
            glow2.addColorStop(0, "rgba(245, 158, 11, 0.07)");
            glow2.addColorStop(1, "rgba(245, 158, 11, 0)");
            ctx.fillStyle = glow2;
            ctx.fillRect(0, 0, width, height);

            ctx.strokeStyle = "rgba(148, 163, 184, 0.13)";
            ctx.lineWidth = 1;
            for (let lon = -180; lon <= 180; lon += 15) {
                const x = ((lon + 180) / 360) * width;
                ctx.beginPath();
                ctx.moveTo(x, 0);
                ctx.lineTo(x, height);
                ctx.stroke();
            }
            for (let lat = -75; lat <= 75; lat += 15) {
                const y = ((90 - lat) / 180) * height;
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(width, y);
                ctx.stroke();
            }

            const eqY = height * 0.5;
            ctx.strokeStyle = "rgba(245, 158, 11, 0.22)";
            ctx.beginPath();
            ctx.moveTo(0, eqY);
            ctx.lineTo(width, eqY);
            ctx.stroke();

            if (geoJson && Array.isArray(geoJson.features)) {
                const landGrad = ctx.createLinearGradient(0, 0, 0, height);
                landGrad.addColorStop(0, "#2b5e50");
                landGrad.addColorStop(1, "#1b3f37");

                ctx.fillStyle = landGrad;
                ctx.strokeStyle = "#68b09b";
                ctx.lineWidth = 1.25;

                const drawRing = (ring) => {
                    if (!ring.length) return;
                    ctx.beginPath();
                    ring.forEach(([lon, lat], i) => {
                        const x = ((lon + 180) / 360) * width;
                        const y = ((90 - lat) / 180) * height;
                        if (i === 0) ctx.moveTo(x, y);
                        else ctx.lineTo(x, y);
                    });
                    ctx.closePath();
                    ctx.fill();
                    ctx.stroke();
                };

                geoJson.features.forEach((feat) => {
                    if (!feat.geometry) return;
                    const { type, coordinates } = feat.geometry;
                    if (type === "Polygon") {
                        coordinates.forEach(drawRing);
                    } else if (type === "MultiPolygon") {
                        coordinates.forEach((poly) => poly.forEach(drawRing));
                    }
                });
            }
        }

        async function loadWorldGeoJson() {
            const url = "https://raw.githubusercontent.com/datasets/geo-countries/master/data/countries.geojson";
            try {
                const res = await fetch(url);
                if (!res.ok) return null;
                return await res.json();
            } catch {
                return null;
            }
        }

        function createStarfield(THREE, count = 1400) {
            const positions = new Float32Array(count * 3);
            const colors = new Float32Array(count * 3);
            const palette = [
                new THREE.Color("#ffffff"),
                new THREE.Color("#fde68a"),
                new THREE.Color("#93c5fd"),
                new THREE.Color("#a7f3d0")
            ];

            for (let i = 0; i < count; i++) {
                const r = 6 + Math.random() * 14;
                const theta = Math.random() * Math.PI * 2;
                const phi = Math.acos(2 * Math.random() - 1);

                positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
                positions[i * 3 + 1] = r * Math.cos(phi);
                positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

                const col = palette[i % palette.length];
                const brightness = 0.45 + Math.random() * 0.55;
                colors[i * 3] = col.r * brightness;
                colors[i * 3 + 1] = col.g * brightness;
                colors[i * 3 + 2] = col.b * brightness;
            }

            const geo = new THREE.BufferGeometry();
            geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
            geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

            const mat = new THREE.PointsMaterial({
                size: 0.055,
                vertexColors: true,
                transparent: true,
                opacity: 0.9
            });

            return new THREE.Points(geo, mat);
        }

        function initThreeGlobe(THREE) {
            const width = earthWrap.clientWidth || 600;
            const height = earthWrap.clientHeight || 430;

            earthWrap.style.background =
                "radial-gradient(circle at 22% 25%, rgba(99, 102, 241, 0.22), transparent 45%), " +
                "radial-gradient(circle at 78% 72%, rgba(16, 185, 129, 0.16), transparent 48%), " +
                "radial-gradient(circle at 50% 45%, #13223b 0%, #050914 82%)";

            const scene = new THREE.Scene();
            const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
            camera.position.z = 3.1;

            const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
            renderer.setSize(width, height);
            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
            earthWrap.innerHTML = "";
            earthWrap.appendChild(renderer.domElement);

            starField = createStarfield(THREE, 1500);
            scene.add(starField);

            const tiltGroup = new THREE.Group();
            const yawGroup = new THREE.Group();
            scene.add(tiltGroup);
            tiltGroup.add(yawGroup);

            const texCanvas = document.createElement("canvas");
            texCanvas.width = 2048;
            texCanvas.height = 1024;
            const texCtx = texCanvas.getContext("2d");

            drawWorldOnCanvas(texCtx, texCanvas.width, texCanvas.height, null);
            const texture = new THREE.CanvasTexture(texCanvas);
            texture.anisotropy = 8;

            const radius = 1.12;
            const geometry = new THREE.SphereGeometry(radius, 64, 64);
            const material = new THREE.MeshPhongMaterial({
                map: texture,
                shininess: 18,
                specular: new THREE.Color("#334155")
            });

            const globeMesh = new THREE.Mesh(geometry, material);
            yawGroup.add(globeMesh);

            const glowGeo = new THREE.SphereGeometry(radius * 1.035, 48, 48);
            const glowMat = new THREE.MeshBasicMaterial({
                color: 0x38bdf8,
                transparent: true,
                opacity: 0.08
            });
            yawGroup.add(new THREE.Mesh(glowGeo, glowMat));

            const pinMeshes = [];
            const pinGeo = new THREE.SphereGeometry(0.038, 16, 16);
            const pinMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });

            markets.forEach((market) => {
                const pt = latLonToPoint(market.lat, market.lon, radius + 0.008);
                const pin = new THREE.Mesh(pinGeo, pinMat);
                pin.position.set(pt.x, pt.y, pt.z);
                pin.userData.market = market;
                yawGroup.add(pin);
                pinMeshes.push(pin);
            });

            scene.add(new THREE.AmbientLight(0xffffff, 1.3));

            const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.0);
            keyLight.position.set(4, 3, 5);
            scene.add(keyLight);

            const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.45);
            rimLight.position.set(-4, -2, -3);
            scene.add(rimLight);

            loadWorldGeoJson().then((geoJson) => {
                if (geoJson) {
                    drawWorldOnCanvas(texCtx, texCanvas.width, texCanvas.height, geoJson);
                    texture.needsUpdate = true;
                }
            });

            const raycaster = new THREE.Raycaster();
            const pointer = new THREE.Vector2();

            let isDragging = false;
            let movedWhileDragging = false;
            let prevX = 0;
            let prevY = 0;

            function syncRotation() {
                tilt = clampTilt(tilt);
                tiltGroup.rotation.x = tilt;
                yawGroup.rotation.y = yaw;
            }

            syncRotation();

            renderer.domElement.addEventListener("pointerdown", (e) => {
                isDragging = true;
                movedWhileDragging = false;
                autoSpin = false;
                goalYaw = null;
                goalTilt = null;
                prevX = e.clientX;
                prevY = e.clientY;
            });

            window.addEventListener("pointerup", (e) => {
                const wasClick = isDragging && !movedWhileDragging;
                isDragging = false;
                autoSpin = true;

                if (!wasClick) return;

                const rect = renderer.domElement.getBoundingClientRect();
                pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
                pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

                raycaster.setFromCamera(pointer, camera);
                const hits = raycaster.intersectObjects(pinMeshes, false);
                if (hits.length > 0 && hits[0].object.userData.market) {
                    focusMarket(hits[0].object.userData.market, true, true);
                }
            });

            window.addEventListener("pointermove", (e) => {
                if (!isDragging) return;
                const dx = e.clientX - prevX;
                const dy = e.clientY - prevY;
                if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
                    movedWhileDragging = true;
                }
                prevX = e.clientX;
                prevY = e.clientY;

                yaw += dx * 0.007;
                tilt = clampTilt(tilt + dy * 0.007);
                syncRotation();
            });

            window.addEventListener("resize", () => {
                const w = earthWrap.clientWidth || 600;
                const h = earthWrap.clientHeight || 430;
                camera.aspect = w / h;
                camera.updateProjectionMatrix();
                renderer.setSize(w, h);
            });

            function animate() {
                requestAnimationFrame(animate);

                if (starField) {
                    starField.rotation.y += 0.0003;
                }

                if (!isDragging) {
                    if (goalYaw !== null && goalTilt !== null) {
                        yaw += (goalYaw - yaw) * 0.1;
                        tilt += (goalTilt - tilt) * 0.1;
                        if (Math.abs(goalYaw - yaw) < 0.005 && Math.abs(goalTilt - tilt) < 0.005) {
                            yaw = goalYaw;
                            tilt = goalTilt;
                            goalYaw = null;
                            goalTilt = null;
                        }
                        syncRotation();
                    } else if (autoSpin) {
                        yaw += 0.0022;
                        syncRotation();
                    }
                }

                renderer.render(scene, camera);
            }
            animate();
        }

        if (window.THREE) {
            initThreeGlobe(window.THREE);
        } else {
            const script = document.createElement("script");
            script.src = "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js";
            script.onload = () => initThreeGlobe(window.THREE);
            script.onerror = () => {
                earthWrap.innerHTML = `
                    <div style="height:100%;display:grid;place-items:center;padding:24px;text-align:center;color:#CBD5E1;">
                        <div>
                            <div class="kicker">Export Markets Active</div>
                            <p style="margin-top:6px;">Select any country pill on the right to inspect buyer categories and sourcing scope.</p>
                        </div>
                    </div>`;
            };
            document.head.appendChild(script);
        }
    }

    // 5. Ongoing Developments Feed (Google Sheet via Apps Script on developments.html)
    const DEVELOPMENTS_API_URL = "https://script.google.com/macros/s/AKfycbwKAwRbej417wqfmPrGCr-ZGy1A9bPXIj5QmY77DfQoqfmkuB83xd_UBdP2ruuYVHJT/exec";

    const devGrid = document.getElementById("devGrid");
    const devFilterBar = document.getElementById("devFilterBar");
    const devModal = document.getElementById("devModal");
    const devModalBackdrop = document.getElementById("devModalBackdrop");
    const devModalClose = document.getElementById("devModalClose");
    const devModalMedia = document.getElementById("devModalMedia");
    const devModalMeta = document.getElementById("devModalMeta");
    const devModalTitle = document.getElementById("devModalTitle");
    const devModalCaption = document.getElementById("devModalCaption");

    if (devGrid) {
        let developmentsFeed = [];
        let activeFilter = "all";

        function esc(str) {
            return String(str || "")
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;");
        }

        function stageSlug(rawStage) {
            const s = String(rawStage || "").trim().toLowerCase();
            if (s.includes("sampl")) return "sampling";
            if (s.includes("prod") || s.includes("line") || s.includes("sew")) return "production";
            if (s.includes("qc") || s.includes("qual") || s.includes("insp")) return "qc";
            return s || "sampling";
        }

        function stageLabel(stage) {
            const labels = {
                sampling: "Sampling",
                production: "Production",
                qc: "Quality Check"
            };
            return labels[stage] || stage;
        }

        function detectType(rawType, url) {
            const t = String(rawType || "").trim().toLowerCase();
            if (t === "video" || t === "videos" || t === "clip") return "video";
            if (t === "photo" || t === "photos" || t === "image") return "photo";
            return /\.(mp4|webm|mov|m4v)(\?|$)/i.test(String(url || "")) ? "video" : "photo";
        }

        function extractDriveId(url) {
            const u = String(url || "").trim();
            if (!u || u.indexOf("drive.google.com") === -1) return "";
            const match =
                u.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) ||
                u.match(/[?&]id=([a-zA-Z0-9_-]+)/) ||
                u.match(/\/d\/([a-zA-Z0-9_-]+)/);
            return match && match[1] ? match[1] : "";
        }

        function normalizeRow(raw, idx) {
            const rawUrl = String(raw.RawURL || raw.MediaURL || raw.Media || raw.Image || raw.Video || "").trim();
            const type = detectType(raw.Type, rawUrl);
            const stage = stageSlug(raw.Stage || raw.Category);
            const driveId = extractDriveId(rawUrl);

            const thumbUrl = String(
                raw.ThumbnailURL ||
                (driveId ? `https://drive.google.com/thumbnail?id=${driveId}&sz=w1000` : rawUrl)
            ).trim();

            const previewUrl = String(
                raw.PreviewURL ||
                (driveId ? `https://drive.google.com/file/d/${driveId}/preview` : rawUrl)
            ).trim();

            return {
                id: `dev-${idx}`,
                type,
                stage,
                date: String(raw.Date || "").trim(),
                title: String(raw.Title || "Floor Update").trim(),
                caption: String(raw.Caption || raw.Description || "").trim(),
                rawUrl,
                thumbUrl,
                previewUrl,
                driveId,
                alt: String(raw.Title || "Floor Update").trim()
            };
        }

        function openDevModal(item) {
            if (!devModal || !devModalMedia || !devModalTitle || !devModalCaption) return;

            const metaParts = [item.type === "video" ? "VIDEO" : "PHOTO", stageLabel(item.stage)];
            if (item.date) metaParts.push(item.date);

            if (devModalMeta) {
                devModalMeta.textContent = metaParts.join(" • ");
            }
            devModalTitle.textContent = item.title;
            devModalCaption.textContent = item.caption;

            const driveId = item.driveId || extractDriveId(item.rawUrl || item.previewUrl);

            if (item.type === "video") {
                const embedSrc = driveId
                    ? `https://drive.google.com/file/d/${driveId}/preview`
                    : item.previewUrl;

                if (driveId || embedSrc.includes("/preview")) {
                    devModalMedia.innerHTML = `<iframe src="${esc(embedSrc)}" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>`;
                } else {
                    devModalMedia.innerHTML = `<video src="${esc(embedSrc)}" controls autoplay playsinline></video>`;
                }
            } else {
                const imgSrc = driveId
                    ? `https://drive.google.com/thumbnail?id=${driveId}&sz=w1600`
                    : (item.thumbUrl || item.rawUrl);
                devModalMedia.innerHTML = imgSrc
                    ? `<img src="${esc(imgSrc)}" alt="${esc(item.alt || item.title)}" />`
                    : `<div class="dev-empty-state">No media preview available.</div>`;
            }

            devModal.classList.add("open");
            devModal.setAttribute("aria-hidden", "false");
        }

        function closeDevModal() {
            if (!devModal || !devModalMedia) return;
            const playingVideo = devModalMedia.querySelector("video");
            if (playingVideo) {
                playingVideo.pause();
            }
            devModalMedia.innerHTML = "";
            devModal.classList.remove("open");
            devModal.setAttribute("aria-hidden", "true");
        }

        function renderDevelopments() {
            const filtered = developmentsFeed.filter((item) => {
                if (activeFilter === "all") return true;
                return item.type === activeFilter || item.stage === activeFilter;
            });

            if (filtered.length === 0) {
                devGrid.innerHTML = `<div class="dev-empty-state">No floor updates match this filter yet.</div>`;
                return;
            }

            devGrid.innerHTML = "";
            filtered.forEach((item) => {
                const card = document.createElement("article");
                card.className = "dev-card";

                const isVideo = item.type === "video";
                const badgeText = isVideo ? "▶ VIDEO" : "PHOTO";
                const actionLabel = isVideo ? "Play full video →" : "Inspect full image →";
                const playOverlayHTML = isVideo
                    ? `<div class="dev-play-overlay"><div class="play-icon-circle">▶</div></div>`
                    : "";

                const thumbHTML = item.thumbUrl
                    ? `<img src="${esc(item.thumbUrl)}" alt="${esc(item.alt || item.title)}" loading="lazy" onerror="this.style.display='none';" />`
                    : "";

                card.innerHTML = `
                    <div class="dev-card-media">
                        ${thumbHTML}
                        ${playOverlayHTML}
                        <span class="dev-badge">${esc(badgeText)}</span>
                    </div>
                    <div class="dev-card-body">
                        <div class="dev-card-meta">
                            <span>${esc(stageLabel(item.stage))}</span>
                            <span>${esc(item.date)}</span>
                        </div>
                        <h3>${esc(item.title)}</h3>
                        <p>${esc(item.caption)}</p>
                        <div class="dev-action-link">${esc(actionLabel)}</div>
                    </div>
                `;

                card.addEventListener("click", () => openDevModal(item));
                devGrid.appendChild(card);
            });
        }

        async function fetchDevelopmentsFromSheet() {
            if (!DEVELOPMENTS_API_URL || DEVELOPMENTS_API_URL === "YOUR_DEVELOPMENTS_WEB_APP_URL_HERE") {
                devGrid.innerHTML = `<div class="dev-empty-state">Floor updates are being synced. Please check back shortly.</div>`;
                return;
            }

            try {
                const res = await fetch(DEVELOPMENTS_API_URL);
                const data = await res.json();
                const list = Array.isArray(data)
                    ? data
                    : (data && Array.isArray(data.developments))
                        ? data.developments
                        : (data && Array.isArray(data.products))
                            ? data.products
                            : null;

                if (!list) {
                    devGrid.innerHTML = `<div class="dev-empty-state">No floor updates available at the moment.</div>`;
                    return;
                }

                developmentsFeed = list.map(normalizeRow);
                renderDevelopments();
            } catch (err) {
                devGrid.innerHTML = `<div class="dev-empty-state">Unable to refresh floor updates right now. Please try again shortly.</div>`;
            }
        }

        if (devFilterBar) {
            devFilterBar.querySelectorAll(".filter-btn").forEach((btn) => {
                btn.addEventListener("click", () => {
                    activeFilter = btn.dataset.filter || "all";
                    devFilterBar.querySelectorAll(".filter-btn").forEach((b) => {
                        b.classList.toggle("active", b === btn);
                    });
                    renderDevelopments();
                });
            });
        }

        if (devModalBackdrop) devModalBackdrop.addEventListener("click", closeDevModal);
        if (devModalClose) devModalClose.addEventListener("click", closeDevModal);
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && devModal?.classList.contains("open")) {
                closeDevModal();
            }
        });

        fetchDevelopmentsFromSheet();
    }
})();