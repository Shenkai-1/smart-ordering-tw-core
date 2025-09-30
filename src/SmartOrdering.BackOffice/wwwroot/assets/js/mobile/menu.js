(function () {
  function parsePrice(price) {
    return parseFloat(price.replace('NT$', '')); // Remove 'NT$' and convert to number
  }

  function calculateTotal (cartItems) {
    if(!cartItems || cartItems.length === 0) return 0;
    return cartItems.reduce((total, item) => total + (parsePrice(item.price ?? 0) * item.quantity), 0);
  }

  const orderingMenu = {
    totalWalletBalance : 250,
    cartItems : [],
    cartModal: new bootstrap.Modal(document.getElementById('cart-modal')),
    orderConfirmationModal: new bootstrap.Modal(document.getElementById('order-confirmation-modal')),
    faceVerificationModal: new bootstrap.Modal(document.getElementById('face-verification-modal')),
    reset: function () {
      const video = document.getElementById('video');
      if (video.srcObject) {
        video.srcObject.getTracks().forEach(track => track.stop());
      }

      // reset face detection
      window.resetFaceDetection();
    },
    init: function () {

      window.totalWalletBalance = this.totalWalletBalance;
      window.cartItems = this.cartItems;

      this.handleEvents();
      this.handleOrderConfirmation();
      this.settingUpOrderingMenu();
      // this.initialFaceVerification();

      // Handle when page is reloaded or closed
      window.addEventListener('beforeunload', (event) => {
        // Clear cart items
        this.reset();
      });
    },
    handleEvents() {
      const root = this;
      document.addEventListener('DOMContentLoaded', (event) => {
        const productList = document.querySelector('.product-list');
        const productDetailModal = new bootstrap.Modal(document.getElementById('product-detail-modal'));
        const productDetailContent = document.getElementById('product-detail-content');
        const tabs = document.querySelectorAll('.tab');
        const paginationButtons = document.querySelectorAll('.pagination button');
        const viewToggleButton = document.querySelector('#view-toggle');
        const cartCount = document.getElementById('cart-count');
        const cartItemsList = document.querySelector('#cart-items-list');
        let totalPriceElement = document.getElementById("total-price");
        let currentPage = 1;
        const itemsPerPage = 6;
        let allProducts = [];
        let products = [];
        let walletBalance = totalWalletBalance; // Wallet balance in NT$
        const walletBalanceDisplay = document.getElementById('wallet-balance');
        const addToCartBtn = document.querySelector('#product-detail-modal .add-to-cart');

        // Display wallet balance
        if (walletBalanceDisplay) {
          walletBalanceDisplay.textContent = `${walletBalance} points`;
        }

        // Load products from JSON
        fetch('/json/Haha/product-list.json')
          .then((response) => response.json())
          .then((data) => {
            allProducts = data.data;
            products = [...allProducts];
            renderProducts();
            setupPagination();
          });

        // Render products
        function renderProducts() {
          productList.innerHTML = ''; // Clear the product list

          // apply pagination
          const startIndex = (currentPage - 1) * itemsPerPage;
          const endIndex = startIndex + itemsPerPage;

          const currentProducts = products.slice(startIndex, endIndex);

          currentProducts.forEach((product) => {
            const productDiv = document.createElement('div');
            productDiv.classList.add('product');
            // set data-id to productDiv
            productDiv.setAttribute('data-id', product.id);
            productDiv.innerHTML = `
              <div>
                <img src="/img/haha-images/${product.image}" alt="${product.product_name}" class="img-fluid mb-2">
                <h6 class="mb-2" style="font-weight: 400;">${product.product_name}</h6>
                <!--<p class="p-0 m-0 mb-2" style="font-size: 0.95rem;">${product.description || product.product_brand || 'No description available.'}</p>-->
                <div class="price">NT$ ${parsePrice(product.price)}</div>
              </div>
              <div class="align-content-center">
                <button class="btn btn-primary product-list-item-add-to-cart" data-id="${product.id}">Add to Cart</button>
              </div>
            `;
            productList.appendChild(productDiv);

            // Add event listener to view product product-list-item-add-to-cart
            const viewDetailBtn = productDiv.querySelector('.product-list-item-add-to-cart');
            viewDetailBtn.addEventListener('click', function () {
              const productId = this.getAttribute('data-id');
              const selectedProduct = products.find(product => product.id == productId);
              showProductDetailModal(selectedProduct);
            });

            // Add event listener to card class product-list-item
            productDiv.addEventListener('click', function () {
              const productId = this.getAttribute('data-id');
              const selectedProduct = products.find(product => product.id == productId);
              showProductDetailModal(selectedProduct);
            });
          });
        }

        // Show product details in the modal
        function showProductDetailModal(product) {

          // calculate wallet balance

          // get items in cart
          // const cartItems = cart.map(item => item.quantity).reduce((a, b) => a + b, 0);
          // const remainingBalance = walletBalance - calculateTotal();

          productDetailContent.innerHTML = `
            <div class="product-detail">
            <div class="d-flex justify-content-between">
              <img src="/img/haha-images/${product.image}" alt="${product.product_name}" class="w-50">
              <div class="d-flex flex-column align-items-end">
                <h2 class="price text-primary p-0 m-0">${product.price}</h2>
                <h4 id="wallet-balance" class="text-success p-0 m-0">${walletBalance} points</h4>
                <p class="text-success">e-Wallet balance</p>
              </div>
              </div>
              <h2 class="price text-primary p-0 m-0">${product.product_name}</h2>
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
            addToCartBtn.textContent = ('Add to Cart - ' + product.price).toUpperCase();
            addToCartBtn.onclick = () => {
              // get quantity
              const quantity = parseInt(document.querySelector('#product-detail-modal .quantity').value);
              addToCart(product, quantity);
            }
          }


          // Open the modal
          productDetailModal.show();
        }

        // Add product to cart
        function addToCart(product, quantity = 1) {

          // Check if the wallet balance is enough
          // const total = calculateTotal();
          const itemTotal = quantity * parseFloat(product.price.replace('NT$', ''));
          if (itemTotal > walletBalance) {
            // alert("Not enough wallet balance!");
            root.showToast('Not enough wallet balance! Please top up your wallet at the counter.', 'error');

            return;
          }

          const existingProduct = cartItems.find(item => item.id === product.id);
          if (existingProduct) {
            existingProduct.quantity += quantity;
          } else {
            cartItems.push({...product, quantity: quantity});
          }
          updateCartBadge();

          // Update wallet balance
          walletBalance = walletBalance - itemTotal;

          // close modal
          productDetailModal.hide();

          // show success message
          root.showToast('Product added to cart!', 'success');

        }

        // Update cart badge
        function updateCartBadge() {
          const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
          cartCount.textContent = totalItems;
        }

        // Calculate total price in cart
        function calculateTotal() {
          return cartItems.reduce((total, item) => total + (parsePrice(item.price) * item.quantity), 0);
        }
          // Open Cart Modal
        document.querySelector('#view-cart-btn').addEventListener('click', function () {
          // check if there are items in the cart
          if(!cartItems || cartItems.length === 0){
            root.showToast('No items in cart!', 'error');
            return;
          }

          renderCartItems();
          $('#cart-modal').modal('show');
        });

        // Render Cart Items
        function renderCartItems() {
          cartItemsList.innerHTML = "";
          cartItems.forEach((item, index) => {
            const itemElement = document.createElement("div");
            itemElement.className = "cart-item d-flex justify-content-between align-items-center mb-3 border-bottom pb-3";
            itemElement.innerHTML = `
        <div class="item-info d-flex align-items-center">
          <img src="/img/haha-images/${item.image}" alt="${item.name}" class="item-img rounded"
               style="width: 64px; height: 64px; object-fit: cover; margin-right: 15px;">
          <div class="me-2">
            <h6 class="item-name mb-1">${item.product_name}</h6>
            <p class="item-price mb-0 text-muted">${item.price}</p>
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

          updateTotalPrice();

          if(!cartItems || cartItems.length === 0){
            cartItemsList.innerHTML = "<p class='text-center'>No items in cart</p>";

            // disable checkout button
            document.getElementById('checkout-btn').disabled = true;
          }
          else {
            // enable checkout button
            document.getElementById('checkout-btn').disabled = false;
          }
        }

        // Update Total Price
        function updateTotalPrice() {
          const total = cartItems.reduce((sum, item) => sum + parsePrice(item.price) * item.quantity, 0);

          if(!totalPriceElement){
            totalPriceElement = document.getElementById("total-price");
          }

          totalPriceElement.textContent = `NT$ ${total}`;
        }

        // Event Delegation for Quantity Changes
        cartItemsList.addEventListener("click", (e) => {
          if (e.target.classList.contains("decrement-quantity")) {
            const index = e.target.nextElementSibling.dataset.index;
            if (cartItems[index].quantity > 1) {
              cartItems[index].quantity -= 1;
            }
          } else if (e.target.classList.contains("increment-quantity")) {
            const index = e.target.previousElementSibling.dataset.index;
            cartItems[index].quantity += 1;
          }
          renderCartItems();
        });

        cartItemsList.addEventListener("input", (e) => {
          if (e.target.classList.contains("quantity-input")) {
            const index = e.target.dataset.index;
            const value = parseInt(e.target.value, 10);
            cartItems[index].quantity = isNaN(value) || value < 1 ? 1 : value;
            renderCartItems();
          }
        });

        // Handle tabs
        tabs.forEach((tab) => {
          tab.addEventListener('click', () => {
            document.querySelector('.tab.active').classList.remove('active');
            tab.classList.add('active');

            const category = tab.dataset.category;
            products = allProducts.filter((product) =>
              category === 'all' ? true : product.category.toString() === category
            );
            renderProducts();
            setupPagination();
          });
        });

        // Pagination setup
        function setupPagination() {
          const totalPages = Math.ceil(products.length / itemsPerPage);
          const paginationContainer = document.querySelector('.pagination');
          paginationContainer.innerHTML = ''; // Clear existing pagination

          for (let i = 1; i <= totalPages; i++) {
            const button = document.createElement('button');
            button.textContent = i;
            button.classList.add('page-button');
            button.addEventListener('click', () => {
              currentPage = i;
              renderProducts();
            });
            paginationContainer.appendChild(button);
          }
        }

        // Handle view toggle button click
        viewToggleButton.addEventListener('click', function () {
          const currentView = this.getAttribute('data-view');

          if (currentView === 'grid') {
            this.setAttribute('data-view', 'list');
            this.innerHTML = '<i class="ti ti-layout-list"></i>'; // Icon for List View
          } else {
            this.setAttribute('data-view', 'grid');
            this.innerHTML = '<i class="ti ti-layout-grid"></i>'; // Icon for Grid View
          }

          toggleProductView(currentView);
        });

        // Toggle between grid and list view
        function toggleProductView(view) {
          const productListElement = document.getElementById('product-list');

          if (view === 'grid') {
            productListElement.classList.remove('list-view');
            productListElement.classList.add('grid-view');
          } else {
            productListElement.classList.remove('grid-view');
            productListElement.classList.add('list-view');
          }
        }


        // handle modal close event
        productDetailModal._element.addEventListener('hidden.bs.modal', function () {

          // clear quantity input & notes
          document.querySelector('#product-detail-modal .quantity').value = 1;
          document.querySelector('#product-detail-modal .notes').value = '';
        });

        // cart-modal
        $('#cart-modal').on('hidden.bs.modal', function (e) {
          // do something...
        });

        // handle checkout-btn
        const checkOutButtonElement = document.getElementById('checkout-btn');
        if(checkOutButtonElement) {
          checkOutButtonElement.addEventListener('click', (event) => {
            event.preventDefault();

            // check if total price with totalWalletBalance
            const total = calculateTotal();
            if(total > totalWalletBalance){
              root.showToast('Not enough wallet balance! Please top up your wallet at the counter.', 'error');
              return;
            }

            // hide modal
            $('#cart-modal').modal('hide');

            // show success message
            root.showToast('Checkout successful!', 'success');

            // show order confirmation modal
            // $('#order-confirmation-modal').modal('show');
            // this.handleOrderConfirmation();
          });
        }
      });
    },
    handleOrderConfirmation: function () {
      const _this = this;
      document.addEventListener("DOMContentLoaded", () => {
        const orderConfirmationCartItemsList = document.getElementById("order-items-list");
        const orderConfirmationTotalPriceElement = document.getElementById("order-total-price");
        // const orderConfirmationModal = new bootstrap.Modal(document.getElementById("order-confirmation-modal"));
        const orderConfirmationConfirmOrderButton = document.getElementById("confirm-order-btn");

        let orderConfirmationCartItems = cartItems;

        // Render Order Items in the Modal
        function orderConfirmationRenderOrderItems() {
          orderConfirmationCartItemsList.innerHTML = "";
          orderConfirmationCartItems.forEach(item => {

            // calculate total price
           const itemPrice = parsePrice(item.price ?? 0);
           const totalPrice = itemPrice * item.quantity;

            const orderConfirmationItemElement = document.createElement("div");
            orderConfirmationItemElement.className = "order-item d-flex justify-content-between align-items-center mb-3 border-bottom pb-3";
            orderConfirmationItemElement.innerHTML = `
        <div class="item-info d-flex align-items-center">
          <img src="/img/haha-images/${item.image}" alt="${item.name}" class="item-img rounded"
               style="width: 80px; height: 80px; object-fit: cover; margin-right: 15px;">
          <div>
            <h5 class="item-name mb-1">${item.product_name}</h5>
            <p class="item-price mb-0 text-muted">NT$ ${itemPrice}</p>
          <p class="mb-0">x ${item.quantity}</p>
          </div>
        </div>
        <div class="item-quantity d-flex align-items-center">
          <h5 class="mb-0 display-5">NT$ ${totalPrice}</h5>
        </div>
      `;
            orderConfirmationCartItemsList.appendChild(orderConfirmationItemElement);
          });

          orderConfirmationUpdateTotalPrice();
        }

        // Update Total Price
        function orderConfirmationUpdateTotalPrice() {
          const orderConfirmationTotal = orderConfirmationCartItems.reduce((sum, item) => sum + parsePrice(item.price) * item.quantity, 0);
          orderConfirmationTotalPriceElement.textContent = `NT$ ${orderConfirmationTotal}`;
        }

        // Open Order Confirmation Modal
        function orderConfirmationOpenModal() {
          orderConfirmationRenderOrderItems();
          _this.orderConfirmationModal.show();
        }

        // Handle Confirm Order
        orderConfirmationConfirmOrderButton.addEventListener("click", async () => {

          // Ensure items are not empty
          if (orderConfirmationCartItems.length === 0) {
            console.error("No items in the cart.");
            this.showToast('No items in the cart!', 'error');
            return;
          }

          const orderConfirmationUserNotes = document.getElementById("user-notes").value;
          const orderConfirmationOrderDetails = {
            items: orderConfirmationCartItems,
            total: orderConfirmationCartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
            notes: orderConfirmationUserNotes
          };

          // Submit the order details (you can send it to the server or handle accordingly)
          console.log("Order confirmed:", orderConfirmationOrderDetails);

          // Close the modal after confirming the order
          _this.orderConfirmationModal.hide();

          // Optionally, clear the cart or perform other actions
          // orderConfirmationCartItems = [];
          // orderConfirmationRenderOrderItems();  // Assuming there's a function to update the cart view

          // Show face verification modal
          // await faceVerificationModal.show() then start face verification
          await new Promise((resolve) => {
            _this.faceVerificationModal.show();
            resolve();
          }).then(() => {
            // Start face verification
            _this.startFaceVerification();
          }
          );
        });

        // Initial Trigger for Order Confirmation Modal (e.g., when the user clicks Checkout)
        document.getElementById("checkout-btn").addEventListener("click", orderConfirmationOpenModal);

        // Initial Render (if needed)
        orderConfirmationRenderOrderItems();
      });
    },
    startFaceVerification: function () {
      const _this = this;
      // Initial face verification (if needed)

      // call face-api to start face detection and draw on canvas.
      if(detectFaceAndDrawBoundary) {
        detectFaceAndDrawBoundary('video');
      }

      // handle face verification
      const faceVerificationModal = _this.faceVerificationModal;
      const faceVerificationConfirmButton = document.getElementById("face-verification-confirm-btn");
      const faceVerificationCancelButton = document.getElementById("face-verification-cancel-btn");
      const faceVerificationFailureButton = document.getElementById("face-verification-failure-btn");

      // handle confirm button
      faceVerificationConfirmButton.addEventListener("click", async () => {
        // faceVerificationModal.hide();
        _this.showToast('Face verification successful!', 'success');
        faceVerificationModal.hide();
        _this.reset();

        // Reset the cart items and calculate the wallet balance
        _this.totalWalletBalance = _this.totalWalletBalance - _this.calculateTotal();
        _this.cartItems = [];

        // Update cart badge UI
        const cartCount = document.getElementById('cart-count');
        cartCount.textContent = 0;

        // Clear the cart items list
        const cartItemsList = document.querySelector('#cart-items-list');
        cartItemsList.innerHTML = '';

        // clear order confirmation List
        const orderItemsList = document.getElementById("order-items-list");
        orderItemsList.innerHTML = '';

        // GO TO NEXT PHASE : SHOW RECEIPT
        _this.showReceipt();
      });

      // handle failure button
      faceVerificationFailureButton.addEventListener("click", async () => {
        // faceVerificationModal.hide();
        _this.showToast('Face verification failed!', 'error');
        faceVerificationModal.hide();
        _this.reset();

        // Keep the cart items and wallet balance

        // Come back to the ordering menu
        // TODO: Add a way to retry face verification
      });

      // handle cancel button OR close button OR modal close event
      // faceVerificationCancelButton.addEventListener("click", () => {
      //   // faceVerificationModal.hide();
      //   _this.reset();
      // });

      faceVerificationModal._element.addEventListener('hidden.bs.modal', function () {
        _this.reset();
      });

      // End of face verification.
    },
    showReceipt: function () {
      // Show receipt after successful face verification
      // alert("Receipt will be shown here.");
      this.showToast('Receipt will be shown here.', 'success');
    },
    showToast: function (message, icon) {
      // Show toast notification
      Swal.fire({
        icon: icon,
        text: message,
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        customClass: {
          popup: 'colored-toast',
        },
        timer: 1500,
      });
    },
    settingUpOrderingMenu: function () {
      // Additional setup for the ordering menu (if needed)
    },
    calculateTotal: function () {
      return calculateTotal(this.cartItems);
    }
  };

  orderingMenu.init();
})();
