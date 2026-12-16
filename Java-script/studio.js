(function () {
    "use strict";

    var form = document.querySelector("#visit-request");
    var status = document.querySelector("#visit-request-status");

    if (!form || !status) {
        throw new Error("The studio visit form or status region is missing.");
    }

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        if (!form.reportValidity()) {
            return;
        }

        var formData = new FormData(form);
        var name = String(formData.get("name")).trim();
        var email = String(formData.get("email")).trim();
        var date = String(formData.get("date"));
        var subject = encodeURIComponent("Studio visit request");
        var body = encodeURIComponent(
            "Hello Citra & Co.,\n\n" +
            "I would like to request a studio visit.\n\n" +
            "Name: " + name + "\n" +
            "Email: " + email + "\n" +
            "Preferred date: " + date
        );
        var link = document.createElement("a");

        link.href = "mailto:hello@citraandco.com?subject=" + subject + "&body=" + body;
        link.className = "text-[#ff7821] underline";
        link.textContent = "Open your email app to send the visit request.";
        status.replaceChildren(link);
    });
}());
