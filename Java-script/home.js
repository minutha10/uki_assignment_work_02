(function () {
    "use strict";

    var storageKey = "citra-co-bag";

    function readBag() {
        var storedBag = localStorage.getItem(storageKey);

        if (storedBag === null) {
            return [];
        }

        var bag;
        try {
            bag = JSON.parse(storedBag);
        } catch (error) {
            console.error("Could not read the saved Citra & Co. bag.", error);
            throw error;
        }

        if (!Array.isArray(bag)) {
            throw new TypeError("Saved Citra & Co. bag data must be an array.");
        }

        bag.forEach(function (item) {
            if (
                !item ||
                typeof item.id !== "string" ||
                typeof item.name !== "string" ||
                !Number.isFinite(item.price) ||
                !Number.isInteger(item.quantity) ||
                item.quantity < 1
            ) {
                throw new TypeError("Saved Citra & Co. bag contains an invalid item.");
            }
        });

        return bag;
    }

    function renderBagCount() {
        var bag = readBag();
        var itemCount = bag.reduce(function (total, item) {
            return total + item.quantity;
        }, 0);

        document.querySelectorAll("[data-bag-count]").forEach(function (count) {
            count.textContent = String(itemCount);
        });

        document.querySelectorAll(".bag-link").forEach(function (link) {
            var itemLabel = itemCount === 1 ? "item" : "items";
            link.setAttribute("aria-label", "Shopping bag, " + itemCount + " " + itemLabel);
        });
    }

    document.addEventListener("click", function (event) {
        if (!(event.target instanceof Element)) {
            return;
        }

        var button = event.target.closest("[data-bag-add]");
        if (!button) {
            return;
        }

        var id = button.dataset.bagId;
        var name = button.dataset.bagName;
        var price = Number(button.dataset.bagPrice);

        if (!id || !name || !Number.isFinite(price) || price < 0) {
            throw new TypeError("Bag buttons must provide a valid id, name, and price.");
        }

        var bag = readBag();
        var item = bag.find(function (entry) {
            return entry.id === id;
        });

        if (item) {
            item.quantity += 1;
        } else {
            item = { id: id, name: name, price: price, quantity: 1 };
            bag.push(item);
        }

        localStorage.setItem(storageKey, JSON.stringify(bag));
        renderBagCount();
        window.dispatchEvent(new CustomEvent("citra:bag-updated", {
            detail: { item: item }
        }));
    });

    window.addEventListener("storage", function (event) {
        if (event.key === storageKey || event.key === null) {
            renderBagCount();
        }
    });

    renderBagCount();
}());
