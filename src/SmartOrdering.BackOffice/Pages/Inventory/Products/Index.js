(function() {
  // Define the page module  
  const PageModule = {
    dataTableProduct: null,
    /**
     * Entry point for the module.
     * Initializes events, plugins, or dynamic UI behavior.
     */
    init: function() {
      console.log('PageModule initialized.');

      // override abp configuration
      abp.ajax.logError = function(error) {
        // Do nothing.
      };

      // Hide AbpContentToolbar
      $('#AbpContentToolbar').hide();

      // Call sub-initializers for specific features
      this.setupGlobalVariables();
      this.initializePlugins();
      this.setupEventHandlers();
      // this.handleShowDataMaterialClick();
      this.setupDataTable();
      this.setupFormValidation();
    },
    /**
     * Initializes event handlers for the page.
     */
    setupEventHandlers: function() {
      const $this = this;
      const $datatables = $('.datatables-product-list');

      // Handle click on the edit button
      $datatables.on('click', '.edit', this.handleEditClick.bind(this));

      // Handle click on the delete button
      $datatables.on('click', '.delete', this.handleDeleteClick.bind(this));


      // Handle click on the modals product material button

      $datatables.on('click', '.add', function(event) {
        const data = $this.dataTableProduct.row($(event.target).parents('tr')).data();
        $this.handleShowProductMaterialClick(data);
      });

      // $datatables.on('click', '.addshow', this.handleShowAddProductMaterialClick.bind(this));
      // $datatables.on('click', '.deletematerial', this.handleDeleteMaterialClick.bind(this));
      // Handle search input
      $datatables.on('keyup', 'input[type="search"]', function() {
        // dataTableProduct.search(this.value).draw();
      });

      // Handle offcanvas events
      const offcanvasAppProductList = document.getElementById('offcanvasAppProductList');
      offcanvasAppProductList.addEventListener('hidden.bs.offcanvas', this.handleOffcanvasClose.bind(this));
      offcanvasAppProductList.addEventListener('shown.bs.offcanvas', this.handleOffcanvasShown.bind(this));

      // Handle form submit
      // TODO: Handle form submit here

      // Handle form product image change
      const productImage = document.getElementById('product-image');
      productImage.addEventListener('change', this.handleProductImageChange.bind(this));

      
    },

    /**
     * Initializes plugins and sets up table.
     */
    initializePlugins: function() {
      const $datatables = $('.datatables-product-list');

      // Initialize datatable
      if ($datatables.length) {
        this.dataTableProduct = $datatables.DataTable({
          order: [2, 'asc'], //set any columns order asc/desc
          processing: true,
          serverSide: true,
          paging: true,
          // ajax: abp.libs.datatables.createAjax(
          //   productService.getList
          // ),
          ajax: function(data, callback, settings) {
            // Get form data
            const input = {};
            input.filter = data.search.value;
            input.categoryId = $('.product_category select').val();
            input.status = $('.product_status select').val();
            input.currency = $('.product_currency select').val();
            const stockStatus = $('.product_stock_status select').val();
            if (stockStatus === '1') {
              input.isOutOfStock = true;
            } else if (stockStatus === '0') {
              input.isOutOfStock = false;
            } else {
              input.isOutOfStock = null;
            }
            input.maxResultCount = data.length;
            input.skipCount = data.start;
            input.sorting = data.columns[data.order[0].column].data + ' ' + data.order[0].dir;

            // Call API to get product list
            productService.getList(input, {
              abpHandleError: false //DISABLE AUTO ERROR HANDLING
            })
                // Success
                .then(function(response) {
                  // console.log('Response:', response); // => enable this line to see response data in console for debugging.

                  // Prepare data for datatable
                  const data = {
                    draw: response.draw,
                    recordsTotal: response.totalCount,
                    recordsFiltered: response.totalCount,
                    data: response.items
                  };

                  // Call callback function to update datatable
                  callback(data);
                })
                // Error
                .catch(function(error) {
                  console.error('Error:', error);
                  // Show error alert abp.notify.error
                  abp.notify.error(localize('Error') + ': ' + error.message);
                });
          },
          columns: [
            // columns according to JSON data
            { data: '' },
            { data: 'id' },
            { data: 'name' },
            { data: 'price' },
            { data: 'isOutOfStock' },
            { data: 'status' },
            { data: 'categoryName' },
            // TODO: Add other columns here if needed
            // { data: 'creationTime' },
            { data: 'lastModificationTime' },
            { data: '' }
          ],
          columnDefs: [
            {
              // For Responsive
              className: 'control',
              searchable: false,
              orderable: false,
              responsivePriority: 1,
              targets: 0,
              render: function(data, type, full, meta) {
                return '';
              }
            },
            {
              // For Checkboxes
              targets: 1,
              orderable: false,
              searchable: false,
              responsivePriority: 4,
              render: function() {
                return '<input type="checkbox" class="dt-checkboxes form-check-input">';
              },
              checkboxes: {
                selectAllRender: '<input type="checkbox" class="form-check-input">'
              }
            },
            {
              targets: 2,
              responsivePriority: 2,
              flex: 75,
              title: localize('Name'),
              data: 'name',
              orderable: true,
              searchable: true,
              render: function(data, type, full, meta) {
                const imgUrl = full.imageUrl || noImage64;
                const img = `<img src="${imgUrl}" 
                     class="img-fluid rounded" 
                     style="max-width: 48px; height: auto;" 
                     alt="Image"
                     onerror="this.src='${noImage64}'" />`;

                return '<div class="d-flex align-items-center">' + img + '<span class="user-name ms-3">' + data + '</span></div>';

              }
            },

            {
              targets: 3,
              responsivePriority: 3,
              title: localize('Price'),
              data: 'price',
              className: 'text-start',
              orderable: true,
              searchable: true,
              render: function(data, type, full, meta) {

                const currency = currencyObj[full.currency].title ?? '???';

                // return with thousand separator
                return data ? `<small>${currency}</small>  ` + data.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') : '';
              }
            },

            {
              targets: 4,
              responsivePriority: 4,
              title: localize('OutOfStock'),
              data: 'isOutOfStock',
              orderable: false,
              className: 'text-center',
              searchable: false,
              render: function(data) {
                return data ? '<span class="badge bg-label-danger">' + localize('OutOfStock') + '</span>' : '<span class="badge bg-label-success">' + localize('InStock') + '</span>';
              }
            },

            {
              targets: 5,
              responsivePriority: 5,
              title: localize('Status'),
              data: 'status',
              className: 'text-center',
              orderable: true,
              searchable: true,
              render: function(data) {
                const $status = data;
                return (
                    '<span class="badge ' + statusObj[$status].class + '" text-capitalized>' + statusObj[$status].title + '</span>'
                );
              }
            },

            {
              targets: 6,
              responsivePriority: 6,
              title: localize('Category'),
              data: 'categoryName',
              orderable: true,
              searchable: true,
              render: function(data) {
                return data ? data : ''; // or any other data manipulation
              }
            },
            // {
            //   // next index by adding fields length
            //   targets: 7,
            //   responsivePriority: 7,
            //   title: localize('CreationTime'),
            //   data: 'creationTime',
            //   visible: false,
            //   render: function(data) {
            //     // to localize date time (Taiwan timezone)
            //     return formatDate(data);
            //   }
            // },
            // lastModificationTime
            {
              targets: 7,
              responsivePriority: 7,
              width: '128px',
              flex: 1,
              title: localize('LastModificationTime'),
              data: 'lastModificationTime',
              render: function(data, type, full, meta) {

                // null check
                if (data === null) {
                  return formatDate(full.creationTime);
                }

                // to localize date time (Taiwan timezone)
                return formatDate(data);
              }
            },
            {
              targets: -1,
              searchable: false,
              orderable: false,
              title: localize('Actions'),
              render: function(data, type, full, meta) {
                //return (
                //  '<div class="d-flex align-items-sm-center justify-content-sm-center">' +
                //  '<button class="edit btn btn-icon btn-text-secondary rounded-pill waves-effect waves-light"><i class="ti ti-edit"></i></button>' +
                //  '<button class="btn btn-icon btn-text-secondary rounded-pill waves-effect waves-light dropdown-toggle hide-arrow" data-bs-toggle="dropdown"><i class="ti ti-dots-vertical ti-md"></i></button>' +
                //  '<div class="dropdown-menu dropdown-menu-end m-0">' +
                //  `<a href="javascript:0;" class="delete dropdown-item">${localize('Delete')}</a>` +
                //  '</div>' +
                //  '</div>'
                //);
                return (
                    '<div class="d-flex align-items-sm-center justify-content-sm-center">' +
                    '<button class="add btn btn-icon btn-text-secondary rounded-pill waves-effect waves-light">' +
                    '<i class="ti ti-receipt"></i>' + // Icon cho modal
                    '</button>' +
                    '<button class="edit btn btn-icon btn-text-secondary rounded-pill waves-effect waves-light"><i class="ti ti-edit"></i></button>' +
                    '<button class="btn btn-icon btn-text-secondary rounded-pill waves-effect waves-light dropdown-toggle hide-arrow" data-bs-toggle="dropdown"><i class="ti ti-dots-vertical ti-md"></i></button>' +
                    '<div class="dropdown-menu dropdown-menu-end m-0">' +
                    `<a href="javascript:0;" class="delete dropdown-item">${localize('Delete')}</a>` +
                    '</div>' +
                    '</div>'
                );
              }
            }
          ],
          dom: '<"card-header flex-column flex-md-row"<"head-label"><"dt-action-buttons text-end pt-6 pt-md-0"B>>' +
              '<"row"<"col-sm-12 col-md-6 d-flex align-items-center justify-content-center justify-content-md-start"' +
              '<"dataTables_filter product_category">' +  // Category filter    
              '<"dataTables_filter product_currency">' +  // Currency filter
              '<"dataTables_filter product_status">' +  // Status filter      
              '<"dataTables_filter product_stock_status">' +  // Stock status filter
              '><"col-sm-12 col-md-6 d-flex justify-content-center justify-content-md-end mt-n6 mt-md-0"f>' +
              '' + // Status filter // TODO: Uncomment this line if you want to show status filter
              '>' +
              // 'r' +  // This is where the processing indicator (spinner) will appear
              't' +  // Table body
              // '<"row"<"col-sm-12 col-md-6"<"d-flex align-items-center justify-content-center justify-content-md-start"li>><"col-sm-12 col-md-6"p>>',
              '<"row"<"col-sm-12 col-md-6"<"d-flex align-items-center justify-content-center justify-content-md-start"li>><"col-sm-12 col-md-6"p>>',
          lengthMenu: [7, 10, 20, 50, 70, 100], //for length of menu
          language: {
            info: localizeAbp('PagerInfo'),
            infoFiltered: localizeAbp('PagerInfoFiltered'),
            infoEmpty: localizeAbp('PagerInfoEmpty'),
            search: '', // localizeAbp("PagerSearch"),
            processing: localizeAbp('ProcessingWithThreeDot'),
            loadingRecords: localizeAbp('LoadingWithThreeDot'),
            sLengthMenu: '_MENU_',
            // lengthMenu: localizeAbp("PagerShowMenuEntries"),
            emptyTable: localizeAbp('NoDataAvailableInDatatable'),
            searchPlaceholder: localizeAbp('Search') + '...',
            paginate: {
              next: '<i class="ti ti-chevron-right ti-sm"></i>',
              previous: '<i class="ti ti-chevron-left ti-sm"></i>',
              first: localizeAbp('PagerFirst'),
              last: localizeAbp('PagerLast')
              // previous: localizeAbp("PagerPrevious"),
              // next: localizeAbp("PagerNext")
            }
          },
          // Button for offcanvas
          buttons: [
            // refresh button
            {
              text: `<i class="ti ti-reload ti-xs"></i> <span class="d-none d-sm-inline-block">${localize('Refresh')}</span>`,
              className: 'btn btn-label-primary waves-effect waves-light me-2 border-none',
              action: function(e, dt, node, config) {
                dt.ajax.reload();
              }
            },
            {
              text: '<i class="ti ti-plus ti-xs me-0 me-sm-2"></i><span class="d-none d-sm-inline-block">' + localize('AddNew') + '</span>',
              className: 'add-new btn btn-primary waves-effect waves-light',
              attr: {
                'data-bs-toggle': 'offcanvas',
                'data-bs-target': '#offcanvasAppProductList'
              }
            }
          ],
          // For responsive popup
          responsive: {
            details: {
              display: $.fn.dataTable.Responsive.display.modal({
                header: function(row) {
                  const data = row.data();
                  // return 'Details of ' + data['name'];
                  return localize('DetailsOf') + ' ' + data['name'];
                }
              }),
              type: 'column',
              renderer: function(api, rowIdx, columns) {
                const data = $.map(columns, function(col, i) {
                  return col.title !== '' // ? Do not show row in modal popup if title is blank (for check box)
                      ? '<tr data-dt-row="' +
                      col.rowIndex +
                      '" data-dt-column="' +
                      col.columnIndex +
                      '">' +
                      '<td> ' +
                      col.title +
                      ':' +
                      '</td> ' +
                      '<td class="ps-0">' +
                      col.data +
                      '</td>' +
                      '</tr>'
                      : '';
                }).join('');

                return data ? $('<table class="table"/><tbody />').append(data) : false;
              }
            }
          },
          initComplete: function() {

            $('.card-header').after('<hr class="my-0">');

            // Move all the buttons of the datatable to the element #AbpContentToolbar second div.col
            // $('.dt-action-buttons').appendTo('#AbpContentToolbar .col:last-child');

            const table = this.api();

            // Bind Category filter
            {
              const select = $(
                  `<select class="form-select text-capitalize">
                        <option value="">${localize('Category')}</option>
                    </select>`
              );

              // Append to the category filter
              select.appendTo('.product_category').on('change', function() {
                // reload table
                table.ajax.reload();
              });

              try {
                // Get category list lookup from server
                const categoryService = smartOrdering.categories.category;

                // Call API to get category list
                categoryService.getLookup({
                  abpHandleError: false //DISABLE AUTO ERROR HANDLING
                })
                    // Success
                    .then(function(response) {
                      // sort category list by name
                      const categoryList = response.items.sort(function(a, b) {
                        return a.name.localeCompare(b.name);
                      });
                      for (const category of categoryList) {
                        select.append('<option value="' + category.id + '">' + category.name + '</option>');
                      }
                    })
                    // Error
                    .catch(function(error) {
                      console.error('Error:', error);
                      // Show error alert abp.notify.error
                      abp.notify.error(localize('Error') + ': ' + error.message);
                    });
              } catch (error) {
                console.error('Error:', error);
                // Show error alert abp.notify.error
                abp.notify.error(localize('Error') + ': ' + error.message);
              }
            }

            // Bind Status filter
            {
              const select = $(
                  `<select class="form-select text-capitalize">
                        <option value="">${localize('Status')}</option>
                    </select>`
              )
                  .appendTo('.product_status')
                  .on('change', function() {
                    // reload table
                    table.ajax.reload();
                  });

              // sort status object by title
              const statusKeys = Object.keys(statusObj).sort(function(a, b) {
                return statusObj[a].title.localeCompare(statusObj[b].title);
              });
              for (const key in statusKeys) {
                if (statusObj.hasOwnProperty(key)) {
                  select.append('<option value="' + key + '">' + statusObj[key].title + '</option>');
                }
              }
            }

            // Bind Currency filter
            {
              const select = $(
                  `<select class="form-select text-capitalize">
                        <option value="">${localize('Currency')}</option>
                    </select>`
              )
                  .appendTo('.product_currency')
                  .on('change', function() {
                    // reload table
                    table.ajax.reload();
                  });

              // sort currency object by title
              const currencyKeys = Object.keys(currencyObj).sort(function(a, b) {
                return currencyObj[a].title.localeCompare(currencyObj[b].title);
              });
              for (const key in currencyKeys) {
                if (currencyObj.hasOwnProperty(key)) {
                  select.append('<option value="' + key + '">' + currencyObj[key].title + '</option>');
                }
              }
            }

            // Bind Stock Status filter
            {
              const select = $(
                  `<select class="form-select text-capitalize">
                        <option value="">${localize('Inventory')}</option>
                    </select>`
              )
                  .appendTo('.product_stock_status')
                  .on('change', function() {
                    // reload table
                    table.ajax.reload();
                  });

              for (const key in isOutOfStockObj) {
                if (isOutOfStockObj.hasOwnProperty(key)) {
                  select.append('<option value="' + key + '">' + isOutOfStockObj[key].title + '</option>');
                }
              }
            }

            // Add label to the header
            $('.head-label').html('<h5 class="card-title">' + localize('Product') + '</h5>');
          }
        });

        // Table event handlers

        // Set up datatable CSS
        this.setupDataTableCSS();

        // Show and hide ABP loading spinner during table requests
        $datatables.on('preXhr.dt', function() {
          abp.ui.setBusy();
        });

        $datatables.on('xhr.dt', function() {
          abp.ui.clearBusy();
        });
      }
    },


    /**
     * Sets up the global variables.
     */
    setupGlobalVariables: function() {

      // Global variables
      window.localizeAbp = function(key) {
        return abp.localization.getResource('AbpUi')(key);
      };
      window.localize = abp.localization.getResource('BackOffice');       // BackOffice localization (this module)

      // Define status object
      window.statusObj = {
        1: { title: localize('Active'), class: 'bg-label-success' },
        0: { title: localize('Inactive'), class: 'bg-label-danger' }
      };

      // Define currency object
      window.currencyObj = {
        0: { title: localize('NT$'), class: 'bg-label-success' },
        1: { title: localize('US$'), class: 'bg-label-primary' }
      };

      // Out or In stock
      window.isOutOfStockObj = {
        1: { title: localize('OutOfStock'), class: 'bg-label-danger' },
        0: { title: localize('InStock'), class: 'bg-label-success' }
      };

      // Define no image
      window.noImage64 = '/images/misc/no-image-64.png';
      window.noImage128 = '/images/misc/no-image-128.png';

      // Define product service
      window.productService = smartOrdering.products.product;

      // Define function formatDate
      window.formatDate = function(date) {
        return luxon.DateTime.fromISO(date, { zone: 'utc' })
            .setZone('Asia/Taipei')
            .toLocaleString(luxon.DateTime.DATETIME_SHORT);
      };

      // DataTable initialization here (already handled in initializePlugins)
    },

    setupDataTable: function() {

      // DataTable initialization here (already handled in initializePlugins)
    },

    /**
     * Sets up custom DataTable CSS.
     */
    setupDataTableCSS: function() {
      $('.dt-action-buttons').addClass('pt-0');
      $('.dataTables_filter').addClass('me-3 mb-sm-6 mb-0 ps-0');
      $('.dataTables_length').addClass('m-0 pt-2 me-3');
      setTimeout(() => {
        $('.dataTables_filter .form-control')
            .removeClass('form-control-sm')
            .addClass('ms-0')
            .removeClass('form-select-sm')
            .addClass('ms-0');
      }, 300);
    },

    /**
     * Handles click event on the edit button.
     * @param {Event} event The event object.
     */
    handleEditClick: function(event) {
      const data = this.dataTableProduct.row($(event.target).parents('tr')).data();
      const offcanvas = document.getElementById('offcanvasAppProductList');
      const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);

      // Show offcanvas if it's not already shown
      if (!offcanvasBS) {
        new bootstrap.Offcanvas(offcanvas).show();
      } else {
        offcanvasBS.show();
      }

      // Fill the form with product data
      this.populateForm(data);
    },

    /**
     * Handles click event on the delete button.
     * @param {Event} event The event object.
     */
    handleDeleteClick: function(event) {
      const data = this.dataTableProduct.row($(event.target).parents('tr')).data();
      const productService = smartOrdering.products.product;

      abp.message.confirm(`${localize('DeleteConfirmation')} ${localize('Product')} ${data.name}?`)
          .then(function(confirmed) {
            if (confirmed) {
              // Call API to delete product
              productService.delete(data.id, { abpHandleError: false })
                  .then(function(response) {
                    abp.notify.success(`${localize('Product')} ${data.name} ${localize('DeletedSuccess')}`);
                    const dt = $('.datatables-product-list').DataTable();
                    dt.ajax.reload();
                  })
                  .catch(function(error) {
                    abp.notify.error(`${localize('Error')}: ${error.message}`);
                  });
            }
          });
    },
    // handleDeleteMaterialClick: function(event) {
    //
    //   const data = this.dataTableProductMaterial.row($(event.target).parents('tr')).data();
    //   const productService = smartOrdering.products.product;
    //   const productMaterialService = smartOrdering.products.material;
    //
    //   abp.message.confirm(`${localize('DeleteConfirmation')} ${localize('Material')} ${data.name}?`)
    //     .then(function(confirmed) {
    //       if (confirmed) {
    //         // Call API to delete product
    //         console.log('key: ', data.id);
    //         productMaterialService.delete(data.id, { abpHandleError: false })
    //           .then(function(response) {
    //             abp.notify.success(`${localize('Product')} ${data.name} ${localize('DeletedSuccess')}`);
    //             const dt = $('.datatables-productmaterial-list').DataTable();
    //             dt.ajax.reload();
    //           })
    //           .catch(function(error) {
    //             abp.notify.error(`${localize('Error')}: ${error.message}`);
    //           });
    //       }
    //     });
    // },


    // handlerListProductMaterial: function(inout) {
    //   if ($.fn.DataTable.isDataTable('#product-material-list')) {
    //     dataTableProductMaterial.clear().destroy();
    //   }
    //   this.dataTableProductMaterial = $('#product-material-list').DataTable({
    //     paging: false,
    //     searching: false,
    //     info: false,
    //     processing: true,
    //     serverSide: true,
    //     ajax: function(data, callback, settings) {
    //       const input = inout;
    //
    //       // Hàm gọi API
    //       const getlistproductmaterial = function(id, ajaxParams) {
    //         return abp.ajax($.extend(true, {
    //           url: abp.appPath + 'api/app/product-material/materials/' + id,
    //           type: 'GET',
    //           data: input,
    //           contentType: false,
    //           processData: false
    //         }, $.extend(true, {}, ajaxParams)));
    //       };
    //
    //       getlistproductmaterial(input, { abpHandleError: false })
    //         .then(function(response) {
    //           const formattedData = response.map((item, index) => ({
    //             index: index + 1,
    //             material: item.name,
    //             quantity: item.quantity,
    //             materialid: item.id
    //           }));
    //
    //           callback({
    //             draw: data.draw,
    //             recordsTotal: response.totalCount,
    //             recordsFiltered: response.totalCount,
    //             data: formattedData
    //           });
    //         })
    //         .catch(function(error) {
    //           console.error('Error fetching materials:', error);
    //           abp.notify.error('Error: ' + error.message);
    //         });
    //     },
    //     columns: [
    //       { data: 'index', title: '#' },
    //       { data: 'material', title: 'Material' },
    //       { data: 'quantity', title: 'Quantity' },
    //       { data: 'materialid', visible: false },
    //       {
    //         data: null,
    //         className: 'text-lg-center',
    //         render: function(data, type, row) {
    //           return `
    //                  
    //                     <button class="deletematerial btn btn-sm btn-danger" data-materialid="${row.materialid}">${localize('Delete')}</button>
    //                 `;
    //         }
    //       }
    //     ]
    //   });
    //   // Gắn sự kiện cho nút Delete
    //   $('#product-material-list').on('click', '.deletematerial', function() {
    //     const materialId = $(this).data('materialid');
    //     console.log(materialId);
    //     if (confirm('Are you sure you want to delete this material?')) {
    //       abp.ajax({
    //         url: abp.appPath + `api/app/product-material/${materialId}`,
    //         type: 'DELETE'
    //       }).done(function() {
    //         abp.notify.success('Material deleted successfully');
    //         $('#product-material-list').DataTable().ajax.reload(); // Làm mới bảng
    //       }).fail(function(error) {
    //         abp.notify.error('Error deleting material: ' + error.message);
    //       });
    //     }
    //   });
    //
    //
    // },
    // handleShowDataMaterialClick: function(event) {
    //   const inputFreeProduct = document.getElementById('productmaterial-Material');
    //   const inputMaterial = document.getElementById('productmaterial-id');
    //   const dropdownFreeProduct = document.getElementById('dropdown-Material');
    //   const materialService = smartOrdering.materials.material;
    //   let optionsMaterial = []; // To store the list of products
    //   var tempid;
    //
    //   // Fetch data from the API
    //   function fetchProducts(selectedValue) {
    //     materialService.getLookup({ abpHandleError: false })
    //       .then(function(response) {
    //         optionsMaterial = (response.items || []).sort((a, b) => a.name.localeCompare(b.name));
    //
    //         if (!optionsMaterial.length) {
    //           console.warn('No products found.');
    //           return;
    //         }
    //
    //         // Populate the dropdown
    //         populateDropdownFreeProduct(selectedValue);
    //       })
    //       .catch(function(error) {
    //         const errorMessage = error.message || 'Unknown error';
    //         console.error('Error:', errorMessage);
    //         abp.notify.error(localize('Error3') + ': ' + errorMessage);
    //       });
    //   }
    //
    //   // Populate dropdown with options
    //   function populateDropdownFreeProduct(selectedValue) {
    //     dropdownFreeProduct.innerHTML = ''; // Clear old items
    //     optionsMaterial.forEach(product => {
    //       const item = document.createElement('div');
    //       item.classList.add('item');
    //       item.textContent = product.name;
    //       item.dataset.value = product.id;
    //
    //       // Highlight the selected item if applicable
    //       if (selectedValue && selectedValue === product.id) {
    //         item.classList.add('selected');
    //       }
    //
    //       item.addEventListener('click', () => selectItemFreeProduct(product));
    //       dropdownFreeProduct.appendChild(item);
    //     });
    //   }
    //
    //   // Handle item selection
    //   function selectItemFreeProduct(product) {
    //     inputFreeProduct.value = product.name; // Display the selected value
    //     inputMaterial.value = product.id;
    //     inputFreeProduct.setAttribute('selected-value', product.id);// Set Id value
    //     tempid = product.id; // Assign the product ID to temporary data
    //     closeDropdownFreeProduct();
    //   }
    //
    //   // Show dropdown
    //   function openDropdownFreeProduct() {
    //     dropdownFreeProduct.style.display = 'block';
    //   }
    //
    //   // Close dropdown
    //   function closeDropdownFreeProduct() {
    //     dropdownFreeProduct.style.display = 'none';
    //   }
    //
    //   // Trigger dropdown opening when clicking the input
    //   inputFreeProduct.addEventListener('focus', () => {
    //     openDropdownFreeProduct();
    //     fetchProducts(); // Fetch data when input gains focus
    //   });
    //
    //   // Close dropdown when clicking outside
    //   document.addEventListener('click', (e) => {
    //     if (!dropdownFreeProduct.contains(e.target) && e.target !== inputFreeProduct) {
    //       closeDropdownFreeProduct();
    //     }
    //   });
    //
    // },

    handleShowProductMaterialClick: function(data) {

      console.log('data:', data);
      
      //Todo: get the ProductName of the selected row
      const zRow = this.dataTableProduct.row($(event.target).parents('tr')).data();
      const offcanvasTitle = document.getElementById('materialModalLabel');
      offcanvasTitle.textContent = localize('MaterialOf') + " " + zRow.name;

      const modal = document.getElementById('materialModal');
      const modalBS = bootstrap.Modal.getOrCreateInstance(modal);
      modalBS.show();

      // Handle close modal
      $("#materialModal").on('hidden.bs.modal', function() {
        // reset form and remove data-id attribute
        const materialName = document.getElementById('materialName');
        const quantity = document.getElementById('materialQuantity');
        materialName.value = '';
        materialName.disabled = false;
        quantity.value = '';
        const addMaterialButton = document.getElementById('addMaterialButton');
        addMaterialButton.textContent = localize('Add');
        addMaterialButton.removeAttribute('data-id');
        // remove concurencyStamp
        addMaterialButton.removeAttribute('data-concurrencyStamp');
      });

      // find materialModalBody
      const materialModalBody = document.getElementById('materialModalBody');

      // find input hidden id
      let inputId = materialModalBody.querySelector('input[name="id"]');
      if(!inputId) {
        // add id hidden input to modal
        inputId = document.createElement('input');
        inputId.type = 'hidden';
        inputId.name = 'id';
        inputId.value = data.id;
        materialModalBody.appendChild(inputId);
      }
      else{
        inputId.value = data.id;
      }

      // Bind material list to select id=materialName
      const materialService = smartOrdering.materials.material;
      materialService.getLookup({ abpHandleError: false })
          .then(function(response) {
            const materials = response.items;
            const materialName = document.getElementById('materialName');

            // clear options
            materialName.innerHTML = '';

            // apply select2
            const pmSelect = $(materialName).select2({
              dropdownParent: $('#materialModal'),
              placeholder: localize('Select') + ' ' + localize('Material'),
              width: 'resolve', // need to override the changed default
              allowClear: true,
              data: materials.map(function(material) {
                return {
                  id: material.id,
                  text: material.name
                };
              })
            });

            // clear pmSelect selected
            pmSelect.val(null).trigger('change');

            // materials.forEach(function(material) {
            //     const option = document.createElement('option');
            //     option.value = material.id;
            //     option.text = material.name;
            //     materialName.appendChild(option);
            //   }
            // );

          });

      // Find materialForm
      const materialForm = document.getElementById('addMaterialForm');
      // disable submit form
      materialForm.addEventListener('submit', function(event) {
        event.preventDefault();
      });

      // assign event to add button
      const addMaterialButton = document.getElementById('addMaterialButton');
      // remove all listeners of addMaterialButton

      // TODO: Temporary fix duplicate bug with multiple click
      window.addMaterialButtonHandled = window.addMaterialButtonHandled || false;

      if(window.addMaterialButtonHandled === false) {
        addMaterialButton.addEventListener('click', function(event) {
          event.stopPropagation(); // Stops the event from bubbling up
          window.addMaterialButtonHandled = true;

          const materialName = document.getElementById('materialName');
          const quantity = document.getElementById('materialQuantity');
          const selectedMaterial = materialName.value;
          const selectedQuantity = quantity.value;
          const materialService = smartOrdering.products.productMaterial;

          abp.ui.setBusy();

          try {
            const inputId = materialModalBody.querySelector('input[name="id"]');
            const productId = inputId.value;

            // find data-id attribute, if exists, then update material
            const materialId = this.getAttribute('data-id');
            if (materialId) {
              materialService.update(materialId, {
                quantity: selectedQuantity,
                concurrencyStamp: this.getAttribute('data-concurrencyStamp')
              }, { abpHandleError: false })
                  .then(function(response) {
                    abp.notify.success('Material updated successfully');
                    renderMaterialList();

                    // reset form and remove data-id attribute
                    materialName.value = '';
                    materialName.disabled = false;
                    quantity.value = '';
                    addMaterialButton.textContent = localize('Add');
                    addMaterialButton.removeAttribute('data-id');

                    abp.ui.clearBusy();
                  })
                  .catch(function(error) {
                    abp.notify.error('Error updating material: ' + error.message);
                    abp.ui.clearBusy();
                  });


            } else {
              // add new material
              materialService.create({
                productId: productId,
                materialId: selectedMaterial,
                quantity: selectedQuantity
              }, { abpHandleError: false })
                  .then(function(response) {
                    abp.notify.success('Material added successfully');

                    renderMaterialList();

                    abp.ui.clearBusy();
                  })
                  .catch(function(error) {
                        abp.notify.error('Error adding material: ' + error.message);
                        abp.ui.clearBusy();
                      }
                  );
            }
          } catch (error) {
            abp.notify.error('Error adding material: ' + error.message);
            abp.ui.clearBusy();

            // reset form and remove data-id attribute
            materialName.value = '';
            materialName.disabled = false;
            quantity.value = '';
            addMaterialButton.textContent = localize('Add');
            addMaterialButton.removeAttribute('data-id');
          }

        });

      }

      // Handle reset button
      const resetButton = document.getElementById('resetMaterialButton');
      resetButton.addEventListener('click', function() {
        const materialName = document.getElementById('materialName');
        const quantity = document.getElementById('materialQuantity');
        materialName.value = '';
        materialName.disabled = false;

        $('#materialName').val(null).trigger('change');

        quantity.value = '';
        const addMaterialButton = document.getElementById('addMaterialButton');
        addMaterialButton.textContent = localize('Add');
        addMaterialButton.removeAttribute('data-id');
        // remove concurencyStamp
        addMaterialButton.removeAttribute('data-concurrencyStamp');
      });

      // get material list
      function renderMaterialList() {
        const inputId = materialModalBody.querySelector('input[name="id"]');
        const productId = inputId.value;

        const materialService = smartOrdering.products.productMaterial;
        materialService.getMaterials(productId, { abpHandleError: false })
            .then(function(items) {
              console.log('Materials:', items);
              const materials = items;
              let orderHtml = `<div class="table-responsive text-nowrap"><table class="table">
                        <thead>
                            <tr>
                                <th>${localize('Material')}</th>
                                <th>${localize('Quantity')}</th>
                                <th>${localize('IsUncountable')}</th>
                                <th>${localize('Actions')}</th>
                            </tr>
                        </thead>
                        <tbody>`;
              // Render order items with table
              let totalAmount = 0;
              let itemsHtml = materials.map(function(item) {
                return `
                  <tr>
                      <td>${item.materialName}</td>
                      <td>${item.quantity}</td>
                      <td>${item.isUncountable === true? '<i class="ti ti-check"></i>':''}</td>
                      <td>
                          <button class="btn btn-sm btn-primary btn-icon material-edit" data-id="${item.id}"><i class="ti ti-edit"></i></button>
                          <button class="btn btn-sm btn-danger btn-icon material-delete" data-id="${item.id}"><i class="ti ti-trash"></i></button>
                          
                      </td>
                  </tr>`;
              }).join('');
              
               if(!materials || materials.length ===0){
                 itemsHtml = `<tr><td colspan="4" class="text-center">${localizeAbp('NoDataAvailableInDatatable')}</td></tr>`;
               }
              
              orderHtml += itemsHtml;
              orderHtml += `</tbody></tablle></div>`;
              document.querySelector('.material-list').innerHTML = orderHtml;

              // Add event to delete button
              const deleteButtons = document.querySelectorAll('.material-delete');
              deleteButtons.forEach(function(button) {
                button.addEventListener('click', function() {
                  const materialId = this.getAttribute('data-id');
                  abp.ui.setBusy();
                  materialService.delete(materialId, { abpHandleError: false })
                      .then(function() {
                        abp.notify.success('Material deleted successfully');
                        renderMaterialList();
                        abp.ui.clearBusy();
                      })
                      .catch(function(error) {
                        abp.notify.error('Error deleting material: ' + error.message);
                        abp.ui.clearBusy();
                      });
                });
              });

              // Add event to edit button
              const editButtons = document.querySelectorAll('.material-edit');
              editButtons.forEach(function(button) {
                button.addEventListener('click', function() {
                  const pmId = this.getAttribute('data-id');
                  const material = materials.find(function(item) {
                    return item.id === pmId;
                  });
                  console.log('Edit material:', material);
                  const materialName = document.getElementById('materialName');
                  const materialQuantity = document.getElementById('materialQuantity');
                  // materialName.value = material.materialId;
                  const pmSelect = $('#materialName');
                  pmSelect.val(material.materialId).trigger('change');
                  // disable select materialName
                  materialName.disabled = true;

                  materialQuantity.value = material.quantity;
                  const addMaterialButton = document.getElementById('addMaterialButton');
                  addMaterialButton.textContent = localize('Save');
                  addMaterialButton.setAttribute('data-id', pmId);
                  // concurrencyStamp
                  addMaterialButton.setAttribute('data-concurrencyStamp', material.concurrencyStamp);
                });
              });

            })
            .catch(function(error) {
              abp.notify.error('Error fetching materials: ' + error.message);
            });
      }

      renderMaterialList();


      // const data = this.dataTableProduct.row($(event.target).parents('tr')).data();
      // const modal = document.getElementById('productMaterialModal');
      // const modalBS = bootstrap.Modal.getOrCreateInstance(modal);
      // if ($.fn.DataTable.isDataTable('#product-material-list')) {
      //   // Nếu đã khởi tạo, hủy bảng trước khi khởi tạo lại
      //   $('#product-material-list').DataTable().clear().destroy();
      // }
      // console.log('dataProduct:', data);
      // this.handlerListProductMaterial(data.id);
      // this.loadDatatempt(data);
      // //const dataTableProductMaterial = $('#product-material-list').DataTable();
      // //// Reset DataTable mỗi khi mở modal để tải dữ liệu mới
      // //dataTableProductMaterial.ajax.reload(null, false);
      //
      // // Hiển thị modal
      // modalBS.show();

    },
    // loadDatatempt: function(data) {
    //   const form = document.getElementById('appProductMaterialListForm');
    //   form.elements.id.value = data.id;
    //   // Set category
    //
    // },
    //
    // handleShowAddProductMaterialClick: function(event) {
    //
    //
    //   // Open offcanvas
    //   const offcanvas = document.getElementById('offcanvasAppProductMaterialList');
    //   const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
    //
    //   // offcanvasBS may be null if offcanvas is not initialized
    //   if (!offcanvasBS) {
    //     new bootstrap.Offcanvas(offcanvas).show();
    //   } else {
    //     offcanvasBS.show();
    //   }
    //
    // },
    /**
     * Populates the form with data for editing a product.
     * @param {Object} data The product data.
     */
    populateForm: function(data) {
      const form = document.getElementById('appProductListForm');
      form.elements.id.value = data.id;
      form.elements.concurrencyStamp.value = data.concurrencyStamp;
      form.elements.productName.value = data.name;
      form.elements.productPrice.value = data.price;
      form.elements.productCurrency.value = data.currency;
      form.elements.productStatus.value = data.status;

      // Set category
      const productCategory = document.getElementById('product-Category');
      productCategory.value = data.categoryId;
      if (productCategory.getAttribute('data-selected-value') === null) {
        productCategory.setAttribute('data-selected-value', data.categoryId);
      } else {
        productCategory.value = data.categoryId;
      }

      // Set current image
      if (data.imageUrl) {
        $('#product-current-image').attr('src', data.imageUrl);
      } else {
        $('#product-current-image').attr('src', '/images/misc/no-image-128.png');
      }
      $('.product-current-image').removeClass('d-none');
    },

    /**
     * Handles the closing of the offcanvas form.
     */
    handleOffcanvasClose: function() {
      this.resetForm();
      console.log('Offcanvas closed.');
    },

    /**
     * Initializes form validation.
     */
    setupFormValidation: function() {
      const appProductListForm = document.getElementById('appProductListForm');
      window.fv = FormValidation.formValidation(appProductListForm, {
        fields: {
          productName: {
            validators: {
              notEmpty: {
                message: localize('PleaseEnterEntityField', localize('Product'), localize('Name'))
              }
            }
          },
          productPrice: {
            validators: {
              notEmpty: {
                message: localize('PleaseEnterEntityField', localize('Product'), localize('Price'))
              }
            }
          },
          productCurrency: {
            validators: {
              notEmpty: {
                message: localize('PleaseSelectEntityField', localize('Product'), localize('Currency'))
              }
            }
          },
          productStatus: {
            validators: {
              notEmpty: {
                message: localize('PleaseEnterEntityField', localize('Product'), localize('Status'))
              }
            }
          },
          productCategory: {
            validators: {
              notEmpty: {
                message: localize('PleaseEnterEntityField', localize('Product'), localize('Category'))
              }
            }
          }
        },
        plugins: {
          trigger: new FormValidation.plugins.Trigger(),
          bootstrap5: new FormValidation.plugins.Bootstrap5({
            eleValidClass: 'is-valid',
            rowSelector: (field, ele) => '.mb-6'
          }),
          submitButton: new FormValidation.plugins.SubmitButton(),
          autoFocus: new FormValidation.plugins.AutoFocus()
        }
      });

      fv.on('core.form.valid', this.handleFormSubmit.bind(this));
    },
    
    /**
     * Resets the form validation.
     */
    resetFormValidation: function() {
      if (fv) {
        fv.resetForm();
      }
    },

    // form reset
    /**
     * Resets the form.
     */
    resetForm: function() {
      const form = document.getElementById('appProductListForm');
      form.reset();
      this.resetFormValidation();
      form.elements.id.value = '';
      form.elements.concurrencyStamp.value = '';
      form.elements.productName.value = '';
      form.elements.productPrice.value = '';
      form.elements.productCurrency.value = '0'; // NTD
      form.elements.productStatus.value = '1'; // Active
      form.elements.productCategory.value = '';
      $('#product-current-image').attr('src', '/images/misc/no-image-128.png');
      // $('.product-current-image').addClass('d-none');

      // Reset category select
      const productCategory = document.getElementById('product-Category');
      productCategory.removeAttribute('data-selected-value');

      console.log('Form reset.');
    },

    /**
     * Handles form submission for creating or updating a product.
     */
    handleFormSubmit: function() {

      const $this = this;

      // Handle callback error

      const formData = new FormData(document.getElementById('appProductListForm'));
      const id = formData.get('id');
      const productService = smartOrdering.products.product;

      if (id) {

        // create update api with form data input
        const updateProduct = function(id, input, ajaxParams) {
          return abp.ajax($.extend(true, {
            url: abp.appPath + 'api/app/product/' + id,
            type: 'PUT',
            data: input,
            contentType: false, // Let the browser set the appropriate content type for FormData
            processData: false // Prevent jQuery from trying to process the FormData
          }, $.extend(true, {}, ajaxParams)));
        };

        // Define new form data
        const input = new FormData();
        input.append('concurrencyStamp', formData.get('concurrencyStamp'));
        input.append('name', formData.get('productName'));
        input.append('price', formData.get('productPrice'));
        input.append('currency', formData.get('productCurrency'));
        input.append('status', formData.get('productStatus'));
        input.append('categoryId', formData.get('productCategory'));
        input.append('imageFile', formData.get('productImage'));

        // Update existing product
        updateProduct(id, input, {
          abpHandleError: false //DISABLE AUTO ERROR HANDLING
        })
            .then(function() {
              abp.notify.success(localize('Product') + ' ' + localize('UpdatedSuccess'));
              const offcanvas = document.getElementById('offcanvasAppProductList');
              const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
              offcanvasBS.hide();
              // Reload datatable
              $this.dataTableProduct.ajax.reload();
            })
            .catch(function(error) {
              if (error.code) {
                abp.notify.error(localize('Error') + ': ' + localize(error.code));
              } else {
                abp.notify.error(localize('Error') + ': ' + error.message);
              }

              // Handle callback error
              $this.handleFormErrorValidation(error);
            });
      } else {
        // Create new product
        // create api with form data
        const createProduct = function(input, ajaxParams) {
          return abp.ajax($.extend(true, {
            url: abp.appPath + 'api/app/product',
            type: 'POST',
            data: input,
            contentType: false, // Let the browser set the appropriate content type for FormData
            processData: false // Prevent jQuery from trying to process the FormData
          }, $.extend(true, {}, ajaxParams)));
        };

        // create form data
        const input = new FormData();
        input.append('name', formData.get('productName'));
        input.append('price', formData.get('productPrice'));
        input.append('currency', formData.get('productCurrency'));
        input.append('status', formData.get('productStatus'));
        input.append('categoryId', formData.get('productCategory'));
        input.append('imageFile', formData.get('productImage'));

        // Do create
        createProduct(input, {
          abpHandleError: false //DISABLE AUTO ERROR HANDLING
        })
            .then(function(response) {

              // Show success alert abp.notify.success
              abp.notify.success(localize('Product') + ' ' + formData.get('productName') + ' ' + localize('CreatedSuccess'));

              // Close offcanvas
              const offcanvas = document.getElementById('offcanvasAppProductList');
              const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
              offcanvasBS.hide();

              // Reload datatable
              $this.dataTableProduct.ajax.reload();

              // Reset form
              //this.resetForm();
            })
            .catch(function(error) {
              if (error.code) {
                abp.notify.error(localize('Error') + ': ' + localize(error.code));
              } else {
                abp.notify.error(localize('Error') + ': ' + error.message);
              }

              // Handle callback error
              $this.handleFormErrorValidation(error);

            });
      }
    },
    
    
    /**
     * Handles the shown event of the offcanvas form.
     */
    handleOffcanvasShown: function() {
      const form = document.getElementById('appProductListForm');
      const submitButton = form.querySelector('button[type="submit"]');
      const header = document.getElementById('offcanvasAppProductListLabel');
      const fv = FormValidation.formValidation(form);
      fv.resetForm();
      
      
      // Change the form text if the form is for editing
      if (form.elements.id.value) {
        header.textContent = localize('Edit') + ' ' + localize('Product');
        submitButton.textContent = localize('Update');
      } else {
        header.textContent = localize('AddNew') + ' ' + localize('Product');
        submitButton.textContent = localize('Save');
      }

      // Bind all select elements
      // Category select
      const productCategory = document.getElementById('product-Category');
      this.bindCategorySelect(productCategory, undefined);

      // ...
    },

    /**
     * Handles the change event of the product image input.
     * @param {Event} event The event object.
     */
    handleProductImageChange: function(event) {
      const input = event.target;
      const form = input.form;
      const reader = new FileReader();
      reader.onload = function(e) {
        const currentImage = form.querySelector('.product-current-image');
        currentImage.src = e.target.result;
        currentImage.classList.remove('d-none');
      };
      reader.readAsDataURL(input.files[0]);
    },

    /**
     * Binds the category select element.
     * @param {HTMLElement} select The select element.
     * @param selectedValue
     */
    bindCategorySelect: function(select, selectedValue) {

      // Clear all options except the first one
      select.options.length = 1;

      // Try get data-select-value from select element if selectedValue is not provided
      if (!selectedValue) {
        selectedValue = select.getAttribute('data-selected-value');
      }

      const categoryService = smartOrdering.categories.category;
      categoryService.getLookup({
        abpHandleError: false //DISABLE AUTO ERROR HANDLING
      })
          .then(function(response) {
            // sort category list by name
            const categoryList = response.items.sort(function(a, b) {
              return a.name.localeCompare(b.name);
            });
            for (const category of categoryList) {

              // Create an option element
              const option = document.createElement('option');
              option.value = category.id;
              option.textContent = category.name;
              if (selectedValue && selectedValue === category.id) {
                option.selected = true;
              }

              // Append the option to the select element
              select.appendChild(option);
            }
          })
          .catch(function(error) {
            console.error('Error:', error);
            // Show error alert abp.notify.error
            abp.notify.error(localize('Error') + ': ' + error.message);
          });
    },

    /**
     * Hides the offcanvas form.
     */
    hideOffCanvas: function() {
      const offcanvas = document.getElementById('offcanvasAppProductList');
      const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
      offcanvasBS.hide();
    },

    // Add more functions here as needed
    handleFormErrorValidation: function(error) {
      if (error.data) {
        // loop though error data properties
        for (const field in error.data) {
          const message = error.data[field] + ' ' + localize(error.code);
          const fieldName = 'product' + field;
          // Add new field to form validation if not exist
          if (!fv.fields[fieldName]) {
            // add new field to form validation
            fv.addField(fieldName, {
              validators: {
                blank: {
                  message: message
                }
              }
            });
          }

          // Add new validator to the field if not exist
          if (!fv.fields[fieldName].validators.blank) {
            fv.fields[fieldName].validators.blank = {
              message: message
            };
          } else {
            fv
                // Update the message option
                .updateValidatorOption(
                    fieldName, 'blank', 'message', message
                );
          }

          // Set the field as invalid
          fv.updateFieldStatus(fieldName, 'Invalid', 'blank');
        }
      }
    }
  };

  // Initialize the page module
  PageModule.init();
})();