/**
 * @file SmartOrdering.BackOffice/Pages/VirtualAwards/VirtualAwards/Index.js
 * @summary VirtualAwards VirtualAwards Index Page
 * @version 0.0.1
 * @author Le Xuan Manh - lxmanh@gmail.com
 * @description This file contains the JavaScript code for the VirtualAwards VirtualAwards Index Page.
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

  // Get virtualaward services
  const virtualawardService = smartOrdering.virtualAwards.virtualAward,
    statusObj = {
      1: { title: l('Active'), class: 'bg-label-success' },
      0: { title: l('Inactive'), class: 'bg-label-danger' }
    },
    noBanner = '/images/misc/no-banner.jpg'
  ;

  // Variable declaration for virtualaward list table
  const $datatables = $('.datatables-virtualaward-list');

  // 2. Initialize datatable
  if ($datatables.length) {
    const dataTableVirtualAward = $datatables.DataTable({
      order: [2, 'asc'], //set any columns order asc/desc
      processing: true,
      serverSide: true,
      paging: true,
      /*ajax: abp.libs.datatables.createAjax(
        virtualawardService.getList
      ),*/
      ajax: function(data, callback, settings) {
        const sortColumn = data.order[0].column;
        const statusFilter = $('.virtualaward_status select').val();
        virtualawardService.getList({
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
        // Loop through the fields to render the table columns
        // TODO: Change correct column name

        { data: 'name' },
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
        // Loop through the fields to render the table columns with index auto increment

        {
          targets: 2,
          responsivePriority: 2,
          title: l('Name'),
          data: 'name',
          orderable: true,
          searchable: true,
          render: function(data, type, full, meta) {
            return `<a href="/Marketing/VirtualAwards/SerialNumbers/${full.id}">${data}</a>`;
          }
        },

        {
          targets: 3,
          responsivePriority: 3,
          title: l('MinimumPurchaseAmount'),
          data: 'minimumPurchaseAmount',
          className: 'text-center',
          orderable: true,
          searchable: true,
          render: function(data) {
            return data ? data : ''; // or any other data manipulation
          }
        },

        {
          targets: 4,
          responsivePriority: 4,
          title: l('StartDate'),
          data: 'startDate',
          orderable: true,
          searchable: true,
          render: function(data) {
            if (data) {

              const date = luxon.DateTime.fromISO(data, { zone: 'utc' })
                .setZone('Asia/Taipei')
                .toLocaleString(luxon.DateTime.DATETIME_SHORT);

              return `<small class="">${date}</small>`;
            }
          }
        },

        {
          targets: 5,
          responsivePriority: 5,
          title: l('EndDate'),
          data: 'endDate',
          orderable: true,
          searchable: true,
          className: '',
          render: function(data) {

            if (data) {

              // to localize date time (Taiwan timezone)
              const date = luxon.DateTime.fromISO(data, { zone: 'utc' })
                .setZone('Asia/Taipei')
                .toLocaleString(luxon.DateTime.DATETIME_SHORT);

              return `<small class="">${date}</small>`;
            }
          }
        },

        {
          targets: 6,
          responsivePriority: 6,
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
            const date = luxon.DateTime.fromISO(data, { zone: 'utc' })
              .setZone('Asia/Taipei')
              .toLocaleString(luxon.DateTime.DATETIME_SHORT);

            return `<small class="">${date}</small>`;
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
            const date = luxon.DateTime.fromISO(data, { zone: 'utc' })
              .setZone('Asia/Taipei')
              .toLocaleString(luxon.DateTime.DATETIME_SHORT);

            return `<small class="">${date}</small>`;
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
              '<button class="import btn btn-icon btn-text-secondary rounded-pill waves-effect waves-light"><i class="ti ti-file-import"></i></button>' +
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
        '<"row"<"col-sm-12 col-md-6 d-flex align-items-center justify-content-center justify-content-md-start"<"dataTables_filter virtualaward_status">><"col-sm-12 col-md-6 d-flex justify-content-center justify-content-md-end mt-n6 mt-md-0"f>' +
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
        //TODO: Refresh button 
        {
          text: `<i class="ti ti-reload ti-xs"></i> <span class="d-none d-sm-inline-block">${localize('Refresh')}</span>`,
          className: 'btn btn-label-primary waves-effect waves-light me-2 border-none',
          action: function(e, dt, node, config) {
            dt.ajax.reload();
          }
        },
        // {
        //   text: `<i class="ti ti-file-upload ti-xs"></i> <span class="d-none d-sm-inline-block">${localize('Import')} ${localize('SerialNumber')}</span>`,
        //   className: 'btn btn-label-danger waves-effect waves-light me-2 border-none',
        //   action: function(e, dt, node, config) {
        //     // show message not implemented
        //     abp.notify.warn('Not implemented yet');
        //   }
        // },
        {
          text: '<i class="ti ti-plus ti-xs me-0 me-sm-2"></i><span class="d-none d-sm-inline-block">' + l('AddNew') + '</span>',
          className: 'add-new btn btn-primary ms-2 waves-effect waves-light',
          attr: {
            'data-bs-toggle': 'offcanvas',
            'data-bs-target': '#offcanvasAppVirtualAwardList'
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
                .appendTo('.virtualaward_status')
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
    $datatables.on('preXhr.dt', function() {
      abp.ui.setBusy(); // Show ABP loading indicator

      // show console log
      console.log('preXhr.dt event fired');

      // delay for processing indicator
      // setTimeout(function () {
      //   abp.ui.setBusy(); // Show ABP loading indicator
      // }, 5000);
    });

    $datatables.on('xhr.dt', function() {
      abp.ui.clearBusy(); // Hide ABP loading indicator

      // show console log
      console.log('xhr.dt event fired');
    });

    // 3. Patch datatable css
    $('.dt-action-buttons').addClass('pt-0');
    $('.dataTables_filter').addClass('me-3 mb-sm-6 mb-0 ps-0');
    $('div.head-label').html('<h5 class="card-title mb-0">' + l('VirtualAward') + '</h5>');

    // 4.1. Handle import action button click
    $datatables.on('click', '.import', function() {
      const selectedData = dataTableVirtualAward.row($(this).parents('tr')).data();

      // show ImportModal
      const importModal = document.getElementById('importModal');
      const importModalBS = bootstrap.Modal.getInstance(importModal);

      // importModalBS may be null if importModal is not initialized
      if (!importModalBS) {
        new bootstrap.Modal(importModal).show();
      } else {
        importModalBS.show();
      }

      // Set seleted importVirtuaAwardId
      const importVirtualAwardId = document.getElementById('importVirtualAwardId');
      if (importVirtualAwardId) {
        importVirtualAwardId.value = selectedData.id;
      }
    });

    // 4. Handle edit action button click
    $datatables.on('click', '.edit', function() {
      const selectedData = dataTableVirtualAward.row($(this).parents('tr')).data();

      // Call API to get data using abp.services
      virtualawardService.get(selectedData.id, {
        abpHandleError: false //DISABLE AUTO ERROR HANDLING
      })
        // Success
        .then(function(data) {

            // Open offcanvas
            const offcanvas = document.getElementById('offcanvasAppVirtualAwardList');
            const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);

            // offcanvasBS may be null if offcanvas is not initialized
            if (!offcanvasBS) {
              new bootstrap.Offcanvas(offcanvas).show();
            } else {
              offcanvasBS.show();
            }

            // Fill form with data
            const form = document.getElementById('appVirtualAwardListForm');
            form.elements.id.value = data.id;
            form.elements.concurrencyStamp.value = data.concurrencyStamp;

            // Loop through the fields to fill the form fields
            //TODO: Change correct field name
            form.elements.virtualawardName.value = data.name;
            form.elements.virtualawardMinimumPurchaseAmount.value = data.minimumPurchaseAmount;

            form.elements.virtualawardStartDate.value = moment(data.startDate).format('YYYY-MM-DD HH:mm');
            form.elements.virtualawardEndDate.value = moment(data.endDate).format('YYYY-MM-DD HH:mm');

            form.elements.virtualawardStatus.value = data.status;

            // binding image
            const virtualawardMobileBannerPreview = document.getElementById('virtualaward-current-mobile-banner-image');
            if (virtualawardMobileBannerPreview) {
              virtualawardMobileBannerPreview.src = data.mobileBannerImageUrl ? data.mobileBannerImageUrl : noBanner;
            }

            const virtualawardKioskBannerPreview = document.getElementById('virtualaward-current-kiosk-banner-image');
            if (virtualawardKioskBannerPreview) {
              virtualawardKioskBannerPreview.src = data.kioskBannerImageUrl ? data.kioskBannerImageUrl : noBanner;
            }

            // Change form submit button text
            const submitButton = form.querySelector('button[type="submit"]');
            submitButton.textContent = l('Update');

            // Change offcanvas title
            const offcanvasTitle = document.getElementById('offcanvasAppVirtualAwardListLabel');
            offcanvasTitle.textContent = l('Edit') + l('VirtualAward') + ' ' + data.name;
          }
        )
        // Error
        .catch(function(error) {
          console.error('Error:', error);
          // Show error alert abp.notify.error
          abp.notify.error(l('Error') + ': ' + error.message);
        });

    });

    // 5. Handle delete action button click
    $datatables.on('click', '.delete', function() {
      const data = dataTableVirtualAward.row($(this).parents('tr')).data();

      // Show confirm dialog using abp.message.confirm
      abp.message.confirm(
        l('DeleteConfirmation') + ' ' + l('VirtualAward') + ' ' + data.name + '?')
        .then(function(confirmed) {
            if (confirmed) {

              // Call API to delete data using abp.services
              virtualawardService.delete(data.id, {
                abpHandleError: false //DISABLE AUTO ERROR HANDLING
              })
                // Success
                .then(function(response) {
                  // Show success alert abp.notify.success
                  abp.notify.success(l('VirtualAward') + ' ' + data.name + ' ' + l('DeletedSuccess'));

                  // Reload datatable
                  const dt = $('.datatables-virtualaward-list').DataTable();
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
      // dataTableVirtualAward.search(this.value).draw();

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
  const offcanvasAppVirtualAwardList = document.getElementById('offcanvasAppVirtualAwardList');
  // Handle offcanvas close event
  offcanvasAppVirtualAwardList.addEventListener('hidden.bs.offcanvas', function() {
    // Reset form
    const form = document.getElementById('appVirtualAwardListForm');
    form.reset();
    // Reset form validation
    const fv = FormValidation.formValidation(form);
    fv.resetForm();
    // Change form submit button text
    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.textContent = l('Save');

    // Loop through the fields to reset the form fields
    // reset id and concurrencyStamp
    form.elements.id.value = '';
    form.elements.concurrencyStamp.value = '';

    // Reset Name
    form.elements.virtualawardName.value = '';

    // Reset MinimumPurchaseAmount
    form.elements.virtualawardMinimumPurchaseAmount.value = '';

    // Reset StartDate
    form.elements.virtualawardStartDate.value = '';

    // Reset EndDate
    form.elements.virtualawardEndDate.value = '';

    // Reset Status
    form.elements.virtualawardStatus.value = '';

    // reset image preview
    const virtualawardMobileBannerPreview = document.getElementById('virtualaward-current-mobile-banner-image');
    if (virtualawardMobileBannerPreview) {
      virtualawardMobileBannerPreview.src = noBanner;
    }

    const virtualawardKioskBannerPreview = document.getElementById('virtualaward-current-kiosk-banner-image');
    if (virtualawardKioskBannerPreview) {
      virtualawardKioskBannerPreview.src = noBanner;
    }


    // TODO: Add other reset logic here

    // reset offcanvas title
    const offcanvasTitle = document.getElementById('offcanvasAppVirtualAwardListLabel');
    offcanvasTitle.textContent = l('AddNew') + ' ' + l('VirtualAward');
  });

  // })(jQuery);
  //
  //
  // // For form validation
  // (function($) {

  const appVirtualAwardListForm = document.getElementById('appVirtualAwardListForm');

  // 9. Add New brand Form Validation
  const fv = FormValidation.formValidation(appVirtualAwardListForm, {
    fields: {
      virtualawardName: {
        validators: {
          notEmpty: {
            message: l('PleaseEnterEntityField', l('VirtualAward'), l('Name'))
          }
        }
      },
      virtualawardMinimumPurchaseAmount: {
        validators: {
          notEmpty: {
            message: l('PleaseEnterEntityField', l('VirtualAward'), l('MinimumPurchaseAmount'))
          }
        }
      },
      virtualawardStartDate: {
        validators: {
          notEmpty: {
            message: l('PleaseEnterEntityField', l('VirtualAward'), l('StartDate'))
          },
          date: {
            format: 'YYYY-MM-DD HH:mm',
            message: l('PleaseEnterValidEntityField', l('VirtualAward'), l('StartDate'))
          }
        }
      },
      virtualawardEndDate: {
        validators: {
          notEmpty: {
            message: l('PleaseEnterEntityField', l('VirtualAward'), l('EndDate'))
          },
          date: {
            format: 'YYYY-MM-DD HH:mm',
            message: l('PleaseEnterValidEntityField', l('VirtualAward'), l('EndDate'))
          },
          // endDate must be greater than startDate
          callback: {
            message: l('EndDateMustBeGreaterThanStartDate'),
            callback: function(input) {
              const startDate = appVirtualAwardListForm.elements.virtualawardStartDate.value;
              const endDate = input.value;

              if (startDate && endDate) {
                return new Date(endDate) > new Date(startDate);
              }

              return true;
            }
          }
        }
      },
      virtualawardStatus: {
        validators: {
          notEmpty: {
            message: l('PleaseEnterEntityField', l('VirtualAward'), l('Status'))
          }
        }
      } ,
      virtualawardMobileBannerImage: {
        validators: {
          callback: {
            message: l('MobileBannerMustBeCorrectResolution'),
            callback: function(input) {
              const mobileBannerImage = appVirtualAwardListForm.elements.virtualawardMobileBannerImage.files[0];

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
      
      virtualawardKioskBannerImage: {
        validators: {
          callback: {
            message: l('KioskBannerMustBeCorrectResolution'),
            callback: function(input) {
              const kioskBannerImage = appVirtualAwardListForm.elements.virtualawardKioskBannerImage.files[0];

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

    // use virtualaward services to send data to back-end
    // Get form data
    const formData = new FormData(appVirtualAwardListForm);
    // console.log('Form data:', formData); // => enable this line to see form data in console for debugging.

    // TODO: add more fields here if needed

    // Get virtualaward services
    // TODO: Delete this service
    //const virtualawardService = smartOrdering.categories.virtualaward;

    // Check if create or update
    const id = formData.get('id');
    if (id) {

      // create update new form data
      const input = new FormData();
      input.append('id', formData.get('id'));
      input.append('concurrencyStamp', formData.get('concurrencyStamp'));
      input.append('name', formData.get('virtualawardName'));
      input.append('minimumPurchaseAmount', formData.get('virtualawardMinimumPurchaseAmount'));
      input.append('startDate', formData.get('virtualawardStartDate'));
      input.append('endDate', formData.get('virtualawardEndDate'));
      input.append('status', formData.get('virtualawardStatus'));
      input.append('mobileBannerImageFile', formData.get('virtualawardMobileBannerImage'));
      input.append('kioskBannerImageFile', formData.get('virtualawardKioskBannerImage'));

      const updateVirtualAward = function(id, input, ajaxParams) {
        return abp.ajax($.extend(true, {
          url: abp.appPath + 'api/app/virtual-award/' + id,
          type: 'PUT',
          data: input,
          contentType: false, // Let the browser set the appropriate content type for FormData
          processData: false // Prevent jQuery from trying to process the FormData
        }, $.extend(true, {}, ajaxParams)));
      };

      // Do update
      updateVirtualAward(id, input,
        {
          abpHandleError: false //DISABLE AUTO ERROR HANDLING
        })
        // Success
        .then(function(response) {

            // Show success alert abp.notify.success
            abp.notify.success(l('VirtualAward') + ' ' + formData.get('virtualawardName') + ' ' + l('UpdatedSuccess'));

            // Close offcanvas
            const offcanvas = document.getElementById('offcanvasAppVirtualAwardList');
            const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
            offcanvasBS.hide();

            // Reload datatable
            const dt = $('.datatables-virtualaward-list').DataTable();
            dt.ajax.reload();

            // Reset form
            appVirtualAwardListForm.reset();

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

      // Create new virtualaward
      const input = new FormData();
      input.append('name', formData.get('virtualawardName'));
      input.append('minimumPurchaseAmount', formData.get('virtualawardMinimumPurchaseAmount'));
      input.append('startDate', formData.get('virtualawardStartDate'));
      input.append('endDate', formData.get('virtualawardEndDate'));
      input.append('status', formData.get('virtualawardStatus'));
      input.append('mobileBannerImageFile', formData.get('virtualawardMobileBannerImage'));
      input.append('kioskBannerImageFile', formData.get('virtualawardKioskBannerImage'));

      const createVirtualAward = function(input, ajaxParams) {
        return abp.ajax($.extend(true, {
          url: abp.appPath + 'api/app/virtual-award',
          type: 'POST',
          data: input,
          contentType: false, // Let the browser set the appropriate content type for FormData
          processData: false // Prevent jQuery from trying to process the FormData
        }, $.extend(true, {}, ajaxParams)));
      };

      // Do create
      createVirtualAward(input, {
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
            abp.notify.success(l('VirtualAward') + ' ' + formData.get('virtualawardName') + ' ' + l('CreatedSuccess'));

            // Close offcanvas
            const offcanvas = document.getElementById('offcanvasAppVirtualAwardList');
            const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
            offcanvasBS.hide();

            // Reload datatable
            const dt = $('.datatables-virtualaward-list').DataTable();
            dt.ajax.reload();

            // Reset form
            appVirtualAwardListForm.reset();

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
  const virtualawardMobileBannerImage = document.getElementById('virtualaward-mobile-banner-image');
  if (virtualawardMobileBannerImage) {
    virtualawardMobileBannerImage.addEventListener('change', function() {
      const file = this.files[0];
      const reader = new FileReader();
      reader.onload = function(e) {
        const img = document.getElementById('virtualaward-current-mobile-banner-image');
        img.src = e.target.result;
        
        // check image resolutions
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
            fv.updateFieldStatus('virtualawardMobileBannerImage', 'Invalid', 'callback');
          }
        };
      };
      reader.readAsDataURL(file);
    });
  }

  // Handle image file input change
  const virtualawardKioskBannerImage = document.getElementById('virtualaward-kiosk-banner-image');
  if (virtualawardKioskBannerImage) {
    virtualawardKioskBannerImage.addEventListener('change', function() {
      const file = this.files[0];
      const reader = new FileReader();
      reader.onload = function(e) {
        const img = document.getElementById('virtualaward-current-kiosk-banner-image');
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
            fv.updateFieldStatus('virtualawardKioskBannerImage', 'Invalid', 'callback');
          }
        };
      };
      reader.readAsDataURL(file);
    });
  }
  
  // Handle import modal shown
  const importModal = document.getElementById('importModal');
  if (importModal) {
    importModal.addEventListener('shown.bs.modal', function() {
      // Reset form
      // const importForm = document.getElementById('importForm');
      // importForm.reset();
      //
      // // Reset form validation
      // // ...
      //
      // // Reset import result table
      const importResultTable = document.getElementById('importResultTable');
      $(importResultTable).DataTable({
        // hide page length and search
        lengthChange: false,
        searching: false,
        columns: [
          { data: 'number' },
          { data: 'success' },
          { data: 'errorMessage' }
        ]                  ,
        columnDefs: [
          {
            targets: 0,
            title: l('Number'),
            data: 'number',
            orderable: true,
            searchable: true,
            render: function(data) {
              return data ? data : ''; // or any other data manipulation
            }
          },
          {
            targets: 1,
            title: l('Result'),
            data: 'success',
            className: 'text-center',
            render: function(data) {
              const success  = (data === 'true' || data === true) ;
              const statusData = (success === true) ? 'successed' : 'failed';
              return `<span class="badge bg-${success === true ? 'success' : 'danger'} text-uppercase">${l(statusData)}</span>`;
            }
          },
          {
            targets: 2,
            title: l('Message'),
            data: 'errorMessage',
            orderable: true,
            searchable: true,
            render: function(data) {
              return data ? data : ''; // or any other data manipulation
            }
          }
        ],
        
      });
    });
    
    // hidden
    importModal.addEventListener('hidden.bs.modal', function() {
      // Reset form
      const importForm = document.getElementById('importForm');
      importForm.reset();
      
      // Reset form validation
      // ...
      
      // Reset import result table
      const importResultTable = document.getElementById('importResultTable');
      $(importResultTable).DataTable().clear().destroy();
    });
  }
  

  // Handle import form submit
  const importForm = document.getElementById('importForm');
  if (importForm) {
    importForm.addEventListener('submit', function(e) {
      e.preventDefault();
    });
  }

  // Handle import file input change
  const importFile = document.getElementById('importFile');
  if (importFile) {
    importFile.addEventListener('change', function() {
      const file = this.files[0];
      const importButton = document.getElementById('importButton');
      importButton.disabled = !file;
    });
  }

  // Handle import button click
  const importButton = document.getElementById('importButton');
  if (importButton) {
    importButton.addEventListener('click', function() {

      const importForm = document.getElementById('importForm');
      const formData = new FormData(importForm);
      // const virtualAwardId = formData.get('virtualAwardId');
      const virtualAwardId = document.getElementById('importVirtualAwardId').value;
      
      if(!virtualAwardId) {
        abp.notify.warn(l('Error'));
        
        // close modal
        
        return;
      }
      
      const input = new FormData();
      input.append('input', formData.get('importFile'));

      // Call API to import serial number
      const importFromFile = function(virtualAwardId, input, ajaxParams) {
        return abp.ajax($.extend(true, {
          url: abp.appPath + 'api/app/serial-number/import-from-file/' + virtualAwardId + '',
          type: 'POST',
          data: input,
          contentType: false, // Let the browser set the appropriate content type for FormData
          processData: false, // Prevent jQuery from trying to process the FormData
          mimeType: "multipart/form-data",
        }, $.extend(true, {}, ajaxParams)));
      };

      // Execute import
      importFromFile(virtualAwardId, input, {
        abpHandleError: false //DISABLE AUTO ERROR HANDLING
      })
        // Success
        .then(function(response) {
          // Show success alert abp.notify.success
          abp.notify.success(l('SerialNumber') + ' ' + l('ImportedSuccess'));

          // Close modal
          // const importModal = document.getElementById('importModal');
          // const importModalBS = bootstrap.Modal.getInstance(importModal);
          // importModalBS.hide();

          // response is a list of imported serial numbers with status
          console.log({ response });
          
          // Bind response to datatable    importResultTable
          const importResultTable = document.getElementById('importResultTable');
          const dt = $(importResultTable).DataTable();
          dt.clear().draw();
          dt.rows.add(response);
          dt.draw();
          
        })
        
        // Error
        .catch(function(error) {
          console.error('Error:', error);
          // Show error alert abp.notify.error
          abp.notify.error(l('Error') + ': ' + error.message);
        });
    });
  }

})(jQuery);