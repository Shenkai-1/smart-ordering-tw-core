'use strict';

(function($) {

  //TODO: Hide AbpContentToolbar
  // $('#AbpContentToolbar').hide();

  // 1. Define variables
  // Get localization resource  
  const localize = function(key) {
    return abp.localization.getResource('AbpUi')(key);
  };
  const lso = abp.localization.getResource('SmartOrdering');  // SmartOrdering localization (from shared resource)
  const l = abp.localization.getResource('BackOffice');       // BackOffice localization (this module)

  // Get member services
  const productService = smartOrdering.products.product;

  // Variable declaration for member list table
  const $datatables = $('.datatables-productreport-list');

  // 2. Initialize datatable
  if ($datatables.length) {
    $datatables.DataTable({
      order: [2, 'asc'], //set any columns order asc/desc
      processing: true,
      serverSide: true,
      paging: true,
      ajax: function(data, callback, settings) {
        // create new ajax with filters
        // get current sorting values
        const sortColumn = data.order[0].column;
        //const statusFilter = $('.member_status select').val();
        //ERROR: getList cannot return data by applying a filter 
        productService.getList({
          skipCount: data.start,
          maxResultCount: data.length,
          sorting: data.columns[sortColumn].data + ' ' + data.order[0].dir,
          filter: data.search.value
          //status: statusFilter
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
        { data: 'id' },
        { data: 'code' },
        { data: 'name' }
      ],
      columnDefs: [
        {
          targets: 0,
          responsivePriority: 0,
          title: l('No.'),
          orderable: false,
          searchable: false,
          render: function(data, type, row, meta) {
            return meta.row + meta.settings._iDisplayStart + 1;
          }
        },
        {
          targets: 1,
          responsivePriority: 1,
          title: l('ProductCode'),
          data: 'name',
          orderable: true,
          searchable: true,
          render: function(data, type, row, meta) {
            return `PR${(meta.row + 1).toString().padStart(4, '0')}`;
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
      lengthMenu: [15, 25, 50, 75, 100],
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
      // init complete
      initComplete: function() {

        // get data from datatable ajax response
        const api = this.api();
        const data = api.ajax.json();

        // set length option select all
        $('.dataTables_length select').append(`<option value="${data.recordsTotal}">${l('All')}</option>`);
      }
    });
    //$('div.head-label').html('<h5 class="card-title mb-0">' + l('ProductReport') + '</h5>');


    $datatables
      .on('preXhr.dt', function() {
        abp.ui.setBusy();
      })
      .on('xhr.dt', function() {
        abp.ui.clearBusy();
      });
  }


})(jQuery);