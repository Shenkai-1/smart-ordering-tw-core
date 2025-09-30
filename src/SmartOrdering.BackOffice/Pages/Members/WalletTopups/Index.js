/**
 * @file SmartOrdering.BackOffice/Pages/Wallets/WalletTopups/Index.js
 * @summary WalletTopups WalletTopups Index Page
 * @version 0.0.1
 * @author Le Xuan Manh - lxmanh@gmail.com
 * @description This file contains the JavaScript code for the Wallets WalletTopups Index Page.
 */

'use strict';

function bindMemberSelect(select, localize) {

  // Clear all options except the first one
  if(select.options && select.options.length > 1) {
    select.options.length = 1;
  }

  // Call lookup API
  smartOrdering.members.member.getLookup({
    abpHandleError: false //DISABLE AUTO ERROR HANDLING
  })
    .then(function(response) {

      function format(state) {
        if (!state.name) return state.text; // optgroup
        return `<span class="me-3">${state.text}</span><span>${state.name}</span>`;
      }
      
      // // format image
      // function formatImage(imageUrl) {
      //   if(!imageUrl) return null;
      //   return imageUrl.replace('/api/file/image/', '/api/file/thumbnail/');
      // }

      // Use select2 to bind data
      $(select).select2({
        dropdownParent: $('#appWalletTopupListForm'),
        placeholder: localize('Select') + ' ' + localize('Member'),
        allowClear: true,
        templateResult: format,
        templateSelection: format,
        escapeMarkup: function(m) {
          return m;
        },
        data: response.items.map(function(item) {
          return {
            id: item.id,
            text: item.code,
            name: item.name
          };
        })
      });

      // set selected value
      // if (selectedValue) {
      //   $(select).val(selectedValue).trigger('change');
      // }
      // else {
      //   $(select).val(null).trigger('change');
      // }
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
  // Get localization resource  
  const localize = function(key) {
    return abp.localization.getResource('AbpUi')(key);
  };
  const lso = abp.localization.getResource('SmartOrdering');  // SmartOrdering localization (from shared resource)
  const l = abp.localization.getResource('BackOffice');       // BackOffice localization (this module)

  // Get wallettopup services
  const wallettopupService = smartOrdering.wallets.walletTopup;

  const $datatables = $('.datatables-wallettopup-list');

  // const memberService = smartOrdering.members.member;
  // memberService.getList({
  //   abpHandleError: false //DISABLE AUTO ERROR HANDLING
  // })
  //   .then(function(response) {
  //     // Sort product list by name
  //     const memberList = response.items.sort((a, b) => a.name.localeCompare(b.name));
  //
  //     $.each(memberList, function(index, member) {
  //       // Create an option element
  //       const $option = $('<option>')
  //         .val(member.id)
  //         .text(member.name);
  //       // Select the option if it matches the selectedValue
  //       if (selectedValue && selectedValue === member.id) {
  //         $option.prop('selected', true);
  //       }
  //
  //       // Append the option to the select element
  //       $('#wallettopup-MemberName').append($option);
  //     });
  //   })
  //   .catch(function(error) {
  //     console.error('Error2:', error);
  //     // Show error alert using abp.notify.error
  //     abp.notify.error(localize('Error3') + ': ' + error.message);
  //   });

  // Variable declaration for wallettopup list table

  // const walletService = smartOrdering.wallets.wallet;

  // //TODO: Get WalletId by memberId
  // const getWalletId = function(id, ajaxParams) {
  //   return abp.ajax($.extend(true, {
  //       url: abp.appPath + 'api/app/wallet/by-member-id/' + id,
  //       type: 'GET',
  //       data: JSON.stringify({ selectedMemberId }),
  //       contentType: 'application/json',
  //       processData: false
  //     }, $.extend(true, {}, ajaxParams))
  //   ).done(function(response) {
  //
  //     // TODO: response walletId relies on memberId
  //     $('#wallettopup-WalletId').val(response.id);
  //
  //   }).fail(function(error) {
  //
  //     console.error('Error when calling API:', error);
  //
  //     abp.notify.error('An error occurred while fetching wallet data!');
  //   });
  // };
  //
  // //TODO: getMemberId by walletId
  // const getMemberId = function(id, ajaxParams) {
  //   return abp.ajax($.extend(true, {
  //       url: abp.appPath + 'api/app/wallet/' + id,
  //       type: 'GET',
  //       contentType: 'application/json',
  //       processData: false
  //     }, $.extend(true, {}, ajaxParams))
  //   )
  //     .then(
  //       response => response.memberId)
  //     .catch(error => {
  //       console.error('Error when calling API:', error);
  //       abp.notify.error('An error occurred while fetching wallet data!');
  //       throw error;
  //     });
  // };
  //
  // //TODO: Get memberId everytime change
  // $('#wallettopup-MemberName').change(function() {
  //
  //   const selectedId = $(this).val();
  //
  //   getWalletId(selectedId);
  //
  // });

  // 2. Initialize datatable
  if ($datatables.length) {
    const dataTableWalletTopup = $datatables.DataTable({
      order: [4, 'desc'], //set any columns order asc/desc
      processing: true,
      serverSide: true,
      paging: true,
      //ajax: abp.libs.datatables.createAjax(
      //    wallettopupService.getList
      //),
      ajax: function(data, callback, settings) {
        // create new ajax with filters
        // get current sorting values
        const sortColumn = data.order[0].column;
        // const statusFilter = $('.wallettopup_status select').val();
        const memberFilter = $('.member_filter select').val();
        wallettopupService.getList({
          skipCount: data.start,
          maxResultCount: data.length,
          sorting: data.columns[sortColumn].data + ' ' + data.order[0].dir,
          filter: data.search.value,
          memberId: memberFilter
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
        { data: 'member' },
        { data: 'amount' },
        { data: 'creationTime' },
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
        }, {
          targets: 2,
          responsivePriority: 2,
          title: l('Member'),
          data: 'member',
          orderable: false,
          searchable: true,
          render: function(data) {
            // return member.name and member.code
            return data.name + ' (' + data.code + ')';
          }
        },
        {
          targets: 3,
          responsivePriority: 3,
          title: l('Amount'),
          data: 'amount',
          orderable: true,
          searchable: true,
          render: function(data) {
            if (data > 0)
              return data + ' ' + l('points');

            return data + ' ' + l('point');
          }
        },

        {
          // next index by adding fields length
          targets: 4,
          responsivePriority: 7,
          title: l('TopupTime'),
          data: 'creationTime',
          render: function(data) {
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
        '<"row"<"col-sm-12 col-md-6 d-flex align-items-center justify-content-center justify-content-md-start"' +
        '<"dataTables_filter member_filter">' +  // Member filter
        '><"col-sm-12 col-md-6 d-flex justify-content-center justify-content-md-end mt-n6 mt-md-0"f>' +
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
      // Button for offcanvas
      buttons: [
        //TODO:Add refresh button
        {
          text: `<i class="ti ti-reload ti-xs"></i> <span class="d-none d-sm-inline-block">${localize('Refresh')}</span>`,
          className: 'btn btn-label-primary waves-effect waves-light me-2 border-none',
          action: function(e, dt, node, config) {
            dt.ajax.reload();
          }
        },
        ////TODO: Add export button
        //{
        //    extend: 'collection',
        //    className: 'btn btn-label-primary dropdown-toggle me-2 waves-effect waves-light border-none',
        //    text: `<i class="ti ti-file-export ti-xs me-sm-1"></i> <span class="d-none d-sm-inline-block">${l('Export')}</span>`,
        //    buttons: [
        //        {
        //            extend: 'print',
        //            text: '<i class="ti ti-printer me-1" ></i>' + l('Print'),
        //            className: 'dropdown-item',
        //            exportOptions: {
        //                columns: [3, 4, 5, 6, 7],
        //                // prevent avatar to be display
        //                format: {
        //                    body: function (inner, coldex, rowdex) {
        //                        if (inner.length <= 0) return inner;
        //                        var el = $.parseHTML(inner);
        //                        var result = '';
        //                        $.each(el, function (index, item) {
        //                            if (item.classList !== undefined && item.classList.contains('user-name')) {
        //                                result = result + item.lastChild.firstChild.textContent;
        //                            } else if (item.innerText === undefined) {
        //                                result = result + item.textContent;
        //                            } else result = result + item.innerText;
        //                        });
        //                        return result;
        //                    }
        //                }
        //            },
        //            customize: function (win) {
        //                //customize print view for dark
        //                $(win.document.body)
        //                    .css('color', config.colors.headingColor)
        //                    .css('border-color', config.colors.borderColor)
        //                    .css('background-color', config.colors.bodyBg);
        //                $(win.document.body)
        //                    .find('table')
        //                    .addClass('compact')
        //                    .css('color', 'inherit')
        //                    .css('border-color', 'inherit')
        //                    .css('background-color', 'inherit');
        //            }
        //        },
        //        {
        //            extend: 'csv',
        //            text: '<i class="ti ti-file-text me-1" ></i>Csv',
        //            className: 'dropdown-item',
        //            exportOptions: {
        //                columns: [3, 4, 5, 6, 7],
        //                // prevent avatar to be display
        //                format: {
        //                    body: function (inner, coldex, rowdex) {
        //                        if (inner.length <= 0) return inner;
        //                        var el = $.parseHTML(inner);
        //                        var result = '';
        //                        $.each(el, function (index, item) {
        //                            if (item.classList !== undefined && item.classList.contains('user-name')) {
        //                                result = result + item.lastChild.firstChild.textContent;
        //                            } else if (item.innerText === undefined) {
        //                                result = result + item.textContent;
        //                            } else result = result + item.innerText;
        //                        });
        //                        return result;
        //                    }
        //                }
        //            }
        //        }
        //    ]
        //},
        {
          text: '<i class="ti ti-plus ti-xs me-0 me-sm-2"></i><span class="d-none d-sm-inline-block">' + l('Topup') + '</span>',
          className: 'add-new btn btn-primary ms-2 waves-effect waves-light',
          attr: {
            'data-bs-toggle': 'offcanvas',
            'data-bs-target': '#offcanvasAppWalletTopupList'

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
        //$('.dt-action-buttons').appendTo('#AbpContentToolbar .col:last-child');

        const table = this.api();
        // Bind Member filter
        {
          
          const memberFilter = document.createElement('div');
          memberFilter.classList.add('text-start');
          // add style min-width: 200px
          memberFilter.style.minWidth = '289px';
          
          const select = $(
            `<select class="form-control select2 text-capitalize"><option value="">${l('Member')}</option></select>`
          );
          
          select.appendTo(memberFilter).on('change', function() {
            // reload table
            table.ajax.reload();
          });
          
          // Append to the category filter
          $(memberFilter).appendTo('.member_filter')

          try {
            // Get member list lookup from server 
            smartOrdering.members.member.getLookup({
              abpHandleError: false //DISABLE AUTO ERROR HANDLING
            })
              // Success
              .then(function(response) {
                // for (const member of response.items) {
                //   select.append(`<option value="${member.id}">${member.code} - ${member.name}</option>`);
                // }
                
                // find select element
                const _select = $('.member_filter select');
                // _select.select2();
                
                // Use select2 to bind data
                _select.select2({
                  placeholder: l('Select') + ' ' + l('Member'),
                  allowClear: true,
                  data: response.items.map(function(item) {
                    return {
                      id: item.id,
                      text: item.name + ' (' + item.code + ')'
                    };
                  })
                });
                
                // Trigger change event to reload table
                // _select.trigger('change');
              })
              // Error
              .catch(function(error) {
                console.error('Error:', error);
                // Show error alert abp.notify.error
                abp.notify.error(l('Error') + ': ' + error.message);
              });
          } catch (error) {
            console.error('Error:', error);
            // Show error alert abp.notify.error
            abp.notify.error(l('Error') + ': ' + error.message);
          }
        }
      }
    });

    // 3. Patch datatable css
    $('.dt-action-buttons').addClass('pt-0');
    $('.dataTables_filter').addClass('me-3 mb-sm-6 mb-0 ps-0');
    $('div.head-label').html('<h5 class="card-title mb-0">' + l('WalletTopup') + '</h5>');

    // 4. Handle edit action button click
    $datatables.on('click', '.edit', function() {

      abp.message.warn(l('DisabledFunctionality'));
      // disabled
      return false;

      /* TODO: Add edit functionality
      const data = dataTableWalletTopup.row($(this).parents('tr')).data();
      console.log(data);
      // Open offcanvas
      const offcanvas = document.getElementById('offcanvasAppWalletTopupList');
      const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);

      // offcanvasBS may be null if offcanvas is not initialized
      if (!offcanvasBS) {
          new bootstrap.Offcanvas(offcanvas).show();
      } else {
          offcanvasBS.show();
      }

      // Fill form with data
      const form = document.getElementById('appWalletTopupListForm');
      form.elements.id.value = data.id;
      form.elements.concurrencyStamp.value = data.concurrencyStamp;
      form.elements.wallettopupWalletId.value = data.walletId;

      // Loop through the fields to fill the form fields

      //form.elements.wallettopupWallet.value = data.wallet;


      form.elements.wallettopupAmount.value = data.amount;
      //TODO: Get data from list into Modal Update

      form.elements.wallettopupWalletId.value = data.walletId;

      const $wallettopupMember = $('#wallettopup-MemberName');

      getMemberId(data.walletId)
          .then(memberId => {

               $wallettopupMember.val(memberId);

              if ($wallettopupMember.data('selected-value') === undefined) {
                  $wallettopupMember.attr('data-selected-value', memberId);
              } else {
                  $wallettopupMember.val(memberId);
              }
          })
          .catch(error => {
         
              console.error('Cannot get memberId:', error);
          });

      const submitButton = form.querySelector('button[type="submit"]');
      submitButton.textContent = l('Update');

      // Change offcanvas title
      const offcanvasTitle = document.getElementById('offcanvasAppWalletTopupListLabel');
      offcanvasTitle.textContent = l('Edit') + l('WalletTopup') + ' ';
      
       */

    });

    // 5. Handle delete action button click
    $datatables.on('click', '.delete', function() {


      abp.message.warn(l('DisabledFunctionality'));

      // disabled
      return false;

      /** TODO: Add delete functionality

       const data = dataTableWalletTopup.row($(this).parents('tr')).data();

       // Show confirm dialog using abp.message.confirm
       abp.message.confirm(
       l('DeleteConfirmation') + ' ' + l('WalletTopup') + ' ' + '?')
       .then(function (confirmed) {
       if (confirmed) {

       // Call API to delete data using abp.services
       wallettopupService.delete(data.id, {
       abpHandleError: false //DISABLE AUTO ERROR HANDLING
       })
       // Success
       .then(function (response) {
       // Show success alert abp.notify.success
       abp.notify.success(l('WalletTopup') + ' ' + ' ' + l('DeletedSuccess'));

       // Reload datatable
       const dt = $('.datatables-wallettopup-list').DataTable();
       dt.ajax.reload();
       })
       // Error
       .catch(function (error) {
       console.error('Error:', error);
       // Show error alert abp.notify.error
       abp.notify.error(l('Error') + ': ' + error.message);
       });
       }
       }
       );

       */
    });

    // 6. Handle search input with server-side processing
    $datatables.on('keyup', 'input[type="search"]', function() {
      // dataTableWalletTopup.search(this.value).draw();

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
  const offcanvasAppWalletTopupList = document.getElementById('offcanvasAppWalletTopupList');
  // Handle offcanvas close event
  offcanvasAppWalletTopupList.addEventListener('hidden.bs.offcanvas', function() {
    // Reset form
    const form = document.getElementById('appWalletTopupListForm');
    form.reset();
    // Reset form validation
    const fv = FormValidation.formValidation(form);
    fv.resetForm();
    // Change form submit button text
    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.textContent = l('Save');

    // Loop through the fields to reset the form fields
    form.elements.id.value = '';
    // Reset WalletId
    form.elements.wallettopupWalletId.value = '';
    //// Reset Amount
    form.elements.wallettopupAmount.value = '';

    // TODO: Add other reset logic here
    const $wallettopupMember = $('#wallettopup-MemberId');
    $wallettopupMember.val(null).trigger('change');

    // reset offcanvas title
    const offcanvasTitle = document.getElementById('offcanvasAppWalletTopupListLabel');
    offcanvasTitle.textContent =  l('WalletTopup');
  });

  // 9. Add New brand Form Validation
  const appWalletTopupListForm = document.getElementById('appWalletTopupListForm');

  // 9. Add New brand Form Validation
  const fv = FormValidation.formValidation(appWalletTopupListForm, {
    fields: {
      wallettopupMemberId: {
        validators: {
          notEmpty: {

            message: l('PleaseEnterEntityField', l('WalletTopup'), l('MemberId'))

          }
        }
      },
      wallettopupAmount: {
        validators: {
          notEmpty: {

            message: l('PleaseEnterEntityField', l('WalletTopup'), l('Amount'))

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

    // use wallettopup services to send data to back-end
    // Get form data
    const formData = new FormData(appWalletTopupListForm);
    // console.log('Form data:', formData); // => enable this line to see form data in console for debugging.

    // TODO: add more fields here if needed

    // Get wallettopup services
    const memberId = formData.get('wallettopupMemberId');
    const wallettopupService = smartOrdering.categories.wallettopup;

    // Check if create or update
    const id = formData.get('id');
    if (id) {

      return false;

      /** TODO: Add update functionality

       const updateWalletTopup = function (id, input, ajaxParams) {
       return abp.ajax($.extend(true, {
       url: abp.appPath + 'api/app/wallet-topup/' + id,
       type: 'PUT',
       data: JSON.stringify(formDataObj), // Let the browser set the appropriate content type for FormData
       contentType: 'application/json',
       processData: false,
       }, $.extend(true, {}, ajaxParams)));
       }

       const input = new FormData();


       input.append('concurrencyStamp', formData.get('concurrencyStamp'));
       input.append('amount', formData.get('wallettopupAmount'));
       input.append('walletId', formData.get('wallettopupWalletId'));
       //input.append('wallet', formData.get('wallettopupMemberName'));

       //TODO:Convert Formdata to Json
       const formDataObj = {};
       input.forEach((value, key) => {
       formDataObj[key] = value;
       });


       updateWalletTopup(id, formDataObj, {
       // Loop through the fields to update
       // TODO: Need double check the updateFields. They may not be correct.
       // TODO: Add other fields here

       abpHandleError: false //DISABLE AUTO ERROR HANDLING
       })
       // Success
       .then(function (response) {

       // Show success alert abp.notify.success
       abp.notify.success(l('WalletTopup') + ' ' + ' ' + l('UpdatedSuccess'));

       // Close offcanvas
       const offcanvas = document.getElementById('offcanvasAppWalletTopupList');
       const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
       offcanvasBS.hide();

       // Reload datatable
       const dt = $('.datatables-wallettopup-list').DataTable();
       dt.ajax.reload();

       // Reset form
       appWalletTopupListForm.reset();

       // Reset form validation
       fv.resetForm();
       }
       )
       // Error
       .catch(function (error) {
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

       */
    } else {

      // Do create
      const createWalletTopup = function(input, ajaxParams) {
        return abp.ajax($.extend(true, {
          url: abp.appPath + 'api/app/wallet-topup',
          type: 'POST',
          data: JSON.stringify(formDataObj),
          contentType: 'application/json',
          processData: false
        }, $.extend(true, {}, ajaxParams)));
      };

      const input = new FormData();
      // input.append('walletId', formData.get('wallettopupWalletId'));
      input.append('memberId', formData.get('wallettopupMemberId'));
      input.append('amount', formData.get('wallettopupAmount'));

      const formDataObj = {};
      input.forEach((value, key) => {
        formDataObj[key] = value;
      });

      // console.log("formDataObj: ", formDataObj);

      // Do create
      createWalletTopup(JSON.stringify(formDataObj), {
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
            abp.notify.success(l('WalletTopup') + ' ' + ' ' + l('CreatedSuccess'));

            // Close offcanvas
            const offcanvas = document.getElementById('offcanvasAppWalletTopupList');
            const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
            offcanvasBS.hide();

            // Reload datatable
            const dt = $('.datatables-wallettopup-list').DataTable();
            dt.ajax.reload();

            // Reset form
            appWalletTopupListForm.reset();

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
  
  // Handle Offcanvas open event
  // const offcanvasAppWalletTopupList = document.getElementById('offcanvasAppWalletTopupList');
  offcanvasAppWalletTopupList.addEventListener('shown.bs.offcanvas', function() {
    // Focus on the first input
    const firstInput = appWalletTopupListForm.querySelector('input');
    firstInput.focus();
    
    // Bind member select
    const $wallettopupMember = $('#wallettopup-MemberId');
    bindMemberSelect($wallettopupMember, l);
  });

})(jQuery);