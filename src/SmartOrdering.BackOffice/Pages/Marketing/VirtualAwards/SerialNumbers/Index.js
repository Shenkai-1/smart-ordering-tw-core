/**
 * @file SmartOrdering.BackOffice/Pages/VirtualAwards/SerialNumbers/Index.js
 * @summary SerialNumbers SerialNumbers Index Page
 * @version 0.0.1
 * @author Le Xuan Manh - lxmanh@gmail.com
 * @description This file contains the JavaScript code for the VirtualAwards SerialNumbers Index Page.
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

  // Get serialnumber services
  const serialnumberService = smartOrdering.virtualAwards.serialNumber;

  // Variable declaration for serialnumber list table
  const $datatables = $('.datatables-serialnumber-list');

  // 2. Initialize datatable
  if ($datatables.length) {
    const dataTableSerialNumber = $datatables.DataTable({
      order: [2, 'asc'], //set any columns order asc/desc
      processing: true,
      serverSide: true,
      paging: true,
      ajax: abp.libs.datatables.createAjax(function (input) {
        // Get virtualAwardId from virtualaward-id input
        input.virtualAwardId = $('#virtualaward-id').val();
        return serialnumberService.getList(input);
      }),
      columns: [
        // columns according to JSON data
        { data: '' },
        { data: 'id' },
        { data: 'number' },
        { data: 'status' },
        { data: 'creationTime' },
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
          title: l('Number'),
          data: 'number',
          orderable: true,
          searchable: true,
          render: function(data) {
            return data ? data : ''; // or any other data manipulation
          }
        },

        {
          targets: 3,
          responsivePriority: 3,
          title: l('Status'),
          data: 'status',
          orderable: true,
          searchable: true,
          render: function(data) {
            // return localized enum value in badge
            const status = data === '1' ? 'claimed' : 'unclaimed';
            return `<span class="badge bg-${data === '1' ? 'success' : 'light'} text-uppercase">${l(status)}</span>`;
          }
        },
        {
          // next index by adding fields length
          targets: 4,
          responsivePriority: 9,
          title: l('CreationTime'),
          data: 'creationTime',
          render: function(data) {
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
      language: {
        info: localize('PagerInfo'),
        infoFiltered: localize('PagerInfoFiltered'),
        infoEmpty: localize('PagerInfoEmpty'),
        search: '', // localize("PagerSearch"),
        processing: localize('ProcessingWithThreeDot'),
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
        {
          text: '<i class="ti ti-plus ti-xs me-0 me-sm-2"></i><span class="d-none d-sm-inline-block">' + l('AddNew') + '</span>',
          className: 'add-new btn btn-primary ms-2 waves-effect waves-light',
          attr: {
            'data-bs-toggle': 'offcanvas',
            'data-bs-target': '#offcanvasAppSerialNumberList'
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
      
      // show message this feature is not available
      abp.notify.warn(l('FeatureNotAvailable'));
      
      // const data = dataTableSerialNumber.row($(this).parents('tr')).data();
      //
      // // Open offcanvas
      // const offcanvas = document.getElementById('offcanvasAppSerialNumberList');
      // const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
      //
      // // offcanvasBS may be null if offcanvas is not initialized
      // if (!offcanvasBS) {
      //   new bootstrap.Offcanvas(offcanvas).show();
      // } else {
      //   offcanvasBS.show();
      // }
      //
      // // Fill form with data
      // const form = document.getElementById('appSerialNumberListForm');
      // form.elements.id.value = data.id;
      // form.elements.concurrencyStamp.value = data.concurrencyStamp;
      //
      // // Loop through the fields to fill the form fields
      // form.elements.serialnumberNumber.value = data.number;
      // // form.elements.serialnumberStatus.value = data.status;
      //
      //
      // // Change form submit button text
      // const submitButton = form.querySelector('button[type="submit"]');
      // submitButton.textContent = l('Update');
      //
      // // Change offcanvas title
      // const offcanvasTitle = document.getElementById('offcanvasAppSerialNumberListLabel');
      // offcanvasTitle.textContent = l('Edit') + l('SerialNumber') + ' ' + data.name;

    });

    // 5. Handle delete action button click
    $datatables.on('click', '.delete', function() {
      const data = dataTableSerialNumber.row($(this).parents('tr')).data();

      // Show confirm dialog using abp.message.confirm
      abp.message.confirm(
        l('DeleteConfirmation') + ' ' + l('SerialNumber') + ' ' + data.name + '?')
        .then(function(confirmed) {
            if (confirmed) {

              // Call API to delete data using abp.services
              serialnumberService.delete(data.id, {
                abpHandleError: false //DISABLE AUTO ERROR HANDLING
              })
                // Success
                .then(function(response) {
                  // Show success alert abp.notify.success
                  abp.notify.success(l('SerialNumber') + ' ' + data.name + ' ' + l('DeletedSuccess'));

                  // Reload datatable
                  const dt = $('.datatables-serialnumber-list').DataTable();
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
      // dataTableSerialNumber.search(this.value).draw();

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
  const offcanvasAppSerialNumberList = document.getElementById('offcanvasAppSerialNumberList');
  // Handle offcanvas close event
  offcanvasAppSerialNumberList.addEventListener('hidden.bs.offcanvas', function() {
    // Reset form
    const form = document.getElementById('appSerialNumberListForm');
    form.reset();
    // Reset form validation
    const fv = FormValidation.formValidation(form);
    fv.resetForm();
    // Change form submit button text
    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.textContent = l('Save');

    // Loop through the fields to reset the form fields

    // Reset Number
    form.elements.serialnumberNumber.value = '';

    // Reset Status
    form.elements.serialnumberStatus.value = '';

    // Reset VirtualAward
    form.elements.serialnumberVirtualAward.value = '';

    // Reset VirtualAwardId
    form.elements.serialnumberVirtualAwardId.value = '';


    // TODO: Add other reset logic here

    // reset offcanvas title
    const offcanvasTitle = document.getElementById('offcanvasAppSerialNumberListLabel');
    offcanvasTitle.textContent = l('AddNew') + l('SerialNumber');
  });

  // })(jQuery);
  //
  //
  // // For form validation
  // (function($) {

  const appSerialNumberListForm = document.getElementById('appSerialNumberListForm');

  // 9. Add New brand Form Validation
  const fv = FormValidation.formValidation(appSerialNumberListForm, {
    fields: {
      // Loop through the fields to validate

      serialnumberNumber: {
        validators: {
          notEmpty: {

            message: l('PleaseEnterEntityField', l('SerialNumber'), l('Number'))

          }
        }
      },

      serialnumberStatus: {
        validators: {
          notEmpty: {

            message: l('PleaseEnterEntityField', l('SerialNumber'), l('Status'))

          }
        }
      },

      serialnumberVirtualAward: {
        validators: {
          notEmpty: {

            message: l('PleaseEnterEntityField', l('SerialNumber'), l('VirtualAward'))

          }
        }
      },

      serialnumberVirtualAwardId: {
        validators: {
          notEmpty: {

            message: l('PleaseEnterEntityField', l('SerialNumber'), l('VirtualAwardId'))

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

    // use serialnumber services to send data to back-end
    // Get form data
    const formData = new FormData(appSerialNumberListForm);
    // console.log('Form data:', formData); // => enable this line to see form data in console for debugging.

    // TODO: add more fields here if needed

    // Get serialnumber services
    const serialnumberService = smartOrdering.categories.serialnumber;

    // Check if create or update
    const id = formData.get('id');
    if (id) {

      // Do update
      serialnumberService.update(id, {
          concurrencyStamp: formData.get('concurrencyStamp')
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
            abp.notify.success(l('SerialNumber') + ' ' + formData.get('serialnumberName') + ' ' + l('UpdatedSuccess'));

            // Close offcanvas
            const offcanvas = document.getElementById('offcanvasAppSerialNumberList');
            const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
            offcanvasBS.hide();

            // Reload datatable
            const dt = $('.datatables-serialnumber-list').DataTable();
            dt.ajax.reload();

            // Reset form
            appSerialNumberListForm.reset();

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
      serialnumberService.create({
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
            abp.notify.success(l('SerialNumber') + ' ' + formData.get('serialnumberName') + ' ' + l('CreatedSuccess'));

            // Close offcanvas
            const offcanvas = document.getElementById('offcanvasAppSerialNumberList');
            const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
            offcanvasBS.hide();

            // Reload datatable
            const dt = $('.datatables-serialnumber-list').DataTable();
            dt.ajax.reload();

            // Reset form
            appSerialNumberListForm.reset();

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