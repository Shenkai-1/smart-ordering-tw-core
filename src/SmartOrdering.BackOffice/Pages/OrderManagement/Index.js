/**
 * @file SmartOrdering.BackOffice/Pages/Orders/Orders/Index.js
 * @summary Orders Orders Index Page
 * @version 0.0.1
 * @author Le Xuan Manh - lxmanh@gmail.com
 * @description This file contains the JavaScript code for the Orders Orders Index Page.
 */

'use strict';

// Main function to handle the page
(function($) {
  $('#AbpContentToolbar').hide();

  function formatDateTime(date) {

    // return chinese format: 2021年7月1日 下午 3:00
    return new Intl.DateTimeFormat('zh-TW', {
      dateStyle: 'full',
      timeStyle: 'short'
    }).format(date);
  }

  function getCurrency(currency) {
    return currency === 0 ? 'NT$' : 'US$';
  }


  // 1. Define variables
  // Get localization resource  
  const localize = function(key) {
    return abp.localization.getResource('AbpUi')(key);
  };
  // const lso = abp.localization.getResource('SmartOrdering');  // SmartOrdering localization (from shared resource)
  const l = abp.localization.getResource('BackOffice');       // BackOffice localization (this module)

  // Get order services
  const orderService = smartOrdering.orders.order;

  // Variable declaration for order list table
  const $datatables = $('.datatables-order-list'),
    statusObj = {
      0: { title: l('New'), class: 'bg-label-primary' },
      1: { title: l('Paid'), class: 'bg-label-info' },
      2: { title: l('Delivered'), class: 'bg-label-success' },
      3: { title: l('Cancelled'), class: 'bg-label-danger' }

    },
    // 1;0 => 0;1
    typeObj = {
      0: { title: l('TakeAway'), class: 'bg-label-success' },
      1: { title: l('DineIn'), class: 'bg-label-danger' }
    },
    locationObj = {
      1: { title: l('Table'), class: 'bg-label-success' },
      0: { title: l('Kiosk'), class: 'bg-label-danger' }
    };

  // 2. Initialize datatable
  if ($datatables.length) {
    const dataTableOrder = $datatables.DataTable({
      order: [2, 'asc'], //set any columns order asc/desc
      processing: true,
      serverSide: true,
      paging: true,
      //ajax: abp.libs.datatables.createAjax(
      //    orderService.getList
      //),
      ajax: function(data, callback, settings) {
        // create new ajax with filters
        // get current sorting values
        const sortColumn = data.order[0].column;
        const statusFilter = $('.Order_status select').val();
        //ERROR: getList cannot return data by applying a filter 
        orderService.getList({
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

        //TODO: The first letter is capitalized 
        //Number -> number
        { data: 'number' },

        //Location -> location
        { data: 'location' },

        //Type -> type
        { data: 'type' },

        //TotalAmount -> totalAmount
        { data: 'totalAmount' },

        //Status -> status
        { data: 'status' },


        // TODO: Add other columns here : [ManhCLI.Models.EntityField, ManhCLI.Models.EntityField, ManhCLI.Models.EntityField, ManhCLI.Models.EntityField, ManhCLI.Models.EntityField]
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
          title: l('Number'),
          data: 'number',
          orderable: false,
          searchable: false,
          render: function(data) {
            return `<a href="javascript:0;" class="view">${data}</a>`; // or any other data manipulation
          }
        },

        {
          targets: 3,
          responsivePriority: 3,
          title: l('Location'),
          data: 'location',
          orderable: true,
          searchable: true,
          render: function(data) {

            const $location = data;
            return (
              '<span class="badge ' + locationObj[$location].class + '" text-capitalized>' + locationObj[$location].title + '</span>'
            );
          }
        },

        {
          targets: 4,
          responsivePriority: 4,
          title: l('Type'),
          data: 'type',
          orderable: true,
          searchable: true,
          render: function(data) {
            const $type = data;
            return (
              '<span class="badge ' + typeObj[$type].class + '" text-capitalized>' + typeObj[$type].title + '</span>'
            );
          }
        },

        {
          targets: 5,
          responsivePriority: 5,
          title: l('TotalAmount'),
          data: 'totalAmount', //totalamount -> totalAmount
          orderable: true,
          searchable: true,
          render: function(data) {

            return `<div class="d-flex justify-content-between me-5"><span>${getCurrency(0)}</span><span>${(data)}</span></div>`;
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

            //if (data) {

            //    // return localized enum value in badge
            //    return `<span class="badge bg-${data === 'active' ? 'success' : 'danger'}">${l('Status' + data)}</span>`;
            //}

            //TODO: Convert number into text status
            const $status = data;
            return (
              '<span class="badge ' + statusObj[$status].class + '" text-capitalized>' + statusObj[$status].title + '</span>'
            );

            // check if field.isUpload


            // check if field.isBoolean


            // check if field.isDateTime


            // TODO: Add data manipulation here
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
            return luxon.DateTime.fromISO(data, { zone: 'utc' })
              .setZone('Asia/Taipei')
              .toLocaleString(luxon.DateTime.DATETIME_SHORT);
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
              '<button class="view btn btn-icon btn-text-secondary rounded-pill waves-effect waves-light"><i class="ti ti-eye"></i></button>' +
              '<button class="receipt btn btn-icon btn-text-secondary rounded-pill waves-effect waves-light"><i class="ti ti-invoice"></i></button>' +
              // '<button class="edit btn btn-icon btn-text-secondary rounded-pill waves-effect waves-light"><i class="ti ti-edit"></i></button>' +
              '<button class="btn btn-icon btn-text-secondary rounded-pill waves-effect waves-light dropdown-toggle hide-arrow" data-bs-toggle="dropdown"><i class="ti ti-dots-vertical ti-md"></i></button>' +
              '<div class="dropdown-menu dropdown-menu-end m-0">' +
              `<a href="javascript:0;" class="delete dropdown-item">${l('Delete')}</a>` +
              // `<a href="javascript:0;" class="detail dropdown-item">${l('View')}</a>` +
              '</div>' +
              '</div>'
            );
          }
        }
      ],
      dom:
        '<"card-header flex-column flex-md-row"<"head-label"><"dt-action-buttons text-end pt-6 pt-md-0"B>>' +
        '<"row"<"col-sm-12 col-md-6 d-flex align-items-center justify-content-center justify-content-md-start"<"dataTables_filter member_status">><"col-sm-12 col-md-6 d-flex justify-content-center justify-content-md-end mt-n6 mt-md-0"f>' +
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
        processing: 'loading', //localize("ProcessingWithThreeDot")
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
            'data-bs-target': '#offcanvasAppOrderList'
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
      //TODO:Add header, status for filter
      initComplete: function() {

        $('.card-header').after('<hr class="my-0">');

        // Move all the buttons of the datatable to the element #AbpContentToolbar second div.col
        //$('.dt-action-buttons').appendTo('#AbpContentToolbar .col:last-child');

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
                .appendTo('.member_status')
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
    $('div.head-label').html('<h5 class="card-title mb-0">' + l('Order') + '</h5>');

    // 
    $datatables.on('click', '.print', function() {

      // This functionality is not implemented yet
      abp.message.warn(l('CommingSoon'));
    });

    $datatables.on('click', '.receipt', function() {

      const data = dataTableOrder.row($(this).parents('tr')).data();

      // This functionality is not implemented yet
      // abp.message.warn(l('CommingSoon'));

      const orderReceiptModal = new bootstrap.Modal(document.getElementById('order-receipt-modal'));

      if (!orderReceiptModal) {
        console.error('Order receipt modal not found');
        return;
      }

      // show abp.ui.setBusy
      abp.ui.setBusy('#order-receipt-modal');

      smartOrdering.orders.order.get(data.id, {
        abpHandleError: false
      }).then(function(order) {


        // get order-recipt-info element
        const orderReceiptInfo = document.getElementById('order-receipt-info');
        if (orderReceiptInfo) {
          orderReceiptInfo.innerHTML = `
                    <div class="container receipt-container">
                        <h6 class="text-uppercase text-center">Order Receipt</h6>
                        <table class="table table-borderless receipt-table">
                            <tbody>
                                <tr>
                                    <td class="text-uppercase form-label">Order ID</td>
                                    <td>${order.number}</td>
                                </tr>
                                <tr>
                                    <td class="text-uppercase form-label">Table</td>
                                    <td>${order.table?.code ?? '--'}</td>
                                </tr>
                                <tr>
                                    <td class="text-uppercase form-label">Member ID</td>
                                    <td>${order.member?.code ?? '--'}</td>
                                 </tr>   
                                 <tr>
                                    <td class="text-uppercase form-label">Total Purchased</td>
                                    <td>NT$ ${order.totalAmount}</td>
                                 </tr>    
                                 <!--<tr>
                                    <td class="text-uppercase form-label">E-Wallet Balanced</td>
                                    <td>${order.walletBalance} PTS</td>
                                 </tr>-->
                                <tr>
                                    <td class="text-uppercase form-label">Date / Time</td>
                                    <td>${formatDateTime(order.date)}</td>
                                </tr>  
                                </tbody>
                        </table>    
                        <table class="table table-borderless receipt-items-table">
                            <thead class="border-top border-top-dashed border-bottom border-bottom-dashed">
                                <tr>
                                    <th>ITEM</th>
                                    <th>QTY</th>
                                    <th>T.AMOUNT</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${order.items ? order.items.map(item => `
                                    <tr>
                                        <td>${item.productName}<br\>${getCurrency(0)} ${item.price}</td>
                                        <td>${item.quantity}</td>
                                        <td><div class="d-flex justify-content-between"><span>${getCurrency(0)}</span><span>${(item.price * item.quantity)}</span></div></td>
                                    </tr>
                                `).join('') : '<tr><td colspan="3">No items</td></tr>'}
                            </tbody>
                            <tfoot class="border-top border-top-dashed border-bottom border-bottom-dashed">
                                <tr>
                                    <td colspan="2" class="text-end text-uppercase">Total</td>
                                    <td><div class="d-flex justify-content-between"><span>${getCurrency(0)}</span><span>${order.totalAmount}</span></div></td>
                                </tr>
                            </tfoot>
                        </table>
                        <div class="d-flex flex-column justify-content-center align-items-center">
                            <img src="/api/app/qr-code/order/${order.id}" alt="QR Code" class="img-fluid">
                            <span>${order.number}</span>
                            <small class="bg-label-warning p-2"><em class="text-light">ORDER|${order.id}|${order.status}</em></small>
                        </div>                        
                    </div>
                        `;
        }

        
        // Render promotion information
        const promotionInfo = document.getElementById('order-receipt-promotion');
        if (promotionInfo) {
          if (order.promotionId && order.promotionProductId) {
            promotionInfo.innerHTML = `
                    <div class="container mt-6 border-top border-top-dashed">
                        <div class="d-flex flex-column justify-content-center align-items-center mt-6">
                           <h6 class="text-uppercase">Promotion Award</h6>
                           <table>
                                <tr>
                                    <td class="" style="width: 35%;">
                                        <img src="/api/app/qr-code/promotion/${order.id}" alt="Promotion QR Code" class="img-fluid">
                                    </td>
                                    <td class="d-flex flex-column align-items-start">
                                        <span class="text-uppercase">FREE</span>
                                        <span>${order.promotionProductName}</span>
                                        ${order.isPromotionClaimed !== true?`<small class="bg-label-warning p-2"><em class="text-light">CLAIMFREE|${order.id}|${order.promotionProductId}</em></small>`:''}
                                    </td>
                                </tr>
                            </table>
                        </div>
                    </div>
                `;
          }

        }

        // Render virtual award information
        const virtualAwardInfo = document.getElementById('order-receipt-virtual-award');
        if (virtualAwardInfo) {
          if (order.serialNumber) {
            virtualAwardInfo.innerHTML = `
                    <div class="container mt-6 border-top border-top-dashed">
                    <div class="d-flex flex-column justify-content-center align-items-center mt-6">
                       <h6 class="text-uppercase">Virtual Award Serial No</h6>
                       <p class="my-2">${order.serialNumber}</p>
                    </div>
                    </div>
                `;
          }
        }

        if (order.winningDraw) {
          // Render Lucky Draw information
          const luckyDrawInfo = document.getElementById('order-receipt-lucky-draw');
          if (luckyDrawInfo) {
            luckyDrawInfo.innerHTML = `
                    <div class="container mt-6 border-top border-top-dashed">
                    <div class="d-flex flex-column justify-content-center align-items-center mt-6">
                       <h6 class="text-uppercase">Lucky Wheel</h6> 
                       ${order.winningDraw?.winningProduct?.imageUrl ? `<img src="${order.winningDraw?.winningProduct?.imageUrl}" alt="" class="w-25 rounded-circle">` : ''}
                       <p class="my-2">${order.winningDraw?.winningProduct?.name ?? '--'}</p>
                       <img src="/api/app/qr-code/luckydraw/${order.winningDraw.id}" alt="Lucky draw QR Code" class="img-fluid">
                       ${order.isLuckyDrawClaimed !== true?`<small class="bg-label-warning p-2"><em class="text-light">CLAIMDRAW|${order.winningDraw.id}|${order.winningDraw?.winningItemId}</em></small>`:''}
                    </div>
                    </div>
                `;
          }
        }

        // Clear busy
        abp.ui.clearBusy('#order-receipt-modal');
        
      }).catch(function(error) {
        console.error('Error fetching order:', error);
        abp.ui.clearBusy('#order-receipt-modal');
      });

      // Show receipt modal id=order-receipt-modal
      orderReceiptModal.show();

    });

    $datatables.on('click', '.view', function() {

      // Show modal order detail
      const data = dataTableOrder.row($(this).parents('tr')).data();
      // console.log('View data:', data);

      // Show modal with data
      const modal = new bootstrap.Modal(document.getElementById('orderDetailsModal'));

      abp.ui.setBusy('#orderDetailsModal');

      const modalBody = document.getElementById('modalOrderDetailBody');
      const modalTitle = document.getElementById('orderDetailsModalLabel');
      modalTitle.innerHTML = `${l('Order')} <strong>${data.number}</strong>`;
      let orderInfo = `
                <div class="row">   
                    <div class="mb-3">           
                      <label class="form-label">${l('ID')}</label>
                      <p class="">${data.id}</p>
                    </div>
                    <div class="col-12 col-md-6">
                        <div class="mb-3">
                            <label class="form-label">${l('Member')}</label>
                            <p class="h6">${data.member ? data.member?.code + '-' + data.member?.name : '--'}</p>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">${l('Location')}</label>
                            <p class="h6">${locationObj[data.location].title}</p>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">${l('Type')}</label>
                            <p class="h6">${typeObj[data.type].title}</p>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">${l('Time')}</label>
                            <p class="h6">${luxon.DateTime.fromISO(data.creationTime, { zone: 'utc' }).setZone('Asia/Taipei').toLocaleString(luxon.DateTime.DATETIME_SHORT)}</p>
                        </div> 
                    </div>  
                    <div class="col-12 col-md-6">
                        <div class="mb-3">
                            <label class="form-label">${l('Table')}</label>
                            <p class="h6">${data.table ? data.table?.code : '--'}</p>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">${l('TotalAmount')}</label>
                            <p class="h6"><small>NT$</small> ${data.totalAmount}</p>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">${l('Status')}</label>
                            <p class="h6"><span class="badge ${statusObj[data.status].class}">${statusObj[data.status].title}</span></p>
                        </div>
                    </div>
                </div>
                <div class="row order-items"></div>
            `;

      // get order items
      smartOrdering.orderItems.orderItem.getListByOrderId(data.id)
        .then(function(items) {
          console.log('Order items:', items);
          const orderItems = items;
          let orderHtml = `<div class="table-responsive text-nowrap"><table class="table">
                        <thead>
                            <tr>
                                <th>${l('Product')}</th>
                                <th>${l('Quantity')}</th>
                                <th>${l('Price')}</th>
                                <th>${l('Amount')}</th>
                                <th>${l('Note')}</th>
                            </tr>
                        </thead>
                        <tbody>`;
          // Render order items with table
          let totalAmount = 0;
          const orderItemsHtml = orderItems.map(function(item) {
            const amount = item.price * item.quantity;
            totalAmount += amount;
            return `
                      
                                <tr>
                                    <td>${item.product.name}</td>
                                    <td>${item.quantity}</td>
                                    <td><small>NT$</small> ${item.price}</td>
                                    <td><small>NT$</small> ${amount}</td>
                                    <td><em>${item.note ?? ''}</em></td>
                                </tr>
                            
                        `;
          }).join('');

          orderHtml += orderItemsHtml;
          orderHtml += `</tbody></tablle></div>`;

          // Append order items to modal body
          // orderInfo += orderHtml;
          // get element by class name 'order-items' and append orderHtml
          document.querySelector('.order-items').innerHTML = orderHtml;

          // delay 100ms
          setTimeout(() => {
            // update total amount
            // document.querySelector('.order-items').insertAdjacentHTML('afterend', `<div class="text-end"><p class="h6"><strong>${l('TotalAmount')}: <small>NT$</small> ${totalAmount}</strong></p></div>`);
            abp.ui.clearBusy('#orderDetailsModal');
          }, 100);
        })
        .catch(function(error) {
          console.error('Error fetching order items:', error);
          abp.ui.clearBusy('#orderDetailsModal');
        });

      modalBody.innerHTML = orderInfo;

      // update action buttons
      const cancelOrderButton = document.getElementById('cancel-order-button');
      cancelOrderButton.dataset.orderId = data.id;
      cancelOrderButton.dataset.orderStatus = data.status;
      if (data.status === 2 || data.status === 3) {
        cancelOrderButton.classList.add('d-none');
      }

      modal.show();

    });

    // 4. Handle edit action button click
    $datatables.on('click', '.edit', function() {

      // This is a disabled functionality
      abp.message.error(l('DisabledFunctionality'));
      return false;

      const data = dataTableOrder.row($(this).parents('tr')).data();

      // Open offcanvas
      const offcanvas = document.getElementById('offcanvasAppOrderList');
      const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);

      // offcanvasBS may be null if offcanvas is not initialized
      if (!offcanvasBS) {
        new bootstrap.Offcanvas(offcanvas).show();
      } else {
        offcanvasBS.show();
      }

      // Fill form with data
      const form = document.getElementById('appOrderListForm');
      form.elements.id.value = data.id;
      form.elements.concurrencyStamp.value = data.concurrencyStamp;

      // Loop through the fields to fill the form fields

      form.elements.orderNumber.value = data.number;

      form.elements.orderLocation.value = data.location;

      form.elements.orderType.value = data.type;

      //TODO: totalamount -> totalAmount
      form.elements.orderTotalAmount.value = data.totalAmount;

      form.elements.orderStatus.value = data.status;


      // Change form submit button text
      const submitButton = form.querySelector('button[type="submit"]');
      submitButton.textContent = l('Update');

      // Change offcanvas title
      const offcanvasTitle = document.getElementById('offcanvasAppOrderListLabel');
      offcanvasTitle.textContent = l('Edit') + l('Order') + ' ' + data.name;

    });

    // 5. Handle delete action button click
    $datatables.on('click', '.delete', function() {

      // This is a disabled functionality
      abp.message.error(l('DisabledFunctionality'));
      return false;

      const data = dataTableOrder.row($(this).parents('tr')).data();

      // Show confirm dialog using abp.message.confirm
      abp.message.confirm(
        l('DeleteConfirmation') + ' ' + l('Order') + ' ' + data.name + '?')
        .then(function(confirmed) {
            if (confirmed) {

              // Call API to delete data using abp.services
              orderService.delete(data.id, {
                abpHandleError: false //DISABLE AUTO ERROR HANDLING
              })
                // Success
                .then(function(response) {
                  // Show success alert abp.notify.success
                  abp.notify.success(l('Order') + ' ' + data.name + ' ' + l('DeletedSuccess'));

                  // Reload datatable
                  const dt = $('.datatables-order-list').DataTable();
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
      // dataTableOrder.search(this.value).draw();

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
  const offcanvasAppOrderList = document.getElementById('offcanvasAppOrderList');
  // Handle offcanvas close event
  offcanvasAppOrderList.addEventListener('hidden.bs.offcanvas', function() {
    // Reset form
    const form = document.getElementById('appOrderListForm');
    form.reset();
    // Reset form validation
    const fv = FormValidation.formValidation(form);
    fv.resetForm();
    // Change form submit button text
    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.textContent = l('Save');

    // Loop through the fields to reset the form fields

    form.elements.id.value = '';

    // Reset Number
    form.elements.orderNumber.value = '';

    // Reset Location
    form.elements.orderLocation.value = '';

    // Reset Type
    form.elements.orderType.value = '';

    // Reset TotalAmount
    form.elements.orderTotalAmount.value = '';

    // Reset Status
    form.elements.orderStatus.value = '';


    // TODO: Add other reset logic here

    // reset offcanvas title
    const offcanvasTitle = document.getElementById('offcanvasAppOrderListLabel');
    offcanvasTitle.textContent = l('AddNew') + l('Order');
  });

  // 9. Handle form submit event
  const appOrderListForm = document.getElementById('appOrderListForm');

  // 9. Add New brand Form Validation
  const fv = FormValidation.formValidation(appOrderListForm, {
    fields: {
      // Loop through the fields to validate

      orderNumber: {
        validators: {
          notEmpty: {

            message: l('PleaseEnterEntityField', l('Order'), l('Number'))

          }
        }
      },

      orderLocation: {
        validators: {
          notEmpty: {

            message: l('PleaseEnterEntityField', l('Order'), l('Location'))

          }
        }
      },

      orderType: {
        validators: {
          notEmpty: {

            message: l('PleaseEnterEntityField', l('Order'), l('Type'))

          }
        }
      },

      orderTotalAmount: {
        validators: {
          notEmpty: {

            message: l('PleaseEnterEntityField', l('Order'), l('TotalAmount'))

          }
        }
      },

      orderStatus: {
        validators: {
          notEmpty: {

            message: l('PleaseEnterEntityField', l('Order'), l('Status'))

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

    // use order services to send data to back-end
    // Get form data
    const formData = new FormData(appOrderListForm);
    // console.log('Form data:', formData); // => enable this line to see form data in console for debugging.

    // TODO: add more fields here if needed

    // Get order services
    const orderService = smartOrdering.categories.order;

    // Check if create or update
    const id = formData.get('id');
    if (id) {
      const updateOrder = function(id, input, ajaxParams) {
        return abp.ajax($.extend(true, {
          url: abp.appPath + 'api/app/order/' + id,
          type: 'PUT',
          data: JSON.stringify(formDataObj),
          contentType: 'application/json', // Let the browser set the appropriate content type for FormData
          processData: false
        }, $.extend(true, {}, ajaxParams)));
      };
      const input = new FormData();

      //Input but data is always undefined
      input.append('number', formData.get('orderNumber'));
      input.append('location', formData.get('orderLocation'));
      input.append('type', formData.get('orderType'));
      input.append('totalAmount', formData.get('orderTotalAmount'));
      input.append('status', formData.get('orderStatus'));
      input.append('concurrencyStamp', formData.get('concurrencyStamp'));

      //TODO:Convert Formdata to Json
      const formDataObj = {};
      input.forEach((value, key) => {
        formDataObj[key] = value;
      });
      updateOrder(id, formDataObj,
        {
          abpHandleError: false //DISABLE AUTO ERROR HANDLING
        })
        .then(function(response) {

          // Show success alert abp.notify.success
          abp.notify.success(l('Order') + ' ' + formData.get('orderNumber') + ' ' + l('UpdatedSuccess'));

          // Close offcanvas
          const offcanvas = document.getElementById('offcanvasAppOrderList');
          const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
          offcanvasBS.hide();

          // Reload datatable
          const dt = $('.datatables-order-list').DataTable();
          dt.ajax.reload();

          // Reset form
          appOrderListForm.reset();

          // Reset form validation
          fv.resetForm();
        })
        // Error
        .catch(function(error) {
          console.error('Error:', error);
          // Show error alert abp.notify.error
          abp.notify.error(l('Error') + ': ' + error.message);
        });
    }
      // Do update
      //orderService.update(id, {
      //    concurrencyStamp: formData.get('concurrencyStamp'),
      //    // Loop through the fields to update
      //    // TODO: Need double check the updateFields. They may not be correct.

      //    // TODO: Add other fields here
      //  },
      //  {
      //    abpHandleError: false //DISABLE AUTO ERROR HANDLING
      //  })
      //  // Success
      //  .then(function(response) {

      //      // Show success alert abp.notify.success
      //      abp.notify.success(l('Order') + ' ' + formData.get('orderName') + ' ' + l('UpdatedSuccess'));

      //      // Close offcanvas
      //      const offcanvas = document.getElementById('offcanvasAppOrderList');
      //      const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
      //      offcanvasBS.hide();

      //      // Reload datatable
      //      const dt = $('.datatables-order-list').DataTable();
      //      dt.ajax.reload();

      //      // Reset form
      //      appOrderListForm.reset();

      //      // Reset form validation
      //      fv.resetForm();
      //    }
      //  )
      //  // Error
      //  .catch(function(error) {
      //      console.error('Error:', error);
      //      // Show error alert abp.notify.error
      //      abp.notify.error(l('Error') + ': ' + error.message);
      //    }
    //  );

    else {

      const createOrder = function(input, ajaxParams) {
        return abp.ajax($.extend(true, {
          url: abp.appPath + 'api/app/order',
          type: 'POST',
          data: JSON.stringify(formDataObj),
          contentType: 'application/json',
          processData: false
        }, $.extend(true, {}, ajaxParams)));
      };


      const input = new FormData();

      input.append('number', formData.get('orderNumber'));
      input.append('location', formData.get('orderLocation'));
      input.append('type', formData.get('orderType'));
      input.append('totalAmount', formData.get('orderTotalAmount'));
      input.append('status', formData.get('orderStatus'));


      //TODO:Convert Formdata to Json
      const formDataObj = {};
      input.forEach((value, key) => {
        formDataObj[key] = value;
      });
      // console.log('Input JSON:', formDataObj);


      createOrder(formDataObj, {
        abpHandleError: false //DISABLE AUTO ERROR HANDLING

      })
        .then(function(response) {
          console.log('data', response);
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
            abp.notify.success(l('Order') + ' ' + formData.get('orderNumber') + ' ' + l('CreatedSuccess'));

            // Close offcanvas
            const offcanvas = document.getElementById('offcanvasAppOrderList');
            const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
            offcanvasBS.hide();

            // Reload datatable
            const dt = $('.datatables-order-list').DataTable();
            dt.ajax.reload();

            // Reset form
            appOrderListForm.reset();

            // Reset form validation
            fv.resetForm();
          }
        })
        // Error
        .catch(function(error) {
          console.log('Input custom: ', input);
          console.log('Error custom: ', error);
          console.error('Error:', error);
          // Show error alert abp.notify.error
          abp.notify.error(l('Error') + ': ' + error.message);
        });
      // Do create
      //orderService.create({
      //  // Loop through the fields to create
      //  // TODO: Need double check the createFields. They may not be correct.

      //  // TODO: Add other fields here        
      //}, {
      //  abpHandleError: false //DISABLE AUTO ERROR HANDLING
      //})
      //  // Success
      //  .then(function(response) {

      //    if (response.result === 'error') {
      //      for (const field in response.fields) {
      //        fv
      //          // Update the message option
      //          .updateValidatorOption(
      //            field, 'blank', 'message', response.fields[field]
      //          )
      //          // Set the field as invalid
      //          .updateFieldStatus(field, 'Invalid', 'blank');
      //      }
      //    } else {
      //      // Show success alert abp.notify.success
      //      abp.notify.success(l('Order') + ' ' + formData.get('orderName') + ' ' + l('CreatedSuccess'));

      //      // Close offcanvas
      //      const offcanvas = document.getElementById('offcanvasAppOrderList');
      //      const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
      //      offcanvasBS.hide();

      //      // Reload datatable
      //      const dt = $('.datatables-order-list').DataTable();
      //      dt.ajax.reload();

      //      // Reset form
      //      appOrderListForm.reset();

      //      // Reset form validation
      //      fv.resetForm();
      //    }
      //  })
      //  // Error
      //  .catch(function(error) {
      //    console.error('Error:', error);
      //    // Show error alert abp.notify.error
      //    abp.notify.error(l('Error') + ': ' + error.message);
      //  });
    }
  });

  // 11. Handle cancel order button click
  const cancelOrderButton = document.getElementById('cancel-order-button');
  cancelOrderButton.addEventListener('click', function() {
    // find orderId and order status on orderDetailsModal
    const orderId = cancelOrderButton.dataset.orderId;
    const orderStatus = cancelOrderButton.dataset.orderStatus;

    if (!orderId) {
      abp.message.warn(l('OrderNotFound'));
      return false;
    }

    // check if order status is 2 or 3
    if (orderStatus === 2 || orderStatus === 3) {
      abp.message.warn(l('OrderStatusCannotBeCancelled'));
      return false;
    }


    // Show confirm dialog using abp.message.confirm
    abp.message.confirm(
      l('CancelOrderConfirmation') + ' ' + l('Order') + ' ' + orderId + '?')
      .then(function(confirmed) {
        if (confirmed) {
          // Call API to cancel order
          smartOrdering.orders.order.cancel(orderId, {
            abpHandleError: false
          })
            .then(function(response) {
              // Show success alert abp.notify.success
              abp.notify.success(l('Order') + ' ' + orderId + ' ' + l('CancelledSuccess'));

              // Reload datatable
              const dt = $('.datatables-order-list').DataTable();
              dt.ajax.reload();

              // Close modal
              const modal = bootstrap.Modal.getInstance(document.getElementById('orderDetailsModal'));
              modal.hide();
            })
            .catch(function(error) {
              console.error('Error cancelling order:', error);
              // Show error alert abp.notify.error
              abp.notify.error(l('Error') + ': ' + error.message);
            });
        }
      });

  });

})(jQuery);