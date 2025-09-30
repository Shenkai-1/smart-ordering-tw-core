/**
 * @file SmartOrdering.BackOffice/Pages/LuckyDraws/LuckyDraws/Index.js
 * @summary LuckyDraws LuckyDraws Index Page
 * @version 0.0.1
 * @author Le Xuan Manh - lxmanh@gmail.com
 * @description This file contains the JavaScript code for the LuckyDraws LuckyDraws Index Page.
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

  // Get luckydraw services
  const luckydrawService = smartOrdering.luckyDraws.luckyDraw,
    statusObj = {
      1: { title: l('Active'), class: 'bg-label-success' },
      0: { title: l('Inactive'), class: 'bg-label-danger' }
    },
    // noImage64 = '/images/misc/no-image-64.png',
    noBanner = '/images/misc/no-banner.jpg'
  ;

  // Variable declaration for luckydraw list table
  const $datatables = $('.datatables-luckydraw-list');

  // 2. Initialize datatable
  if ($datatables.length) {
    const dataTableLuckyDraw = $datatables.DataTable({
      order: [2, 'asc'], //set any columns order asc/desc
      processing: true,
      serverSide: true,
      paging: true,
      ajax: function(data, callback, settings) {
        const sortColumn = data.order[0].column;
        const statusFilter = $('.luckydraw_status select').val();
        luckydrawService.getList({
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
        { data: 'name' },
        { data: 'wheelSlots' },
        { data: 'minimumPurchaseAmount' },
        { data: 'startDate' },
        { data: 'endDate' },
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
          responsivePriority: 2,
          title: l('Name'),
          data: 'name',
          orderable: true,
          searchable: true,
          render: function(data) {
            return data ? data : ''; // or any other data manipulation
          }
        },

        {
          targets: 3,
          responsivePriority: 3,
          title: l('WheelSlots'),
          data: 'wheelSlots',
          orderable: true,
          searchable: true,
          className: 'text-center',
          render: function(data) {
            return data ? data : ''; // or any other data manipulation
          }
        },

        {
          targets: 4,
          responsivePriority: 4,
          title: l('MinimumPurchaseAmount'),
          data: 'minimumPurchaseAmount',
          orderable: true,
          searchable: true,
          className: 'text-center',
          render: function(data) {
            return data ? data : ''; // or any other data manipulation
          }
        },

        {
          targets: 5,
          responsivePriority: 5,
          title: l('StartDate'),
          data: 'startDate',
          orderable: true,
          searchable: true,
          render: function(data) {
            if (data) {

              // to localize date time (Taiwan timezone)
              return luxon.DateTime.fromISO(data, { zone: 'utc' })
                .setZone('Asia/Taipei')
                .toLocaleString(luxon.DateTime.DATETIME_SHORT);
            }

            return data ? data : ''; // or any other data manipulation
          }
        },

        {
          targets: 6,
          responsivePriority: 6,
          title: l('EndDate'),
          data: 'endDate',
          orderable: true,
          searchable: true,
          render: function(data) {
            if (data) {

              // to localize date time (Taiwan timezone)
              return luxon.DateTime.fromISO(data, { zone: 'utc' })
                .setZone('Asia/Taipei')
                .toLocaleString(luxon.DateTime.DATETIME_SHORT);
            }

            return data ? data : ''; // or any other data manipulation
          }
        },

        {
          targets: 7,
          responsivePriority: 7,
          title: l('Status'),
          data: 'status',
          orderable: true,
          searchable: true,
          render: function(data) {

            // check if field.type is enum

            let statusData = (data === 1) ? 'Active' : 'Inactive';
            if (statusData) {

              // return localized enum value in badge
              return `<span class="badge bg-${statusData === 'Active' ? 'success' : 'danger'}">${l(statusData)}</span>`;
            }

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
        '<"card-header flex-column flex-md-row"<"head-label"><"dt-action-buttons text-end pt-6 pt-md-0"B>>' +
        '<"row"<"col-sm-12 col-md-6 d-flex align-items-center justify-content-center justify-content-md-start"<"dataTables_filter luckydraw_status">><"col-sm-12 col-md-6 d-flex justify-content-center justify-content-md-end mt-n6 mt-md-0"f>' +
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
        {
          text: '<i class="ti ti-plus ti-xs me-0 me-sm-2"></i><span class="d-none d-sm-inline-block">' + l('AddNew') + '</span>',
          className: 'add-new btn btn-primary ms-2 waves-effect waves-light',
          attr: {
            'data-bs-toggle': 'offcanvas',
            'data-bs-target': '#offcanvasAppLuckyDrawList'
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
      },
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
                .appendTo('.luckydraw_status')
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

    $datatables.on('preXhr.dt', function() {
      abp.ui.setBusy(); // Show ABP loading indicator

      // show console log
      // console.log('preXhr.dt event fired');
    });

    $datatables.on('xhr.dt', function() {
      abp.ui.clearBusy(); // Hide ABP loading indicator

      // show console log
      // console.log('xhr.dt event fired');
    });

    // 3. Patch datatable css
    $('.dt-action-buttons').addClass('pt-0');
    $('.dataTables_filter').addClass('me-3 mb-sm-6 mb-0 ps-0');
    $('div.head-label').html('<h5 class="card-title mb-0">' + l('LuckyDraw') + '</h5>');

    // 4. Handle edit action button click
    $datatables.on('click', '.edit', function() {
      const rowdata = dataTableLuckyDraw.row($(this).parents('tr')).data();

      // Open offcanvas
      const offcanvas = document.getElementById('offcanvasAppLuckyDrawList');
      const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);

      // offcanvasBS may be null if offcanvas is not initialized
      if (!offcanvasBS) {
        new bootstrap.Offcanvas(offcanvas).show();
      } else {
        offcanvasBS.show();
      }

      // Show spinner
      abp.ui.setBusy('#offcanvasAppLuckyDrawList');


      // Call API to get data using abp.services
      luckydrawService.get(rowdata.id, {
        abpHandleError: false //DISABLE AUTO ERROR HANDLING
      }).then(function(data) {


        // Fill form with data
        const form = document.getElementById('appLuckyDrawListForm');
        form.elements.id.value = data.id;
        form.elements.concurrencyStamp.value = data.concurrencyStamp;

        // Loop through the fields to fill the form fields

        form.elements.luckydrawName.value = data.name;

        form.elements.luckydrawWheelSlots.value = data.wheelSlots;
        // disable wheel slots input
        form.elements.luckydrawWheelSlots.disabled = true;

        form.elements.luckydrawMinimumPurchaseAmount.value = data.minimumPurchaseAmount;

        form.elements.luckydrawStartDate.value = moment(data.startDate).format('YYYY-MM-DD HH:mm');

        form.elements.luckydrawEndDate.value = moment(data.endDate).format('YYYY-MM-DD HH:mm');

        form.elements.luckydrawStatus.value = data.status;

        // Set banner image
        const $luckydrawMobileBannerImage = $('#luckydraw-current-mobile-banner-image');
        if ($luckydrawMobileBannerImage) {
          if (data.mobileBannerImageUrl) {
            $luckydrawMobileBannerImage.attr('src', data.mobileBannerImageUrl);
          } else {
            $luckydrawMobileBannerImage.attr('src', noBanner);
          }
          $luckydrawMobileBannerImage.removeClass('d-none');
        }

        const $luckydrawKioskBannerImage = $('#luckydraw-current-kiosk-banner-image');
        if ($luckydrawKioskBannerImage) {
          if (data.kioskBannerImageUrl) {
            $luckydrawKioskBannerImage.attr('src', data.kioskBannerImageUrl);
          } else {
            $luckydrawKioskBannerImage.attr('src', noBanner);
          }
          $luckydrawKioskBannerImage.removeClass('d-none');
        }

        // TODO: Process winning items
        renderWinningItems(data.wheelSlots, data.winningItems);

        // Change form submit button text
        const submitButton = form.querySelector('button[type="submit"]');
        submitButton.textContent = l('Update');

        // Change offcanvas title
        const offcanvasTitle = document.getElementById('offcanvasAppLuckyDrawListLabel');
        offcanvasTitle.textContent = l('Edit') + l('LuckyDraw') + ' ' + data.name;
      })
        .catch(function(error) {
          console.error('Error:', error);
          // Show error alert abp.notify.error
          abp.notify.error(l('Error') + ': ' + error.message);
        })
      ;
      
      // Hide spinner
      abp.ui.clearBusy('#offcanvasAppLuckyDrawList');

      // end of edit button click
    });

    // 5. Handle delete action button click
    $datatables.on('click', '.delete', function() {
      const data = dataTableLuckyDraw.row($(this).parents('tr')).data();

      // Show confirm dialog using abp.message.confirm
      abp.message.confirm(
        l('DeleteConfirmation') + ' ' + l('LuckyDraw') + ' ' + data.name + '?')
        .then(function(confirmed) {
            if (confirmed) {

              // Call API to delete data using abp.services
              luckydrawService.delete(data.id, {
                abpHandleError: false //DISABLE AUTO ERROR HANDLING
              })
                // Success
                .then(function(response) {
                  // Show success alert abp.notify.success
                  abp.notify.success(l('LuckyDraw') + ' ' + data.name + ' ' + l('DeletedSuccess'));

                  // Reload datatable
                  const dt = $('.datatables-luckydraw-list').DataTable();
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
      // dataTableLuckyDraw.search(this.value).draw();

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
  const offcanvasAppLuckyDrawList = document.getElementById('offcanvasAppLuckyDrawList');
  // Handle offcanvas close event
  offcanvasAppLuckyDrawList.addEventListener('hidden.bs.offcanvas', function() {
    // Reset form
    const form = document.getElementById('appLuckyDrawListForm');
    form.reset();
    // Reset form validation
    const fv = FormValidation.formValidation(form);
    fv.resetForm();
    // Change form submit button text
    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.textContent = l('Save');

    // Loop through the fields to reset the form fields    
    // Reset id and concurrencyStamp
    form.elements.id.value = '';
    form.elements.concurrencyStamp.value = '';

    // Reset Name
    form.elements.luckydrawName.value = '';

    // Reset WheelSlots
    form.elements.luckydrawWheelSlots.value = '';

    // Reset MinimumPurchaseAmount
    form.elements.luckydrawMinimumPurchaseAmount.value = '';

    // Reset StartDate
    form.elements.luckydrawStartDate.value = '';

    // Reset EndDate
    form.elements.luckydrawEndDate.value = '';

    // Reset Status
    form.elements.luckydrawStatus.value = '';


    // Reset banner image inputs
    $('#luckydraw-current-mobile-banner-image').attr('src', noBanner);
    $('#luckydraw-current-kiosk-banner-image').attr('src', noBanner);

    // TODO: Add other reset logic here   
    renderWinningItems(6);  // reset winning items to 6 slots

    // reset offcanvas title
    const offcanvasTitle = document.getElementById('offcanvasAppLuckyDrawListLabel');
    offcanvasTitle.textContent = l('AddNew') + l('LuckyDraw');
  });

  // })(jQuery);
  //
  //
  // // For form validation
  // (function($) {

  const appLuckyDrawListForm = document.getElementById('appLuckyDrawListForm');

  // 9. Add New brand Form Validation
  const fv = FormValidation.formValidation(appLuckyDrawListForm, {
    fields: {
      luckydrawName: {
        validators: {
          notEmpty: {
            message: l('PleaseEnterEntityField', l('LuckyDraw'), l('Name'))
          }
        }
      },

      luckydrawWheelSlots: {
        validators: {
          notEmpty: {

            message: l('PleaseEnterEntityField', l('LuckyDraw'), l('WheelSlots'))

          },
          // only allow value 6, 8 or 10
          callback: {
            message: l('PleaseEnterValidValue', l('LuckyDraw'), l('WheelSlots')),
            callback: function(input) {
              const value = input.value;
              return value === '6' || value === '8' || value === '10'
                || value === 6 || value === 8 || value === 10;
            }
          }
        }
      },

      luckydrawMinimumPurchaseAmount: {
        validators: {
          notEmpty: {

            message: l('PleaseEnterEntityField', l('LuckyDraw'), l('MinimumPurchaseAmount'))

          },
          // only allow value 0 or greater
          callback: {
            message: l('PleaseEnterValidValue', l('LuckyDraw'), l('MinimumPurchaseAmount')),
            callback: function(input) {
              const value = input.value;
              return value >= 0;
            }
          }
        }
      },

      luckydrawStartDate: {
        validators: {
          notEmpty: {
            message: l('PleaseEnterEntityField', l('LuckyDraw'), l('StartDate'))
          },
          date: {
            format: 'YYYY-MM-DD HH:mm',
            message: l('PleaseEnterValidEntityField', l('LuckyDraw'), l('StartDate'))
          }
        }
      },

      luckydrawEndDate: {
        validators: {
          notEmpty: {
            message: l('PleaseEnterEntityField', l('LuckyDraw'), l('EndDate'))
          },
          date: {
            format: 'YYYY-MM-DD HH:mm',
            message: l('PleaseEnterValidEntityField', l('LuckyDraw'), l('StartDate'))
          },
          // end date must be greater than start date
          callback: {
            message: l('EndDateMustBeGreaterThanStartDate'),
            callback: function(input) {
              const startDate = appLuckyDrawListForm.elements.luckydrawStartDate.value;
              const endDate = input.value;
              if (startDate && endDate) {
                return startDate < endDate;
              }
              return true;
            }
          }
        }
      },
      luckydrawStatus: {
        validators: {
          notEmpty: {
            message: l('PleaseEnterEntityField', l('LuckyDraw'), l('Status'))
          }
        }
      },
      
      luckydrawMobileBannerImage: {
        validators: {
          callback: {
            message: l('MobileBannerMustBeCorrectResolution'),
            callback: function(input) {
              const mobileBannerImage = appLuckyDrawListForm.elements.luckydrawMobileBannerImage.files[0];

              if (mobileBannerImage) {
                // check image resolutions
                // return false;
              }

              // Return true if no file is selected (validation not required)
              return true;
            }
          }
        }
      },
      
      luckydrawKioskBannerImage: {
        validators: {
          callback: {
            message: l('KioskBannerMustBeCorrectResolution'),
            callback: function(input) {
              const kioskBannerImage = appLuckyDrawListForm.elements.luckydrawKioskBannerImage.files[0];

              if (kioskBannerImage) {
                // check image resolutions
                // return false;
              }

              // Return true if no file is selected (validation not required)
              return true;
            }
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
          return '.mb-3';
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

    // use luckydraw services to send data to back-end
    // Get form data
    const formData = new FormData(appLuckyDrawListForm);
    // console.log('Form data:', formData); // => enable this line to see form data in console for debugging.

    // TODO: add more fields here if needed

    // Get luckydraw services
    // const luckydrawService = smartOrdering.categories.luckydraw;

    // Check if create or update
    const id = formData.get('id');
    if (id) {

      const updateLuckyDraw = function(id, input, ajaxParams) {
        return abp.ajax($.extend(true, {
          url: abp.appPath + 'api/app/lucky-draw/' + id,
          type: 'PUT',
          data: input,
          contentType: false, // Let the browser set the appropriate content type for FormData
          processData: false // Prevent jQuery from trying to process the FormData
        }, $.extend(true, {}, ajaxParams)));
      };

      const input = new FormData();
      input.append('concurrencyStamp', formData.get('concurrencyStamp'));
      input.append('name', formData.get('luckydrawName'));
      input.append('wheelSlots', formData.get('luckydrawWheelSlots'));
      input.append('minimumPurchaseAmount', formData.get('luckydrawMinimumPurchaseAmount'));
      input.append('startDate', formData.get('luckydrawStartDate'));
      input.append('endDate', formData.get('luckydrawEndDate'));
      input.append('status', formData.get('luckydrawStatus'));
      input.append('mobileBannerImageFile', formData.get('luckydrawMobileBannerImage'));
      input.append('kioskBannerImageFile', formData.get('luckydrawKioskBannerImage'));

      // TODO: Add other fields here, such as winning items 
      // create empty winning items
      const winningItems = [];

      let slots = formData.get('luckydrawWheelSlots');

      if (!slots) {
        // get value from disabled input
        slots = appLuckyDrawListForm.elements.luckydrawWheelSlots.value;
      }

      // ensure slots is a number
      if (slots && !isNaN(slots)) {

        // get winning items from form
        for (let i = 0; i < slots; i++) {
          const winningItem = {
            productId: formData.get(`winning-item-select-${i}`),
            winningMinAmount: formData.get(`winning-item-min-amount-${i}`)
          };

          if (winningItem.winningMinAmount === '') {
            winningItem.winningMinAmount = 0;
          }

          winningItems.push(winningItem);
        }
      }

      // add winning items to input
      input.append('slotItems', JSON.stringify(winningItems));

      // Do update
      updateLuckyDraw(id, input, {
        abpHandleError: false //DISABLE AUTO ERROR HANDLING
      })
        // Success
        .then(function(response) {

            // Show success alert abp.notify.success
            abp.notify.success(l('LuckyDraw') + ' ' + formData.get('luckydrawName') + ' ' + l('UpdatedSuccess'));

            // Close offcanvas
            const offcanvas = document.getElementById('offcanvasAppLuckyDrawList');
            const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
            offcanvasBS.hide();

            // Reload datatable
            const dt = $('.datatables-luckydraw-list').DataTable();
            dt.ajax.reload();

            // Reset form
            appLuckyDrawListForm.reset();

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

      // Override the abp ajax function because we need to send FormData
      // that contains file data (banner images)
      const createLuckyDraw = function(input, ajaxParams) {
        return abp.ajax($.extend(true, {
          url: abp.appPath + 'api/app/lucky-draw',
          type: 'POST',
          data: input,
          contentType: false, // Let the browser set the appropriate content type for FormData
          processData: false // Prevent jQuery from trying to process the FormData
        }, $.extend(true, {}, ajaxParams)));
      };

      // Create FormData
      const input = new FormData();
      input.append('name', formData.get('luckydrawName'));
      input.append('wheelSlots', formData.get('luckydrawWheelSlots'));
      input.append('minimumPurchaseAmount', formData.get('luckydrawMinimumPurchaseAmount'));
      input.append('startDate', formData.get('luckydrawStartDate'));
      input.append('endDate', formData.get('luckydrawEndDate'));
      input.append('status', formData.get('luckydrawStatus'));
      input.append('mobileBannerImageFile', formData.get('luckydrawMobileBannerImage'));
      input.append('kioskBannerImageFile', formData.get('luckydrawKioskBannerImage'));

      // TODO: Add other fields here, such as winning items

      // create empty winning items
      const winningItems = [];

      const slots = formData.get('luckydrawWheelSlots');

      // ensure slots is a number
      if (slots && !isNaN(slots)) {

        // get winning items from form
        for (let i = 0; i < slots; i++) {
          const winningItem = {
            productId: formData.get(`winning-item-select-${i}`),
            winningMinAmount: formData.get(`winning-item-min-amount-${i}`)
          };

          if (winningItem.winningMinAmount === '') {
            winningItem.winningMinAmount = 0;
          }

          winningItems.push(winningItem);
        }
      }

      // add winning items to input
      input.append('slotItems', JSON.stringify(winningItems));

      // Do create
      createLuckyDraw(input, {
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
            abp.notify.success(l('LuckyDraw') + ' ' + formData.get('luckydrawName') + ' ' + l('CreatedSuccess'));

            // Close offcanvas
            const offcanvas = document.getElementById('offcanvasAppLuckyDrawList');
            const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
            offcanvasBS.hide();

            // Reload datatable
            const dt = $('.datatables-luckydraw-list').DataTable();
            dt.ajax.reload();

            // Reset form
            appLuckyDrawListForm.reset();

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

  // Handle image file input change
  const luckydrawMobileBannerImage = document.getElementById('luckydraw-mobile-banner-image');
  const luckydrawKioskBannerImage = document.getElementById('luckydraw-kiosk-banner-image');

  if (luckydrawMobileBannerImage) {
    luckydrawMobileBannerImage.addEventListener('change', function() {
      const file = luckydrawMobileBannerImage.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
          // $('#luckydraw-current-mobile-banner-image').attr('src', e.target.result);
          const img = document.getElementById('luckydraw-current-mobile-banner-image');
          if (img) {
            img.src = e.target.result;

            // get the resolution of the image
            const image = new Image();
            image.src = e.target.result;
            image.onload = function() {
              const width = image.width;
              const height = image.height;
              // console.log('Image resolution:', width, height);

              // check image resolution
              if (width !== 801 || height !== 207) {
                abp.notify.warn(l('MobileBannerMustBeCorrectResolution'));

                // update form validation
                fv.updateFieldStatus('luckydrawMobileBannerImage', 'Invalid', 'callback');
              }
            };
          }
        };
        reader.readAsDataURL(file);
      }
    });
  }

  if (luckydrawKioskBannerImage) {
    luckydrawKioskBannerImage.addEventListener('change', function() {
      const file = luckydrawKioskBannerImage.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
          // $('#luckydraw-current-kiosk-banner-image').attr('src', e.target.result);
          const img = document.getElementById('luckydraw-current-kiosk-banner-image');
          if (img) {
            img.src = e.target.result;
            
            // get the resolution of the image
            const image = new Image();
            image.src = e.target.result;
            image.onload = function() {
              const width = image.width;
              const height = image.height;
              // console.log('Image resolution:', width, height);

              // check image resolution
              if (width !== 801 || height !== 207) {
                abp.notify.warn(l('KioskBannerMustBeCorrectResolution'));

                // update form validation
                fv.updateFieldStatus('luckydrawKioskBannerImage', 'Invalid', 'callback');
              }
            };
          }
        };
        reader.readAsDataURL(file);
      }
    });
  }

  // Handle WheelSlots input change
  const luckydrawWheelSlots = document.getElementById('luckydraw-WheelSlots');


  function renderWinningItems(value, items) {

    // get winning items container
    const winningItemsContainer = document.getElementById('winning-items-container');
    if (!winningItemsContainer) {
      return;
    }

    // clear all winning items
    winningItemsContainer.innerHTML = '';

    // create winning items based on wheel slots
    for (let i = 0; i < value; i++) {
      // Check if the element already exists
      const existingItem = document.getElementById(`winning-item-select-${i}`);

      if (existingItem) {
        console.log(`Winning item ${i + 1} already exists. Skipping render.`);
        continue; // Skip rendering this item if it already exists
      }

      const winningItem = document.createElement('div');
      winningItem.className = 'form-group';

      winningItem.innerHTML = `
            <label for="winning-item-${i}" class="form-label" title="${l('Slot')} ${i + 1}">
                ${l('Slot')} ${i + 1}
            </label>
            <div class="row input-group gx-6">
                <div class="col-md-6 mb-2">
                    <select class="form-control winning-item-select" id="winning-item-select-${i}" name="winning-item-select-${i}">
                        <option value="" disabled selected>${l('SelectAnItem')}</option>
                        <!-- Add more options as needed -->
                    </select>
                </div>
                <div class="col-md-6">
                    <input type="number" class="form-control" id="winning-item-min-amount-${i}" 
                        name="winning-item-min-amount-${i}" placeholder="${l('Minimum Amount')}">
                </div>
            </div>
        `;

      winningItemsContainer.appendChild(winningItem);

    }

    // Binding data to winning items select2 using ajax
    // Call lookup API
    smartOrdering.products.product.getLookup({
      abpHandleError: false //DISABLE AUTO ERROR HANDLING
    })
      .then(function(response) {

        // get all winning item select elements
        const winningItemSelects = document.querySelectorAll('.winning-item-select');

        // loop through each select element
        // winningItemSelects.forEach(function(select) {
        for (let i = 0; i < winningItemSelects.length; i++) {

          const select = winningItemSelects[i];

          /*
          {
            "id": "cdefb949-0573-e829-27ab-3a16fee61886",
            "name": "宮保雞丁飯",
            "imageUrl": "/api/file/image/product_cdefb949-0573-e829-27ab-3a16fee61886.jpg"
            },
           */
          function format(state) {
            if (!state.image) return state.text; // optgroup
            return `<img class="rounded-circle me-2" src="${state.image}" width="32" height="32" alt="${state.text}" />${state.text}`;
          }

          // format image
          function formatImage(imageUrl) {
            if (!imageUrl) return null;
            return imageUrl.replace('/api/file/image/', '/api/file/thumbnail/');
          }

          // Use select2 to bind data
          $(select).select2({
            dropdownParent: $('#offcanvasAppLuckyDrawList'),
            placeholder: localize('Select') + ' ' + localize('Product'),
            allowClear: true,
            templateResult: format,
            templateSelection: format,
            escapeMarkup: function(m) {
              return m;
            },
            data: response.items.map(function(item) {
              return {
                id: item.id,
                text: item.name,
                image: formatImage(item.imageUrl)
              };
            })
          });

          if (items && items.length > 0) {
            const selectedItem = items[i];
            if (selectedItem) {
              $(select).val(selectedItem.productId).trigger('change');

              const winningItemMinAmount = document.getElementById(`winning-item-min-amount-${i}`);
              if (winningItemMinAmount) {
                winningItemMinAmount.value = selectedItem.winningMinAmount;
              }
            }
          } else {

            // set selected value
            $(select).val(null).trigger('change');
          }

        }


      })
      .catch(function(error) {
        console.error('Error:', error);
        // Show error alert abp.notify.error
        abp.notify.error(localize('Error') + ': ' + error.message);
      });
  }

  function bindWinningItems(select, response) {

  }


  if (luckydrawWheelSlots) {
    luckydrawWheelSlots.addEventListener('change', function() {
      const value = this.value;


      // render winning items based on wheel slots
      renderWinningItems(value);

    });
  }


})(jQuery);