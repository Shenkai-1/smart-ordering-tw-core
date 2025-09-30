/**
 * @file SmartOrdering.BackOffice/Pages/OrderItems/OrderItems/Index.js
 * @summary OrderItems OrderItems Index Page
 * @version 0.0.1
 * @author Le Xuan Manh - lxmanh@gmail.com
 * @description This file contains the JavaScript code for the OrderItems OrderItems Index Page.
 */

'use strict';

// Main function to handle the page
(function($) {


  // 1. Define variables
  // Get localization resource  
  const localize = function(key) {
    return abp.localization.getResource('AbpUi')(key);
  };
  const lso = abp.localization.getResource('SmartOrdering');  // SmartOrdering localization (from shared resource)
  const l = abp.localization.getResource('BackOffice');       // BackOffice localization (this module)

  // Get orderitem services
  const orderitemService = smartOrdering.orderItems.orderItem;

  // Variable declaration for orderitem list table
  const $datatables = $('.datatables-orderitem-list');

  // 2. Initialize datatable
  if ($datatables.length) {
    const dataTableOrderItem = $datatables.DataTable({
      order: [2, 'asc'], //set any columns order asc/desc
      processing: true,
      serverSide: true,
      paging: true,
      ajax: abp.libs.datatables.createAjax(
        orderitemService.getList
      ),
      columns: [
        // columns according to JSON data
        { data: '' },
        { data: 'id' },
        // Loop through the fields to render the table columns
        
                { data: 'Order' },
                
                
                { data: 'OrderId' },
                
                
                { data: 'Product' },
                
                
                { data: 'ProductId' },
                
                
                { data: 'Quantity' },
                
                
                { data: 'Price' },
                
                
        // TODO: Add other columns here : [ManhCLI.Models.EntityField, ManhCLI.Models.EntityField, ManhCLI.Models.EntityField, ManhCLI.Models.EntityField, ManhCLI.Models.EntityField, ManhCLI.Models.EntityField]
        { data: 'creationTime' },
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
        // Loop through the fields to render the table columns with index auto increment
        
                {
                    targets: 2,
                    responsivePriority: 2,
                    title: l('Order'),
                    data: 'order',
                    orderable: true,
                    searchable: true,
                    render: function(data) {
                    
                        // check if field.type is enum
                       
        
                        // check if field.isUpload
                        
        
                        // check if field.isBoolean
                        
        
                        // check if field.isDateTime
                        
                    
                        // TODO: Add data manipulation here
                        return data ? data : ''; // or any other data manipulation
                    }
                },
                
                {
                    targets: 3,
                    responsivePriority: 3,
                    title: l('OrderId'),
                    data: 'orderid',
                    orderable: true,
                    searchable: true,
                    render: function(data) {
                    
                        // check if field.type is enum
                       
        
                        // check if field.isUpload
                        
        
                        // check if field.isBoolean
                        
        
                        // check if field.isDateTime
                        
                    
                        // TODO: Add data manipulation here
                        return data ? data : ''; // or any other data manipulation
                    }
                },
                
                {
                    targets: 4,
                    responsivePriority: 4,
                    title: l('Product'),
                    data: 'product',
                    orderable: true,
                    searchable: true,
                    render: function(data) {
                    
                        // check if field.type is enum
                       
        
                        // check if field.isUpload
                        
        
                        // check if field.isBoolean
                        
        
                        // check if field.isDateTime
                        
                    
                        // TODO: Add data manipulation here
                        return data ? data : ''; // or any other data manipulation
                    }
                },
                
                {
                    targets: 5,
                    responsivePriority: 5,
                    title: l('ProductId'),
                    data: 'productid',
                    orderable: true,
                    searchable: true,
                    render: function(data) {
                    
                        // check if field.type is enum
                       
        
                        // check if field.isUpload
                        
        
                        // check if field.isBoolean
                        
        
                        // check if field.isDateTime
                        
                    
                        // TODO: Add data manipulation here
                        return data ? data : ''; // or any other data manipulation
                    }
                },
                
                {
                    targets: 6,
                    responsivePriority: 6,
                    title: l('Quantity'),
                    data: 'quantity',
                    orderable: true,
                    searchable: true,
                    render: function(data) {
                    
                        // check if field.type is enum
                       
        
                        // check if field.isUpload
                        
        
                        // check if field.isBoolean
                        
        
                        // check if field.isDateTime
                        
                    
                        // TODO: Add data manipulation here
                        return data ? data : ''; // or any other data manipulation
                    }
                },
                
                {
                    targets: 7,
                    responsivePriority: 7,
                    title: l('Price'),
                    data: 'price',
                    orderable: true,
                    searchable: true,
                    render: function(data) {
                    
                        // check if field.type is enum
                       
        
                        // check if field.isUpload
                        
        
                        // check if field.isBoolean
                        
        
                        // check if field.isDateTime
                        
                    
                        // TODO: Add data manipulation here
                        return data ? data : ''; // or any other data manipulation
                    }
                },
                
        {
           // next index by adding fields length
          targets: 8,
          responsivePriority: 11,
          title: l('CreationTime'),
          data: 'creationTime',
          render: function(data) {
            // to localize date time (Taiwan timezone)
            return luxon.DateTime.fromISO(data, { zone: 'utc' })
              .setZone('Asia/Taipei')
              .toLocaleString(luxon.DateTime.DATETIME_SHORT); 
          }
        },
        // lastModificationTime
        {
          targets: 9,
          responsivePriority: 12,
          title: l('LastModificationTime'),
          data: 'lastModificationTime',
          render: function(data) {
            
            // null check
            if (data === null) {
              return '';
            }
            
            // to localize date time (Taiwan timezone)
            return luxon.DateTime.fromISO(data, { zone: 'utc' })
              .setZone('Asia/Taipei')
              .toLocaleString(luxon.DateTime.DATETIME_SHORT); 
          }
        },
        {
          targets: -1,
          searchable: false,
          orderable: false,
          title: l('Actions'),
          render: function(data, type, full, meta) {
            return (
              '<div class="d-flex align-items-sm-center justify-content-sm-center">' +
              '<button class="edit btn btn-icon btn-text-secondary rounded-pill waves-effect waves-light"><i class="ti ti-edit"></i></button>' +
              '<button class="btn btn-icon btn-text-secondary rounded-pill waves-effect waves-light dropdown-toggle hide-arrow" data-bs-toggle="dropdown"><i class="ti ti-dots-vertical ti-md"></i></button>' +
              '<div class="dropdown-menu dropdown-menu-end m-0">' +
              `<a href="javascript:0;" class="delete dropdown-item">${l('Delete')}</a>` +
              '</div>' +
              '</div>'
            );
          }
        }
      ],
      dom:
        '<"card-header d-flex flex-wrap py-0 flex-column flex-sm-row"' +
        '<f>' +
        '<"d-flex justify-content-center justify-content-md-end align-items-baseline"<"dt-action-buttons d-flex justify-content-center flex-md-row align-items-baseline"lB>>' +
        '>t' +
        '<"row mx-1"' +
        '<"col-sm-12 col-md-6"i>' +
        '<"col-sm-12 col-md-6"p>' +
        '>',
      lengthMenu: [7, 10, 20, 50, 70, 100], //for length of menu
      language : {
        info: localize("PagerInfo"),
        infoFiltered: localize("PagerInfoFiltered"),
        infoEmpty: localize("PagerInfoEmpty"),
        search: '', // localize("PagerSearch"),
        processing: localize("ProcessingWithThreeDot"),
        loadingRecords: localize("LoadingWithThreeDot"),
        sLengthMenu: '_MENU_',
        // lengthMenu: localize("PagerShowMenuEntries"),
        emptyTable: localize("NoDataAvailableInDatatable"),
        searchPlaceholder: l('Search') + '...',
        paginate: {
          next: '<i class="ti ti-chevron-right ti-sm"></i>',
          previous: '<i class="ti ti-chevron-left ti-sm"></i>',
          first: localize("PagerFirst"),
          last: localize("PagerLast"),
          // previous: localize("PagerPrevious"),
          // next: localize("PagerNext")
        }
      },
      // Button for offcanvas
      buttons: [
        {
          text: '<i class="ti ti-plus ti-xs me-0 me-sm-2"></i><span class="d-none d-sm-inline-block">' + l('AddNew') + '</span>',
          className: 'add-new btn btn-primary ms-2 waves-effect waves-light',
          attr: {
            'data-bs-toggle': 'offcanvas',
            'data-bs-target': '#offcanvasAppOrderItemList'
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
              return l('DetailsOf') + ' ' + data['name'];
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
      }
    });
    
    // 3. Patch datatable css
    $('.dt-action-buttons').addClass('pt-0');
    $('.dataTables_filter').addClass('me-3 mb-sm-6 mb-0 ps-0');

    // 4. Handle edit action button click
    $datatables.on('click', '.edit', function() {
      const data = dataTableOrderItem.row($(this).parents('tr')).data();

      // Open offcanvas
      const offcanvas = document.getElementById('offcanvasAppOrderItemList');
      const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
      
      // offcanvasBS may be null if offcanvas is not initialized
      if (!offcanvasBS) {
        new bootstrap.Offcanvas(offcanvas).show();
      } else {
        offcanvasBS.show();
      }

      // Fill form with data
      const form = document.getElementById('appOrderItemListForm');
      form.elements.id.value = data.id;
      form.elements.concurrencyStamp.value = data.concurrencyStamp;

      // Loop through the fields to fill the form fields
      
            form.elements.orderitemOrder.value = data.order;
            
            form.elements.orderitemOrderId.value = data.orderid;
            
            form.elements.orderitemProduct.value = data.product;
            
            form.elements.orderitemProductId.value = data.productid;
            
            form.elements.orderitemQuantity.value = data.quantity;
            
            form.elements.orderitemPrice.value = data.price;
            

      // Change form submit button text
      const submitButton = form.querySelector('button[type="submit"]');
      submitButton.textContent = l('Update');

      // Change offcanvas title
      const offcanvasTitle = document.getElementById('offcanvasAppOrderItemListLabel');
      offcanvasTitle.textContent = l('Edit') + l('OrderItem') + ' ' + data.name;

    });

    // 5. Handle delete action button click
    $datatables.on('click', '.delete', function() {
      const data = dataTableOrderItem.row($(this).parents('tr')).data();
      
      // Show confirm dialog using abp.message.confirm
      abp.message.confirm(
        l('DeleteConfirmation') + ' ' + l('OrderItem') + ' ' + data.name + '?')
        .then(function(confirmed) {
            if (confirmed) {
              
              // Call API to delete data using abp.services
              orderitemService.delete(data.id, {
                abpHandleError: false //DISABLE AUTO ERROR HANDLING
              })
                // Success
                .then(function(response) {
                  // Show success alert abp.notify.success
                  abp.notify.success(l('OrderItem') + ' ' + data.name + ' ' + l('DeletedSuccess'));

                  // Reload datatable
                  const dt = $('.datatables-orderitem-list').DataTable();
                  dt.ajax.reload();
                })
                // Error
                .catch(function(error) {
                  console.error('Error:', error);
                  // Show error alert abp.notify.error
                  abp.notify.error(l('Error') + ': ' + error.message);
                });
            }
          }
        );
    });

    // 6. Handle search input with server-side processing
    $datatables.on('keyup', 'input[type="search"]', function() {
      // dataTableOrderItem.search(this.value).draw();

      // show console log
      // console.log(this.value);
    });
  }

  // 7. Filter form control to default size
  // ? setTimeout used for multilingual table initialization
  setTimeout(() => {
    $('.dataTables_filter .form-control')
      .removeClass('form-control-sm')
      .addClass('ms-0')
      .removeClass('form-select-sm')
      .addClass('ms-0');
  }, 300);

  // 8. Handle offcanvas close button event
  const offcanvasAppOrderItemList = document.getElementById('offcanvasAppOrderItemList');
  // Handle offcanvas close event
  offcanvasAppOrderItemList.addEventListener('hidden.bs.offcanvas', function() {
    // Reset form
    const form = document.getElementById('appOrderItemListForm');
    form.reset();
    // Reset form validation
    const fv = FormValidation.formValidation(form);
    fv.resetForm();
    // Change form submit button text
    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.textContent = l('Save');

    // Loop through the fields to reset the form fields
    
        // Reset Order
        form.elements.orderitemOrder.value = '';
        
        // Reset OrderId
        form.elements.orderitemOrderId.value = '';
        
        // Reset Product
        form.elements.orderitemProduct.value = '';
        
        // Reset ProductId
        form.elements.orderitemProductId.value = '';
        
        // Reset Quantity
        form.elements.orderitemQuantity.value = '';
        
        // Reset Price
        form.elements.orderitemPrice.value = '';
        

    // TODO: Add other reset logic here

    // reset offcanvas title
    const offcanvasTitle = document.getElementById('offcanvasAppOrderItemListLabel');
    offcanvasTitle.textContent = l('AddNew') + l('OrderItem');
  });

  // })(jQuery);
  //
  //
  // // For form validation
  // (function($) {
    
  const appOrderItemListForm = document.getElementById('appOrderItemListForm');

  // 9. Add New brand Form Validation
  const fv = FormValidation.formValidation(appOrderItemListForm, {
    fields: {
      // Loop through the fields to validate
      
            orderitemOrder: {
              validators: {
                notEmpty: {
                  
                        message: l('PleaseEnterEntityField', l('OrderItem'), l('Order'))
                        
                }
              }
            },
            
            orderitemOrderId: {
              validators: {
                notEmpty: {
                  
                        message: l('PleaseEnterEntityField', l('OrderItem'), l('OrderId'))
                        
                }
              }
            },
            
            orderitemProduct: {
              validators: {
                notEmpty: {
                  
                        message: l('PleaseEnterEntityField', l('OrderItem'), l('Product'))
                        
                }
              }
            },
            
            orderitemProductId: {
              validators: {
                notEmpty: {
                  
                        message: l('PleaseEnterEntityField', l('OrderItem'), l('ProductId'))
                        
                }
              }
            },
            
            orderitemQuantity: {
              validators: {
                notEmpty: {
                  
                        message: l('PleaseEnterEntityField', l('OrderItem'), l('Quantity'))
                        
                }
              }
            },
            
            orderitemPrice: {
              validators: {
                notEmpty: {
                  
                        message: l('PleaseEnterEntityField', l('OrderItem'), l('Price'))
                        
                }
              }
            },
            
      // TODO: Add other fields to validate here
    },
    plugins: {
      trigger: new FormValidation.plugins.Trigger(),
      bootstrap5: new FormValidation.plugins.Bootstrap5({
        // Use this for enabling/changing valid/invalid class
        eleValidClass: 'is-valid',
        rowSelector: function(field, ele) {
          // field is the field name & ele is the field element
          return '.mb-6';
        }
      }),
      submitButton: new FormValidation.plugins.SubmitButton(),
      // Submit the form when all fields are valid
      // defaultSubmit: new FormValidation.plugins.DefaultSubmit(),
      autoFocus: new FormValidation.plugins.AutoFocus()
    }
  });

  // 10. Form submit handler
  fv.on('core.form.valid', function() {
    
    // use orderitem services to send data to back-end
    // Get form data
    const formData = new FormData(appOrderItemListForm);
    // console.log('Form data:', formData); // => enable this line to see form data in console for debugging.
    
    // TODO: add more fields here if needed

    // Get orderitem services
    const orderitemService = smartOrdering.categories.orderitem;

    // Check if create or update
    const id = formData.get('id');
    if (id) {      
      
      // Do update
      orderitemService.update(id, {
          concurrencyStamp: formData.get('concurrencyStamp'),
          // Loop through the fields to update
          // TODO: Need double check the updateFields. They may not be correct.
          
          // TODO: Add other fields here
        },
        {
          abpHandleError: false //DISABLE AUTO ERROR HANDLING
        })
        // Success
        .then(function(response) {

            // Show success alert abp.notify.success
            abp.notify.success(l('OrderItem') + ' ' + formData.get('orderitemName') + ' ' + l('UpdatedSuccess'));

            // Close offcanvas
            const offcanvas = document.getElementById('offcanvasAppOrderItemList');
            const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
            offcanvasBS.hide();

            // Reload datatable
            const dt = $('.datatables-orderitem-list').DataTable();
            dt.ajax.reload();

            // Reset form
            appOrderItemListForm.reset();

            // Reset form validation
            fv.resetForm();
          }
        )
        // Error
        .catch(function(error) {
            console.error('Error:', error);
            // Show error alert abp.notify.error
            abp.notify.error(l('Error') + ': ' + error.message);
          }
        );

    } else {

      // Do create
      orderitemService.create({
        // Loop through the fields to create
        // TODO: Need double check the createFields. They may not be correct.
        
        // TODO: Add other fields here        
      }, {
        abpHandleError: false //DISABLE AUTO ERROR HANDLING
      })
        // Success
        .then(function(response) {

          if (response.result === 'error') {
            for (const field in response.fields) {
              fv
                // Update the message option
                .updateValidatorOption(
                  field, 'blank', 'message', response.fields[field]
                )
                // Set the field as invalid
                .updateFieldStatus(field, 'Invalid', 'blank');
            }
          } else {
            // Show success alert abp.notify.success
            abp.notify.success(l('OrderItem') + ' ' + formData.get('orderitemName') + ' ' + l('CreatedSuccess'));

            // Close offcanvas
            const offcanvas = document.getElementById('offcanvasAppOrderItemList');
            const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
            offcanvasBS.hide();
            
            // Reload datatable
            const dt = $('.datatables-orderitem-list').DataTable();
            dt.ajax.reload();
            
            // Reset form
            appOrderItemListForm.reset();
            
            // Reset form validation
            fv.resetForm();
          }
        })
        // Error
        .catch(function(error) {
          console.error('Error:', error);
          // Show error alert abp.notify.error
          abp.notify.error(l('Error') + ': ' + error.message);
        });
    }
  });

})(jQuery);