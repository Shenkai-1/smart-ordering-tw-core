    /**
 * @file SmartOrdering.BackOffice/Pages/Products/ProductMaterials/Index.js
 * @summary ProductMaterials ProductMaterials Index Page
 * @version 0.0.1
 * @author Le Xuan Manh - lxmanh@gmail.com
 * @description This file contains the JavaScript code for the Products ProductMaterials Index Page.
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

  // Get productmaterial services
  const productmaterialService = smartOrdering.productMaterials.productMaterial;

  // Variable declaration for productmaterial list table
  const $datatables = $('.datatables-productmaterial-list');

  // 2. Initialize datatable
  if ($datatables.length) {
    const dataTableProductMaterial = $datatables.DataTable({
      order: [2, 'asc'], //set any columns order asc/desc
      processing: true,
      serverSide: true,
      paging: true,
      ajax: abp.libs.datatables.createAjax(
        productmaterialService.getList
      ),
      columns: [
        // columns according to JSON data
        { data: '' },
        { data: 'id' },
        // Loop through the fields to render the table columns
        
                { data: 'Quantity' },
                
                
                { data: 'Product' },
                
                
                { data: 'ProductId' },
                
                
                { data: 'Material' },
                
                
                { data: 'MaterialId' },
                
                
        // TODO: Add other columns here : [ManhCLI.Models.EntityField, ManhCLI.Models.EntityField, ManhCLI.Models.EntityField, ManhCLI.Models.EntityField, ManhCLI.Models.EntityField]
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
     
                {
                    targets: 2,
                    responsivePriority: 2,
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
                    targets: 3,
                    responsivePriority: 3,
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
                    targets: 4,
                    responsivePriority: 4,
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
                    targets: 5,
                    responsivePriority: 5,
                    title: l('Material'),
                    data: 'material',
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
                    title: l('MaterialId'),
                    data: 'materialid',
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
          targets: 7,
          responsivePriority: 10,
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
          targets: 8,
          responsivePriority: 11,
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
            'data-bs-target': '#offcanvasAppProductMaterialList'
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
      const data = dataTableProductMaterial.row($(this).parents('tr')).data();

      // Open offcanvas
      const offcanvas = document.getElementById('offcanvasAppProductMaterialList');
      const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
      
      // offcanvasBS may be null if offcanvas is not initialized
      if (!offcanvasBS) {
        new bootstrap.Offcanvas(offcanvas).show();
      } else {
        offcanvasBS.show();
      }

      // Fill form with data
      const form = document.getElementById('appProductMaterialListForm');
      form.elements.id.value = data.id;
      form.elements.concurrencyStamp.value = data.concurrencyStamp;

      // Loop through the fields to fill the form fields
      
            form.elements.productmaterialQuantity.value = data.quantity;
            
            form.elements.productmaterialProduct.value = data.product;
            
            form.elements.productmaterialProductId.value = data.productid;
            
            form.elements.productmaterialMaterial.value = data.material;
            
            form.elements.productmaterialMaterialId.value = data.materialid;
            

      // Change form submit button text
      const submitButton = form.querySelector('button[type="submit"]');
      submitButton.textContent = l('Update');

      // Change offcanvas title
      const offcanvasTitle = document.getElementById('offcanvasAppProductMaterialListLabel');
      offcanvasTitle.textContent = l('Edit') + l('ProductMaterial') + ' ' + data.name;

    });

    // 5. Handle delete action button click
    $datatables.on('click', '.delete', function() {
      const data = dataTableProductMaterial.row($(this).parents('tr')).data();
      
      // Show confirm dialog using abp.message.confirm
      abp.message.confirm(
        l('DeleteConfirmation') + ' ' + l('ProductMaterial') + ' ' + data.name + '?')
        .then(function(confirmed) {
            if (confirmed) {
              
              // Call API to delete data using abp.services
              productmaterialService.delete(data.id, {
                abpHandleError: false //DISABLE AUTO ERROR HANDLING
              })
                // Success
                .then(function(response) {
                  // Show success alert abp.notify.success
                  abp.notify.success(l('ProductMaterial') + ' ' + data.name + ' ' + l('DeletedSuccess'));

                  // Reload datatable
                  const dt = $('.datatables-productmaterial-list').DataTable();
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
      // dataTableProductMaterial.search(this.value).draw();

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
  const offcanvasAppProductMaterialList = document.getElementById('offcanvasAppProductMaterialList');
  // Handle offcanvas close event
  offcanvasAppProductMaterialList.addEventListener('hidden.bs.offcanvas', function() {
    // Reset form
    const form = document.getElementById('appProductMaterialListForm');
    form.reset();
    // Reset form validation
    const fv = FormValidation.formValidation(form);
    fv.resetForm();
    // Change form submit button text
    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.textContent = l('Save');

    // Loop through the fields to reset the form fields
    
        // Reset Quantity
        form.elements.productmaterialQuantity.value = '';
        
        // Reset Product
        form.elements.productmaterialProduct.value = '';
        
        // Reset ProductId
        form.elements.productmaterialProductId.value = '';
        
        // Reset Material
        form.elements.productmaterialMaterial.value = '';
        
        // Reset MaterialId
        form.elements.productmaterialMaterialId.value = '';
        

    // TODO: Add other reset logic here

    // reset offcanvas title
    const offcanvasTitle = document.getElementById('offcanvasAppProductMaterialListLabel');
    offcanvasTitle.textContent = l('AddNew') + l('ProductMaterial');
  });

  // })(jQuery);
  //
  //
  // // For form validation
  // (function($) {
    
  const appProductMaterialListForm = document.getElementById('appProductMaterialListForm');

  // 9. Add New brand Form Validation
  const fv = FormValidation.formValidation(appProductMaterialListForm, {
    fields: {
      // Loop through the fields to validate
      
            productmaterialQuantity: {
              validators: {
                notEmpty: {
                  
                        message: l('PleaseEnterEntityField', l('ProductMaterial'), l('Quantity'))
                        
                }
              }
            },
            
            productmaterialProduct: {
              validators: {
                notEmpty: {
                  
                        message: l('PleaseEnterEntityField', l('ProductMaterial'), l('Product'))
                        
                }
              }
            },
            
            productmaterialProductId: {
              validators: {
                notEmpty: {
                  
                        message: l('PleaseEnterEntityField', l('ProductMaterial'), l('ProductId'))
                        
                }
              }
            },
            
            productmaterialMaterial: {
              validators: {
                notEmpty: {
                  
                        message: l('PleaseEnterEntityField', l('ProductMaterial'), l('Material'))
                        
                }
              }
            },
            
            productmaterialMaterialId: {
              validators: {
                notEmpty: {
                  
                        message: l('PleaseEnterEntityField', l('ProductMaterial'), l('MaterialId'))
                        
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
    
    // use productmaterial services to send data to back-end
    // Get form data
    const formData = new FormData(appProductMaterialListForm);
    // console.log('Form data:', formData); // => enable this line to see form data in console for debugging.
    
    // TODO: add more fields here if needed

    // Get productmaterial services
    const productmaterialService = smartOrdering.categories.productmaterial;

    // Check if create or update
    const id = formData.get('id');
    if (id) {      
      
      // Do update
      productmaterialService.update(id, {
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
            abp.notify.success(l('ProductMaterial') + ' ' + formData.get('productmaterialName') + ' ' + l('UpdatedSuccess'));

            // Close offcanvas
            const offcanvas = document.getElementById('offcanvasAppProductMaterialList');
            const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
            offcanvasBS.hide();

            // Reload datatable
            const dt = $('.datatables-productmaterial-list').DataTable();
            dt.ajax.reload();

            // Reset form
            appProductMaterialListForm.reset();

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
      productmaterialService.create({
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
            abp.notify.success(l('ProductMaterial') + ' ' + formData.get('productmaterialName') + ' ' + l('CreatedSuccess'));

            // Close offcanvas
            const offcanvas = document.getElementById('offcanvasAppProductMaterialList');
            const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
            offcanvasBS.hide();
            
            // Reload datatable
            const dt = $('.datatables-productmaterial-list').DataTable();
            dt.ajax.reload();
            
            // Reset form
            appProductMaterialListForm.reset();
            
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