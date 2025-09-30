/**
 * @file SmartOrdering.BackOffice/Pages/Reports/VirutalReport/Index.js
 * @summary Promotions Promotions Index Page
 * @version 0.0.1
 * @author Le Xuan Manh - lxmanh@gmail.com
 * @description This file contains the JavaScript code for the Promotions Promotions Index Page.
 */

'use strict';
// Main function to handle the page
(function($) {

  // $('#AbpContentToolbar').hide();


  // 1. Define variables   
  const today = new Date();
  const last365Days = new Date(today);
  last365Days.setDate(last365Days.getDate() - 365);

  const localize = function(key) {
    return abp.localization.getResource('AbpUi')(key);
  };
  const lso = abp.localization.getResource('SmartOrdering');  // SmartOrdering localization (from shared resource)
  const l = abp.localization.getResource('BackOffice');       // BackOffice localization (this module)

  // using Taiwan timezone
  $.fn.datepicker.defaults.format = "yyyy-mm-dd";
  $(document).off('.datepicker.data-api');
  
  // 2. Initialize datatable
  // Variable declaration for promotion list table
  const $datatables = $('.datatables-virtualaward-list');
  if ($.fn.DataTable.isDataTable('#virtual-list')) {
    const table = $('#virtual-list').DataTable();
    table.clear();  // Xóa dữ liệu cũ trong bảng
    table.destroy();  // Hủy khởi tạo DataTable
    // console.log('DataTable has been cleared and destroyed.');
  }
  var tempSearch;

  if ($datatables.length) {
    const dataTablePromotion = $datatables.DataTable({
      order: [2, 'asc'], //set any columns order asc/desc
      processing: true,
      serverSide: true,
      paging: true,
      ajax: function(data, callback, settings) {
        // create new ajax with filters
        const input = {};
        input.filter = data.search.value;
        input.maxResultCount = data.length;
        input.skipCount = data.start;
        input.sorting = data.columns[data.order[0].column].data + ' ' + data.order[0].dir;

        // filter by virtualAward
        const virtualAwardFilter = $('.virtual-award-filter select').val();
        if (virtualAwardFilter) {
          input.virtualAwardId = virtualAwardFilter;
        }
        
        // filter by start date
        const startDateFilter = $('.start-date-filter').val();
        if (startDateFilter) {
          input.startDate = startDateFilter;
        }
        else {
          input.startDate = last365Days.toISOString().split('T')[0];
        }
        
        // filter by end date
        const endDateFilter = $('.end-date-filter').val();
        if (endDateFilter) {
          input.endDate = endDateFilter;
        }
        else {
          input.endDate = today.toISOString().split('T')[0];
        }

        smartOrdering.reports.virtualAwards.virtualAwardReport.getList(input)
          .then(function(response) {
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
        { data: 'id' },
        { data: 'name' },
        { data: 'startDate' },
        { data: 'memberCode' },
        { data: 'serialNumber' },
        { data: 'date ' }
      ],
      columnDefs: [
        {
          // For Row Numbers
          targets: 0,
          orderable: false,
          searchable: false,
          responsivePriority: 4,
          render: function(data, type, row, meta) {

            return meta.row + meta.settings._iDisplayStart + 1;
          }
        },
        // Loop through the fields to render the table columns with index auto increment

        {
          targets: 1,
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
          targets: 2,
          responsivePriority: 3,
          title: l('Period'),
          data: 'startDate',
          orderable: true,
          searchable: true,
          render: function(data, type, row, meta) {
            if (data) {

              // to localize date time (Taiwan timezone)
              const startdate = luxon.DateTime.fromISO(data, { zone: 'utc' })
                .setZone('Asia/Taipei')
                .toLocaleString(luxon.DateTime.DATE_SHORT);

              const enddate = luxon.DateTime.fromISO(row.endDate, { zone: 'utc' })
                .setZone('Asia/Taipei')
                .toLocaleString(luxon.DateTime.DATE_SHORT);

              return `${startdate} - ${enddate}`;

            }

            return '';
          }
        },

        {
          // next index by adding fields length
          targets: 3,
          responsivePriority: 8,
          title: l('MemberID'),
          data: 'memberCode',
          render: function(data) {

            return data ? data : ''; // or any other data manipulation
          }
        },
        // lastModificationTime
        {
          targets: 4,
          responsivePriority: 9,
          title: l('SerialNumber'),
          data: 'serialNumber',
          render: function(data) {
            return data ? data : ''; // or any other data manipulation
          }
        },
        {
          targets: 5,
          responsivePriority: 10,
          title: l('Date'),
          data: 'date',
          render: function(data, type, row, meta) {
            if (!data) {
              data = row.date;
            }
            if (data) {
              return luxon.DateTime.fromISO(data, { zone: 'utc' })
                .setZone('Asia/Taipei')
                .toLocaleString(luxon.DateTime.DATETIME_SHORT);
            }
            return '';
          }
        }
      ],

      dom:
        '<"card-header flex-column flex-md-row"<"head-label"><"dt-action-buttons text-end pt-6 pt-md-0"B>>' +
        '<"row"<"col-sm-12 col-md-6 d-flex align-items-center justify-content-center justify-content-md-start">' +
        '' + // Status filter // TODO: Uncomment this line if you want to show status filter
        '>' +
        // 'r' +  // This is where the processing indicator (spinner) will appear
        't' +  // Table body
        // '<"row"<"col-sm-12 col-md-6"<"d-flex align-items-center justify-content-center justify-content-md-start"li>><"col-sm-12 col-md-6"p>>',
        '<"row"<"col-sm-12 col-md-6"<"d-flex align-items-center justify-content-center justify-content-md-start"li>><"col-sm-12 col-md-6"p>>',
      lengthMenu: [15, 25, 50, 100],
      language: {
        info: localize('PagerInfo'),
        infoFiltered: localize('PagerInfoFiltered'),
        infoEmpty: localize('PagerInfoEmpty'),
        /*     search: '', // localize("PagerSearch"),*/
        processing: localize('ProcessingWithThreeDot'),
        loadingRecords: localize('LoadingWithThreeDot'),
        sLengthMenu: '_MENU_',
        // lengthMenu: localize("PagerShowMenuEntries"),
        emptyTable: localize('NoDataAvailableInDatatable'),
        /*                searchPlaceholder: l('Search') + '...',*/
        paginate: {
          next: '<i class="ti ti-chevron-right ti-sm"></i>',
          previous: '<i class="ti ti-chevron-left ti-sm"></i>',
          first: localize('PagerFirst'),
          last: localize('PagerLast')
          // previous: localize("PagerPrevious"),
          // next: localize("PagerNext")
        }
      },

      buttons: [
        {
          extend: 'collection',
          className: 'btn btn-label-primary dropdown-toggle me-2 waves-effect waves-light border-none',
          text: `<i class="ti ti-file-export ti-xs me-sm-1"></i> <span class="d-none d-sm-inline-block">${l('Export')}</span>`,
          buttons: [
            {
              extend: 'print',
              text: '<i class="ti ti-printer me-1" ></i>' + l('Print'),
              className: 'dropdown-item',
              exportOptions: {
                columns: ':visible'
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
                  .css('background-color', 'inherit')
                  // font-size: 11px
                  .css('font-size', '11px')
                ;

                // set font setting
                $(win.document.body)
                  .find('h1')
                  .css('font-size', '20pt')
                  .css('color', config.colors.headingColor);
              }
            },
            {
              extend: 'csv',
              text: '<i class="ti ti-file-text me-1" ></i>Csv',
              className: 'dropdown-item',
              exportOptions: {
                columns: ':visible'
              }
            }
          ]
        }
      ],
      initComplete: function() {
        // get data from datatable ajax response
        const api = this.api();
        const data = api.ajax.json();

        // set length option select all
        $('.dataTables_length select').append(`<option value="${data.recordsTotal}">${l('All')}</option>`);

        // Bind VirtualAward filter
        {
          const select = $(
            `<select class="form-control form-control-sm">
                        <option value="">${l('All')} ${l('VirtualAward')}</option>
                    </select>`
          );

          // Append to the category filter
          select.appendTo('.virtual-award-filter').on('change', function() {
            // reload table
            api.ajax.reload();
          });

          try {
            // Call API to get virtualAward list
            smartOrdering.virtualAwards.virtualAward.getLookup({
              abpHandleError: false //DISABLE AUTO ERROR HANDLING
            })
              // Success
              .then(function(response) {
                // sort virtualAward list by name
                const virtualAwardList = response.items.sort(function(a, b) {
                  return a.name.localeCompare(b.name);
                });
                for (const virtualAward of virtualAwardList) {
                  select.append('<option value="' + virtualAward.id + '">' + virtualAward.name + '</option>');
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
        
        // render start and end date filter
        {
          // Append to the category filter
          const startdate = $('.start-date-filter');
          const enddate = $('.end-date-filter');
          
          // apply bs5 datepicker
          startdate.datepicker({
            format: 'yyyy-mm-dd',
            todayHighlight: true,
            autoclose: true
          });
          
          enddate.datepicker({
            format: 'yyyy-mm-dd',
            todayHighlight: true,
            autoclose: true
          });
          
          // set default date
          startdate.val(last365Days.toISOString().split('T')[0]);
          enddate.val(today.toISOString().split('T')[0]);
          
          // update datepicker
          startdate.datepicker('update');
          enddate.datepicker('update');

          startdate.appendTo('.start-date-filter').on('change', function() {
            
            // if start date is greater than end date, change end date to start date
            if (new Date(startdate.val()) > new Date(enddate.val())) {
              // endDateValue = startDate + 1 day
              const endDateValue = new Date(startdate.val());
              endDateValue.setDate(endDateValue.getDate() + 1);
              enddate.val(endDateValue.toISOString().split('T')[0].toString());
              enddate.datepicker('update');
            }
            
            
            // reload table
            api.ajax.reload();
          });

          enddate.appendTo('.end-date-filter').on('change', function(e) {
            
            // end date must be greater than start date
            if (new Date(enddate.val()) < new Date(startdate.val())) {
              abp.notify.error(localize('EndDateMustBeGreaterThanStartDate'));
              
              // set end date to start date
              // endDateValue = startDate + 1 day
              const endDateValue = new Date(startdate.val());
              endDateValue.setDate(endDateValue.getDate() + 1);
              enddate.val(endDateValue.toISOString().split('T')[0].toString());
              
              console.log('End date must be greater than start date');
              console.log('Start date:', startdate.val());
              console.log('End date:', enddate.val());
              
              // refresh enddate
              enddate.datepicker('update');
              
              return;
            }
            
            
            // reload table
            api.ajax.reload();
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
  }


})(jQuery);