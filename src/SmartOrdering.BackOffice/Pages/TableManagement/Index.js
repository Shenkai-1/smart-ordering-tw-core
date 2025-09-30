/**
 * @file SmartOrdering.BackOffice/Pages/Tables/Tables/Index.js
 * @summary Tables Tables Index Page
 * @version 0.0.1
 * @author Le Xuan Manh - lxmanh@gmail.com
 * @description This file contains the JavaScript code for the Tables Tables Index Page.
 */

'use strict';

// Main function to handle the page
(function($) {

  $('#AbpContentToolbar').hide();

  // 1. Define variables
  // Get localization resource  
  const localize = function(key) {
    return abp.localization.getResource('AbpUi')(key);
  };
  const lso = abp.localization.getResource('SmartOrdering');  // SmartOrdering localization (from shared resource)
  const l = abp.localization.getResource('BackOffice');       // BackOffice localization (this module)

  // Get table services
  const tableService = smartOrdering.tables.table;

  // Variable declaration for table list table
  const $datatables = $('.datatables-table-list');

  // 2. Initialize datatable
  if ($datatables.length) {
    const dataTableTable = $datatables.DataTable({
      order: [2, 'asc'], //set any columns order asc/desc
      processing: true,
      serverSide: true,
      paging: true,
      ajax: abp.libs.datatables.createAjax(
        tableService.getList
      ),
      columns: [
        // columns according to JSON data
        { data: '' },
        { data: 'id' },
        // Loop through the fields to render the table columns
        { data: 'code' },
        // TODO: Add other columns here : [ManhCLI.Models.EntityField]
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
          title: l('Code'),
          data: 'code',
          orderable: true,
          searchable: true,
          render: function(data) {
            // TODO: Add data manipulation here
            return data ? data : ''; // or any other data manipulation
          }
        },

        {
          // next index by adding fields length
          targets: 3,
          responsivePriority: 6,
          title: l('CreationTime'),
          data: 'creationTime',
          render: function(data) {
            // to localize date time (Taiwan timezone)
            return luxon.DateTime.fromISO(data, { zone: 'utc' })
              .setZone('Asia/Taipei')
              .toLocaleString(luxon.DateTime.DATE_SHORT);
          }
        },
        // lastModificationTime
        {
          targets: 4,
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
              '<button class="qrcode btn btn-icon btn-text-secondary rounded-pill waves-effect waves-light"><i class="ti ti-qrcode"></i></button>' +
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
        '<"row"<"col-sm-12 col-md-6 d-flex align-items-center justify-content-center justify-content-md-start"<"dataTables_filter table_status">><"col-sm-12 col-md-6 d-flex justify-content-center justify-content-md-end mt-n6 mt-md-0"f>' +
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
          text: `<i class="ti ti-reload ti-xs"></i> <span class="d-none d-sm-inline-block">${localize('Refresh')}</span>`,
          className: 'btn btn-label-primary waves-effect waves-light me-2 border-none',
          action: function(e, dt, node, config) {
            dt.ajax.reload();
          }
        },
        // Add print qr code button
        {
          text: '<i class="ti ti-qrcode ti-xs"></i> <span class="d-none d-sm-inline-block">' + l('Print') + '</span>',
          className: 'btn btn-label-secondary waves-effect waves-light me-2 border-none',
          action: function(e, dt, node, config) {
            // Show QrCode Using Bootstrap Modal
            const modal = new bootstrap.Modal(document.getElementById('qrCodeModal'));
            const modalDialog = document.getElementById('qrCodeModalDialog');
            // change modal to modal-lg and remove modal-sm
            modalDialog.classList.remove('modal-sm');
            modalDialog.classList.add('modal-lg');
            
            // render QrCode content
            const modalTitle = document.getElementById('qrCodeModalLabel');
            modalTitle.textContent = l('QrCode') + ' ' + l('List');

            const modalBody = document.getElementById('qrCodeModalBody');
            modalBody.innerHTML = '';

            // create body div with class table-qrcode  
            const tableQrCodeWrapper = document.createElement('div');
            tableQrCodeWrapper.id = 'table-qrcode';
            const tableQrCode = document.createElement('div');
            // tableQrCode.id = 'table-qrcode';
            tableQrCode.classList.add('row');
            tableQrCode.classList.add('table-qrcode');
            // modalBody.appendChild(tableQrCode);

            // get all visible rows in the table
            const rows = dataTableTable.rows({ search: 'applied' }).data();
            // loop through the rows to render qr code by table id
            rows.each(function(row) {
              const qrCode = document.createElement('div');
              qrCode.classList.add('card');
              qrCode.classList.add('col-4');
              qrCode.classList.add('mb-4');
              qrCode.classList.add('me-4');
              qrCode.innerHTML = `
                <div class="card-body">
                  <h6 class="mb-0 text-center">${l('Table')} ${row.code}</h6>
                  <img src="${abp.appPath}api/app/qr-code/table/${row.id}" alt="QR Code" 
                    class="border border-success rounded mt-2 p-1" style="max-width: 100%;">
                </div>`;

              tableQrCode.appendChild(qrCode);
            });
            
            tableQrCodeWrapper.appendChild(tableQrCode);
            modalBody.appendChild(tableQrCodeWrapper);
            
            modal.show();

            // handlee print button click
            const printButton = document.getElementById('qrCodePrint');
            if (printButton) { // Check if the element exists
              printButton.addEventListener('click', function() {
                const printContent = document.getElementById('table-qrcode');
                if (printContent) { // Check if the content exists
                  // Create a new window or iframe to handle the printing without affecting the main page
                  const printWindow = window.open('', '', 'width=800,height=600');
                  if(printWindow?.document) {
                    printWindow.document.write('<html><head><title>' + l('Table') + '</title>');
                    printWindow.document.write('<style>body{font-family: Arial, sans-serif;}</style>'); // Optional styles 
                    printWindow.document.write('<link rel="stylesheet" href="/assets/vendor/css/core.dist.css">');
                    printWindow.document.write('<link rel="stylesheet" href="/assets/vendor/css/theme-default.dist.css" />');
                    printWindow.document.write('</head><body>');
                    printWindow.document.write(printContent.innerHTML);
                    printWindow.document.write('</body></html>');

                    // Wait for content to load and then trigger the print
                    printWindow.document.close(); // Close the document for proper rendering
                  }
                    
                  printWindow.onload = function() {
                      printWindow.print(); // Print dialog will be triggered in the same window
                      printWindow.close();
                    };
                } else {
                  console.error('Content to print not found!');
                }
              });
            } else {
              console.error('Print button not found!');
            }
          }
        },
        {
          text: '<i class="ti ti-plus ti-xs me-0 me-sm-2"></i><span class="d-none d-sm-inline-block">' + l('AddNew') + '</span>',
          className: 'add-new btn btn-primary ms-2 waves-effect waves-light',
          attr: {
            'data-bs-toggle': 'offcanvas',
            'data-bs-target': '#offcanvasAppTableList'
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

    // 3. Patch datatable css
    $('.dt-action-buttons').addClass('pt-0');
    $('.dataTables_filter').addClass('me-3 mb-sm-6 mb-0 ps-0');
    $('div.head-label').html('<h5 class="card-title mb-0">' + l('TableManagement') + '</h5>');

    // 4.1. QrCode button click
    $datatables.on('click', '.qrcode', function() {
      const data = dataTableTable.row($(this).parents('tr')).data();

      // Show QrCode Using Bootstrap Modal
      const modal = new bootstrap.Modal(document.getElementById('qrCodeModal'));       const modalDialog = document.getElementById('qrCodeModalDialog');
      // change modal to modal-lg and remove modal-sm
      modalDialog.classList.remove('modal-lg');
      modalDialog.classList.add('modal-sm');
      // render QrCode content
      const modalTitle = document.getElementById('qrCodeModalLabel');
      modalTitle.textContent = ''; // l('Table') + ' ' + l('QrCode');

      const modalBody = document.getElementById('qrCodeModalBody');
      modalBody.innerHTML = '';
      
      const qrCodeWrapper = document.createElement('div');
      qrCodeWrapper.id = 'table-qrcode';
      qrCodeWrapper.classList.add('d-flex');                  
      qrCodeWrapper.classList.add('flex-column');
      qrCodeWrapper.classList.add('justify-content-center');
      qrCodeWrapper.classList.add('align-items-center');
      const qrCode = document.createElement('div');
      qrCode.classList.add('card');
      qrCode.style.width = 'max-content';
      qrCode.innerHTML = `
        <div class="card-body">
          <h6 class="mb-0 text-center">${l('Table')} ${data.code}</h6>
          <img src="${abp.appPath}api/app/qr-code/table/${data.id}" alt="QR Code" 
          class="border border-success rounded mt-2 p-1" style="max-width: 100%;">
        </div>`;    
      
      // create displayUrl below qr code
      const displayUrl = document.createElement('div');
      displayUrl.classList.add('text-center');
      displayUrl.classList.add('text-muted');
      displayUrl.classList.add('mt-6');
      displayUrl.classList.add('p-2');
      displayUrl.classList.add('bg-label-warning');
      const mobilePath = 'http://smartordering.haha:6003';
      displayUrl.innerHTML = `<small>${mobilePath}/?tableId=${data.id}</small>`;
      
      qrCodeWrapper.appendChild(qrCode);
      // qrCodeWrapper.appendChild(displayUrl);
      modalBody.appendChild(qrCodeWrapper);
      modalBody.appendChild(displayUrl);

      modal.show();

      // handlee print button click
      const printButton = document.getElementById('qrCodePrint');
      if (printButton) { // Check if the element exists
        printButton.addEventListener('click', function() {
          const printContent = document.getElementById('table-qrcode');
          if (printContent) { // Check if the content exists
            // Create a new window or iframe to handle the printing without affecting the main page
            const printWindow = window.open('', '', 'width=800,height=600');
            if(printWindow?.document) {
              printWindow.document.write('<html><head><title>' + l('Table') + ' ' + data + '</title>');
              printWindow.document.write('<style>body{font-family: Arial, sans-serif;}</style>'); // Optional styles
              // add default boostrap css
              printWindow.document.write('<link rel="stylesheet" href="/assets/vendor/css/core.dist.css">');
              printWindow.document.write('<link rel="stylesheet" href="/assets/vendor/css/theme-default.dist.css" />');
              printWindow.document.write('</head><body>');
              printWindow.document.write(printContent.innerHTML);
              printWindow.document.write('</body></html>');

              // Wait for content to load and then trigger the print
              printWindow.document.close(); // Close the document for proper rendering
            }
            printWindow.onload = function() {
              printWindow.print(); // Print dialog will be triggered in the same window
              printWindow.close();
            };
          } else {
            console.error('Content to print not found!');
          }
        });
      } else {
        console.error('Print button not found!');
      }

    });

    // 4. Handle edit action button click
    $datatables.on('click', '.edit', function() {
      const data = dataTableTable.row($(this).parents('tr')).data();

      // Open offcanvas
      const offcanvas = document.getElementById('offcanvasAppTableList');
      const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);

      // offcanvasBS may be null if offcanvas is not initialized
      if (!offcanvasBS) {
        new bootstrap.Offcanvas(offcanvas).show();
      } else {
        offcanvasBS.show();
      }

      // Fill form with data
      const form = document.getElementById('appTableListForm');
      form.elements.id.value = data.id;
      form.elements.concurrencyStamp.value = data.concurrencyStamp;

      // Loop through the fields to fill the form fields

      form.elements.tableCode.value = data.code;


      // Change form submit button text
      const submitButton = form.querySelector('button[type="submit"]');
      submitButton.textContent = l('Update');

      // Change offcanvas title
      const offcanvasTitle = document.getElementById('offcanvasAppTableListLabel');
      offcanvasTitle.textContent = l('Edit') + l('Table') + ' ' + data.code;

    });

    // 5. Handle delete action button click
    $datatables.on('click', '.delete', function() {
      const data = dataTableTable.row($(this).parents('tr')).data();

      // Show confirm dialog using abp.message.confirm
      abp.message.confirm(
        l('DeleteConfirmation') + ' ' + l('Table') + ' ' + data.code + '?')
        .then(function(confirmed) {
            if (confirmed) {

              // Call API to delete data using abp.services
              tableService.delete(data.id, {
                abpHandleError: false //DISABLE AUTO ERROR HANDLING
              })
                // Success
                .then(function(response) {
                  // Show success alert abp.notify.success
                  abp.notify.success(l('Table') + ' ' + data.name + ' ' + l('DeletedSuccess'));

                  // Reload datatable
                  const dt = $('.datatables-table-list').DataTable();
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
      // dataTableTable.search(this.value).draw();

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
  const offcanvasAppTableList = document.getElementById('offcanvasAppTableList');
  // Handle offcanvas close event
  offcanvasAppTableList.addEventListener('hidden.bs.offcanvas', function() {
    // Reset form
    const form = document.getElementById('appTableListForm');
    form.reset();
    // Reset form validation
    const fv = FormValidation.formValidation(form);
    fv.resetForm();
    // Change form submit button text
    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.textContent = l('Save');

    // Loop through the fields to reset the form fields

    // Reset Code
    form.elements.tableCode.value = '';
    form.elements.id.value = '';


    // TODO: Add other reset logic here

    // reset offcanvas title
    const offcanvasTitle = document.getElementById('offcanvasAppTableListLabel');
    offcanvasTitle.textContent = l('AddNew') + l('Table');
  });

  // })(jQuery);
  //
  //
  // // For form validation
  // (function($) {

  const appTableListForm = document.getElementById('appTableListForm');

  // 9. Add New brand Form Validation
  const fv = FormValidation.formValidation(appTableListForm, {
    fields: {
      // Loop through the fields to validate

      tableCode: {
        validators: {
          notEmpty: {

            message: l('PleaseEnterEntityField', l('Table'), l('Code'))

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

    // use table services to send data to back-end
    // Get form data
    const formData = new FormData(appTableListForm);
    // console.log('Form data:', formData); // => enable this line to see form data in console for debugging.

    // TODO: add more fields here if needed

    // Get table services
    const tableService = smartOrdering.categories.table;

    // Check if create or update
    const id = formData.get('id');
    if (id) {

      // re-define create method using FormData
      const updatecreateTableManagement = function(input, ajaxParams) {
        return abp.ajax($.extend(true, {
          url: abp.appPath + 'api/app/table/' + id,
          type: 'PUT',
          data: JSON.stringify(formDataObj), // Let the browser set the appropriate content type for FormData
          contentType: 'application/json',
          processData: false // Prevent jQuery from trying to process the FormData
        }, $.extend(true, {}, ajaxParams)));
      };

      // create form data
      const input = new FormData();
      input.append('concurrencyStamp', formData.get('concurrencyStamp'));
      input.append('code', formData.get('tableCode'));

      //TODO:Convert Formdata to Json
      const formDataObj = {};
      input.forEach((value, key) => {
        formDataObj[key] = value;
      });

      // Do update
      updatecreateTableManagement(id, formDataObj, {
        abpHandleError: false //DISABLE AUTO ERROR HANDLING
      })
        // Success
        .then(function(response) {

            // Show success alert abp.notify.success
            abp.notify.success(l('Table') + ' ' + formData.get('tableCode') + ' ' + l('UpdatedSuccess'));

            // Close offcanvas
            const offcanvas = document.getElementById('offcanvasAppTableList');
            const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
            offcanvasBS.hide();

            // Reload datatable
            const dt = $('.datatables-table-list').DataTable();
            dt.ajax.reload();

            // Reset form
            appTableListForm.reset();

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
      const createTableManagement = function(input, ajaxParams) {
        return abp.ajax($.extend(true, {
          url: abp.appPath + 'api/app/table',
          type: 'POST',
          data: JSON.stringify(formDataObj), // Let the browser set the appropriate content type for FormData
          contentType: 'application/json',
          processData: false // Prevent jQuery from trying to process the FormData
        }, $.extend(true, {}, ajaxParams)));
      };

      // create form data
      const input = new FormData();
      input.append('code', formData.get('tableCode'));

      //TODO:Convert Formdata to Json
      const formDataObj = {};
      input.forEach((value, key) => {
        formDataObj[key] = value;
      });

      // Do create
      createTableManagement(formDataObj, {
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
            abp.notify.success(l('Table') + ' ' + formData.get('tableCode') + ' ' + l('CreatedSuccess'));

            // Close offcanvas
            const offcanvas = document.getElementById('offcanvasAppTableList');
            const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
            offcanvasBS.hide();

            // Reload datatable
            const dt = $('.datatables-table-list').DataTable();
            dt.ajax.reload();

            // Reset form
            appTableListForm.reset();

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