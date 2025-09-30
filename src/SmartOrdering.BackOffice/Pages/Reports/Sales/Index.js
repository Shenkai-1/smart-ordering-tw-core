/**
 * @file SmartOrdering.BackOffice/Pages/Reports/SaleReport/Index.js
 * @summary Promotions Promotions Index Page
 * @version 0.0.1
 * @author Le Xuan Manh - lxmanh@gmail.com
 * @description This file contains the JavaScript code for the Promotions Promotions Index Page.
 */

'use strict';
// Main function to handle the page
(function($) {

  $('#AbpContentToolbar').hide();


  // 1. Define variables

  const localize = function(key) {
    return abp.localization.getResource('AbpUi')(key);
  };
  const lso = abp.localization.getResource('SmartOrdering');  // SmartOrdering localization (from shared resource)
  const l = abp.localization.getResource('BackOffice');       // BackOffice localization (this module)


    // Define flags to track if both dates are selected
    let isStartDateSet = false;
    let isEndDateSet = false;

    // Function to check if both dates are selected and then call LoadData
    function checkAndLoadData() {
        if (isStartDateSet && isEndDateSet) {
            LoadData(null);
        }
    }

    // Handle StartDate datepicker
    $('#sale-StartDate').on('apply.daterangepicker', function (e, picker) {
        const $endDate = $('#sale-EndDate');
        const endDate = $endDate.val();

        if (!endDate || picker.startDate.isAfter(endDate)) {
            $endDate.val(picker.startDate.format('DD-MM-YYYY HH:mm'));
            document.querySelector('h6[data-label="start-date"]').innerHTML = `${l('StartDate')}: ${picker.startDate.format("DD-MM-YYYY HH:mm")}`;
        }

        // Set StartDate flag to true
        isStartDateSet = true;
        checkAndLoadData();
    });

    // Handle EndDate datepicker
    $('#sale-EndDate').on('apply.daterangepicker', function (e, picker) {
        const $startDate = $('#sale-StartDate');
        const startDate = $startDate.val();

        if (!startDate || picker.startDate.isBefore(startDate)) {
            $startDate.val(picker.startDate.format('DD-MM-YYYY HH:mm'));
            document.querySelector('h6[data-label="end-date"]').innerHTML = `${l('EndDate')}: ${picker.startDate.format("DD-MM-YYYY HH:mm")}`;
        }

        // Set EndDate flag to true
        isEndDateSet = true;
        checkAndLoadData();
    });

    const saleService = smartOrdering.orders.order;

    LoadData(null);
    // 2. Initialize datatable

    //To Do: API NOT START AND END DATE, SO NOT FILTER 
    function LoadData(filterSearch) {
    // Variable declaration for promotion list table
    const $datatables = $('.datatables-sale-list');
        if ($.fn.DataTable.isDataTable('#sale-list')) {
            const table = $('#sale-list').DataTable();
            table.clear();  // Xóa dữ liệu cũ trong bảng
            table.destroy();  // Hủy khởi tạo DataTable
            console.log('DataTable has been cleared and destroyed.');
        }
        var tempSearch;

        if ($datatables.length) {
            const dataTableSale = $datatables.DataTable({
                order: [1, 'asc'], //set any columns order asc/desc
                processing: true,
                serverSide: true,
                paging: true,
                ajax: function (data, callback, settings) {
                    // create new ajax with filters
                    tempSearch = data.search.value;
                    if (filterSearch != null) {
                        tempSearch = filterSearch;
                    }
                    // get current sorting values
                    const sortColumn = data.order[0].column;
                    saleService.getList({
                        skipCount: data.start,
                        maxResultCount: data.length,
                        sorting: data.columns[sortColumn].data + ' ' + data.order[0].dir,
                        filter: tempSearch
                        // TODO: Add other filters here
                    }).then(function (response) {
                        console.log('API Response:', response); // Log dữ liệu từ API
                        callback({
                            recordsTotal: response.totalCount,
                            recordsFiltered: response.totalCount,
                            data: response.items
                        });
                    }).catch(function (error) {
                        console.error('Error fetching data:', error);
                    });
                },
                columns: [
                    // columns according to JSON data
                    { data: '' },
                     {data:'id'},
                    // Loop through the fields to render the table columns
                    { data: 'number' },
                    { data: 'startDate' },
                    { data: 'endDate' },
                    // TODO: Add other columns here : [ManhCLI.Models.EntityField, ManhCLI.Models.EntityField, ManhCLI.Models.EntityField, ManhCLI.Models.EntityField, ManhCLI.Models.EntityField, ManhCLI.Models.EntityField, ManhCLI.Models.EntityField]
                    { data: 'totalAmount' },
                    { data: 'member' }
                ],
                columnDefs: [
                    {
                        // For Responsive
                        className: 'control',
                        searchable: false,
                        orderable: false,
                        responsivePriority: 1,
                        targets: 0,
                        render: function (data, type, full, meta) {
                            return '';
                        }
                    },
                    {
                        // For Row Numbers
                        targets: 1,
                        orderable: false,
                        searchable: false,
                        responsivePriority: 4,
                        render: function (data, type, row, meta) {
                            return meta.row + 1; 
                        }
                    },
                    // Loop through the fields to render the table columns with index auto increment

                    {
                        targets: 2,
                        responsivePriority: 2,
                        title: l('OrderNo'),
                        data: 'number',
                        orderable: true,
                        searchable: true,
                        render: function (data) {
                            return data ? data : ''; // or any other data manipulation
                        }
                    },
                    // TODO: StartDate not have in api
                    {
                        targets: 3,
                        responsivePriority: 3,
                        title: l('StartDate'),
                        data: 'startdate',
                        orderable: true,
                        searchable: true,
                        render: function (data) {
                            // check if field.isDateTime

                            if (data) {

                                // to localize date time (Taiwan timezone)
                                return luxon.DateTime.fromISO(data, { zone: 'utc' })
                                    .setZone('Asia/Taipei')
                                    .toLocaleString(luxon.DateTime.DATETIME_SHORT);
                            }


                            // TODO: Add data manipulation here
                            return data ? data :  `${l('NoData')}`; // or any other data manipulation
                        }
                    },
                    // TODO: EndDate not have in api
                    {
                        targets: 4,
                        responsivePriority: 4,
                        title: l('EndDate'),
                        data: 'enddate',
                        orderable: true,
                        searchable: true,
                        render: function (data) {

                            // check if field.isDateTime

                            if (data) {

                                // to localize date time (Taiwan timezone)
                                return luxon.DateTime.fromISO(data, { zone: 'utc' })
                                    .setZone('Asia/Taipei')
                                    .toLocaleString(luxon.DateTime.DATETIME_SHORT);
                            }


                            // TODO: Add data manipulation here
                            return data ? data :  `${l('NoData')}`; // or any other data manipulation
                        }
                    },
                    {
                        targets: 5,
                        responsivePriority: 8,
                        title: l('OrderAmount'),
                        data: 'promotionId',
                        render: function (data) {

                            return data ?data.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') : '';
                        }
                    },

                    {
                        // next index by adding fields length
                        targets: 6,
                        responsivePriority: 9,
                        title: l('AwardMemberID'),
                        data: 'member',
                        render: function (data) {
                          
                            return data ? data : `${l('NotMemberAward')}`; // or any other data manipulation
                        }
                    }
                    // lastModificationTime
                  
                ],
                footerCallback: function (row, data, start, end, display) {
                    var api = this.api();

                    // Helper function to format numbers
                    var intVal = function (i) {
                        return typeof i === 'string' ?
                            i.replace(/[^0-9.-]/g, '') * 1 :
                            typeof i === 'number' ?
                                i : 0;
                    };

                    // Calculate total for the current page
                    var total = api
                        .column(5, { page: 'current' })
                        .data()
                        .reduce(function (a, b) {
                            return intVal(a) + intVal(b);
                        }, 0);

                    // Update footer
                    $(api.column(5).footer()).html(
                        total.toLocaleString()
                    );
                },
                dom: '<"card-header flex-column flex-md-row"<"head-label">>' +
                    '<"row"<"col-sm-12 col-md-6 d-flex align-items-center justify-content-center justify-content-md-start">' +
                    '' + // Status filter // TODO: Uncomment this line if you want to show status filter
                    '>' +
                    // 'r' +  // This is where the processing indicator (spinner) will appear
                    't' +  // Table body
                    // '<"row"<"col-sm-12 col-md-6"<"d-flex align-items-center justify-content-center justify-content-md-start"li>><"col-sm-12 col-md-6"p>>',
                    '<"row"<"col-sm-12 col-md-6"<"d-flex align-items-center justify-content-center justify-content-md-start"li>><"col-sm-12 col-md-6"p>>',
                
                lengthMenu: [50, 100, 150, 175, 200],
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
                // For responsive popup
                responsive: {
                    details: {
                        display: $.fn.dataTable.Responsive.display.modal({
                            header: function (row) {
                                const data = row.data();
                                // return 'Details of ' + data['name'];
                                return l('DetailsOf') + ' ' + data['name'];
                            }
                        }),
                        type: 'column',
                        renderer: function (api, rowIdx, columns) {
                            const data = $.map(columns, function (col, i) {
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
                initComplete: function () {
                    this.api().ajax.reload(); // Trigger data load on initialization
                    console.log('Data loaded on initialization');

                }
            });

            // Use preXhr and xhr to show and hide the spinner
            $datatables.on('preXhr.dt', function () {
                abp.ui.setBusy(); // Show ABP loading indicator

                // show console log
                console.log('preXhr.dt event fired');

                // delay for processing indicator
                // setTimeout(function () {
                //   abp.ui.setBusy(); // Show ABP loading indicator
                // }, 5000);
            });

            $datatables.on('xhr.dt', function () {
                abp.ui.clearBusy(); // Hide ABP loading indicator

                // show console log
                console.log('xhr.dt event fired');
            });


            // 3. Patch datatable css
            $('.dt-action-buttons').addClass('pt-0');
            $('.dataTables_filter').addClass('me-3 mb-sm-6 mb-0 ps-0');
        }
    }
  


})(jQuery);