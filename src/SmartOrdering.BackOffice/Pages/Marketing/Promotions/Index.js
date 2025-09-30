/**
 * @file SmartOrdering.BackOffice/Pages/Promotions/Promotions/Index.js
 * @summary Promotions Promotions Index Page
 * @version 0.0.1
 * @author Le Xuan Manh - lxmanh@gmail.com
 * @description This file contains the JavaScript code for the Promotions Promotions Index Page.
 */

'use strict';

// Common functions
function bindFreeProductSelect(select, selectedValue, localize) {

  // Clear all options except the first one
  if (select.options && select.options.length > 1) {
    select.options.length = 1;
  }

  // Try get data-select-value from select element if selectedValue is not provided
  if (!selectedValue) {
    // Ensure select element is not null and has data-selected-value attribute
    if (select && select.attr('data-selected-value')) {

      selectedValue = select.attr('data-selected-value');
    } else {
      selectedValue = null;
    }
  }

  // Call lookup API
  smartOrdering.products.product.getLookup({
    abpHandleError: false //DISABLE AUTO ERROR HANDLING
  })
    .then(function(response) {

      // get offcanvas element
      // const offcanvas = document.getElementById('offcanvasAppPromotionList');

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
        dropdownParent: $('#offcanvasAppPromotionList'),
        placeholder: localize('Select') + ' ' + localize('FreeProduct'),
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

      // set selected value
      if (selectedValue) {
        $(select).val(selectedValue).trigger('change');
      } else {
        $(select).val(null).trigger('change');
      }
    })
    .catch(function(error) {
      console.error('Error:', error);
      // Show error alert abp.notify.error
      abp.notify.error(localize('Error') + ': ' + error.message);
    });
}

