'use strict';

(function($) {

  // Hide AbpContentToolbar
  // $('#AbpContentToolbar').hide();

  // Define variables
  const localize = function(key) {
    return abp.localization.getResource('AbpUi')(key);
  };
  const lso = abp.localization.getResource('SmartOrdering');
  const l = abp.localization.getResource('BackOffice');

  const $datatables = $('.datatables-marketing-list');
  
  // set default values
  let currentPromotionType = '1';
  const today = new Date();
  const last365Days = new Date(today);
  last365Days.setDate(last365Days.getDate() - 365);

  if ($datatables.length) {

    const columns = [
      { data: '' },
      { data: 'name' },
      { data: 'startDate' },
      { data: 'memberCode' },
      { data: 'prizeName' },
      { data: 'status' },
      { data: 'awardDate' },
      { data: 'claimDate' }      
    ]
    
    $datatables.DataTable({
      order: [1, 'asc'],
      processing: true,
      serverSide: true,
      paging: true,
      ajax: function(data, callback, settings) {
        const input = {};
        input.filter = data.search.value;
        input.maxResultCount = data.length;
        input.skipCount = data.start;
        input.sorting = data.columns[data.order[0].column].data + ' ' + data.order[0].dir;
        
        // default filter
        input.type = currentPromotionType; // promotion type
        input.promotionId = $('.promotion-name-filter select').val(); // promotion name
        input.status = $('.promotion-status-filter select').val(); // status
        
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
        
        smartOrdering.reports.marketings.marketingReport.getList(input, {
          abpHandleError: false
        }).then(function(response) {
          
          // Return data to datatables
          callback({
            recordsTotal: response.totalCount,
            recordsFiltered: response.totalCount,
            data: response.items
          });
        }).catch(function(error) {
          console.error('Error fetching data:', error);
        });
      },
      columns: columns,
      columnDefs: [
        {
          targets: 0,
          title: l('No.'),
          orderable: false,
          searchable: false,
          responsivePriority: 4,
          render: function(data, type, row, meta) {
            return meta.row + meta.settings._iDisplayStart + 1;
          }
        },
        {
          targets: 1,
          responsivePriority: 1,
          title: l('Name'),
          data: 'name',
          orderable: true,
          searchable: true,
          render: function(data) {
            return data ? data : '';
          }
        },
        {
          targets: 2,
          responsivePriority: 2,
          title: l('StartDate'),
          data: 'startDate',
          orderable: true,
          searchable: true,
          render: function(data, type, row) {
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
          targets: 3,
          responsivePriority: 3,
          title: l('AwardMemberId'),
          data: 'memberCode',
          render: function(data) {
            return data ? data : '';
          }
        },
        {
          targets: 4,
          responsivePriority: 4,
          title: l('Prize'),
          data: 'prizeName',
          render: function(data) {
            return data ? data : '';
          }
        },
        {
          targets: 5,
          responsivePriority: 5,
          title: l('Status'),
          data: 'status',
          render: function(data) {
            if(data === 0) {
              return l('NotClaimed');
            }
            if(data === 1) {
              return l('Claimed');
            }
            
            return '';
          }
        },
        {
          targets: 6,
          responsivePriority: 6,
          title: l('AwardDate'),
          data: 'awardDate',
          render: function(data) {
            if (data) {
              return luxon.DateTime.fromISO(data, { zone: 'utc' })
                .setZone('Asia/Taipei')
                .toLocaleString(luxon.DateTime.DATE_SHORT);
            }
            return '';
          }
        },
        {
          targets: 7,
          responsivePriority: 7,
          title: l('ClaimDate'),
          data: 'claimDate',
          render: function(data) {
            if (data) {
              return luxon.DateTime.fromISO(data, { zone: 'utc' })
                .setZone('Asia/Taipei')
                .toLocaleString(luxon.DateTime.DATE_SHORT);
            }
            return '';
          }
        }
      ],
      dom: '<"card-header flex-column flex-md-row"<"head-label">>' +
        '<"row"<"col-sm-12 col-md-6 d-flex align-items-center justify-content-center justify-content-md-start">' +
        '>' +
        't' +
        '<"row"<"col-sm-12 col-md-6"<"d-flex align-items-center justify-content-center justify-content-md-start"li>><"col-sm-12 col-md-6"p>>',
      lengthMenu: [50, 100, 150, 175, 200],
      language: {
        info: localize('PagerInfo'),
        infoFiltered: localize('PagerInfoFiltered'),
        infoEmpty: localize('PagerInfoEmpty'),
        processing: localize('ProcessingWithThreeDot'),
        loadingRecords: localize('LoadingWithThreeDot'),
        sLengthMenu: '_MENU_',
        emptyTable: localize('NoDataAvailableInDatatable'),
        paginate: {
          next: '<i class="ti ti-chevron-right ti-sm"></i>',
          previous: '<i class="ti ti-chevron-left ti-sm"></i>',
          first: localize('PagerFirst'),
          last: localize('PagerLast')
        }
      },
      
      initComplete: function() {
        const table = this.api();

        // render filters
        // 1. render Promotion Type filter
        {
          const $select = $(`<select class="form-select form-select-sm"><option value="1">${l('Promotion')}</option><option value="2">${l('LuckyDraw')}</option></select>`)
            .on('change', function() {

              // bind filter value to name-filter
              const selectedValue = $(this).val();
              
              if(selectedValue === '1' && selectedValue !== currentPromotionType) {
                $('.promotion-name-filter select')
                  .empty()
                  .append('<option value="" selected>' + l('All') + '</option>');
                
                // call lookup promotion name
                smartOrdering.promotions.promotion.getLookup()
                  .then(function(response) {
                    response.items.forEach(function(item) {
                      $('.promotion-name-filter select').append(`<option value="${item.id}">${item.name}</option>`);
                    });
                  });
              }
              
              if(selectedValue === '2' && selectedValue !== currentPromotionType) {
                $('.promotion-name-filter select')
                  .empty()
                  .append('<option value="" selected>' + l('All') + '</option>');
                
                // call lookup lucky draw name
                smartOrdering.luckyDraws.luckyDraw.getLookup()
                  .then(function(response) {
                    response.items.forEach(function(item) {
                      $('.promotion-name-filter select').append(`<option value="${item.id}">${item.name}</option>`);
                    });
                  });
              }

              currentPromotionType = selectedValue;

              table.ajax.reload();
            });

          $select.appendTo('.promotion-type-filter');
        }

        // 2. render name select filter
        {
          const $select = $('<select class="form-select form-select-sm"><option value="" selected>' + l('All') + '</option></select>')
            .on('change', function() {
              table.ajax.reload();
            });
          
          // call lookup promotion name
          smartOrdering.promotions.promotion.getLookup()
            .then(function(response) {
              response.items.forEach(function(item) {
                $('.promotion-name-filter select').append(`<option value="${item.id}">${item.name}</option>`);
              });
            });
          

          $select.appendTo('.promotion-name-filter');
        }
        
        // 3. render status select filter
        {
          const $select = $('<select class="form-select form-select-sm"><option value="" selected>' + l('All') + '</option><option value="0">' + l('NotClaimed') + '</option><option value="1">' + l('Claimed') + '</option></select>')
            .on('change', function() {
              table.ajax.reload();
            });

          $select.appendTo('.promotion-status-filter');
        }
        
        // 4. Render start and end date filter
        {
          // Append to the category filter
          const startdate = $('.start-date-filter');
          const enddate = $('.end-date-filter');

          // apply bs5 datepicker
          startdate.datepicker({
            format: 'yyyy-mm-dd',
            todayHighlight: true,
            autoclose: true,
            allowClear: true
          });

          enddate.datepicker({
            format: 'yyyy-mm-dd',
            todayHighlight: true,
            autoclose: true     ,
            allowClear: true
          });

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
            table.ajax.reload();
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
            table.ajax.reload();
          });
        }
        
      }
      
    });

    $datatables.on('preXhr.dt', function() {
      abp.ui.setBusy();
    });

    $datatables.on('xhr.dt', function() {
      abp.ui.clearBusy();
    });
  }

})(jQuery);