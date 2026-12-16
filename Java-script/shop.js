(function () {
    "use strict";

    var status = document.querySelector("[data-shop-status]");
    if (!status) {
        throw new Error("The shop status region is missing.");
    }

    window.addEventListener("citra:bag-updated", function (event) {
        var item = event.detail && event.detail.item;
        if (!item || typeof item.name !== "string") {
            throw new TypeError("The bag update event did not include a valid item.");
        }

        status.textContent = item.name + " added to your bag.";
    });
}());
