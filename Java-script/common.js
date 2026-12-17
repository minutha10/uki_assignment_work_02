(function () {
    "use strict";

    var BAG_KEY = "citra-co-bag";
    var WISH_KEY = "citra-co-wishlist";

    function read(key, fallback) {
        try {
            var value = localStorage.getItem(key);
            return value ? JSON.parse(value) : fallback;
        } catch (error) {
            console.error("Could not read " + key, error);
            return fallback;
        }
    }

    function write(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    }

    function getBag() {
        var bag = read(BAG_KEY, []);
        return Array.isArray(bag) ? bag : [];
    }

    function saveBag(bag) {
        write(BAG_KEY, bag);
        renderBag();
        window.dispatchEvent(new CustomEvent("citra:bag-updated"));
    }

    function currency(value) {
        return "$" + Number(value).toFixed(0);
    }

    function buildShell() {
        var drawer = document.createElement("div");
        drawer.id = "bag-drawer";
        drawer.innerHTML =
            '<div class="bag-backdrop" data-bag-close></div>' +
            '<aside class="bag-panel" role="dialog" aria-modal="true" aria-label="Shopping bag">' +
            '<div class="bag-panel-head"><h2>YOUR BAG (<span data-drawer-count>0</span>)</h2><button type="button" data-bag-close aria-label="Close bag">&times;</button></div>' +
            '<div class="bag-progress"><p><span>Your order ships free.</span></p><div><span data-shipping-progress></span></div></div>' +
            '<div class="bag-items" data-bag-items></div>' +
            '<div class="bag-footer"><div class="bag-subtotal"><span>SUBTOTAL</span><strong data-bag-subtotal>$0</strong></div>' +
            '<button type="button" class="bag-checkout" data-bag-checkout>CHECKOUT</button>' +
            '<button type="button" class="bag-continue" data-bag-close>CONTINUE SHOPPING</button></div>' +
            '</aside>';
        document.body.appendChild(drawer);

        var toast = document.createElement("div");
        toast.className = "toast-region";
        toast.setAttribute("aria-live", "polite");
        document.body.appendChild(toast);

        if (!document.body.classList.contains("shop-page")) {
            var top = document.createElement("button");
            top.type = "button";
            top.className = "back-to-top";
            top.textContent = "↑";
            top.setAttribute("aria-label", "Back to top");
            document.body.appendChild(top);
        }

        var menuButton = document.createElement("button");
        menuButton.type = "button";
        menuButton.className = "mobile-menu-button";
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Open menu");
        menuButton.innerHTML = "☰";

        var headerActions = document.querySelector(".header-actions");
        if (headerActions) {
            headerActions.prepend(menuButton);
        }
    }

    function toast(message) {
        var region = document.querySelector(".toast-region");
        if (!region) return;
        var item = document.createElement("div");
        item.className = "toast-message";
        item.textContent = message;
        region.appendChild(item);
        window.setTimeout(function () {
            item.remove();
        }, 2600);
    }

    function renderBag() {
        var bag = getBag();
        var count = bag.reduce(function (sum, item) { return sum + item.quantity; }, 0);
        var subtotal = bag.reduce(function (sum, item) { return sum + item.price * item.quantity; }, 0);

        document.querySelectorAll("[data-bag-count]").forEach(function (node) {
            node.textContent = String(count);
        });
        document.querySelectorAll(".bag-link").forEach(function (link) {
            link.setAttribute("aria-label", "Shopping bag, " + count + " items");
        });

        var drawerCount = document.querySelector("[data-drawer-count]");
        var subtotalNode = document.querySelector("[data-bag-subtotal]");
        var progress = document.querySelector("[data-shipping-progress]");
        var items = document.querySelector("[data-bag-items]");
        if (drawerCount) drawerCount.textContent = String(count);
        if (subtotalNode) subtotalNode.textContent = currency(subtotal);
        if (progress) progress.style.width = Math.min(subtotal / 80 * 100, 100) + "%";

        var progressText = document.querySelector(".bag-progress p");
        if (progressText) {
            progressText.innerHTML = subtotal >= 80
                ? "<span>Free shipping unlocked.</span>"
                : "<span>" + currency(80 - subtotal) + " away from free shipping.</span>";
        }

        if (!items) return;
        if (!bag.length) {
            items.innerHTML = '<div class="bag-empty"><span>0</span><p>Your bag is empty.</p></div>';
            return;
        }

        items.innerHTML = bag.map(function (item) {
            return '<article class="bag-item" data-bag-item="' + item.id + '">' +
                '<div class="bag-item-image"><span></span></div>' +
                '<div class="bag-item-info"><h3>' + item.name + '</h3><p>' + currency(item.price) + '</p>' +
                '<div class="bag-item-controls"><button type="button" data-bag-minus="' + item.id + '" aria-label="Decrease ' + item.name + '">−</button>' +
                '<span>' + item.quantity + '</span><button type="button" data-bag-plus="' + item.id + '" aria-label="Increase ' + item.name + '">+</button></div></div>' +
                '<button type="button" class="bag-remove" data-bag-remove="' + item.id + '" aria-label="Remove ' + item.name + '">&times;</button></article>';
        }).join("");
    }

    function openBag() {
        var drawer = document.querySelector("#bag-drawer");
        if (drawer) drawer.classList.add("open");
    }

    function closeBag() {
        var drawer = document.querySelector("#bag-drawer");
        if (drawer) drawer.classList.remove("open");
    }

    window.CitraBag = {
        get: getBag,
        add: function (product, quantity) {
            var bag = getBag();
            var amount = quantity || 1;
            var item = bag.find(function (entry) { return entry.id === product.id; });
            if (item) item.quantity += amount;
            else bag.push({
                id: product.id,
                name: product.name,
                price: product.price,
                quantity: amount
            });
            saveBag(bag);
            toast(product.name + " added to your bag.");
        },
        open: openBag,
        close: closeBag,
        getWishlist: function () { return read(WISH_KEY, []); },
        toggleWishlist: function (id) {
            var wishlist = read(WISH_KEY, []);
            var index = wishlist.indexOf(id);
            if (index >= 0) wishlist.splice(index, 1);
            else wishlist.push(id);
            write(WISH_KEY, wishlist);
            window.dispatchEvent(new CustomEvent("citra:wishlist-updated", { detail: { id: id, active: index < 0 } }));
            toast(index >= 0 ? "Removed from wishlist." : "Added to wishlist.");
            return index < 0;
        }
    };

    document.addEventListener("DOMContentLoaded", function () {
        buildShell();
        renderBag();

        document.addEventListener("click", function (event) {
            if (!(event.target instanceof Element)) return;
            var bagLink = event.target.closest(".bag-link");
            if (bagLink) {
                event.preventDefault();
                openBag();
            }
            if (event.target.closest("[data-bag-close]")) closeBag();

            var addButton = event.target.closest("[data-bag-add]");
            if (addButton) {
                window.CitraBag.add({
                    id: addButton.dataset.bagId,
                    name: addButton.dataset.bagName,
                    price: Number(addButton.dataset.bagPrice)
                });
            }

            var plus = event.target.closest("[data-bag-plus]");
            var minus = event.target.closest("[data-bag-minus]");
            var remove = event.target.closest("[data-bag-remove]");
            var bag = getBag();
            if (plus || minus || remove) {
                var id = plus ? plus.dataset.bagPlus : minus ? minus.dataset.bagMinus : remove.dataset.bagRemove;
                var entry = bag.find(function (item) { return item.id === id; });
                if (entry) {
                    if (plus) entry.quantity += 1;
                    if (minus) entry.quantity -= 1;
                    if (remove || entry.quantity < 1) bag = bag.filter(function (item) { return item.id !== id; });
                    saveBag(bag);
                    toast(remove ? "Item removed." : "Bag updated.");
                }
            }

            var checkout = event.target.closest("[data-bag-checkout]");
            if (checkout) {
                if (!bag.length) {
                    toast("Your bag is empty.");
                    return;
                }
                var order = "CT-" + String(Date.now()).slice(-6);
                write(BAG_KEY, []);
                renderBag();
                toast("Order " + order + " placed.");
                closeBag();
            }

            var menuButton = event.target.closest(".mobile-menu-button");
            if (menuButton) {
                var nav = document.querySelector(".primary-navigation");
                var open = nav.classList.toggle("mobile-open");
                menuButton.textContent = open ? "×" : "☰";
                menuButton.setAttribute("aria-expanded", String(open));
            }

            var top = event.target.closest(".back-to-top");
            if (top) window.scrollTo({ top: 0, behavior: "smooth" });
        });

        window.addEventListener("keydown", function (event) {
            if (event.key === "Escape") closeBag();
        });

        window.addEventListener("storage", function (event) {
            if (event.key === BAG_KEY || event.key === null) renderBag();
        });

        window.addEventListener("scroll", function () {
            var top = document.querySelector(".back-to-top");
            if (top) top.classList.toggle("visible", window.scrollY > 500);
        });
    });
}());
