(function () {
    "use strict";

    document.addEventListener("DOMContentLoaded", function () {
        var bookingKey = "citra-co-bookings";
        var form = document.querySelector("#booking-form");
        var experience = document.querySelector("#booking-experience");
        var guests = document.querySelector("#booking-guests");
        var dateInput = document.querySelector("#booking-date");
        var timeInput = document.querySelector("#booking-time");
        var message = document.querySelector("#booking-message");
        var total = document.querySelector("[data-booking-total]");

        function readBookings() {
            try { return JSON.parse(localStorage.getItem(bookingKey) || "[]"); } catch (error) { return []; }
        }
        function saveBookings(bookings) { localStorage.setItem(bookingKey, JSON.stringify(bookings)); renderBookings(); }

        var now = new Date();
        var today = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
        dateInput.min = today;

        var hours = document.querySelector(".opening-hours");
        var note = document.querySelector("[data-hours-note]");
        var statusBadge = document.querySelector("[data-hours-status]");
        var day = now.getDay();
        var openDay = day === 0 || day >= 4;
        var hour = now.getHours();
        var statusText = "CLOSED";
        hours.querySelectorAll(".opening-hours-day").forEach(function (row) {
            var dt = row.querySelector("dt");
            var dtDay = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"].indexOf(dt.textContent);
            if (dtDay === day) row.classList.add("today");
        });
        if (openDay && hour >= 10 && hour < 18) {
            statusText = hour >= 17 ? "CLOSING SOON" : "OPEN NOW";
            statusBadge.classList.remove("closed-badge");
            statusBadge.classList.add("open-badge");
            statusBadge.querySelector("[data-hours-status-text]").textContent = statusText;
            note.textContent = "Closes at 6pm";
        } else {
            var next = (day + 1) % 7;
            while (next === 1 || next === 2 || next === 3) next = (next + 1) % 7;
            var names = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
            statusBadge.classList.remove("open-badge");
            statusBadge.classList.add("closed-badge");
            statusBadge.querySelector("[data-hours-status-text]").textContent = statusText;
            note.textContent = "Opens " + names[next] + " at 10am";
        }

        function updateTimeOptions() {
            Array.from(timeInput.options).slice(1).forEach(function (option) {
                if (dateInput.value === today) {
                    var [clock, period] = option.value.split(" ");
                    var parts = clock.split(":").map(Number);
                    var timeHour = parts[0] % 12 + (period === "PM" ? 12 : 0);
                    option.disabled = timeHour <= now.getHours();
                } else {
                    option.disabled = false;
                }
            });
        }
        dateInput.addEventListener("change", updateTimeOptions);

        document.querySelectorAll(".experience-card").forEach(function (card) {
            card.addEventListener("click", function () {
                document.querySelectorAll(".experience-card").forEach(function (item) { item.classList.remove("selected"); });
                card.classList.add("selected");
                experience.value = card.dataset.experience;
                guests.value = card.dataset.guests;
                updateTotal();
                document.querySelector("#booking").scrollIntoView({ behavior: "smooth", block: "start" });
            });
        });

        function updateTotal() {
            var price = 0;
            var selected = experience.options[experience.selectedIndex];
            if (selected && selected.value === "Pottery for Two") price = 90;
            if (selected && selected.value === "Styling Session") price = 35;
            if (selected && selected.value === "Studio Visit") price = 0;
            total.textContent = "$" + price;
        }
        experience.addEventListener("change", function () {
            if (experience.value === "Pottery for Two") guests.value = "2";
            updateTotal();
        });
        guests.addEventListener("input", updateTotal);

        message.addEventListener("input", function () {
            document.querySelector("[data-message-count]").textContent = String(message.value.length);
        });

        function setError(name, text) {
            var node = document.querySelector('[data-error="' + name + '"]');
            var input = form.elements[name];
            if (node) node.textContent = text;
            if (input) input.classList.toggle("input-error", !!text);
        }

        function validate() {
            var valid = true;
            var name = form.elements.name.value.trim();
            var email = form.elements.email.value.trim();
            var phone = form.elements.phone.value.trim();
            var guestCount = Number(form.elements.guests.value);
            var date = form.elements.date.value;
            var selectedDate = date ? new Date(date + "T12:00:00") : null;
            var bookings = readBookings();

            setError("name", /^[A-Za-z][A-Za-z .'-]{1,}$/.test(name) ? "" : "Name must contain letters and 2+ characters.");
            setError("email", /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "" : "Enter a valid email address.");
            setError("phone", !phone || /^\d{9,15}$/.test(phone.replace(/\s/g, "")) ? "" : "Phone must contain 9–15 digits.");
            setError("experience", experience.value ? "" : "Please choose an experience.");
            var guestError = guestCount >= 1 && guestCount <= 6 ? "" : "Guests must be between 1 and 6.";
            if (experience.value === "Pottery for Two" && guestCount !== 2) guestError = "Pottery sessions are exactly 2 guests.";
            setError("guests", guestError);

            var dateError = "";
            if (!date) dateError = "Please choose a date.";
            else if (selectedDate < new Date(today + "T00:00:00")) dateError = "Date cannot be in the past.";
            else if (selectedDate.getDay() === 1 || selectedDate.getDay() === 2 || selectedDate.getDay() === 3) dateError = "We are closed Monday to Wednesday.";
            else if (bookings.some(function (booking) { return booking.date === date; })) dateError = "There is already a booking on this day.";
            setError("date", dateError);
            setError("time", timeInput.value ? "" : "Please choose a time.");

            ["name","email","phone","experience","guests","date","time"].forEach(function (field) {
                if (document.querySelector('[data-error="' + field + '"]').textContent) valid = false;
            });
            return valid;
        }

        form.addEventListener("submit", function (event) {
            event.preventDefault();
            if (!validate()) return;
            var booking = {
                id: Date.now(),
                name: form.elements.name.value.trim(),
                email: form.elements.email.value.trim(),
                phone: form.elements.phone.value.trim(),
                experience: experience.value,
                guests: Number(guests.value),
                date: dateInput.value,
                time: timeInput.value,
                message: message.value,
                price: experience.value === "Pottery for Two" ? 90 : experience.value === "Styling Session" ? 35 : 0
            };
            var bookings = readBookings();
            bookings.push(booking);
            saveBookings(bookings);
            form.reset();
            guests.value = "1";
            total.textContent = "$0";
            document.querySelector("[data-message-count]").textContent = "0";
            document.querySelectorAll(".experience-card").forEach(function (card) { card.classList.remove("selected"); });
            document.querySelectorAll("[data-error]").forEach(function (error) { error.textContent = ""; });
        });

        function renderBookings() {
            var list = readBookings().sort(function (a, b) { return a.date.localeCompare(b.date); });
            document.querySelector("[data-booking-count]").textContent = String(list.length);
            var container = document.querySelector("[data-bookings-list]");
            if (!list.length) {
                container.innerHTML = '<div class="no-bookings"><p>No bookings yet.<br><small>Pick an experience to get started.</small></p></div>';
                return;
            }
            container.innerHTML = list.map(function (booking) {
                var date = new Date(booking.date + "T12:00:00");
                var dateText = date.toLocaleDateString("en-US", { weekday:"short", day:"numeric", month:"short", year:"numeric" }).toUpperCase();
                return '<article class="booking-card"><div><b>' + booking.experience.toUpperCase() + '</b><p>' + dateText + '</p><small>' + booking.time + " · " + booking.guests + " guest" + (booking.guests === 1 ? "" : "s") + '</small></div><span>$' + booking.price + '</span><button type="button" data-cancel="' + booking.id + '">CANCEL BOOKING</button></article>';
            }).join("");
        }
        document.querySelector("[data-bookings-list]").addEventListener("click", function (event) {
            var button = event.target.closest("[data-cancel]");
            if (!button) return;
            var id = Number(button.dataset.cancel);
            saveBookings(readBookings().filter(function (booking) { return booking.id !== id; }));
        });

        document.querySelectorAll(".faq-list article > button").forEach(function (button) {
            button.addEventListener("click", function () {
                var article = button.closest("article");
                var wasOpen = article.classList.contains("open");
                document.querySelectorAll(".faq-list article").forEach(function (item) { item.classList.remove("open"); item.querySelector("i").textContent = "+"; });
                if (!wasOpen) { article.classList.add("open"); article.querySelector("i").textContent = "×"; }
            });
        });
        var faqAll = false;
        var faqToggle = document.querySelector("[data-faq-toggle]");
        faqToggle.addEventListener("click", function () {
            faqAll = !faqAll;
            document.querySelectorAll(".faq-list article").forEach(function (article) {
                article.classList.toggle("open", faqAll);
                article.querySelector("i").textContent = faqAll ? "×" : "+";
            });
            faqToggle.textContent = faqAll ? "CLOSE ALL" : "OPEN ALL";
        });

        updateTimeOptions();
        renderBookings();
        updateTotal();
    });
}());
