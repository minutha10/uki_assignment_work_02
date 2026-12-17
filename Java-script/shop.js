(function () {
    "use strict";

    document.addEventListener("DOMContentLoaded", function () {
        var products = [
            { id:"amber-bud-vase", name:"Amber Bud Vase", category:"Vases", categoryKey:"vases", price:48, rating:4.9, badge:"Studio Pick", description:"Hand-glazed stoneware, perfect for a single stem or dried grass.", size:"22cm x 22cm", material:"Stoneware" },
            { id:"chalk-moon-vase", name:"Chalk Moon Vase", category:"Vases", categoryKey:"vases", price:64, rating:4.8, badge:"Bestseller", description:"A round, chalky white vessel with a matte mineral glaze.", size:"25cm x 20cm", material:"Stoneware" },
            { id:"peach-column-vase", name:"Peach Column Vase", category:"Vases", categoryKey:"vases", price:42, rating:4.6, badge:"", description:"Tall and slender in soft peach clay, lovely in pairs.", size:"30cm x 12cm", material:"Stoneware" },
            { id:"citrus-fruit-bowl", name:"Citrus Fruit Bowl", category:"Tableware", categoryKey:"tableware", price:56, rating:4.9, badge:"New", description:"A wide, deep bowl for citrus fruit or kitchen keepsakes.", size:"28cm x 11cm", material:"Glazed clay" },
            { id:"morning-cup", name:"Morning Cup", category:"Tableware", categoryKey:"tableware", price:18, rating:4.7, badge:"", description:"Holds a generous 300ml of coffee or tea.", size:"300ml", material:"Stoneware" },
            { id:"trinket-dish", name:"Trinket Dish", category:"Tableware", categoryKey:"tableware", price:14, rating:4.3, badge:"", description:"A small shallow dish for rings and keys.", size:"16cm x 16cm", material:"Stoneware" },
            { id:"golden-hour-candle", name:"Golden Hour Candle", category:"Candles", categoryKey:"candles", price:24, rating:4.8, badge:"Bestseller", description:"Soy wax pillar scented with neroli and warm amber.", size:"14cm", material:"Soy wax" },
            { id:"orange-peel-tin", name:"Orange Peel Tin", category:"Candles", categoryKey:"candles", price:16, rating:4.4, badge:"", description:"Freshly poured candle with dried orange peel.", size:"8cm", material:"Soy wax" },
            { id:"dried-pampas-bundle", name:"Dried Pampas Bundle", category:"Botanicals", categoryKey:"botanicals", price:22, rating:4.8, badge:"", description:"Naturally dried stems for lasting, textural warmth.", size:"45cm", material:"Dried botanicals" },
            { id:"olive-stem-bunch", name:"Olive Stem Bunch", category:"Botanicals", categoryKey:"botanicals", price:28, rating:4.7, badge:"New", description:"Preserved olive branches with silvery green leaves.", size:"40cm", material:"Preserved stems" },
            { id:"dried-citrus-garland", name:"Dried Citrus Garland", category:"Botanicals", categoryKey:"botanicals", price:19, rating:4.5, badge:"Save 15%", description:"Slow-dried orange slices strung on cotton twine.", size:"1.8m", material:"Citrus and cotton" },
            { id:"morning-set", name:"Morning Set", category:"Sets", categoryKey:"sets", price:96, rating:5.0, badge:"", description:"Two cups, a dish and candle for slow mornings.", size:"Four pieces", material:"Ceramic and wax" }
        ];

        var grid = document.querySelector("[data-product-grid]");
        var categoryRow = document.querySelector("[data-category-row]");
        var search = document.querySelector("#shop-search");
        var sort = document.querySelector("#shop-sort");
        var slider = document.querySelector("#max-price");
        var sliderOutput = document.querySelector("#max-price-output");
        var wishlistOnly = document.querySelector("#wishlist-only");
        var resultCount = document.querySelector("[data-result-count]");
        var currentCategory = "all";
        var quickProduct = null;
        var quickQuantity = 1;

        var productArtwork = {
            "amber-bud-vase": '<span class="art-stem art-stem--amber"></span><span class="art-leaf art-leaf--amber"></span><span class="art-vase art-vase--amber"></span>',
            "chalk-moon-vase": '<span class="art-stem art-stem--chalk-left"></span><span class="art-stem art-stem--chalk-middle"></span><span class="art-stem art-stem--chalk-right"></span><span class="art-leaf art-leaf--chalk-one"></span><span class="art-leaf art-leaf--chalk-two"></span><span class="art-leaf art-leaf--chalk-three"></span><span class="art-leaf art-leaf--chalk-four"></span><span class="art-vase art-vase--chalk"></span>',
            "peach-column-vase": '<span class="art-stem art-stem--pampas art-stem--peach-left"></span><span class="art-stem art-stem--pampas art-stem--peach-middle"></span><span class="art-stem art-stem--pampas art-stem--peach-right"></span><span class="art-vase art-vase--column"></span>',
            "citrus-fruit-bowl": '<span class="art-orange art-orange--bowl-one"></span><span class="art-orange art-orange--bowl-two"></span><span class="art-orange art-orange--bowl-three"></span><span class="art-bowl"></span>',
            "morning-cup": '<span class="art-saucer art-saucer--cup"></span><span class="art-cup"><i></i></span><span class="art-citrus-wedge art-citrus-wedge--cup"></span>',
            "trinket-dish": '<span class="art-dish"></span><span class="art-orange art-orange--dish"></span><span class="art-citrus-slice art-citrus-slice--dish"></span>',
            "golden-hour-candle": '<span class="art-candle art-candle--large"><i></i></span><span class="art-candle art-candle--small"><i></i></span>',
            "orange-peel-tin": '<span class="art-tin"><i></i></span><span class="art-citrus-wedge art-citrus-wedge--tin"></span>',
            "dried-pampas-bundle": '<span class="art-stem art-stem--pampas art-stem--bundle-left"></span><span class="art-stem art-stem--pampas art-stem--bundle-middle"></span><span class="art-stem art-stem--pampas art-stem--bundle-right"></span><span class="art-vase art-vase--pampas"></span>',
            "olive-stem-bunch": '<span class="art-stem art-stem--olive-left"></span><span class="art-stem art-stem--olive-middle"></span><span class="art-stem art-stem--olive-right"></span><span class="art-leaf art-leaf--olive-one"></span><span class="art-leaf art-leaf--olive-two"></span><span class="art-leaf art-leaf--olive-three"></span><span class="art-leaf art-leaf--olive-four"></span><span class="art-leaf art-leaf--olive-five"></span><span class="art-vase art-vase--olive"></span>',
            "dried-citrus-garland": '<span class="art-citrus-slice art-citrus-slice--garland-one"></span><span class="art-citrus-slice art-citrus-slice--garland-two"></span><span class="art-citrus-wedge art-citrus-wedge--garland"></span>',
            "morning-set": '<span class="art-saucer art-saucer--set"></span><span class="art-cup art-cup--set"><i></i></span><span class="art-candle art-candle--set"><i></i></span><span class="art-orange art-orange--set"></span><span class="art-dish art-dish--set"></span>'
        };

        function visual(product) {
            return '<span class="product-illustration product-illustration--' + product.id + '" aria-hidden="true">' + productArtwork[product.id] + '</span>';
        }

        function isWishlisted(id) {
            return window.CitraBag && window.CitraBag.getWishlist().includes(id);
        }

        function renderCategories() {
            var categories = [
                ["all", "All"],
                ["vases", "Vases"],
                ["tableware", "Tableware"],
                ["candles", "Candles"],
                ["botanicals", "Botanicals"],
                ["sets", "Sets"]
            ];
            categoryRow.innerHTML = categories.map(function (category) {
                var count = category[0] === "all" ? products.length : products.filter(function (item) { return item.categoryKey === category[0]; }).length;
                return '<button type="button" data-category="' + category[0] + '" class="' + (currentCategory === category[0] ? "active" : "") + '">' +
                    category[1].toUpperCase() + " " + count + "</button>";
            }).join("");
        }

        function highlight(text, query) {
            if (!query) return text;
            var safeQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            return text.replace(new RegExp("(" + safeQuery + ")", "ig"), "<mark>$1</mark>");
        }

        function getFiltered() {
            var query = search.value.trim().toLowerCase();
            var max = Number(slider.value);
            var filtered = products.filter(function (product) {
                var matchesCategory = currentCategory === "all" || product.categoryKey === currentCategory;
                var matchesSearch = (product.name + " " + product.category + " " + product.description).toLowerCase().includes(query);
                var matchesPrice = product.price <= max;
                var matchesWish = !wishlistOnly.checked || isWishlisted(product.id);
                return matchesCategory && matchesSearch && matchesPrice && matchesWish;
            });
            if (sort.value === "price-low") filtered.sort(function (a, b) { return a.price - b.price; });
            if (sort.value === "price-high") filtered.sort(function (a, b) { return b.price - a.price; });
            if (sort.value === "rating") filtered.sort(function (a, b) { return b.rating - a.rating; });
            if (sort.value === "name") filtered.sort(function (a, b) { return a.name.localeCompare(b.name); });
            return { list: filtered, query: query };
        }

        function render() {
            var result = getFiltered();
            var list = result.list;
            resultCount.textContent = list.length + " of 12 pieces";
            renderCategories();
            if (!list.length) {
                grid.innerHTML = '<div class="shop-empty"><h2>No pieces found</h2><p>Try a wider search or clear your filters.</p><button type="button" data-clear-filters>CLEAR FILTERS</button></div>';
                return;
            }
            grid.innerHTML = list.map(function (product) {
                return '<article class="product-card">' +
                    '<div class="product-card-image">' + (product.badge ? '<span class="product-badge">' + product.badge + '</span>' : "") +
                    '<button type="button" class="wishlist-toggle ' + (isWishlisted(product.id) ? "active" : "") + '" data-wishlist="' + product.id + '" aria-label="Toggle wishlist">♡</button>' + visual(product) + '</div>' +
                    '<div class="product-card-copy"><div class="product-category-rating"><span>' + product.category.toUpperCase() + '</span><b>★ ' + product.rating.toFixed(1) + '</b></div>' +
                    '<h2>' + highlight(product.name, result.query) + '</h2><p>' + highlight(product.description, result.query) + '</p>' +
                    '<div class="product-card-footer"><strong>$' + product.price + '</strong><div><button type="button" data-view="' + product.id + '">VIEW</button><button type="button" data-add="' + product.id + '">ADD</button></div></div></div></article>';
            }).join("");
        }

        categoryRow.addEventListener("click", function (event) {
            var button = event.target.closest("[data-category]");
            if (!button) return;
            currentCategory = button.dataset.category;
            render();
        });
        [search, sort, wishlistOnly].forEach(function (control) {
            control.addEventListener(control === search ? "input" : "change", render);
        });
        slider.addEventListener("input", function () {
            sliderOutput.textContent = "$" + slider.value;
            render();
        });

        grid.addEventListener("click", function (event) {
            var target = event.target;
            var clear = target.closest("[data-clear-filters]");
            if (clear) {
                currentCategory = "all";
                search.value = "";
                sort.value = "featured";
                slider.value = "100";
                sliderOutput.textContent = "$100";
                wishlistOnly.checked = false;
                render();
            }
            var wish = target.closest("[data-wishlist]");
            if (wish) {
                window.CitraBag.toggleWishlist(wish.dataset.wishlist);
                render();
            }
            var add = target.closest("[data-add]");
            if (add) {
                var product = products.find(function (item) { return item.id === add.dataset.add; });
                window.CitraBag.add(product);
            }
            var view = target.closest("[data-view]");
            if (view) openQuick(view.dataset.view);
        });

        function openQuick(id) {
            quickProduct = products.find(function (item) { return item.id === id; });
            if (!quickProduct) return;
            quickQuantity = 1;
            document.querySelector("[data-quick-art]").innerHTML = visual(quickProduct);
            document.querySelector("[data-quick-category]").textContent = quickProduct.category;
            var quickRating = document.querySelector("[data-quick-rating]");
            quickRating.textContent = "★ " + quickProduct.rating.toFixed(1);
            quickRating.setAttribute("aria-label", "Rated " + quickProduct.rating.toFixed(1) + " out of 5");
            document.querySelector("[data-quick-name]").textContent = quickProduct.name;
            document.querySelector("[data-quick-description]").textContent = quickProduct.description;
            document.querySelector("[data-quick-size]").textContent = quickProduct.size;
            document.querySelector("[data-quick-material]").textContent = quickProduct.material;
            var popup = document.querySelector("[data-quick-view]");
            popup.classList.add("open");
            popup.setAttribute("aria-hidden", "false");
            updateQuick();
        }

        function updateQuick() {
            document.querySelector("[data-quick-quantity]").textContent = String(quickQuantity);
            document.querySelector("[data-quick-price]").textContent = "$" + quickProduct.price;
            document.querySelector("[data-quick-add]").textContent = "ADD — $" + (quickProduct.price * quickQuantity);
            var wish = document.querySelector("[data-quick-wishlist]");
            wish.textContent = isWishlisted(quickProduct.id) ? "♥" : "♡";
            wish.classList.toggle("active", isWishlisted(quickProduct.id));
        }

        function closeQuick() {
            var popup = document.querySelector("[data-quick-view]");
            popup.classList.remove("open");
            popup.setAttribute("aria-hidden", "true");
        }

        document.querySelectorAll("[data-quick-close]").forEach(function (node) { node.addEventListener("click", closeQuick); });
        document.querySelector("[data-quick-minus]").addEventListener("click", function () { if (quickQuantity > 1) quickQuantity -= 1; updateQuick(); });
        document.querySelector("[data-quick-plus]").addEventListener("click", function () { quickQuantity += 1; updateQuick(); });
        document.querySelector("[data-quick-add]").addEventListener("click", function () { window.CitraBag.add(quickProduct, quickQuantity); });
        document.querySelector("[data-quick-wishlist]").addEventListener("click", function () {
            window.CitraBag.toggleWishlist(quickProduct.id);
            updateQuick();
            render();
        });
        window.addEventListener("keydown", function (event) { if (event.key === "Escape") closeQuick(); });

        var params = new URLSearchParams(window.location.search);
        var category = params.get("cat");
        if (category) currentCategory = category;
        var product = params.get("product");
        render();
        if (product) openQuick(product);
    });
}());
