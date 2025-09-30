/**
 * Edit Product Script
 */
'use strict';

//Javascript to handle the hah-pos product add page


const previewTemplate = `<div class="dz-preview dz-file-preview">
<div class="dz-details">
  <div class="dz-thumbnail">
    <img data-dz-thumbnail>
    <span class="dz-nopreview">No preview</span>
    <div class="dz-success-mark"></div>
    <div class="dz-error-mark"></div>
    <div class="dz-error-message"><span data-dz-errormessage></span></div>
    <div class="progress">
      <div class="progress-bar progress-bar-primary" role="progressbar" aria-valuemin="0" aria-valuemax="100" data-dz-uploadprogress></div>
    </div>
  </div>
  <div class="dz-filename" data-dz-name></div>
  <div class="dz-size" data-dz-size></div>
</div>
</div>`;

// create function initial script
function initial() {
  // Comment editor

  const commentEditor = document.querySelector('.comment-editor');

  if (commentEditor) {
    new Quill(commentEditor, {
      modules: {
        toolbar: '.comment-toolbar'
      },
      placeholder: 'Product Description',
      theme: 'snow'
    });
  }

  // previewTemplate: Updated Dropzone default previewTemplate

  // ! Don't change it unless you really know what you are doing


  // ? Start your code from here

  // Basic Dropzone
  const dropzoneElement = document.querySelector('#dropzone-basic');

  // Check if Dropzone instance is already initialized for the element
  if (Dropzone.instances && Dropzone.instances.length > 0) {
    const dropzoneInstance = Dropzone.instances.find(function (instance) {
      return instance.element.id === $(dropzoneElement).attr('id'); // Use .attr('id') to get the ID of the element
    });

    // If found, trigger the file addition process
    // ...
  } else {

    if (dropzoneElement) {
      const myDropzone = new Dropzone(dropzoneElement, {
        previewTemplate: previewTemplate,
        parallelUploads: 1,
        maxFilesize: 5,
        acceptedFiles: '.jpg,.jpeg,.png,.gif',
        addRemoveLinks: true,
        maxFiles: 1
      });
    }
  }

  // Select2
  var select2 = $('.select2');
  if (select2.length) {
    select2.each(function () {
      var $this = $(this);
      $this.wrap('<div class="position-relative"></div>').select2({
        dropdownParent: $this.parent(),
        placeholder: $this.data('placeholder') // for dynamic placeholder
      });
    });
  }
}

// Jquery to handle the hah-pos product add page
$(function () {

  // get productId element
  const productIdElement = $("#EditProductId");

  // hanle when modal shown
  $('#editProductModal')
    .on('show.bs.modal', function (e) {
      // Initial script for all elements
      initial();

      // Get productId
      // const productId = $(e.relatedTarget).data('product-id');
      const productIdString = productIdElement.val();

      // parse productId to integer
      const productId = parseInt(productIdString);

      // check if productId is not null
      if (productId) {
        // Get all product data from /json/Haha/product-list.json then filter by productId
        /*
        {
          "id": 1,
          "product_name": "Food example 1",
          "category": 2,
          "stock": 1,
          "sku": 19472,
          "price": "NT$17",
          "qty": 665,
          "status": 2,
          "image": "product-1.png",
          "product_brand": "Food example 1"
        },
         */
        async function loadProductData(productId) {
          try {
            const response = await fetch('/json/Haha/product-list.json');
            const result = await response.json();

            const product = result.data.find(item => item.id === productId);

            if (!product) {
              console.error("Product not found");
              return;
            }

            // Populate form with product data
            $('#ProductName').val(product.product_name);
            // $('#ProductCategory')?.val(product.category).trigger('change');
            // const select2ProductCategory = $('#ProductCategory');

            // Check if Select2 is initialized
            // if (!select2ProductCategory.hasClass('select2-hidden-accessible')) {
            //   // Initialize Select2 if not initialized
            //   select2ProductCategory.select2();
            // }
            //
            // select2ProductCategory.val(product.category).trigger('change');

            // $('#ProductStock')?.val(product.stock);
            $('#ProductSku').val(product.sku);

            const price = product.price?.replace('NT$', '') ?? 0;
            $('#ProductPrice').val(price);
            // $('#ProductQty').val(product.qty);
            // $('#ProductStatus').val(product.status).trigger('change');

            // set quill editor
            const commentEditor = document.querySelector('.comment-editor');
            if (commentEditor) {
              const quill = new Quill(commentEditor, {
                modules: {
                  toolbar: '.comment-toolbar'
                },
                placeholder: 'Product Description',
                theme: 'snow'
              });

              quill.root.innerHTML = product.product_brand;
            }

            // Check if the Dropzone element exists in the DOM
            const dropzoneElement = $('#dropzone-basic');

            if (dropzoneElement.length > 0) {
              // Ensure Dropzone is initialized for the element
              let dropzoneBasic = Dropzone.forElement('#dropzone-basic');

              if (!dropzoneBasic) {
                // Initialize Dropzone if not already initialized
                dropzoneBasic = new Dropzone(dropzoneElement, {
                  previewTemplate: previewTemplate,
                  parallelUploads: 1,
                  maxFilesize: 5,
                  acceptedFiles: '.jpg,.jpeg,.png,.gif',
                  addRemoveLinks: true,
                  maxFiles: 1
                });
              }

              // Clear any existing files in Dropzone
              dropzoneBasic.removeAllFiles();

              // Create a mock file object for Dropzone
              const mockFile = {
                name: product.image,
                size: 12345,
                type: 'image/jpeg'  // Assuming it's a JPEG image, modify as needed
              };

              // Add file to Dropzone and trigger the events
              dropzoneBasic.emit('addedfile', mockFile);

              dropzoneBasic.files.push(mockFile);

              console.log('File added:', dropzoneBasic.files);

              // Check if the file object is valid
              if (dropzoneBasic.files.length > 0) {

                // Set the correct image path for the thumbnail
                const thumbnailUrl = `/img/haha-images/${product.image}`;

                // Log the thumbnail URL
                console.log(thumbnailUrl);

                // Ensure the file exists before setting the thumbnail
                dropzoneBasic.emit('thumbnail', dropzoneBasic.files[0], thumbnailUrl);

                // Trigger 'complete' event to finalize the file
                dropzoneBasic.emit('complete', dropzoneBasic.files[0]);
              } else {
                // console.error('No files in Dropzone');
              }
            } else {
              console.error('Dropzone element not found');
            }

          } catch (error) {
            console.error("Error loading product data:", error);
          }
        }

        loadProductData(productId);
      }
    })
    .on('hidden.bs.modal', function (e) {
      // remove all dropzone instance
      Dropzone.forElement('#dropzone-basic').removeAllFiles(true);

      // remove all select2 instance
      // $('.select2').select2('destroy');

      // remove all quill instance
      $('.ql-editor').empty();

      // Set null ProductId
      productIdElement.val('');
    });
});
