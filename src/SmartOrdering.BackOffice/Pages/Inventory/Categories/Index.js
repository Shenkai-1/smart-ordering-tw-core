/**
 * @file SmartOrdering.BackOffice/Pages/Inventory/Categories/Index.js
 * @summary Inventory Categories Index Page
 * @version 0.0.1
 * @author Le Xuan Manh - lxmanh@gmail.com
 * @description This file contains the JavaScript code for the Inventory Categories Index Page.
 */

'use strict';

// Main function to handle the page
(function($) {

  // Hide AbpToolbar
  $('#AbpContentToolbar').hide();
  

  // 1. Define variables
  // Get localization resource  
  const localize = function(key) {
    return abp.localization.getResource('AbpUi')(key);
  };
  const lso = abp.localization.getResource('SmartOrdering');  // SmartOrdering localization (from shared resource)
  const l = abp.localization.getResource('BackOffice');       // BackOffice localization (this module)

  // Get category services
  const categoryService = smartOrdering.categories.category;

  // Variable declaration for category list table
  const $datatables = $('.datatables-category-list'),
    statusObj = {
      1: { title: l('Active'), class: 'bg-label-success' },
      0: { title: l('Inactive'), class: 'bg-label-danger' }
    },
    noImage64 = '/images/misc/no-image-64.png',
    noImage128 = '/images/misc/no-image-128.png';

  // 2. Initialize datatable
  if ($datatables.length) {
    const dataTableCategory = $datatables.DataTable({
      order: [3, 'asc'], //set any columns order asc/desc
      processing: true,
      serverSide: true,
      paging: true,
      // ajax: abp.libs.datatables.createAjax( )...
      ajax: function(data, callback, settings) {
        // create new ajax with filters
        // get current sorting values
        const sortColumn = data.order[0].column;
        const statusFilter = $('.category_status select').val();
        categoryService.getList({
          skipCount: data.start,
          maxResultCount: data.length,
          sorting: data.columns[sortColumn].data + ' ' + data.order[0].dir,
          filter: data.search.value,
          status: statusFilter
          // TODO: Add other filters here
        }).then(function(response) {
          callback({
            recordsTotal: response.totalCount,
            recordsFiltered: response.totalCount,
            data: response.items
          });
        }).catch(function(error) {
          console.error('Error fetching data:', error);
        });
      },
      columns: [
        // columns according to JSON data
        { data: '' },
        { data: 'id' },
        // { data: 'imageUrl' },
        { data: 'name' },
        { data: 'priority' },
        { data: 'status' },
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
          responsivePriority: 3,
          title: l('Name'),
          data: 'name',
          render: function(data, type, full, meta) {
            
            // const imgUrl = full.imageUrl || noImage64;
            // const img = `<img src="${imgUrl}" 
            //          class="img-fluid rounded" 
            //          style="max-width: 48px; height: auto;" 
            //          alt="Image"
            //          onerror="this.src='${noImage64}'" />`;
            
            let icon;
            if(full.icon && full.icon.startsWith('fa-')) {
              icon = '<i class="fa ' + full.icon + '"></i>';
            }
            else if(full.icon && full.icon.startsWith('ti-')) {
              icon = '<i class="ti ' + full.icon + '"></i>';
            }
            else  if(full.icon) {
              icon = '<i class="' + full.icon + '"></i>';
            }        
            else {
              icon = '<i class="ti ti-folder ti-md"></i>';
            }
            
            return '<div class="d-flex align-items-center">' + icon + '<h6 class="user-name m-0 ms-3">' + data + '</h6></div>';
          }
        },       
        {
          targets: 3,
          responsivePriority: 4,
          title: l('Priority'),
          data: 'priority',
          className: 'text-center',
          render: function(data, type, full, meta) {
            return data;
          }
        },
        {
          targets: 4,
          responsivePriority: 5,
          title: l('Status'),
          data: 'status',
          render: function(data, type, full, meta) {
            const $status = data;
            return (
              '<span class="badge ' + statusObj[$status].class + '" text-capitalized>' + statusObj[$status].title + '</span>'
            );
          }
        },
        {
          targets: 5,
          responsivePriority: 6,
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
          targets: 6,
          responsivePriority: 7,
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
      dom: '<"card-header flex-column flex-md-row"<"head-label"><"dt-action-buttons text-end pt-6 pt-md-0"B>>' +
        '<"row"<"col-sm-12 col-md-6 d-flex align-items-center justify-content-center justify-content-md-start"<"dataTables_filter category_status">><"col-sm-12 col-md-6 d-flex justify-content-center justify-content-md-end mt-n6 mt-md-0"f>' +
        '' + // Status filter // TODO: Uncomment this line if you want to show status filter
        '>' +
        // 'r' +  // This is where the processing indicator (spinner) will appear
        't' +  // Table body
        // '<"row"<"col-sm-12 col-md-6"<"d-flex align-items-center justify-content-center justify-content-md-start"li>><"col-sm-12 col-md-6"p>>',
        '<"row"<"col-sm-12 col-md-6"<"d-flex align-items-center justify-content-center justify-content-md-start"li>><"col-sm-12 col-md-6"p>>',
      lengthMenu: [7, 10, 20, 50, 70, 100], //for length of menu
      language: {
        info: localize('PagerInfo'),
        infoFiltered: localize('PagerInfoFiltered'),
        infoEmpty: localize('PagerInfoEmpty'),
        search: '', // localize("PagerSearch"),
        processing: 'loading', // localize('ProcessingWithThreeDot'),
        loadingRecords: localize('LoadingWithThreeDot'),
        sLengthMenu: '_MENU_',
        // lengthMenu: localize("PagerShowMenuEntries"),
        emptyTable: localize('NoDataAvailableInDatatable'),
        searchPlaceholder: l('Search') + '...',
        paginate: {
          next: '<i class="ti ti-chevron-right ti-sm"></i>',
          previous: '<i class="ti ti-chevron-left ti-sm"></i>',
          first: localize('PagerFirst'),
          last: localize('PagerLast')
          // previous: localize("PagerPrevious"),
          // next: localize("PagerNext")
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
        /*{
          extend: 'collection',
          className: 'btn btn-label-primary dropdown-toggle me-2 waves-effect waves-light border-none',
          text: `<i class="ti ti-file-export ti-xs me-sm-1"></i> <span class="d-none d-sm-inline-block">${l('Export')}</span>`,
          buttons: [
            {
              extend: 'print',
              text: '<i class="ti ti-printer me-1" ></i>'+l('Print'),
              className: 'dropdown-item',
              exportOptions: {
                columns: [3, 4, 5, 6, 7],
                // prevent avatar to be display
                format: {
                  body: function(inner, coldex, rowdex) {
                    if (inner.length <= 0) return inner;
                    var el = $.parseHTML(inner);
                    var result = '';
                    $.each(el, function(index, item) {
                      if (item.classList !== undefined && item.classList.contains('user-name')) {
                        result = result + item.lastChild.firstChild.textContent;
                      } else if (item.innerText === undefined) {
                        result = result + item.textContent;
                      } else result = result + item.innerText;
                    });
                    return result;
                  }
                }
              },
              customize: function(win) {
                //customize print view for dark
                $(win.document.body)
                  .css('color', config.colors.headingColor)
                  .css('border-color', config.colors.borderColor)
                  .css('background-color', config.colors.bodyBg);
                $(win.document.body)
                  .find('table')
                  .addClass('compact')
                  .css('color', 'inherit')
                  .css('border-color', 'inherit')
                  .css('background-color', 'inherit');
              }
            },
            {
              extend: 'csv',
              text: '<i class="ti ti-file-text me-1" ></i>Csv',
              className: 'dropdown-item',
              exportOptions: {
                columns: [3, 4, 5, 6, 7],
                // prevent avatar to be display
                format: {
                  body: function(inner, coldex, rowdex) {
                    if (inner.length <= 0) return inner;
                    var el = $.parseHTML(inner);
                    var result = '';
                    $.each(el, function(index, item) {
                      if (item.classList !== undefined && item.classList.contains('user-name')) {
                        result = result + item.lastChild.firstChild.textContent;
                      } else if (item.innerText === undefined) {
                        result = result + item.textContent;
                      } else result = result + item.innerText;
                    });
                    return result;
                  }
                }
              }
            }
          ]
        },*/
        {
          text: '<i class="ti ti-plus ti-xs me-0 me-sm-2"></i><span class="d-none d-sm-inline-block">' + l('AddNew') + '</span>',
          className: 'add-new btn btn-primary waves-effect waves-light',
          attr: {
            'data-bs-toggle': 'offcanvas',
            'data-bs-target': '#offcanvasAppCategoryList'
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
      ,
      initComplete: function() {

        $('.card-header').after('<hr class="my-0">');

        // Move all the buttons of the datatable to the element #AbpContentToolbar second div.col
        // $('.dt-action-buttons').appendTo('#AbpContentToolbar .col:last-child');

        const table = this.api();
        let statusColumnIndex = -1;

        // Loop through the table headers to find the "Status" column index
        table.columns().header().each(function(header, index) {
          if ($(header).text().trim() === l('Status')) {
            statusColumnIndex = index;  // Store the index of the "Status" column
          }
        });

        if (statusColumnIndex !== -1) {
          table.columns(statusColumnIndex)
            .every(function() {
              const column = this;
              const select = $(
                `<select class="form-select text-capitalize">
                        <option value="">${l('Status')}</option>
                    </select>`
              )
                .appendTo('.category_status')
                .on('change', function() {
                  // var val = $.fn.dataTable.util.escapeRegex($(this).val());
                  // column.search(val ? '^' + val + '$' : '', true, false).draw();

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
            });
        }
      }
    });

    // Use preXhr and xhr to show and hide the spinner
    $datatables
      .on('preXhr.dt', function() {
      abp.ui.setBusy();
    })
      .on('xhr.dt', function() {
      abp.ui.clearBusy();
    });

    // 3. Patch datatable css
    $('.dt-action-buttons').addClass('pt-0');
    $('.dataTables_filter').addClass('me-3 mb-sm-6 mb-0 ps-0');
    $('div.head-label').html('<h5 class="card-title mb-0">' + l('Category') + '</h5>');

    // 4. Handle edit action button click
    $datatables.on('click', '.edit', function() {
      const data = dataTableCategory.row($(this).parents('tr')).data();

      // Open offcanvas
      const offcanvas = document.getElementById('offcanvasAppCategoryList');
      const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);

      // offcanvasBS may be null if offcanvas is not initialized
      if (!offcanvasBS) {
        new bootstrap.Offcanvas(offcanvas).show();
      } else {
        offcanvasBS.show();
      }

      // Fill form with data
      const form = document.getElementById('appCategoryListForm');
      form.elements.id.value = data.id;
      form.elements.concurrencyStamp.value = data.concurrencyStamp;
      form.elements.categoryName.value = data.name;
      form.elements.categoryPriority.value = data.priority;
      // icon
      if(data.icon) {
        form.elements.categoryIcon.value = data.icon;
      }
      form.elements.categoryStatus.value = data.status;
      // show category-current-image
      if(data.imageUrl) {
        $('#category-current-image').attr('src', data.imageUrl);
      }
      else{
        $('#category-current-image').attr('src', noImage128);
      }
      $('.category-current-image').removeClass('d-none');

      // Change form submit button text
      const submitButton = form.querySelector('button[type="submit"]');
      submitButton.textContent = l('Update');

      // Change offcanvas title
      const offcanvasTitle = document.getElementById('offcanvasAppCategoryListLabel');
      offcanvasTitle.textContent = l('Edit') + l('Category') + ' ' + data.name;

    });

    // 5. Handle delete action button click
    $datatables.on('click', '.delete', function() {
      const data = dataTableCategory.row($(this).parents('tr')).data();

      // Show confirm dialog using abp.message.confirm
      abp.message.confirm(
        // 'Do you really want to delete the brand ' + data.name + '?')
        l('DeleteConfirmation') + ' ' + l('Category') + ' ' + data.name + '?')
        .then(function(confirmed) {
            if (confirmed) {

              // Call API to delete data using abp.services
              categoryService.delete(data.id, {
                abpHandleError: false //DISABLE AUTO ERROR HANDLING
              })
                // Success
                .then(function(response) {
                  // Show success alert abp.notify.success
                  abp.notify.success(l('Category') + ' ' + data.name + ' ' + l('DeletedSuccess'));

                  // Reload datatable
                  const dt = $('.datatables-category-list').DataTable();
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
      // dataTableCategory.search(this.value).draw();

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
  const offcanvasAppCategoryList = document.getElementById('offcanvasAppCategoryList');
  // Handle offcanvas close event
  offcanvasAppCategoryList.addEventListener('hidden.bs.offcanvas', function() {
    // Reset form
    const form = document.getElementById('appCategoryListForm');
    form.reset();
    // Reset form validation
    const fv = FormValidation.formValidation(form);
    fv.resetForm();
    // Change form submit button text
    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.textContent = l('Save');

      // TODO: Add other reset logic here
      form.elements.id.value = '';

    // show category-current-image
    $('#category-current-image').attr('src', '');
    $('.category-current-image').addClass('d-none');

    // reset offcanvas title
    const offcanvasTitle = document.getElementById('offcanvasAppCategoryListLabel');
    offcanvasTitle.textContent = l('AddNew') + l('Category');
  });

  // })(jQuery);
  //
  //
  // // For form validation
  // (function($) {

  const appCategoryListForm = document.getElementById('appCategoryListForm');

  // 9. Add New brand Form Validation
  const fv = FormValidation.formValidation(appCategoryListForm, {
    fields: {
      categoryName: {
        validators: {
          notEmpty: {
            message: l('PleaseEnterEntityField', l('Category'), l('Name'))
          }
        }
      },
      categoryStatus: {
        validators: {
          notEmpty: {
            message: l('PleaseSelectEntityField', l('Category'), l('Status'))
          }
        }
      }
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

    // use category services to send data to back-end
    // Get form data
    const formData = new FormData(appCategoryListForm);
    // console.log('Form data:', formData); // => enable this line to see form data in console for debugging.

    // Check if create or update
    const id = formData.get('id');
    if (id) {
      
      const updateCategory = function (id, input, ajaxParams) {
        return abp.ajax($.extend(true, {
          url: abp.appPath + 'api/app/category/' + id,
          type: 'PUT',
          data: input,
          contentType: false, // Let the browser set the appropriate content type for FormData
          processData: false, // Prevent jQuery from trying to process the FormData
        }, $.extend(true, {}, ajaxParams)));
      }

      // create form data
      const input = new FormData();
      input.append('name', formData.get('categoryName'));
      input.append('priority', formData.get('categoryPriority'));
      input.append('icon', formData.get('categoryIcon'));
      input.append('status', formData.get('categoryStatus'));
      input.append("imageFile", formData.get('categoryImage'));
      input.append('concurrencyStamp', formData.get('concurrencyStamp'));
      
      // Do update
      updateCategory(id, input,
        {
          abpHandleError: false //DISABLE AUTO ERROR HANDLING
        })
        // Success
        .then(function(response) {

            // Show success alert abp.notify.success
            abp.notify.success(l('Category') + ' ' + formData.get('categoryName') + ' ' + l('UpdatedSuccess'));

            // Close offcanvas
            const offcanvas = document.getElementById('offcanvasAppCategoryList');
            const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
            offcanvasBS.hide();

            // Reload datatable
            const dt = $('.datatables-category-list').DataTable();
            dt.ajax.reload();

            // Reset form
            appCategoryListForm.reset();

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

      // re-define create method using FormData
      const createCategory = function (input, ajaxParams) {
        return abp.ajax($.extend(true, {
          url: abp.appPath + 'api/app/category',
          type: 'POST',
          data: input,
          contentType: false, // Let the browser set the appropriate content type for FormData
          processData: false, // Prevent jQuery from trying to process the FormData
        }, $.extend(true, {}, ajaxParams)));
      }
      
      // create form data
      const input = new FormData();
      input.append('name', formData.get('categoryName'));
      input.append('priority', formData.get('categoryPriority'));
      input.append('icon', formData.get('categoryIcon'));
      input.append('status', formData.get('categoryStatus'));
      input.append("imageFile", formData.get('categoryImage'));      
      
      // Do create
      createCategory(input, {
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
            abp.notify.success(l('Category') + ' ' + formData.get('categoryName') + ' ' + l('CreatedSuccess'));

            // Close offcanvas
            const offcanvas = document.getElementById('offcanvasAppCategoryList');
            const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
            offcanvasBS.hide();

            // Reload datatable
            const dt = $('.datatables-category-list').DataTable();
            dt.ajax.reload();

            // Reset form
            appCategoryListForm.reset();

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
  
  // Other elements event handlers
  
  // Handle category image change event
  const categoryImage = document.getElementById('category-image');
  categoryImage.addEventListener('change', function() {
    const reader = new FileReader();
    reader.onload = function(e) {
      const categoryCurrentImage = document.getElementById('category-current-image');
      categoryCurrentImage.src = e.target.result;
      $('.category-current-image').removeClass('d-none');
    };
    reader.readAsDataURL(this.files[0]);
  });

})(jQuery);