// Main function to handle the page
(function($) {

  $('#AbpContentToolbar').hide();

  // 1. Define variables

  const localize = function(key) {
    return abp.localization.getResource('AbpUi')(key);
  };
  const lso = abp.localization.getResource('SmartOrdering');  // SmartOrdering localization (from shared resource)
  const l = abp.localization.getResource('BackOffice');       // BackOffice localization (this module)

  // TODO: Handle datepicker
  // Handle StartDate datepicker
  $('#promotion-StartDate').on('apply.daterangepicker', function(e, picker) {

    // Get EndDate datepicker and its value
    const $endDate = $('#promotion-EndDate');
    const endDate = $endDate.val();

    // if endDate is empty, set it to the same as startDate
    if (!endDate) {
      $endDate.val(picker.startDate.format('YYYY-MM-DD HH:mm'));
    } else if (picker.startDate.isAfter(endDate)) {
      $endDate.val(picker.startDate.format('YYYY-MM-DD HH:mm'));
    }

  });

  // Handle EndDate datepicker
  $('#promotion-EndDate').on('apply.daterangepicker', function(e, picker) {

    // get StartDate datepicker and its value
    const $startDate = $('#promotion-StartDate');
    const startDate = $startDate.val();

    // if startDate is empty, set it to the same as endDate
    if (!startDate) {
      $startDate.val(picker.startDate.format('YYYY-MM-DD HH:mm'));
    } else if (picker.startDate.isBefore(startDate)) {
      $startDate.val(picker.startDate.format('YYYY-MM-DD HH:mm'));
    }
  });


  // Get promotion services
  const promotionService = smartOrdering.promotions.promotion;

  // Variable declaration for promotion list table
  const $datatables = $('.datatables-promotion-list'),
    statusObj = {
      1: { title: l('Active'), class: 'bg-label-success' },
      0: { title: l('Inactive'), class: 'bg-label-danger' }
    },
    // noImage64 = '/images/misc/no-image-64.png',
    noBanner = '/images/misc/no-banner.jpg';

  // 2. Initialize datatable
  if ($datatables.length) {
    const dataTablePromotion = $datatables.DataTable({
      order: [2, 'asc'], //set any columns order asc/desc
      processing: true,
      serverSide: true,
      paging: true,
      //ajax: abp.libs.datatables.createAjax(
      //  promotionService.getList
      //),
      ajax: function(data, callback, settings) {
        // create new ajax with filters
        // get current sorting values
        const sortColumn = data.order[0].column;
        const statusFilter = $('.promotion_status select').val();
        promotionService.getList({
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
        { data: 'name' },
        { data: 'minimumPurchaseAmount' },
        { data: 'startDate' },
        { data: 'endDate' },
        { data: 'status' },
        { data: 'freeProduct' },
        // TODO: Add other columns here : [ManhCLI.Models.EntityField, ManhCLI.Models.EntityField, ManhCLI.Models.EntityField, ManhCLI.Models.EntityField, ManhCLI.Models.EntityField, ManhCLI.Models.EntityField, ManhCLI.Models.EntityField]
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
          render: function(data) {
            // TODO: Add data manipulation here
            return data ? data : ''; // or any other data manipulation
          }
        },

        {
          targets: 3,
          responsivePriority: 3,
          title: l('MinimumPurchaseAmount'),
          data: 'minimumpurchaseamount',
          orderable: true,
          searchable: true,
          render: function(data) {
            // TODO: Add data manipulation here
            return data ? data : ''; // or any other data manipulation
          }
        },

        {
          targets: 4,
          responsivePriority: 4,
          title: l('StartDate'),
          data: 'startdate',
          orderable: true,
          searchable: true,
          render: function(data) {
            if (data) {

              // to localize date time (Taiwan timezone)
              return luxon.DateTime.fromISO(data, { zone: 'utc' })
                .setZone('Asia/Taipei')
                .toLocaleString(luxon.DateTime.DATETIME_SHORT);
            }


            // TODO: Add data manipulation here
            return data ? data : ''; // or any other data manipulation
          }
        },

        {
          targets: 5,
          responsivePriority: 5,
          title: l('EndDate'),
          data: 'enddate',
          orderable: true,
          searchable: true,
          render: function(data) {

            if (data) {

              // to localize date time (Taiwan timezone)
              return luxon.DateTime.fromISO(data, { zone: 'utc' })
                .setZone('Asia/Taipei')
                .toLocaleString(luxon.DateTime.DATETIME_SHORT);
            }


            // TODO: Add data manipulation here
            return data ? data : ''; // or any other data manipulation
          }
        },
        {
          targets: 7,
          responsivePriority: 6,
          title: l('FreeProduct'),
          data: 'freeproduct',
          orderable: true,
          searchable: true,
          render: function(data) {

            // TODO: Add data manipulation here
            return data ? data.name : ''; // or any other data manipulation
          }
        },
        {
          targets: 6,
          responsivePriority: 7,
          title: l('Status'),
          data: 'status',
          orderable: true,
          searchable: true,
          render: function(data, type, full, meta) {
            const $status = data;
            return (
              '<span class="badge ' + statusObj[$status].class + '" text-capitalized>' + statusObj[$status].title + '</span>'
            );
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
      dom: '<"card-header flex-column flex-md-row"<"head-label"><"dt-action-buttons text-end pt-6 pt-md-0"B>>' +
        '<"row"<"col-sm-12 col-md-6 d-flex align-items-center justify-content-center justify-content-md-start"<"dataTables_filter promotion_status">><"col-sm-12 col-md-6 d-flex justify-content-center justify-content-md-end mt-n6 mt-md-0"f>' +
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
        // refresh button
        {
          text: `<i class="ti ti-reload ti-xs"></i> <span class="d-none d-sm-inline-block">${l('Refresh')}</span>`,
          className: 'btn btn-label-primary waves-effect waves-light me-2 border-none',
          action: function(e, dt, node, config) {
            dt.ajax.reload();
          }
        },
        {
          text: '<i class="ti ti-plus ti-xs me-0 me-sm-2"></i><span class="d-none d-sm-inline-block">' + l('AddNew') + '</span>',
          className: 'add-new btn btn-primary ms-2 waves-effect waves-light',
          // attr: {
          //   'data-bs-toggle': 'offcanvas',
          //   'data-bs-target': '#offcanvasAppPromotionList'
          // }
          action: function() {
            const offcanvas = document.getElementById('offcanvasAppPromotionList');
            const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);

            // offcanvasBS may be null if offcanvas is not initialized
            if (!offcanvasBS) {
              new bootstrap.Offcanvas(offcanvas).show();
            } else {
              offcanvasBS.show();
            }

            // Reset form
            const form = document.getElementById('appPromotionListForm');
            form.reset();
            // Reset form validation
            const fv = FormValidation.formValidation(form);
            fv.resetForm();

            // Reset id and concurrencyStamp
            form.elements.id.value = '';
            form.elements.concurrencyStamp.value = '';
            // Reset Name
            form.elements.promotionName.value = '';
            // Reset MinimumPurchaseAmount
            form.elements.promotionMinimumPurchaseAmount.value = '';
            // Reset StartDate
            form.elements.promotionStartDate.value = '';
            // Reset EndDate
            form.elements.promotionEndDate.value = '';
            // Reset Status
            form.elements.promotionStatus.value = '';

            // Reset FreeProduct
            const $promotionProduct = $('#promotion-FreeProduct');
            bindFreeProductSelect($promotionProduct, null, localize);

            // Reset banner image inputs
            $('#promotion-current-mobile-banner-image').attr('src', noBanner);
            $('#promotion-current-kiosk-banner-image').attr('src', noBanner);

            // Change form submit button text
            const submitButton = form.querySelector('button[type="submit"]');
            submitButton.textContent = l('Save');

            // Change offcanvas title
            const offcanvasTitle = document.getElementById('offcanvasAppPromotionListLabel');
            offcanvasTitle.textContent = l('AddNewPromotion');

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
                .appendTo('.promotion_status')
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
    $('div.head-label').html('<h5 class="card-title mb-0">' + l('Promotion') + '</h5>');

    // 4. Handle edit action button click
    $datatables.on('click', '.edit', function() {
      const selectedData = dataTablePromotion.row($(this).parents('tr')).data();

      // Open offcanvas
      const offcanvas = document.getElementById('offcanvasAppPromotionList');
      const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);

      // offcanvasBS may be null if offcanvas is not initialized
      if (!offcanvasBS) {
        new bootstrap.Offcanvas(offcanvas).show();
      } else {
        offcanvasBS.show();
      }

      abp.ui.setBusy('#offcanvasAppPromotionList');

      promotionService.get(selectedData.id, {
        abpHandleError: false //DISABLE AUTO ERROR HANDLING
      })
        .then(function(data) {

            // Fill form with data
            const form = document.getElementById('appPromotionListForm');
            form.elements.id.value = data.id;
            form.elements.concurrencyStamp.value = data.concurrencyStamp;

            form.elements.promotionName.value = data.name;
            form.elements.promotionMinimumPurchaseAmount.value = data.minimumPurchaseAmount;
            const startDateFormatted = moment(data.startDate).format('YYYY-MM-DD HH:mm');
            const endDateFormatted = moment(data.endDate).format('YYYY-MM-DD HH:mm');
            form.elements.promotionStartDate.value = startDateFormatted;
            form.elements.promotionEndDate.value = endDateFormatted;
            form.elements.promotionStatus.value = data.status;

            // Set freeproduct    
            const $promotionProduct = $('#promotion-FreeProduct');
            bindFreeProductSelect($promotionProduct, data.freeProductId, localize);

            // Set banner image
            const $promotionMobileBannerImage = $('#promotion-current-mobile-banner-image');
            if ($promotionMobileBannerImage) {
              if (data.mobileBannerImageUrl) {
                $promotionMobileBannerImage.attr('src', data.mobileBannerImageUrl);
              } else {
                $promotionMobileBannerImage.attr('src', noBanner);
              }
              $promotionMobileBannerImage.removeClass('d-none');
            }

            const $promotionKioskBannerImage = $('#promotion-current-kiosk-banner-image');
            if ($promotionKioskBannerImage) {
              if (data.kioskBannerImageUrl) {
                $promotionKioskBannerImage.attr('src', data.kioskBannerImageUrl);
              } else {
                $promotionKioskBannerImage.attr('src', noBanner);
              }
              $promotionKioskBannerImage.removeClass('d-none');
            }

            // Change form submit button text
            const submitButton = form.querySelector('button[type="submit"]');
            submitButton.textContent = l('Update');

            // Change offcanvas title
            const offcanvasTitle = document.getElementById('offcanvasAppPromotionListLabel');
            offcanvasTitle.textContent = l('EditPromotion') + ' ' + data.name;

            abp.ui.clearBusy('#offcanvasAppPromotionList');
          }
        )
        .catch(function(error) {
          console.error('Error:', error);
          // Show error alert abp.notify.error
          abp.notify.error(l('Error') + ': ' + error.message);

          abp.ui.clearBusy('#offcanvasAppPromotionList');
        })
      ;

    });

    // 5. Handle delete action button click
    $datatables.on('click', '.delete', function() {
      const data = dataTablePromotion.row($(this).parents('tr')).data();

      // Show confirm dialog using abp.message.confirm
      abp.message.confirm(
        l('DeleteConfirmation') + ' ' + l('Promotion') + ' ' + data.name + '?')
        .then(function(confirmed) {
            if (confirmed) {

              // Call API to delete data using abp.services
              promotionService.delete(data.id, {
                abpHandleError: false //DISABLE AUTO ERROR HANDLING
              })
                // Success
                .then(function(response) {
                  // Show success alert abp.notify.success
                  abp.notify.success(l('Promotion') + ' ' + data.name + ' ' + l('DeletedSuccess'));

                  // Reload datatable
                  const dt = $('.datatables-promotion-list').DataTable();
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
      // dataTablePromotion.search(this.value).draw();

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
  const offcanvasAppPromotionList = document.getElementById('offcanvasAppPromotionList');
  // Handle offcanvas close event
  offcanvasAppPromotionList.addEventListener('hidden.bs.offcanvas', function() {
    // Reset form
    const form = document.getElementById('appPromotionListForm');
    form.reset();
    // Reset form validation
    const fv = FormValidation.formValidation(form);
    fv.resetForm();

    // Loop through the fields to reset the form fields

    // Reset id and concurrencyStamp
    form.elements.id.value = '';
    form.elements.concurrencyStamp.value = '';
    // Reset Name
    form.elements.promotionName.value = '';
    // Reset MinimumPurchaseAmount
    form.elements.promotionMinimumPurchaseAmount.value = '';
    // Reset StartDate
    form.elements.promotionStartDate.value = '';
    // Reset EndDate
    form.elements.promotionEndDate.value = '';
    // Reset Status
    form.elements.promotionStatus.value = '';

    // Reset FreeProduct
    const $promotionProduct = $('#promotion-FreeProduct');
    // bindFreeProductSelect($promotionProduct, null, localize);
    $promotionProduct.select2().empty();

    // Reset banner image inputs
    $('#promotion-current-mobile-banner-image').attr('src', noBanner);
    $('#promotion-current-kiosk-banner-image').attr('src', noBanner);

    // TODO: Add other reset logic here

    // reset offcanvas title
    const offcanvasTitle = document.getElementById('offcanvasAppPromotionListLabel');
    offcanvasTitle.textContent = l('AddNewPromotion');

    // Change form submit button text
    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.textContent = l('Save');

  });

  // })(jQuery);
  //
  //
  // // For form validation
  // (function($) {

  const appPromotionListForm = document.getElementById('appPromotionListForm');

  // 9. Add New brand Form Validation
  const fv = FormValidation.formValidation(appPromotionListForm, {
    fields: {
      promotionName: {
        validators: {
          notEmpty: {
            message: l('PleaseEnterEntityField', l('Promotion'), l('Name'))

          }
        }
      },
      promotionMinimumPurchaseAmount: {
        validators: {
          notEmpty: {

            message: l('PleaseEnterEntityField', l('Promotion'), l('MinimumPurchaseAmount'))

          }
        }
      },
      promotionStartDate: {
        validators: {
          notEmpty: {
            message: l('PleaseEnterEntityField', l('Promotion'), l('StartDate'))
          },
          date: {
            format: 'YYYY-MM-DD HH:mm',
            message: l('PleaseEnterValidEntityField', l('Promotion'), l('StartDate'))
          }
        }
      },
      promotionEndDate: {
        validators: {
          notEmpty: {
            message: l('PleaseEnterEntityField', l('Promotion'), l('EndDate'))
          },
          date: {
            format: 'YYYY-MM-DD HH:mm',
            message: l('PleaseEnterValidEntityField', l('Promotion'), l('StartDate'))
          },
          // end date must be greater than start date
          callback: {
            message: l('EndDateMustBeGreaterThanStartDate'),
            callback: function(input) {
              const startDate = appPromotionListForm.elements.promotionStartDate.value;
              const endDate = input.value;
              if (startDate && endDate) {
                return startDate < endDate;
              }
              return true;
            }
          }
        }
      },
      promotionStatus: {
        validators: {
          notEmpty: {

            message: l('PleaseEnterEntityField', l('Promotion'), l('Status'))

          }
        }
      },
      promotionFreeProduct: {
        validators: {
          notEmpty: {
            message: l('PleaseEnterEntityField', l('Promotion'), l('FreeProduct'))
          },
          callback: {
            message: l('PleaseEnterValidEntityField', l('Promotion'), l('FreeProduct')),
            callback: function(input) {
              return input.value !== '';
            }
          }
        }
      },
      promotionMobileBannerImage: {
        validators: {
          callback: {
            message: l('MobileBannerMustBeCorrectResolution'),
            callback: function(input) {
              const mobileBannerImage = appPromotionListForm.elements.promotionMobileBannerImage.files[0];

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
      promotionKioskBannerImage: {
        validators: {
          callback: {
            message: l('KioskBannerMustBeCorrectResolution'),
            callback: function(input) {
              const kioskBannerImage = appPromotionListForm.elements.promotionKioskBannerImage.files[0];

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

    // use promotion services to send data to back-end
    // Get form data
    const formData = new FormData(appPromotionListForm);
    // console.log('Form data:', formData); // => enable this line to see form data in console for debugging.

    // TODO: add more fields here if needed

    // Get promotion services
    // const promotionService = smartOrdering.categories.promotion;

    // Check if create or update
    const id = formData.get('id');
    if (id) {
      const updatePromotion = function(id, input, ajaxParams) {
        return abp.ajax($.extend(true, {
          url: abp.appPath + 'api/app/promotion/' + id,
          type: 'PUT',
          data: input,
          contentType: false, // Let the browser set the appropriate content type for FormData
          processData: false // Prevent jQuery from trying to process the FormData
        }, $.extend(true, {}, ajaxParams)));
      };

      const input = new FormData();
      input.append('concurrencyStamp', formData.get('concurrencyStamp'));
      input.append('name', formData.get('promotionName'));
      input.append('minimumPurchaseAmount', formData.get('promotionMinimumPurchaseAmount'));
      input.append('startDate', formData.get('promotionStartDate'));
      input.append('endDate', formData.get('promotionEndDate'));
      input.append('status', formData.get('promotionStatus'));
      input.append('freeProductId', formData.get('promotionFreeProduct'));
      input.append('mobileBannerImageFile', formData.get('promotionMobileBannerImage'));
      input.append('kioskBannerImageFile', formData.get('promotionKioskBannerImage'));

      // Do update
      updatePromotion(id, input, {
        abpHandleError: false //DISABLE AUTO ERROR HANDLING
      })
        // Success
        .then(function(response) {

            // Show success alert abp.notify.success
            abp.notify.success(l('Promotion') + ' ' + formData.get('promotionName') + ' ' + l('UpdatedSuccess'));

            // Close offcanvas
            const offcanvas = document.getElementById('offcanvasAppPromotionList');
            const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
            offcanvasBS.hide();

            // Reload datatable
            const dt = $('.datatables-promotion-list').DataTable();
            dt.ajax.reload();

            // Reset form
            appPromotionListForm.reset();

            // Reset form validation
            fv.resetForm();
          }
        )
        // Error
        .catch(function(error) {
            console.error('Error:', error);
            // 
            if (error.message.includes('Cannot read properties of undefined (reading \'getAttribute\')')) {
              console.warn('Ignoring specific error related to getAttribute');
              return;
            }
            // Show error alert abp.notify.error
            abp.notify.error(l('Error') + ': ' + error.message);
          }
        );

    } else {
      const createPromotion = function(input, ajaxParams) {
        return abp.ajax($.extend(true, {
          url: abp.appPath + 'api/app/promotion',
          type: 'POST',
          data: input,
          contentType: false, // Let the browser set the appropriate content type for FormData
          processData: false // Prevent jQuery from trying to process the FormData
        }, $.extend(true, {}, ajaxParams)));
      };


      const input = new FormData();
      input.append('name', formData.get('promotionName'));
      input.append('minimumPurchaseAmount', formData.get('promotionMinimumPurchaseAmount'));
      input.append('startDate', formData.get('promotionStartDate'));
      input.append('endDate', formData.get('promotionEndDate'));
      input.append('status', formData.get('promotionStatus'));
      input.append('freeProductId', formData.get('promotionFreeProduct'));
      input.append('mobileBannerImageFile', formData.get('promotionMobileBannerImage'));
      input.append('kioskBannerImageFile', formData.get('promotionKioskBannerImage'));

      // TODO: Add other fields here


      // Do create
      createPromotion(input, {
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
            abp.notify.success(l('Promotion') + ' ' + formData.get('promotionName') + ' ' + l('CreatedSuccess'));

            // Close offcanvas
            const offcanvas = document.getElementById('offcanvasAppPromotionList');
            const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
            offcanvasBS.hide();

            // Reload datatable
            const dt = $('.datatables-promotion-list').DataTable();
            dt.ajax.reload();

            // Reset form
            appPromotionListForm.reset();

            // Reset form validation
            fv.resetForm();
          }
        })
        // Error
        .catch(function(error) {
          console.error('Error:', error);

          // 
          if (error.message.includes('Cannot read properties of undefined (reading \'getAttribute\')')) {
            console.warn('Ignoring specific error related to getAttribute');
            return;
          }

          // Show error alert abp.notify.error
          abp.notify.error(l('Error') + ': ' + error.message);
        });
    }
  });

  // Handle image file input change
  const promotionMobileBannerImage = document.getElementById('promotion-mobile-banner-image');
  const promotionKioskBannerImage = document.getElementById('promotion-kiosk-banner-image');

  if (promotionMobileBannerImage) {
    promotionMobileBannerImage.addEventListener('change', function() {
      const file = promotionMobileBannerImage.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
          $('#promotion-current-mobile-banner-image').attr('src', e.target.result);
          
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
              fv.updateValidatorOption('promotionMobileBannerImage', 'callback', 'message', l('MobileBannerMustBeCorrectResolution'));
              fv.updateFieldStatus('promotionMobileBannerImage', 'Invalid', 'callback');
            }
          };
        };
        reader.readAsDataURL(file);
      }
    });
  }

  if (promotionKioskBannerImage) {
    promotionKioskBannerImage.addEventListener('change', function() {
      const file = promotionKioskBannerImage.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
          $('#promotion-current-kiosk-banner-image').attr('src', e.target.result);
          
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
              fv.updateValidatorOption('promotionKioskBannerImage', 'callback', 'message', l('KioskBannerMustBeCorrectResolution'));
              fv.updateFieldStatus('promotionKioskBannerImage', 'Invalid', 'callback');
            }
            
            // update form validation valid
            // fv.updateFieldStatus('promotionKioskBannerImage', 'Valid', 'callback');
          };
        };
        reader.readAsDataURL(file);
      }
    });
  }

})(jQuery);