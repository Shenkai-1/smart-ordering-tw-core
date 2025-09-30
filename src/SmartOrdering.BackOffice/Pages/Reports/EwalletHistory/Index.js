
/**
 * @file SmartOrdering.BackOffice/Pages/Wallets/WalletTopups/Index.js
 * @summary WalletTopups WalletTopups Index Page
 * @version 0.0.1
 * @author Le Xuan Manh - lxmanh@gmail.com
 * @description This file contains the JavaScript code for the Wallets WalletTopups Index Page.
 */

'use strict';

// Main function to handle the page
(function ($) {

    $('#AbpContentToolbar').hide();


    // 1. Define variables
    // Get localization resource  
    const localize = function (key) {
        return abp.localization.getResource('AbpUi')(key);
    };
    const lso = abp.localization.getResource('SmartOrdering');  // SmartOrdering localization (from shared resource)
    const l = abp.localization.getResource('BackOffice');       // BackOffice localization (this module)

    // Get wallettopup services
    const wallettopupService = smartOrdering.wallets.walletTopup;
    const memberService = smartOrdering.members.member;

    const getMemberBalance = (id, ajaxParams) => {
        return abp.ajax($.extend(true, {
            url: abp.appPath + 'api/app/wallet/by-member-id/' + id,
            type: 'GET',
            contentType: 'application/json',
            processData: false
        }, $.extend(true, {}, ajaxParams))
        )
    };

    const getTopupbyWalletId = (id, ajaxParams) => {

        return abp.ajax($.extend(true, {
            url: abp.appPath + 'api/app/wallet-topup',
            type: 'GET',
            data: { WalletId: id },
            contentType: 'application/json',
            processData: false
        }, $.extend(true, {}, ajaxParams))
        )
    };


    $('#ewallet-EnterName').find('option:gt(0)').remove();

    let selectedValue = $('#ewallet-EnterName').data('selected-value') || null;


    if (!memberService || !memberService.getLookup) {
        console.error('Virutal service is not available.');
        return;
    }

    const inputMemberName = document.getElementById('ewallet-EnterName');
    const lbBalance = document.querySelector('h6[data-label="ewallet-Balance"]');


    const dropdownMemberName = document.getElementById('dropdown-ewalletName');

    let listTopupItems = [];
    var tempWalletId;

    let optionMemberName = [];
    var tempid;

    const $datatables = $('.datatables-ewallet-report');

    function fetchMember(selectedValue) {
        memberService.getLookup({ abpHandleError: false })
            .then(function (response) {
                optionMemberName = (response.items || []).sort((a, b) => a.name.localeCompare(b.name));
                if (!optionMemberName.length) {
                    console.warn('No Virutal found.');
                    return;
                }

                // Populate the dropdown
                populateDropdownMemberName(selectedValue);
            })
            .catch(function (error) {
                const errorMessage = error.message || 'Unknown error';
                console.error('Error:', errorMessage);
                abp.notify.error(localize('Error3') + ': ' + errorMessage);
            });

    }

    // Populate dropdown with options
    function populateDropdownMemberName(selectedValue) {
        inputMemberName.innerHTML = '';



        optionMemberName.forEach(member => {
            const item = document.createElement('div');
            item.classList.add('item');
            item.textContent = member.name;
            item.dataset.value = member.id;

            // Highlight the selected item if applicable
            if (selectedValue && selectedValue === member.id) {
                item.classList.add('selected');
            }

            item.addEventListener('click', () => selectItemMemberName(member));
            dropdownMemberName.appendChild(item);
        });
    }

    // Handle item selection
    function selectItemMemberName(member) {
        inputMemberName.value = member.name;
        inputMemberName.setAttribute('selected-value', member.id);// Set Id value
        tempid = member.id; // Assign the product ID to temporary data
        document.querySelector('h6[data-label="memberCode"]').innerHTML = `${l('MemberCode')}: ${member.code}`;
 
        lbBalance.innerHTML = ''; // Clear old items

 
        getMemberBalance(tempid, {})
            .then(response => {

                lbBalance.innerHTML = `${l('Balance')}: ${response.balance}` || 0;

                loadData(response.id);


            })
            .catch(error => {
                // Xử lý lỗi nếu xảy ra
                console.error('Error fetching member balance:', error);
            });


        closeDropdownMemberName();

    }

    // Show dropdown
    function openDropdownMemberName() {
        dropdownMemberName.style.display = 'block';
    }

    // Close dropdown
    function closeDropdownMemberName() {
        dropdownMemberName.style.display = 'none';
    }

    function filterDropdownMemberName(value) {
        const items = dropdownMemberName.querySelectorAll('.item');
        items.forEach(item => {
            if (item.textContent.toLowerCase().includes(value.toLowerCase())) {
                item.style.display = 'block';
            } else {
                item.style.display = 'none';
            }
        });
    }

    inputMemberName.addEventListener('focus', openDropdownMemberName);
    inputMemberName.addEventListener('input', (e) => filterDropdownMemberName(e.target.value));
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.custom-select2')) closeDropdownMemberName();
    });

    // Initialize by fetching products
    fetchMember();

    function loadData(id) {

        if ($.fn.DataTable.isDataTable($datatables)) {
            // Hủy bảng cũ
            $datatables.DataTable().clear().destroy();
         }
        // 2. Initialize datatable
        if ($datatables.length) {

            const dataTableWalletTopup = $datatables.DataTable({
                order: [4, 'asc'], //set any columns order asc/desc
                processing: true,
                serverSide: true,
                paging: true,
                //ajax: abp.libs.datatables.createAjax(
                //    wallettopupService.getList
                //),
                ajax: function (data, callback, settings) {

                    wallettopupService.getList(
                        {
                            skipCount: data.start,
                            maxResultCount: data.length,
                            filter: '',
                            walletId: id
                        }).then(function (response) {
                            let currentBalance = parseFloat(lbBalance.innerHTML.replace(/[^0-9.-]/g, '')) || 0;

                             const sortedItems = response.items.sort((a, b) => new Date(b.creationTime) - new Date(a.creationTime));

                            const transformedData = response.items.map((item, index, arr) => {
                                const dateTime = luxon.DateTime.fromISO(item.creationTime, { zone: 'utc' }).setZone('Asia/Taipei');
                                const date = dateTime.toFormat('yyyy-MM-dd'); // Chuyển thành định dạng ngày
                                const time = dateTime.toFormat('HH:mm:ss');  // Chuyển thành định dạng giờ

                                if (index === 0) {
                                    currentBalance;
                                } else {
                                    currentBalance -= arr[index - 1].amount;
                                }

                                return {
                                    id: item.id,
                                    date: date,
                                    time: time,
                                    amount: item.amount,
                                    balance: currentBalance // Cập nhật balance
                                };
                            });
                             callback({
                                recordsTotal: response.totalCount,
                                recordsFiltered: response.totalCount,
                                data: transformedData // Truyền dữ liệu đã xử lý vào datatable
                             });
                            console.log("transformedData", transformedData);
                        }).catch(function (error) {
                            console.error('Error fetching data:', error);
                            callback({ data: [] });
                        });
                },

                columns: [
                    // columns according to JSON data
                  

                    { data: 'id' },
                    { data: 'date' },
                    { data: 'time' },
                    { data: 'amount' },
                    { data: 'balance' },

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
                        targets: 1,
                        responsivePriority: 2,
                        title: l('Date'),
                        data: 'date',
                        orderable: false,
                        searchable: true,
                        render: function (data) {
                            // to localize date time (Taiwan timezone)
                            return luxon.DateTime.fromISO(data, { zone: 'utc' })
                                .setZone('Asia/Taipei') // Chuyển về múi giờ Taipei
                                .toFormat('yyyy-MM-dd'); // Hiển thị chỉ ngày
                        }
                    },
                    {
                        targets: 2,
                        responsivePriority: 3,
                        title: l('Time'),
                        data: 'time',
                        orderable: true,
                        searchable: true,
                        render: function (data) {
                            // to localize date time (Taiwan timezone)
                            return luxon.DateTime.fromISO(data, { zone: 'utc' })
                                .setZone('Asia/Taipei') // Chuyển về múi giờ Taipei
                                .toFormat('HH:mm:ss'); // Hiển thị chỉ giờ
                        }
                    },

                    {
                        // next index by adding fields length
                        targets: 3,
                        responsivePriority: 4,
                        title: l('Amount'),
                        data: 'amount',
                        render: function (data) {
                            // to localize date time (Taiwan timezone)
                            return data ? data : 0;
                        }
                    },
                    {
                        // next index by adding fields length
                        targets: 4,
                        responsivePriority: 5,
                        title: l('Balance'),
                        data: 'balance',
                        render: function (data) {
                            // to localize date time (Taiwan timezone)
                            return data ? data : 0;
                        }
                    },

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
                        .column(4, { page: 'current' })
                        .data()
                        .reduce(function (a, b) {
                            return intVal(a) + intVal(b);
                        }, 0);

                    // Update footer
                    $(api.column(4).footer()).html(
                        total.toLocaleString()
                    );
                },
       

                dom:
                    '<"card-header flex-column flex-md-row" >' +
                    '<"row"<"col-sm-12 col-md-6 d-flex align-items-center justify-content-center justify-content-md-start"' +
                    '><"col-sm-12 col-md-6 d-flex justify-content-center justify-content-md-end mt-n6 mt-md-0">' +
                    //'' + // Status filter // TODO: Uncomment this line if you want to show status filter    
                    '>' +
                    // 'r' +  // This is where the processing indicator (spinner) will appear
                    't' +  // Table body
                    // '<"row"<"col-sm-12 col-md-6"<"d-flex align-items-center justify-content-center justify-content-md-start"li>><"col-sm-12 col-md-6"p>>',
                    '<"row"<"col-sm-12 col-md-6"<"d-flex align-items-center justify-content-center justify-content-md-start"li>><"col-sm-12 col-md-6"p>>',

                lengthMenu: [50, 100, 150, 175, 200], //for length of menu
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
            });
        }
    }

})(jQuery);