/**
 * @file SmartOrdering.BackOffice/Pages/Members/Members/Index.js
 * @summary Members Members Index Page
 * @version 0.0.1
 * @author Le Xuan Manh - lxmanh@gmail.com
 * @description This file contains the JavaScript code for the Members Members Index Page.
 */

'use strict';

// Main function to handle the page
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
  const memberService = smartOrdering.reports.members.memberReport,
    genderObj = {
      1: { title: l('Male') },
      0: { title: l('Female') }
    };

  // Variable declaration for member list table
  const $datatables = $('.datatables-member-reportlist');

  // Statastics variables

  let totalMembers = 0,
    totalMembersWithImage = 0,
    totalActiveMembers = 0,
    totalInactiveMembers = 0,
    totalMembersWithFacialData = 0,
    totalWalletBalance = 0,
    totalHasBalance = 0;


  // 2. Initialize datatable
  if ($datatables.length) {
    $datatables.DataTable({
      order: [2, 'asc'], //set any columns order asc/desc
      processing: true,
      serverSide: true,
      paging: true,
      // ajax: abp.libs.datatables.createAjax(memberService.getList),
      ajax: function(data, callback, settings) {
        const sortColumn = data.order[0].column;

        memberService.getList({
          skipCount: data.start,
          maxResultCount: data.length,
          sorting: data.columns[sortColumn].data + ' ' + data.order[0].dir,
          filter: data.search.value
        }).then(function(response) {

          // get statastics data
          totalMembers = response.totalMembers || 0;
          totalMembersWithImage = response.totalMembersWithImage || 0;
          totalActiveMembers = response.totalActiveMembers || 0;
          totalInactiveMembers = response.totalInactiveMembers || 0;
          totalMembersWithFacialData = response.totalMembersWithFacialData || 0;
          totalWalletBalance = response.totalWalletBalance || 0;
          totalHasBalance = response.totalHasBalance || 0;

          // add datatable lengthMenu config with max result count

          callback({
            draw: data.draw,
            recordsTotal: response.totalCount,
            recordsFiltered: response.totalCount,
            data: response.items
          });
        }).catch(function(error) {
          console.error('Error fetching member list:', error);
        });
      },
      columns: [
        // columns according to JSON data
        { data: '' },
        { data: 'code' },
        { data: 'name' },
        { data: 'gender' },
        { data: 'phone' },
        { data: 'imageURL' },
        { data: 'creationTime' },
        // { data: 'lastModificationTime' },
        { data: 'walletBalance' }
      ],
      columnDefs: [
        {
          className: 'control',
          searchable: false,
          orderable: true,
          responsivePriority: 1,
          targets: 0,
          render: function(data, type, full, meta) {
            // return index of row + 1 with page index and page length
            return meta.row + meta.settings._iDisplayStart + 1;

          }
        },

        {
          targets: 1,
          responsivePriority: 1,
          title: l('ID'),
          data: 'Code',
          orderable: true,
          searchable: true,
          render: function(data) {

            return data ? data : 'No Data';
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
            return data ? data : '';
          }
        },

        {
          targets: 3,
          responsivePriority: 3,
          title: l('Gender'),
          data: 'gender',
          orderable: true,
          searchable: false,
          render: function(data) {
            return '<span class="text-capitalized">' + genderObj[data].title + '</span>';
          }
        },

        {
          targets: 4,
          responsivePriority: 4,
          title: l('PhoneNumber'),
          data: 'phone',
          orderable: true,
          searchable: false,
          render: function(data) {
            return data ? data : '';
          }
        },

        {
          targets: 5,
          responsivePriority: 5,
          title: l('FaceID'),
          data: 'imageURL',
          orderable: true,
          searchable: false,
          render: function(data) {
            return data ? `${l('Yes')}` : `${l('No')}`; // or any other data manipulation
          }
        },
        {
          // next index by adding fields length
          targets: 6,
          responsivePriority: 9,
          title: l('RegistrationDate'),
          data: 'creationTime',
          orderable: true,
          render: function(data) {
            // to localize date time (Taiwan timezone)
            return luxon.DateTime.fromISO(data, { zone: 'utc' })
              .setZone('Asia/Taipei')
              .toLocaleString(luxon.DateTime.DATETIME_SHORT);
          }
        },
        {
          targets: 7,
          responsivePriority: 10,
          title: l('Balance'),
          className: 'text-end pe-3',
          orderable: true,
          searchable: false,
          render: function(data) {
            return data ? data.toLocaleString() : '0';
          }
        }

      ],
      dom:
        '<"card-header flex-column flex-md-row"<"head-label"><"dt-action-buttons text-end pt-6 pt-md-0"B>>' +
        '<"row"<"col-sm-12 col-md-6 d-flex align-items-center justify-content-center justify-content-md-start"' +
        '><"col-sm-12 col-md-6 d-flex justify-content-center justify-content-md-end mt-n6 mt-md-0">' +
        //'' + // Status filter // TODO: Uncomment this line if you want to show status filter    
        '>' +
        // 'r' +  // This is where the processing indicator (spinner) will appear
        't' +  // Table body
        '<"row"<"col-sm-12 col-md-6"<"d-flex align-items-center justify-content-center justify-content-md-start"li>><"col-sm-12 col-md-6"p>' +
        '>'
      ,

      lengthMenu: [15, 25, 50, 100],//for length of menu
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
                columns: [0, 1, 2, 3, 4, 5, 6, 7]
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
                columns: [0, 1, 2, 3, 4, 5, 6, 7]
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

        // extract data from response
        /*
        "totalMembers": 110,
        "totalMembersWithImage": 1,
        "totalActiveMembers": 103,
        "totalInactiveMembers": 7,
        "totalMembersWithFacialData": 6,
        "totalWalletBalance": 7728,
        "totalHasBalance": 2,
        "totalCount": 110,
         */

        // update to the UI
        $('#total-members').text(totalMembers);
        $('#total-members-percentage').text(`(${((totalMembers / totalMembers) * 100).toFixed(0)}%)`);
        $('#total-members-with-image').text(totalMembersWithImage);
        $('#total-members-with-image-percentage').text(`(${((totalMembersWithImage / totalMembers) * 100).toFixed(0)}%)`);
        $('#total-active-members').text(totalActiveMembers);
        $('#total-active-members-percentage').text(`(${((totalActiveMembers / totalMembers) * 100).toFixed(0)}%)`);
        $('#total-inactive-members').text(totalInactiveMembers);
        $('#total-inactive-members-percentage').text(`(${((totalInactiveMembers / totalMembers) * 100).toFixed(0)}%)`);
        $('#facial-recognition-members').text(totalMembersWithFacialData);
        $('#facial-recognition-members-percentage').text(`(${((totalMembersWithFacialData / totalMembers) * 100).toFixed(0)}%)`);
        $('#total-wallet-balance').text(totalWalletBalance.toLocaleString());
        // $('#total-wallet-balance-percentage').text(`(${((totalWalletBalance / totalWalletBalance) * 100).toFixed(0)}%)`);
        $('#total-has-balance').text(totalHasBalance);
        $('#total-has-balance-percentage').text(`(${((totalHasBalance / totalMembers) * 100).toFixed(0)}%)`);


        // Update length menu
        // find length menu select
        const $lengthMenu = $('.dataTables_length select');
        // add total count to length menu as "All"
        // get total count from data
        const totalCount = data.recordsTotal;
        $lengthMenu.append(`<option value="${totalCount}">${l('All')}</option>`);
      }

      // end of datatable
    });

    // 3. Patch datatable css
    $('.dt-action-buttons').addClass('pt-0');
    $('.dataTables_filter').addClass('me-3 mb-sm-6 mb-0 ps-0');
    // $('div.head-label').html('<h5 class="card-title mb-0">' + l('Members') + '</h5>');

    $datatables
      .on('preXhr.dt', function() {
        abp.ui.setBusy();
      })
      .on('xhr.dt', function() {
        abp.ui.clearBusy();
      });
  }


})(jQuery);