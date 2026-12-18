(function () {
    "use strict";

    document.addEventListener("DOMContentLoaded", function () {
        var hour = new Date().getHours();
        var greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
        var seasonLabel = document.querySelector(".season-label");
        if (seasonLabel) seasonLabel.textContent = greeting + " · Autumn edit 2026";

        var finishDots = document.querySelectorAll(".finish-dot");
        var finishCount = document.querySelector(".finish-count");
        var peachVases = document.querySelectorAll(".peach-vase, .amber-bud-vase");
        var finishes = ["Citrus glaze", "Peach clay", "Soft sage"];
        finishDots.forEach(function (dot, index) {
            dot.setAttribute("tabindex", "0");
            dot.setAttribute("role", "button");
            dot.addEventListener("click", function () {
                finishDots.forEach(function (item) { item.classList.remove("selected"); });
                dot.classList.add("selected");
                if (finishCount) finishCount.textContent = finishes[index];
                var colors = ["#f5c0a3", "#c88757", "#bac1a6"];
                peachVases.forEach(function (vase) { vase.style.background = colors[index]; });
            });
        });

        var testimonials = [
            ["The peach vase changed the whole mood of our living room.", "Amara L., Colombo"],
            ["Each piece feels thoughtful, warm and made to last.", "Nina P., Kandy"],
            ["The citrus set makes every morning feel unhurried.", "Theo M., Galle"]
        ];
        var quote = document.querySelector(".testimonial-quote");
        var testimonialIndex = 0;
        var timer;
        function showTestimonial(next) {
            testimonialIndex = (next + testimonials.length) % testimonials.length;
            if (!quote) return;
            var p = quote.querySelector("p");
            var cite = quote.querySelector("cite");
            if (p) p.textContent = testimonials[testimonialIndex][0];
            if (cite) cite.textContent = "— " + testimonials[testimonialIndex][1];
        }
        function startSlider() {
            timer = window.setInterval(function () { showTestimonial(testimonialIndex + 1); }, 5000);
        }
        document.querySelectorAll(".testimonial-controls button").forEach(function (control, position) {
            control.addEventListener("click", function () {
                showTestimonial(position === 0 ? testimonialIndex - 1 : testimonialIndex + 1);
                window.clearInterval(timer);
                startSlider();
            });
        });
        if (quote) {
            quote.addEventListener("mouseenter", function () { window.clearInterval(timer); });
            quote.addEventListener("mouseleave", startSlider);
            startSlider();
        }

        var counters = document.querySelectorAll(".community-stat strong");
        var counterStarted = false;
        function countUp(node) {
            var text = node.textContent;
            var suffix = text.includes("+") ? "+" : "";
            var usesThousands = text.toLowerCase().includes("k");
            var target = parseInt(text, 10);
            if (usesThousands) target *= 1000;
            var current = 0;
            var interval = window.setInterval(function () {
                current += Math.ceil(target / 40);
                if (current >= target) {
                    current = target;
                    window.clearInterval(interval);
                }
                var displayed = usesThousands ? Math.floor(current / 1000) + "k" : current;
                node.textContent = displayed + suffix;
            }, 30);
        }
        if ("IntersectionObserver" in window) {
            var counterObserver = new IntersectionObserver(function (entries) {
                if (entries.some(function (entry) { return entry.isIntersecting; }) && !counterStarted) {
                    counterStarted = true;
                    counters.forEach(countUp);
                }
            }, { threshold: 0.3 });
            counters.forEach(function (node) { counterObserver.observe(node); });
        }

        var oranges = [
            ["Valencia", "#f59a25"],
            ["Blood orange", "#dd6d3f"],
            ["Navel", "#ef8a20"]
        ];
        var orangeIndex = 0;
        document.querySelectorAll(".fresh-picks-arrow").forEach(function (arrow, position) {
            arrow.addEventListener("click", function () {
                orangeIndex = (orangeIndex + (position === 0 ? -1 : 1) + oranges.length) % oranges.length;
                var orange = document.querySelector(".fresh-orange");
                var heading = document.querySelector(".fresh-picks-panel h2");
                if (orange) orange.style.backgroundColor = oranges[orangeIndex][1];
                if (heading) heading.textContent = oranges[orangeIndex][0];
            });
        });

        var journalLink = document.querySelector(".journal-links a");
        var story = document.querySelector(".journal-story");
        if (journalLink && story) {
            var extra = document.createElement("div");
            extra.hidden = true;
            extra.innerHTML = "<p>Start with one well-chosen vessel.</p><p>Let warm fruit tones meet soft chalk and linen.</p>";
            story.appendChild(extra);
            journalLink.addEventListener("click", function (event) {
                event.preventDefault();
                extra.hidden = !extra.hidden;
                journalLink.textContent = extra.hidden ? "Read the journal" : "Show less";
            });
        }

        var vase = document.querySelector(".amber-bud-vase");
        var productLabel = document.querySelector(".studio-product-label");
        document.querySelectorAll(".vase-swatch").forEach(function (swatch, swatchIndex) {
            var colors = ["#dca674", "#c7874e", "#9fa58c", "#a7a39a", "#f0a77f"];
            swatch.addEventListener("click", function () {
                if (vase) vase.style.background = colors[swatchIndex];
                if (productLabel) productLabel.textContent = "Finish " + (swatchIndex + 1);
                document.querySelectorAll(".vase-swatch").forEach(function (item) {
                    item.setAttribute("aria-pressed", String(item === swatch));
                });
            });
        });
        if (vase) vase.style.background = "#dca674";

        var details = document.querySelector(".studio-details-button");
        if (details) details.addEventListener("click", function () {
            window.location.href = "shop.html?product=amber-bud-vase";
        });

        var visitButton = document.querySelector(".studio-visit-button");
        if (visitButton) visitButton.addEventListener("click", function () { window.location.href = "studio.html"; });

        var newsletter = document.querySelector(".newsletter-signup");
        if (newsletter) {
            var input = newsletter.querySelector("input");
            var status = document.createElement("p");
            status.className = "newsletter-status";
            newsletter.parentNode.appendChild(status);
            newsletter.addEventListener("submit", function (event) {
                event.preventDefault();
                var email = input.value.trim();
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                    status.textContent = "Please enter a valid email address.";
                    status.className = "newsletter-status error";
                    input.classList.add("shake");
                    window.setTimeout(function () { input.classList.remove("shake"); }, 500);
                    return;
                }
                var saved = JSON.parse(localStorage.getItem("citra-co-newsletters") || "[]");
                if (saved.includes(email.toLowerCase())) {
                    status.textContent = "You are already on the list.";
                    return;
                }
                saved.push(email.toLowerCase());
                localStorage.setItem("citra-co-newsletters", JSON.stringify(saved));
                status.textContent = "Welcome to the Citra Letter.";
                input.value = "";
            });
        }

        var footerYear = document.querySelector(".site-footer p");
        if (footerYear) footerYear.textContent = "© " + new Date().getFullYear() + " CITRA & CO. — HANDMADE WITH WARMTH";

        if ("IntersectionObserver" in window) {
            var fadeObserver = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) entry.target.classList.add("fade-in");
                });
            }, { threshold: 0.12 });
            document.querySelectorAll(".studio-promises, .ritual-showcase, .studio-product-feature").forEach(function (node) {
                fadeObserver.observe(node);
            });
        }
    });
}());
