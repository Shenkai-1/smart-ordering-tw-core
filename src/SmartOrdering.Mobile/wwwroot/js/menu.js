(function () {

    // Ensure the app namespace is available 
    const app = window.app || {}

    // Global variables
    // window.cartItems = window.cartItems || [];
    window.totalWalletBalance = 0; // Wallet balance
    window.remainWalletBalance = 0; // Remaining wallet balance

    // banner slider
    // const defaultBannerImage = '/images/banner/0.jpg';
    app.bannerImages = [
        '/images/banner/0.jpg',
        '/images/banner/1.jpg',
        '/images/banner/2.jpg',
        '/images/banner/3.jpg',
    ];

    // Cart items
    function saveCart() {
        // localStorage.setItem('cartItems', JSON.stringify(cartItems));
        const userId = abp.currentUser.id;
        if (!userId) {
            console.error('User ID not found.');

            // TODO: should show error message to the user and then redirect to login page.

            return;
        }

        // remove cart items from API
        app.api.cart.clearCart({
            abpHandleError: false,
        }).then(() => {
            // save cart items to API
            cartItems.forEach(async (item) => {
                try {
                    await app.api.cart.addToCart({
                        id: item.id,
                        name: item.name,
                        quantity: item.quantity,
                        price: item.price,
                        note: item.note,
                    }, {
                        abpHandleError: false,
                    });
                    console.log('Cart item saved successfully:', item);
                } catch (error) {
                    console.error('Error saving cart item:', error);
                }
            });
        });

        // Save cart items to localStorage (using userId as part of the key)
        try {
            localStorage.setItem(`cart_${userId}`, JSON.stringify(cartItems));
            console.log('Cart items saved successfully.');
        } catch (error) {
            console.error('Error saving cart items to localStorage:', error);
        }
    }

    async function loadCart() {
        window.cartItems = window.cartItems || [];
        const userId = abp.currentUser.id;
        if (!userId) {
            console.error('User ID not found.');

            // TODO: should show error message to the user and then redirect to login page.
            return;
        }

        try {

            // try to get cart items from API
            const cart = await app.api.cart.getCart({
                abpHandleError: false,
            });

            if (cart && cart.items) {
                window.cartItems = cart.items;
                // console.log('Cart items loaded successfully:', window.cartItems);
            }

            // Get cart items from localStorage
            const savedCart = localStorage.getItem(`cart_${userId}`);
            if (savedCart) {
                window.cartItems = JSON.parse(savedCart);
                // console.log('Cart items loaded successfully:', window.cartItems);
            } else {
                console.warn('No cart items found for this user.');
                window.cartItems = [];
            }

            updateCartBadge();

            // Update remaining balance
            updateRemainingBalance();

        } catch (error) {
            console.error('Error loading cart items from localStorage:', error);
        }

    }

    // Initialize the cart database
    // initializeCartDB();

    // End of Cart Database

    // Common functions
    function parsePrice(price) {

        if (typeof price === 'string') {
            return parseFloat(price.replace('NT$', '')); // Remove 'NT$' and convert to number
        }

        return price;
    }

    function getCurrency(currency) {
        return currency === 0 ? 'NT$' : 'US$';
    }

    function formatPrice(product) {
        const currency = product.currency === 0 ? 'NT$' : 'US$';
        return `<small>${currency}</small> ${product.price}`;
    }

    function calculateTotal() {
        if (!cartItems || cartItems.length === 0) return 0;
        return cartItems.reduce((total, item) => total + (parsePrice(item.price ?? 0) * item.quantity), 0);
    }

    /**
     * Save cart items to local storage
     */
    // Update cart badge
    function updateCartBadge() {
        if (!window.cartItems) {
            loadCart();
        }
        const cartCount = document.getElementById('cart-count');
        cartCount.textContent = window.cartItems.reduce((sum, item) => sum + item.quantity, 0);
    }

    /**
     * Get latest wallet balance and update the remaining balance
     * @returns {Promise<void>}
     */
    async function updateRemainingBalance() {
        window.totalWalletBalance = await getWalletBalance();
        window.remainWalletBalance = totalWalletBalance - calculateTotal();
    }

    /**
     * Get the wallet balance from the server
     * @returns {Promise<number|*>}
     */
    const getWalletBalance = async function () {
        const walletAppService = app.api.wallet;

        try {
            const data = await walletAppService.getBalance({
                abpHandleError: false,
            });
            if (data) {
                return data.balance; // Return the balance
            }
            return -1; // Return 0 if no data
        } catch (error) {
            console.error('Error getting wallet balance:', error);
            return -1; // Return 0 in case of an error
        }
    }

    /**
     * Main Ordering Menu
     */
    const orderingMenu = {
        cartModal: new bootstrap.Modal(document.getElementById('cart-modal')),
        orderConfirmationModal: new bootstrap.Modal(document.getElementById('order-confirmation-modal')),
        faceVerificationModal: new bootstrap.Modal(document.getElementById('face-verification-modal')),
        orderReceiptModal: new bootstrap.Modal(document.getElementById('order-receipt-modal')),

        /**
         * Stop video and face detection
         */
        stopFaceDetection: function () {

            // Reset video and face detection
            // const video = document.getElementById('video');
            // if (video.srcObject) {
            //     video.srcObject.getTracks().forEach(track => track.stop());
            // }

            window.stopVideoStream('video');

            // reset face detection
            window.resetFaceDetection();
        },

        /**
         * Reset the ordering menu elements
         * @returns {Promise<void>}
         */
        reset: async function () {

            // Clear cart items
            window.cartItems = [];
            saveCart();
            loadCart();
        },

        /**
         * Initialize the ordering menu
         * @returns {Promise<void>}
         */
        init: async function () {

            // Handle Banner Slider
            this.handleBannerSlider();

            // Navigation buttons events
            this.handleNavigationButtons();

            // Initialize the ordering menu
            this.handleMainPageEvents();
            this.handleCartModalEvents();
            this.handleOrderConfirmation();

            // this.settingUpOrderingMenu();
            // this.initialFaceVerification();

            // DEBUG
            // this.showLuckyDraw();

            // Handle when page is reloaded or closed
            window.addEventListener('beforeunload', () => {
                // Clear cart items
                this.reset();
            });
        },

        /**
         * handleBannerSlider
         */
        handleBannerSlider: function () {
            const _this = this;
            const bannerSlider = document.getElementById('banner-slider');

            // Check if the banner slider exists
            if (!bannerSlider) {
                console.error('Banner slider not found.');
                return;
            }

            // Set default banner image      
            let currentBannerIndex = 0;
            bannerSlider.src = app.bannerImages[currentBannerIndex];

            // handle bannerSlider onload error, then set default banner image
            bannerSlider.onerror = function () {
                bannerSlider.src = app.bannerImages[currentBannerIndex];
            };

            try {
                // Get the banner images from API
                app.api.ui.getBanner({
                    abpHandleError: false,
                })
                    .then((data) => {

                        let numberOfImages = data.numberOfImages ?? 4;

                        // Check if images are available
                        if (data.banners && data.banners.length >= numberOfImages) {

                            // get the first 4 images
                            app.bannerImages = data.banners.slice(0, numberOfImages);
                        } else {
                            // replace app.bannerImages with images from API
                            data.banners.forEach((image, index) => {
                                app.bannerImages[index + 1] = image;
                            });
                        }

                        // Set interval to change the banner image
                        setInterval(() => {
                            currentBannerIndex = (currentBannerIndex + 1) % app.bannerImages.length;
                            bannerSlider.src = app.bannerImages[currentBannerIndex];
                        }, data.timeInterval ?? 5000);
                    })
                    .catch((error) => {
                        console.error('Error getting banner images:', error);

                        setInterval(() => {
                            currentBannerIndex = (currentBannerIndex + 1) % app.bannerImages.length;
                            bannerSlider.src = app.bannerImages[currentBannerIndex];
                        }, 5000);
                    });
            } catch (error) {
                console.error('Error getting banner images:', error);
            }
        },

        /**
         * Navigation buttons events
         */
        handleNavigationButtons: function () {
            const _this = this;
            // find lucky button
            // const luckyButton = document.getElementById('lucky-draw-btn');
            //
            // // add event listener to lucky button
            // luckyButton.addEventListener('click', function () {
            //     _this.showLuckyDraw();
            // });

            const navHomeButton = document.getElementById('nav-home-button');
            const navSearchButton = document.getElementById('nav-search-button');
            // const navCartButton = document.getElementById('nav-cart-button');
            const navProfileButton = document.getElementById('nav-profile-button');

            // add event listener to home button
            navHomeButton.addEventListener('click', function () {
                // reload the page
                window.location.reload();
            });

            // add event listener to search button
            navSearchButton.addEventListener('click', function () {
                // redirect to search page
                // window.location.href = '/search';

                // show message under development
                _this.showToast('Search feature is under development.', 'info');
            });

            // add event listener to cart button
            // ...

            // add event listener to profile button
            navProfileButton.addEventListener('click', function () {
                // redirect to profile page

                // show message under development
                // _this.showToast('Profile feature is under development.', 'info');

                try {
                    // Load the lucky draw modal
                    abp.ajax({
                        url: '/LazyContent/LoadProfileModal',
                        type: 'GET',
                        dataType: 'html',
                        success: function (content) {

                            $('#lazyProfileModal').html(content);

                            const profilePage = new ProfilePage('lazyProfileModal', 'profile-modal');
                        },
                        error: function (e) {
                            abp.message.error('Error loading profile modal.', 'Profile', {});

                            abp.ui.setBusy();
                        },
                        complete: function () {
                            abp.ui.clearBusy();
                        },
                    });
                } catch (error) {
                    abp.message.error('Error loading profile modal.', 'Profile', {});
                    abp.ui.clearBusy();
                }
            });

        },

        /**
         * Handle main page events
         */
        handleMainPageEvents: function () {
            const root = this;
            const productList = document.querySelector('.product-list');
            const productDetailModal = new bootstrap.Modal(document.getElementById('product-detail-modal'));
            const productDetailContent = document.getElementById('product-detail-content');
            const tabs = document.querySelectorAll('.tab');
            const addToCartBtn = document.querySelector('#product-detail-modal .add-to-cart');

            let currentPage = 1;
            const itemsPerPage = 6;
            let allProducts = [];
            let products = [];
            let selectedCategory;

            document.addEventListener('DOMContentLoaded', async () => {
                // Handle tabs
                tabs.forEach((tab) => {
                    tab.addEventListener('click', () => {
                        document.querySelector('.tab.active').classList.remove('active');
                        tab.classList.add('active');

                        selectedCategory = tab.dataset.category;
                        if (selectedCategory === 'all') {
                            selectedCategory = null;
                        }

                        // Reset the current page to 1
                        currentPage = 1;
                        loadingProducts();
                    });
                });

                // handle modal close event
                productDetailModal._element.addEventListener('hidden.bs.modal', function () {

                    // clear quantity input & notes
                    document.querySelector('#product-detail-modal .quantity').value = 1;
                    document.querySelector('#product-detail-modal .notes').value = '';
                });

            });

            // Get the list of products
            function loadingProducts() {
                // Define the product service
                const productAppService = app.api.product;

                abp.ui.setBusy(); // Show loading indicator

                // Get the list of products
                productAppService.getList({
                    skipCount: (currentPage - 1) * itemsPerPage,
                    maxResultCount: itemsPerPage,
                    sorting: 'name asc',
                    categoryId: selectedCategory,
                    status: 1,
                }, {
                    abpHandleError: false,
                })
                    .then((data) => {
                        allProducts = data.items;
                        products = [...allProducts];
                        const totalPages = Math.ceil(data.totalCount / itemsPerPage);
                        renderProducts();
                        setupPagination(totalPages);

                        // waiting for the products to be rendered
                        setTimeout(() => {
                            abp.ui.clearBusy(); // Hide loading indicator
                        }, 500);
                    })
                    .catch(() => {

                        productList.innerHTML = ''; // Clear the product list
                        products = [];
                        setupPagination(0);

                        // waiting for the products to be rendered
                        setTimeout(() => {
                            abp.ui.clearBusy(); // Hide loading indicator
                        }, 500);
                    });
            }

            // Render products
            function renderProducts() {
                productList.innerHTML = ''; // Clear the product list
                products.forEach((product) => {
                    const productDiv = document.createElement('div');
                    productDiv.classList.add('card');
                    productDiv.classList.add('bg-product');
                    productDiv.classList.add('border-none');
                    productDiv.classList.add('shadow');

                    // set data-id to productDiv
                    productDiv.setAttribute('data-id', product.id);
                    if (!product.imageUrl) {
                        product.imageUrl = '/images/misc/no-image-64.png';
                    }

                    const addCartButton = product.isOutOfStock !== true ?
                        `<button class="btn btn-success btn-icon product-list-item-add-to-cart"
                            data-id="${product.id}"><i class="ti ti-shopping-cart"></i></button>`
                        : `<button class="btn btn-label-primary btn-icon product-list-item-add-to-cart"><i class="ti ti-shopping-cart-cancel"></i></button>`

                    productDiv.innerHTML = `
                          <img src="${product.imageUrl}" alt="${product.name}" class="card-img-top" 
                          style="max-height: 90px; object-fit: cover; margin: 0 auto;
                          ">
                          <div class="card-body product">
                              <div class="w-100 row p-0 text-start">
                                    <div class="col-8 mt-2 p-0">
                                        <h6 class="mb-2" style="font-weight: 400;">${product.name}</h6>
                                        <div class="price text-nowrap">${formatPrice(product)}</div>
                                    </div>
                                    <div class="col-4 p-0 py-3 d-flex">
                                        ${addCartButton}
                                    </div>
                                </div>
                          </div>
                        `;


                    productList.appendChild(productDiv);

                    // Add event listener to view product product-list-item-add-to-cart
                    const viewDetailBtn = productDiv.querySelector('.product-list-item-add-to-cart');
                    viewDetailBtn.addEventListener('click', function () {
                        const productId = this.getAttribute('data-id');
                        const selectedProduct = products.find(product => product.id === productId);
                        showProductDetailModal(selectedProduct);
                    });

                    // Add event listener to card class product-list-item
                    productDiv.addEventListener('click', function () {
                        const productId = this.getAttribute('data-id');
                        const selectedProduct = products.find(product => product.id === productId);
                        showProductDetailModal(selectedProduct);
                    });
                });

                // re-calculate product list height
                adjustProductListHeight();
            }

            // Pagination setup
            function setupPagination(totalPages) {
                const paginationContainer = document.querySelector('.pagination');
                paginationContainer.innerHTML = ''; // Clear existing pagination

                // Add "First" button
                const firstButton = document.createElement('button');
                firstButton.textContent = '<<';
                // firstButton.innerHTML = '<i class="ti ti-angle-double-left"></i>';
                firstButton.classList.add('page-button');
                firstButton.disabled = currentPage === 1; // Disable if on first page
                firstButton.addEventListener('click', () => {
                    currentPage = 1;
                    loadingProducts();
                });
                paginationContainer.appendChild(firstButton);

                // Add "Prev" button
                const prevButton = document.createElement('button');
                // prevButton.innerHTML = '<i class="ti ti-angle-double-left"></i>';
                prevButton.textContent = '<';
                prevButton.classList.add('page-button');
                prevButton.disabled = currentPage === 1; // Disable if on first page
                prevButton.addEventListener('click', () => {
                    if (currentPage > 1) {
                        currentPage--;
                        loadingProducts();
                    }
                });
                paginationContainer.appendChild(prevButton);

                // Add page buttons (showing 3 pages: 1 before, current, and 1 after)
                const pageButtons = [];
                const startPage = Math.max(currentPage - 1, 1); // Start from one page before, but not less than 1
                const endPage = Math.min(currentPage + (currentPage > 1 ? 1 : 2), totalPages); // End at one page after, but not more than totalPages

                // Generate the page buttons dynamically
                for (let i = startPage; i <= endPage; i++) {
                    const button = document.createElement('button');
                    button.textContent = i;
                    button.classList.add('page-button');
                    if (i === currentPage) {
                        button.classList.add('active'); // Highlight the active page button
                    }
                    button.addEventListener('click', () => {
                        currentPage = i;
                        loadingProducts();
                    });
                    pageButtons.push(button);
                }

                // Append the page buttons to the container
                pageButtons.forEach(button => paginationContainer.appendChild(button));

                // Add "Next" button
                const nextButton = document.createElement('button');
                // nextButton.innerHTML = '<i class="ti ti-angle-right"></i>';
                nextButton.textContent = '>';
                nextButton.classList.add('page-button');
                nextButton.disabled = currentPage === totalPages; // Disable if on last page
                nextButton.addEventListener('click', () => {
                    if (currentPage < totalPages) {
                        currentPage++;
                        loadingProducts();
                    }
                });
                paginationContainer.appendChild(nextButton);

                // Add "Last" button
                const lastButton = document.createElement('button');
                // lastButton.innerHTML = '<i class="ti ti-angle-double-right"></i>';
                lastButton.textContent = '>>';
                lastButton.classList.add('page-button');
                lastButton.disabled = currentPage === totalPages; // Disable if on last page
                lastButton.addEventListener('click', () => {
                    currentPage = totalPages;
                    loadingProducts();
                });
                paginationContainer.appendChild(lastButton);
            }

            function adjustProductListHeight() {
                const vh = window.innerHeight; // Get the viewport height

                // Get heights of header, toolbar, and footer
                const headerHeight = document.getElementById('header').offsetHeight || 0;
                const toolbarHeight = document.getElementById('toolbar').offsetHeight || 0;
                const footerHeight = document.getElementById('footer').offsetHeight || 0;

                console.log('headerHeight', headerHeight);
                console.log('toolbarHeight', toolbarHeight);
                console.log('footerHeight', footerHeight);


                // Calculate the available height
                const availableHeight = vh - (headerHeight + toolbarHeight + footerHeight);

                // Apply the height to the product list
                const productList = document.getElementById('ordering-menu-container');
                productList.style.maxHeight = `${availableHeight}px`;
            }

            // Add an event listener to handle window resizing
            window.addEventListener('resize', adjustProductListHeight);

            // Show product details in the modal
            async function showProductDetailModal(product) {

                abp.ui.setBusy('#product-detail-modal .modal-content');

                // call API to get the product details
                product = await app.api.product.get(product.id, {
                    abpHandleError: false,
                });

                abp.ui.clearBusy('#product-detail-modal .modal-content');

                const disableAddToCart = product.isOutOfStock === true;

                // update lastet wallet balance
                await updateRemainingBalance();

                // get items in cart
                // const cartItems = cart.map(item => item.quantity).reduce((a, b) => a + b, 0);
                // const remainingBalance = walletBalance - calculateTotal();

                if (product.imageUrl === null || product.imageUrl === undefined) {
                    product.imageUrl = '/images/misc/no-image-128.png';
                }

                productDetailContent.innerHTML = `
                        <div class="product-detail">
                        <div class="d-flex justify-content-between">
                          <img src="${product.imageUrl}" alt="${product.name}" class="w-50 rounded">
                          <div class="d-flex flex-column align-items-end">
                            <h2 class="price text-primary p-0 m-0">${formatPrice(product)}</h2>
                            <h4 id="wallet-balance" class="text-success p-0 m-0">${remainWalletBalance} points</h4>
                            <p class="text-success">e-Wallet balance</p>
                          </div>
                          </div>
                          <h2 class="price text-primary p-0 m-0">${product.name}</h2>
                          <p>${product.description || 'No description available.'}</p>
                      `;

                // handle buttons event +/-
                const increaseBtn = document.querySelector('#product-detail-modal .increment');
                const decreaseBtn = document.querySelector('#product-detail-modal .decrement');

                increaseBtn.onclick = () => {
                    const quantity = parseInt(document.querySelector('#product-detail-modal .quantity').value);
                    document.querySelector('#product-detail-modal .quantity').value = quantity + 1;
                }

                decreaseBtn.onclick = () => {
                    const quantity = parseInt(document.querySelector('#product-detail-modal .quantity').value);
                    if (quantity > 1) {
                        document.querySelector('#product-detail-modal .quantity').value = quantity - 1;
                    }
                }

                // Add to cart functionality inside the modal
                // const addToCartBtn = document.querySelector('#product-detail-modal .add-to-cart');
                if (addToCartBtn) {
                    addToCartBtn.innerHTML = ('Add to Cart - ' + formatPrice(product)).toUpperCase();


                    // disable add to cart button if product is out of stock
                    if (disableAddToCart) {
                        addToCartBtn.disabled = true;
                        addToCartBtn.innerHTML = ('Out of Stock').toUpperCase();
                        addToCartBtn.classList.remove('btn-success');
                        addToCartBtn.classList.add('btn-outline-secondary');
                    } else {
                        addToCartBtn.disabled = false;
                        addToCartBtn.classList.remove('btn-outline-secondary');
                        addToCartBtn.classList.add('btn-success');

                        addToCartBtn.onclick = () => {
                            // get quantity
                            const quantity = parseInt(document.querySelector('#product-detail-modal .quantity').value);
                            const note = document.querySelector('#product-detail-modal .notes').value;
                            addToCart(product, quantity, note);
                        }

                        // if (!addToCartBtn.hasAttribute('data-click-listener')) {
                        //     addToCartBtn.setAttribute('data-click-listener', 'true');
                        //
                        //     addToCartBtn.onclick = () => {
                        //         // get quantity
                        //         const quantity = parseInt(document.querySelector('#product-detail-modal .quantity').value);
                        //         addToCart(product, quantity);
                        //     }
                        // }
                    }
                }


                // Open the modal
                productDetailModal.show();
            }

            // Add product to cart
            function addToCart(product, quantity = 1, note) {

                // Check if the wallet balance is enough
                // const total = calculateTotal();
                const itemTotal = quantity * product.price;
                if (itemTotal > window.remainWalletBalance) {
                    // alert("Not enough wallet balance!");
                    root.showToast('Not enough wallet balance! Please top up your wallet at the counter.', 'error');

                    return;
                }

                const existingProduct = cartItems.find(item => item.id === product.id);
                if (existingProduct) {
                    existingProduct.quantity += quantity;
                    existingProduct.note = note;
                } else {
                    cartItems.push({
                        ...product,
                        quantity: quantity,
                        note: note
                    });
                }
                updateCartBadge();
                saveCart();
                updateRemainingBalance();

                // close modal
                productDetailModal.hide();

                // show success message
                root.showToast('Product added to cart!', 'success');

            }

            // Run the initial loading
            loadingProducts();

            // Load cart items
            loadCart();
        },

        /**
         * Handle Cart Modal Events
         */
        handleCartModalEvents: function () {
            const _this = this;
            const cartItemsList = document.querySelector('#cart-items-list');
            let totalPriceElement = document.getElementById("cart-total-price");
            const walletBalanceElement = document.getElementById("cart-ewallet-balance");
            const checkOutButtonElement = document.getElementById('checkout-btn');

            document.addEventListener('DOMContentLoaded', async () => {

                // Open Cart Modal
                const viewCartButton = document.querySelector('#view-cart-btn');

                // Check if the view cart button exists and not added event listener
                if (viewCartButton && !viewCartButton.hasAttribute('data-click-listener')) {
                    viewCartButton.setAttribute('data-click-listener', 'true');
                    viewCartButton.addEventListener('click', function () {
                        // check if there are items in the cart
                        if (!cartItems || cartItems.length === 0) {
                            _this.showToast('No items in cart!', 'error');
                            return;
                        }

                        renderCartItems();
                        _this.cartModal.show();
                    });
                }

                // Check if cartItemsList exists and not added event listener
                if (cartItemsList && !cartItemsList.hasAttribute('data-click-listener')) {
                    cartItemsList.setAttribute('data-click-listener', 'true');
                    // Event Delegation for Quantity Changes
                    cartItemsList.addEventListener("click", async (e) => {
                        if (e.target.classList.contains("decrement-quantity")) {
                            const index = e.target.nextElementSibling.dataset.index;
                            if (cartItems[index].quantity > 1) {
                                cartItems[index].quantity -= 1;
                            } else {
                                // ask user if they want to remove the item
                                abp.message.confirm(
                                    "Are you sure you want to remove this item from the cart?",
                                    "Confirmation", // Title
                                    async function (isConfirmed) {
                                        if (isConfirmed) {

                                            // remove item from cart
                                            cartItems.splice(index, 1);

                                            abp.notify.success("Item removed from cart.", "",
                                                {
                                                    positionClass: 'toast-top-right',
                                                    autoCloseDelay: 2000
                                                });

                                            await refreshCart();

                                        } else {
                                            // do nothing
                                        }
                                    }
                                );
                            }

                            // update  e-wallet balance

                        } else if (e.target.classList.contains("increment-quantity")) {
                            const index = e.target.previousElementSibling.dataset.index;

                            // check if wallet balance is enough
                            // get total price of the items in the cart
                            const cartTotal = calculateTotal(cartItems);
                            if (cartTotal + cartItems[index].price > totalWalletBalance) {
                                _this.showToast('Not enough wallet balance! Please top up your wallet at the counter.', 'error');
                                return;
                            }

                            cartItems[index].quantity += 1;

                            await refreshCart();
                        }
                    });
                } else {
                    return;
                }

                // Check if cartItemsList exists and not added event listener
                if (cartItemsList && !cartItemsList.hasAttribute('data-input-listener')) {
                    cartItemsList.setAttribute('data-input-listener', 'true');
                    // Event Delegation for Quantity Changes

                    cartItemsList.addEventListener("input", async (e) => {
                        if (e.target.classList.contains("quantity-input")) {
                            const index = e.target.dataset.index;
                            const value = parseInt(e.target.value, 10);
                            cartItems[index].quantity = isNaN(value) || value < 1 ? 1 : value;

                            await refreshCart();
                        }
                    });
                }

                $('#cart-modal').on('hidden.bs.modal', function () {
                    // do something...
                });

                // handle checkout-btn
                if (checkOutButtonElement && !checkOutButtonElement.hasAttribute('data-click-listener')) {
                    checkOutButtonElement.setAttribute('data-click-listener', 'true');
                    checkOutButtonElement.addEventListener('click', (event) => {
                        event.preventDefault();

                        // check if total price with totalWalletBalance
                        const total = calculateTotal();
                        if (total > totalWalletBalance) {
                            _this.showToast('Not enough wallet balance! Please top up your wallet at the counter.', 'error');
                            return;
                        }

                        // hide modal
                        _this.cartModal.hide();

                        // show success message
                        // _this.showToast('Checkout successful!', 'success');
                    });
                }
            });

            // Render Cart Items
            async function renderCartItems() {
                cartItemsList.innerHTML = "";
                cartItems.forEach((item, index) => {

                    if (item.imageUrl === null || item.imageUrl === undefined) {
                        item.imageUrl = '/images/misc/no-image-64.png';
                    }

                    const itemElement = document.createElement("div");
                    itemElement.className = "cart-item d-flex justify-content-between align-items-center mb-3 border-bottom pb-3";
                    itemElement.innerHTML = `
        <div class="item-info d-flex align-items-center">
          <img src="${item.imageUrl}" alt="${item.name}" class="item-img rounded"
               style="width: 64px; height: 64px; object-fit: cover; margin-right: 15px;">
          <div class="me-2">
            <h6 class="item-name mb-1">${item.name}</h6>
            <p class="item-price mb-0 text-success-emphasis">${formatPrice(item)}</p>
           ${item.note ? `<small class="item-note mb-0 text-muted">Note: ${item.note}</small>` : ''}
          </div>
        </div>
        <div class="item-controls d-flex align-items-center">
          <button class="btn btn-outline-danger btn-sm me-2 decrement-quantity">-</button>
          <input type="number" class="form-control quantity-input text-center" value="${item.quantity}"
                 min="1" data-index="${index}" style="width: 50px;">
          <button class="btn btn-outline-success btn-sm ms-2 increment-quantity">+</button>
        </div>
      `;

                    cartItemsList.appendChild(itemElement);
                });

                await updateCartRemainingBalance();

                // updatye total price
                updateTotalPrice();

                if (!cartItems || cartItems.length === 0) {
                    cartItemsList.innerHTML = "<p class='text-center'>No items in cart</p>";

                    // disable checkout button
                    document.getElementById('checkout-btn').disabled = true;
                } else {
                    // enable checkout button
                    document.getElementById('checkout-btn').disabled = false;
                }
            }

            // Update Cart Remaining Balance and update to e-wallet balance element
            async function updateCartRemainingBalance() {

                await updateRemainingBalance();

                // show current wallet balance
                walletBalanceElement.textContent = `${remainWalletBalance} points`;
            }

            // Update Total Price
            function updateTotalPrice() {

                const total = cartItems.reduce((sum, item) => sum + parsePrice(item.price) * item.quantity, 0);

                if (!totalPriceElement) {
                    totalPriceElement = document.getElementById("cart-total-price");
                }

                totalPriceElement.textContent = `NT$ ${total}`;
            }


            // refresh cart
            async function refreshCart() {

                saveCart();
                await updateCartRemainingBalance();
                updateCartBadge();
                await renderCartItems();

                if (cartItems.length === 0) {
                    // close the modal
                    _this.cartModal.hide();
                }
            }
        },

        /**
         * Handle Order Confirmation
         */
        handleOrderConfirmation: function () {
            const _this = this;
            const orderConfirmationCartItemsList = document.getElementById("order-items-list");
            const orderConfirmationTotalPriceElement = document.getElementById("order-total-price");
            const orderConfirmationConfirmOrderButton = document.getElementById("confirm-order-btn");
            let orderConfirmationCartItems = cartItems;

            // Handle Confirm Order
            if (orderConfirmationConfirmOrderButton.dataset.clickListener !== 'true') {
                orderConfirmationConfirmOrderButton.dataset.clickListener = 'true';
                orderConfirmationConfirmOrderButton.addEventListener("click", async () => {
                    console.log('Order confirmation button clicked.');

                    const orderConfirmationConfirmOrderButton = document.getElementById("confirm-order-btn");
                    let orderConfirmationCartItems = cartItems;

                    // disable the button
                    orderConfirmationConfirmOrderButton.disabled = true;

                    // Ensure items are not empty
                    if (orderConfirmationCartItems.length === 0) {
                        console.error("No items in the cart.");
                        // this.showToast('No items in the cart!', 'error');
                        return;
                    }

                    const orderConfirmationOrderDetails = {
                        items: orderConfirmationCartItems,
                        total: orderConfirmationCartItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
                    };

                    // Submit the order details (you can send it to the server or handle accordingly)
                    console.log("Order confirmed:", orderConfirmationOrderDetails);

                    //! TODO: Need to check if member registered face or not
                    let isFaceRegistered = await app.api.identity.getActivateFaceId({
                        abpHandleError: false,
                    });

                    // TODO: check if device or browser supports face detection
                    const isCameraSupported = window.cameraSupported;

                    if (!isFaceRegistered || !isCameraSupported) {
                        // Show PIN verification modal
                        await _this.startPINVerification(function (isVerified) {
                            if (isVerified) {
                                // show loading indicator
                                abp.ui.setBusy("#pin-verification-modal");

                                let orderConfirmationCartItems = cartItems;
                                const orderConfirmationOrderDetails = {
                                    items: orderConfirmationCartItems,
                                    total: orderConfirmationCartItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
                                };

                                // Proceed to process the order
                                _this.processOrder(orderConfirmationOrderDetails);

                            } else {
                                // Handle verification failure

                                _this.showToast('PIN verification failed! Unable to process order.', 'error');

                                // Enable the confirm order button
                                orderConfirmationConfirmOrderButton.disabled = false;
                            }
                        });
                    } else {

                        // Show face verification modal
                        // Show the face verification modal
                        // const faceVerificationModal = new bootstrap.Modal(document.getElementById('face-verification-modal'));
                        _this.faceVerificationModal.show();

                        // Start face verification
                        _this.startFaceVerification(function (isVerified) {
                            if (isVerified) {
                                // show loading indicator
                                abp.ui.setBusy("#face-verification-modal");

                                let orderConfirmationCartItems = cartItems;
                                const orderConfirmationOrderDetails = {
                                    items: orderConfirmationCartItems,
                                    total: orderConfirmationCartItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
                                };

                                // Proceed to process the order
                                _this.processOrder(orderConfirmationOrderDetails);
                            } else {
                                // Handle verification failure
                                _this.showToast('Face verification failed! Unable to process order.', 'error');

                                // Enable the confirm order button
                                orderConfirmationConfirmOrderButton.disabled = false;
                            }
                        });
                    }
                });
            }

            // Initial Trigger for Order Confirmation Modal (e.g., when the user clicks Checkout)    
            document.getElementById("checkout-btn").removeEventListener("click", orderConfirmationOpenModal);
            document.getElementById("checkout-btn").addEventListener("click", orderConfirmationOpenModal);

            // Render Order Items in the Modal
            function renderOrderConfirmationRenderOrderItems() {

                // update with latest cart items
                orderConfirmationCartItems = cartItems;

                orderConfirmationCartItemsList.innerHTML = "";
                let currency = 0; // 0: NT$, 1: USD
                orderConfirmationCartItems.forEach(item => {
                    currency = item.currency;
                    // calculate total price
                    const itemPrice = parsePrice(item.price ?? 0);
                    const totalPrice = itemPrice * item.quantity;

                    if (item.imageUrl === null || item.imageUrl === undefined) {
                        item.imageUrl = '/images/misc/no-image-64.png';
                    }

                    const orderConfirmationItemElement = document.createElement("div");
                    orderConfirmationItemElement.className = "order-item d-flex justify-content-between align-items-center mb-3 border-bottom pb-3";
                    orderConfirmationItemElement.innerHTML = `
                            <div class="item-info d-flex align-items-center">
                              <img src="${item.imageUrl}" alt="${item.name}" class="item-img rounded"
                                   style="width: 80px; height: 80px; object-fit: cover; margin-right: 15px;">
                              <div>
                                <h5 class="item-name mb-1">${item.name}</h5>
                                <p class="item-price mb-0 text-muted">${formatPrice(item)}</p>      
                                <p class="mb-0">x ${item.quantity}</p>                                                        
                                ${item.note ? `<small class="item-note mb-0 text-muted">Note: ${item.note}</small>` : ''}
                              </div>
                            </div>
                            <div class="item-quantity d-flex align-items-center">
                              <h6 class="mb-0 display-6"><small>${getCurrency(item.currency)}</small> ${totalPrice}</h6>
                            </div>
                          `;
                    orderConfirmationCartItemsList.appendChild(orderConfirmationItemElement);
                });

                orderConfirmationUpdateTotalPrice(currency);
            }

            // Update Total Price
            function orderConfirmationUpdateTotalPrice(currency) {
                const orderConfirmationTotal = orderConfirmationCartItems.reduce((sum, item) => sum + parsePrice(item.price) * item.quantity, 0);
                orderConfirmationTotalPriceElement.innerHTML = `<small>${getCurrency(currency)}</small> ${orderConfirmationTotal}`; // TODO: Format the price
            }

            // Open Order Confirmation Modal
            function orderConfirmationOpenModal() {
                renderOrderConfirmationRenderOrderItems();
                _this.orderConfirmationModal.show();
            }

            // Initial Render (if needed)
            renderOrderConfirmationRenderOrderItems();
        },

        /**
         * Start PIN Verification
         * @param callback
         */
        startPINVerification: function (callback) {
            const _this = this;

            // Get the PIN verification modal
            const pinVerificationModal = document.getElementById('pin-verification-modal');
            if (!pinVerificationModal) {
                console.error('PIN verification modal not found.');
                return;
            }

            // Show the PIN verification modal
            $(pinVerificationModal).modal('show');


            // Get the PIN verification button
            const pinVerificationButton = document.getElementById('pin-verification-button');
            if (!pinVerificationButton) {
                console.error('PIN verification button not found.');
                return;
            }

            // Add click event listener
            // Check if the button has already added the event listener
            if (!pinVerificationButton.dataset.clickListener) {
                // Add click event listener
                pinVerificationButton.dataset.clickListener = true;

                pinVerificationButton.addEventListener('click', async () => {

                    // Disable the button
                    pinVerificationButton.disabled = true;

                    // get the PIN value
                    const pinValue = document.getElementById('pin-verification-input').value;

                    try {
                        // Call API to verify face
                        const response = await app.api.identity.verifyByPasscode(
                            pinValue,
                            {
                                abpHandleError: false,
                            });

                        if (response) {
                            // PIN verification successful
                            // _this.showToast('PIN verification successful!', 'success');

                            $(pinVerificationModal).modal('hide');

                            if (typeof callback === 'function') {
                                callback(true); // Invoke the callback with `true` for success
                            }

                        } else {
                            // PIN verification failed
                            _this.showToast('PIN verification failed!', 'error');
                        }
                    } catch (error) {
                        console.error('PIN verification error:', error);
                        _this.showToast('PIN verification failed!', 'error');
                    } finally {

                        // wait for 2 seconds to enable the button
                        setTimeout(() => {
                            pinVerificationButton.disabled = false;
                        }, 2000);
                    }
                });
            }

            // Handle PIN verification modal close event
            const pinVerificationCancelButton = document.getElementById('pin-verification-cancel-button');
            if (pinVerificationCancelButton && !pinVerificationCancelButton.dataset.clickListener) {
                pinVerificationCancelButton.dataset.clickListener = true;
                pinVerificationCancelButton.addEventListener('click', () => {

                    // Close the face verification modal
                    $('#pin-verification-modal').modal('hide');

                    // callback
                    if (typeof callback === 'function') {
                        callback(false); // Invoke the callback with `false` for failure
                    }
                });
            }

            // handle modal close event
            $('#pin-verification-modal').on('hidden.bs.modal', function () {

                // clear the PIN input
                document.getElementById('pin-verification-input').value = '';
            });

            // End of PIN verification.
        },
        startFaceVerification: function (callback) {
            const _this = this;

            // Initialize the video element
            const video = document.getElementById('video');
            if (!video) {
                console.error('Video element not found.');
                return;
            }

            // Start the video stream
            // if (!window.isVideoStarted) {
            //     window.startVideo('video');
            // }

            window.startVideo('video');

            // Call face-api to start face detection and draw on canvas
            if (typeof detectFaceAndDrawBoundary === 'function') {
                detectFaceAndDrawBoundary('video');
            }

            // Get the face verification button
            const faceVerificationButton = document.getElementById('face-verification-button');
            if (!faceVerificationButton) {
                console.error('Face verification button not found.');
                return;
            }


            // Add click event listener              
            // Check if the button has already added the event listener
            if (!faceVerificationButton.dataset.clickListener) {
                // Add click event listener
                faceVerificationButton.dataset.clickListener = true;
                faceVerificationButton.addEventListener('click', async function () {

                    // const faceVerificationModal = new bootstrap.Modal(document.getElementById('face-verification-modal'));
                    // _this.faceVerificationModal.hide();

                    const faceVerificationButton = document.getElementById('face-verification-button');
                    if (!faceVerificationButton) {
                        console.error('Face verification button not found.');
                        return;
                    }

                    // Disable the button
                    faceVerificationButton.disabled = true;

                    try {
                        // Detect face and get descriptor
                        const detection = await faceapi.detectSingleFace(video)
                            .withFaceLandmarks()
                            .withFaceDescriptor();

                        if (!detection) {
                            console.log('No face detected.');
                            abp.notify.error('No face detected.', '', {
                                positionClass: 'toast-top-right',
                                autoCloseDelay: 2000,
                            });

                            faceVerificationButton.disabled = false;
                            callback(false);
                            return;
                        }

                        // Prepare face descriptor for API call
                        const faceDescriptor = {
                            data: detection.descriptor,
                        };

                        // Call API to verify face
                        const response = await app.api.face.verifyByDescriptor(
                            faceDescriptor,
                            {
                                abpHandleError: false,
                            });

                        if (response) {
                            // Face verification successful
                            // _this.showToast('Face verification successful!', 'success');
                            // Perform actions on success, e.g., navigate to the next phase

                            // Close the face verification modal and callback to confirm order
                            // const faceVerificationModal = new bootstrap.Modal(document.getElementById('face-verification-modal'));
                            _this.faceVerificationModal.hide();

                            if (typeof callback === 'function') {
                                faceVerificationButton.disabled = false;
                                callback(true); // Invoke the callback with `true` for success  

                            }

                        } else {
                            if (typeof callback === 'function') {
                                faceVerificationButton.disabled = false;
                                callback(false); // Invoke the callback with `true` for success   
                            }
                            // Face verification failed
                            // _this.showToast('Face verification failed!', 'error');
                        }
                    } catch (error) {

                        if (typeof callback === 'function') {
                            faceVerificationButton.disabled = false;
                            callback(false); // Invoke the callback with `true` for success   
                        }

                        // console.error('Face verification error:', error
                        // );
                        // _this.showToast('Face verification failed!', 'error');
                    } finally {

                        // wait for 2 seconds to enable the button
                        setTimeout(() => {
                            faceVerificationButton.disabled = false;
                        }, 2000);
                    }
                });
            }


            // Handle face verification modal close event
            const faceVerificationCancelButton = document.getElementById('face-verification-cancel-button');
            // const faceVerificationModal = new bootstrap.Modal(document.getElementById('face-verification-modal'));
            if (faceVerificationCancelButton && !faceVerificationCancelButton.dataset.clickListener) {
                faceVerificationCancelButton.dataset.clickListener = true;
                faceVerificationCancelButton.addEventListener('click', () => {

                    _this.faceVerificationModal.hide();

                    // callback
                    if (typeof callback === 'function') {
                        callback(false); // Invoke the callback with `false` for failure
                    }
                });
            }

            _this.faceVerificationModal._element.addEventListener('hidden.bs.modal', function () {
                _this.stopFaceDetection();
            });

            // End of face verification.
        },
        processOrder: function (orderDetails) {

            // Perform order processing here

            const order = {
                location: 0, // Table location
                orderType: 0, // 0 = take away, 1 = dine in
                totalAmount: orderDetails.total,
                items: [],
                status: 0, // 0 = NEW, 1 = PAID, 2 = DELIVERED
                // notes: orderDetails.notes

            };

            orderDetails.items.forEach(item => {
                order.items.push({
                    productId: item.id,
                    quantity: item.quantity,
                    price: item.price,
                    note: item.note
                });
            });

            try {

                // get tableId from local storage
                order.tableId = app.tableId || localStorage.getItem('tableId') || 0;

                // Call the API to process the order
                app.api.order.createOrder(order, {
                    abpHandleError: true,
                })
                    .then(async (order) => {
                        // Order processed successfully

                        // Clear the cart
                        await this.reset();


                        // If the order is successful, show the lucky draw modal if there is any lucky draw Id
                        if (order.luckyDrawId) {
                            // Show lucky draw modal
                            this.showLuckyDraw(order);
                        } else {
                            // Show receipt after successful face verification
                            await this.showReceipt(order);
                        }

                        // Hide the loading indicator
                        abp.ui.clearBusy();
                    })
                    .catch((error) => {
                        console.error('Error processing order:', error);
                        this.showToast('Error processing order. Please try again.', 'error');
                        // Hide the loading indicator
                        abp.ui.clearBusy();

                    });
            } catch (error) {
                console.error('Error processing order:', error);
                this.showToast('Error processing order. Please try again.', 'error');

                // Hide the loading indicator
                abp.ui.clearBusy();
            }

            const orderConfirmationConfirmOrderButton = document.getElementById('confirm-order-btn');
            if (orderConfirmationConfirmOrderButton) {
                orderConfirmationConfirmOrderButton.disabled = false;
            }
        },

        /**
         * Show Receipt after successful order
         * @param order
         * @returns {Promise<void>}
         */
        showReceipt: async function (order) {
            const _this = this;

            if (!order) {
                console.error('Order not found.');
                abp.message.error('Order not found.', 'Order Confirmation', {});
                return;
            }

            // Show receipt after successful face verification
            // alert("Receipt will be shown here.");
            // this.showToast('Receipt will be shown here.', 'success');

            // Reset the cart
            await this.reset();

            _this.orderConfirmationModal.hide();

            abp.message.success(
                `Your order has been successfully placed. Order number: ${order.number}`,
                'Order Confirmation',
                {}
            );

            // get the order receipt modal content element
            const orderReceiptContent = document.getElementById('order-receipt-content');

            function formatDateTime(date) {

                // return chinese format: 2021年7月1日 下午 3:00
                return new Intl.DateTimeFormat('zh-TW', {
                    dateStyle: 'full',
                    timeStyle: 'short'
                }).format(date);
            }

            // get order-recipt-info element
            const orderReceiptInfo = document.getElementById('order-receipt-info');
            if (orderReceiptInfo) {
                orderReceiptInfo.innerHTML = `
                    <div class="container receipt-container">
                        <h6 class="text-uppercase text-center">Order Receipt</h6>
                        <table class="table table-borderless receipt-table">
                            <tbody>
                                <tr>
                                    <td class="text-uppercase">Order ID</td>
                                    <td>${order.number}</td>
                                </tr>
                                <tr>
                                    <td class="text-uppercase">Table</td>
                                    <td>${order.table?.code ?? '--'}</td>
                                </tr>
                                <tr>
                                    <td class="text-uppercase">Member ID</td>
                                    <td>${order.member?.code ?? '--'}</td>
                                 </tr>   
                                 <tr>
                                    <td class="text-uppercase">Total Purchased</td>
                                    <td>NT$ ${order.totalAmount}</td>
                                 </tr>    
                                 <tr>
                                    <td class="text-uppercase">E-Wallet Balanced</td>
                                    <td>${order.walletBalance} PTS</td>
                                 </tr>
                                <tr>
                                    <td class="text-uppercase">Date / Time</td>
                                    <td>${formatDateTime(order.date)}</td>
                                </tr>  
                                </tbody>
                        </table>    
                        <table class="table table-borderless receipt-items-table">
                            <thead class="border-top border-top-dashed border-bottom border-bottom-dashed">
                                <tr>
                                    <th>ITEM</th>
                                    <th>QTY</th>
                                    <th>T.AMOUNT</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${order.items ? order.items.map(item => `
                                    <tr>
                                        <td>${item.productName}<br\>${getCurrency(0)} ${item.price}</td>
                                        <td>${item.quantity}</td>
                                        <td><div class="d-flex justify-content-between"><span>${getCurrency(0)}</span><span>${(item.price * item.quantity)}</span></div></td>
                                    </tr>
                                `).join('') : '<tr><td colspan="3">No items</td></tr>'}
                            </tbody>
                            <tfoot class="border-top border-top-dashed border-bottom border-bottom-dashed">
                                <tr>
                                    <td colspan="2" class="text-end text-uppercase">Total</td>
                                    <td><div class="d-flex justify-content-between"><span>${getCurrency(0)}</span><span>${order.totalAmount}</span></div></td>
                                </tr>
                            </tfoot>
                        </table>
                        <div class="d-flex flex-column justify-content-center align-items-center">
                            <img src="/api/qrcode/order/${order.id}" alt="QR Code" class="img-fluid">
                            <span>${order.number}</span>
                        </div>                        
                    </div>
                        `;
            }

            // Render promotion information
            const promotionInfo = document.getElementById('order-receipt-promotion');
            if (promotionInfo) {
                if (order.promotionId && order.promotionProductId) {
                    promotionInfo.innerHTML = `
                    <div class="container mt-6 border-top border-top-dashed">
                        <div class="d-flex flex-column justify-content-center align-items-center mt-6">
                           <h6 class="text-uppercase">Promotion Award</h6>
                           <table>
                                <tr>
                                    <td class="" style="width: 35%;">
                                        <img src="/api/qrcode/promotion/${order.id}" alt="Promotion QR Code" class="img-fluid">
                                    </td>
                                    <td class="d-flex flex-column align-items-start">
                                        <span class="text-uppercase">FREE</span>
                                        <span>${order.promotionProductName}</span>
                                    </td>
                                </tr>
                            </table>
                        </div>
                    </div>
                `;
                }

            }

            // Render virtual award information
            const virtualAwardInfo = document.getElementById('order-receipt-virtual-award');
            if (virtualAwardInfo) {
                if (order.serialNumber) {
                    virtualAwardInfo.innerHTML = `
                    <div class="container mt-6 border-top border-top-dashed">
                    <div class="d-flex flex-column justify-content-center align-items-center mt-6">
                       <h6 class="text-uppercase">Virtual Award Serial No</h6>
                       <p class="my-2">${order.serialNumber}</p>
                    </div>
                    </div>
                `;
                }
            }

            if (order.winningItem) {
                // Render Lucky Draw information
                const luckyDrawInfo = document.getElementById('order-receipt-lucky-draw');
                if (luckyDrawInfo) {
                    luckyDrawInfo.innerHTML = `
                    <div class="container mt-6 border-top border-top-dashed">
                    <div class="d-flex flex-column justify-content-center align-items-center mt-6">
                       <h6 class="text-uppercase">Lucky Wheel</h6>
                       <strong class="my-2 text-center">Congratulations!</strong>
                       <p class="my-2 text-center">You have won the following item</p>
                       <p class="my-2">${order.winningItem.winningProductName}</p>
                       <img src="/api/qrcode/luckydraw/${order.winningItem.winningDrawId}" alt="Lucky draw QR Code" class="img-fluid">
                       <p class="my-2 text-center">Kindly present this QR Code To claim your winning item!</p>
                    </div>
                    </div>
                `;
                }
            }

            // Show receipt modal id=order-receipt-modal
            _this.orderReceiptModal.show();

            // Add event listener to confirm button
            const orderReceiptConfirmButton = document.getElementById('order-receipt-confirm-button');
            if (orderReceiptConfirmButton && !orderReceiptConfirmButton.dataset.clickListener) {
                orderReceiptConfirmButton.dataset.clickListener = true;
                orderReceiptConfirmButton.addEventListener('click', () => {
                    _this.orderReceiptModal.hide();

                    // show success message
                    // abp.message.success(
                    //     'Congratulations! Your lucky draw should be show in here. It will comming soon.',
                    //     'Lucky Wheel',
                    //     {}
                    // );


                });
            }


        },

        /**
         * Show Lucky Draw
         * @param order
         */
        showLuckyDraw: function (order) {

            const $this = this;

            // TODO: DEMO - Show Lucky Draw Modal
            if (!order || !order.luckyDrawId) {
                console.error('Lucky Draw ID not found.');
                order = {
                    luckyDrawId: '86807139-6fb7-f917-5381-3a171f578604' // DEMO: Set a default lucky draw ID
                };
            }

            // Lazy load the lucky draw modal from _partialLuckyDrawModal
            abp.ui.setBusy();

            try {
                // Load the lucky draw modal
                abp.ajax({
                    url: '/LazyContent/LoadLuckyViewPartial', //?luckyDrawId=' + order.luckyDrawId,
                    type: 'GET',
                    dataType: 'html',
                    success: function (content) {

                        // append the content to the body
                        // document.body.insertAdjacentHTML('beforeend', content);

                        $('#lazyLuckyDraw').html(content);

                        // Initialize the lucky draw modal
                        const luckyDrawElement = document.getElementById('lucky-draw-modal');

                        if (luckyDrawElement) {

                            // show the lucky draw modal
                            const luckyDrawModal = new bootstrap.Modal(luckyDrawElement);
                            if (luckyDrawModal) {
                                luckyDrawModal.show();

                                /**
                                 * Handle Callback from Lucky Wheel
                                 * @param winningItem
                                 */
                                const handleCallback = (winningItem) => {

                                    // close the lucky draw modal
                                    luckyDrawModal.hide();

                                    // show receipt
                                    if ($this.showReceipt) {
                                        order.winningItem = winningItem;
                                        $this.showReceipt(order);
                                    }

                                }

                                // call the lucky wheel
                                const luckDraw = new LuckDrawWheel('lucky-draw-canvas', 'lucky-draw-spin-button', order.id, order.luckyDrawId, handleCallback);
                                luckDraw.initializeWheel();
                                // add event listener to the spin button
                                const spinButton = document.getElementById('spin-button');
                                if (spinButton && !spinButton.dataset.clickListener) {
                                    spinButton.dataset.clickListener = true;
                                    spinButton.addEventListener('click', () => {
                                        luckDraw.startSpin();
                                    });
                                }
                            }
                        }
                    },
                    error: function (e) {
                        abp.message.error('Error loading lucky draw modal.', 'Lucky Wheel', {});

                        abp.ui.setBusy();
                    },
                    complete: function () {
                        abp.ui.clearBusy();
                    },
                });
            } catch (error) {
                abp.message.error('Error loading lucky draw modal.', 'Lucky Wheel', {});

                abp.ui.clearBusy();
            }

        },

        /**
         * Show Toast Message
         * @param message
         * @param type
         */
        showToast: function (message, type) {
            return app.showMessage(message, type);
        },
        settingUpOrderingMenu: function () {
            // Additional setup for the ordering menu (if needed)
        }


    };

    orderingMenu.init();
})();
