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
  $('#AbpContentToolbar').hide();

  // 1. Define variables
  // Get localization resource  
  const localize = function(key) {
    return abp.localization.getResource('AbpUi')(key);
  };
  const lso = abp.localization.getResource('SmartOrdering');  // SmartOrdering localization (from shared resource)
  const l = abp.localization.getResource('BackOffice');       // BackOffice localization (this module)

  // Get member services
  const memberService = smartOrdering.members.member,
    statusObj = {
      1: { title: l('Active'), class: 'bg-label-success' },
      0: { title: l('Inactive'), class: 'bg-label-danger' }
    },
    genderObj = {
      0: { title: l('Male'), class: 'bg-label-primary' },
      1: { title: l('Female'), class: 'bg-label-info' } ,
      2: { title: l('Unknown'), class: 'bg-label-light' }
    };

  // Variable declaration for member list table
  const $datatables = $('.datatables-member-list');

  // 2. Initialize datatable
  if ($datatables.length) {
    const dataTableMember = $datatables.DataTable({
      order: [2, 'asc'], //set any columns order asc/desc
      processing: true,
      serverSide: true,
      paging: true,
      ajax: function(data, callback, settings) {
        // create new ajax with filters
        // get current sorting values
        const sortColumn = data.order[0].column;
        const statusFilter = $('.member_status select').val();
        const walletBalanceFilter = $('.member_wallet_balance select').val();
        //ERROR: getList cannot return data by applying a filter 
        memberService.getList({
          skipCount: data.start,
          maxResultCount: data.length,
          sorting: data.columns[sortColumn].data + ' ' + data.order[0].dir,
          filter: data.search.value,
          status: statusFilter,
          belowWalletBalance: walletBalanceFilter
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
        { data: 'name' },
        { data: 'code' },
        { data: 'gender' },
        { data: 'imageUrl' },
        { data: 'walletBalance' },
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
          responsivePriority: 1,
          title: l('Name'),
          data: 'name',
          orderable: true,
          searchable: true,
          render: function(data, type, full, meta) {
            let $output;
            let $name = data;
            const $email = full['email'] ?? '';
            const $image = full['imageUrl'];
            if ($image) {
              // For Avatar image
              $output = '<img src="' + abp.appPath + $image + '" alt="Avatar" class="rounded-circle">';
            } else {
              // For Avatar badge
              const stateNum = Math.floor(Math.random() * 6);
              const states = ['success', 'danger', 'warning', 'info', 'primary', 'secondary'];
              const $state = states[stateNum];
              let $initials = $name.match(/\b\w/g) || [];
              $initials = (($initials.shift() || '') + ($initials.pop() || '')).toUpperCase();

              // Extract initials or first/last characters from the name
              // let initials;
              if (/[\u4e00-\u9fa5]/.test($name)) {
                // If the name contains Chinese characters
                $initials = $name.length > 1
                  ? $name[0] + $name[$name.length - 1]
                  : $name[0];
              } else {
                // Default logic for other scripts
                const matches = $name.match(/\b\w/g) || [];
                $initials = ((matches.shift() || '') + (matches.pop() || '')).toUpperCase();
              }
              
              $output = '<span class="avatar-initial rounded-circle bg-label-' + $state + '">' + $initials + '</span>';
            }

            // Creates full output for row
            return '<div class="d-flex justify-content-start align-items-center user-name">' +
              '<div class="avatar-wrapper">' +
              '<div class="avatar avatar-sm me-4">' +
              $output +
              '</div>' +
              '</div>' +
              '<div class="d-flex flex-column">' +
              '<a href="javascript:" class="text-heading text-uppercase text-truncate"><span class="fw-medium">' +
              $name +
              '</span></a>' +
              '<small>' +
              $email +
              '</small>' +
              '</div>' +
              '</div>';
          }
        },
        {
          targets: 3,
          responsivePriority: 3,
          title: l('Id'),
          data: 'code',
          orderable: false,
          searchable: true,
          render: function(data) {
            return '<small class="">' + data + '</small></div>';
          }
        },

        {
          targets: 4,
          responsivePriority: 4,
          title: l('Gender'),
          data: 'gender',
          orderable: false,
          searchable: false,
          render: function(data) {
            const $gender = data;
            return (
              '<span class="badge ' + genderObj[$gender].class + '" text-capitalized>' + genderObj[$gender].title + '</span>'
            );
          }
        },
        {
          targets: 5,
          responsivePriority: 5,
          title: l('HasImage'),
          data: 'imageUrl',
          orderable: false,
          searchable: false,
          render: function(data, type, full, meta) {
            return data ? `<i title="${l('HasImage')}"  class="ti ti-circle-check ti-md"></i>` : `<i title="${l('NoImage')}" class="ti ti-circle-off ti-md text-muted"></i>`;
          }
        },

        {
          targets: 6,
          responsivePriority: 6,
          title: l('Balance'),
          data: 'walletBalance',
          className: 'text-end',
          orderable: false,
          searchable: false,
          render: function(data, type, full, meta) {
            // format number to currency zh-TW
            // const formatter = new Intl.NumberFormat('zh-TW', {
            //   style: 'currency',
            //   currency: 'TWD'
            // });
            
            // return formatter.format($balance);
            
            // format number with thousand separator
            return data.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') ;
            
          }
        },
        {
          targets: 7,
          responsivePriority: 7,
          title: l('Status'),
          data: 'status',
          orderable: false,
          searchable: false,
          render: function(data) {

            // check if field.type is enum
            //TODO: convert number status into text status
            const $status = data;
            return (
              '<span class="badge ' + statusObj[$status].class + '" text-capitalized>' + statusObj[$status].title + '</span>'
            );
          }
        },

        {
          // next index by adding fields length
          targets: 8,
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
          targets: 9,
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
              '<button class="reset-passcode btn btn-icon btn-text-secondary rounded-pill waves-effect waves-light"><i class="ti ti-key"></i></button>' +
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
        '<"dataTables_filter member_status">' +
        '<"dataTables_filter member_wallet_balance">' +
        '><"col-sm-12 col-md-6 d-flex justify-content-center justify-content-md-end mt-n6 mt-md-0"f>' +
        '' + // Status filter // TODO: Uncomment this line if you want to show status filter
        '>' +
        // 'r' +  // This is where the processing indicator (spinner) will appear
        't' +  // Table body
        // '<"row"<"col-sm-12 col-md-6"<"d-flex align-items-center justify-content-center justify-content-md-start"li>><"col-sm-12 col-md-6"p>>',
        '<"row"<"col-sm-12 col-md-6"<"d-flex align-items-center justify-content-center justify-content-md-start"li>><"col-sm-12 col-md-6"p>>',

            lengthMenu: [7, 10, 20, 50, 70, 100], //for length of menu
            language: {
                info: localize("PagerInfo"),
                infoFiltered: localize("PagerInfoFiltered"),
                infoEmpty: localize("PagerInfoEmpty"),
                search: '', // localize("PagerSearch"),
                processing: 'loading' ,// localize("ProcessingWithThreeDot")
                loadingRecords: localize("LoadingWithThreeDot"),
                sLengthMenu: '_MENU_',
                // lengthMenu: localize("PagerShowMenuEntries"),
                emptyTable: localize("NoDataAvailableInDatatable"),
                searchPlaceholder: l('Search') + '...',
                paginate: {
                    next: '<i class="ti ti-chevron-right ti-sm"></i>',
                    previous: '<i class="ti ti-chevron-left ti-sm"></i>',
                    first: localize("PagerFirst"),
                    last: localize("PagerLast"),
                    // previous: localize("PagerPrevious"),
                    // next: localize("PagerNext")
                }
            },
            // Button for offcanvas
            buttons: [
                //TODO: refresh button
                {
                    text: `<i class="ti ti-reload ti-xs"></i> <span class="d-none d-sm-inline-block">${localize('Refresh')}</span>`,
                    className: 'btn btn-label-primary waves-effect waves-light me-2 border-none',
                    action: function (e, dt, node, config) {
                        dt.ajax.reload();
                    }
                },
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
                                columns: [3, 4, 5, 6, 7],
                                // prevent avatar to be display
                                format: {
                                    body: function (inner, coldex, rowdex) {
                                        if (inner.length <= 0) return inner;
                                        var el = $.parseHTML(inner);
                                        var result = '';
                                        $.each(el, function (index, item) {
                                            if (item.classList !== undefined && item.classList.contains('user-name')) {
                                                result = result + item.lastChild.firstChild.textContent;
                                            } else if (item.innerText === undefined) {
                                                result = result + item.textContent;
                                            } else result = result + item.innerText;
                                        });
                                        return result;
                                    }
                                }
                            },
                            customize: function (win) {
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
                                    .css('background-color', 'inherit');
                            }
                        },
                        {
                            extend: 'csv',
                            text: '<i class="ti ti-file-text me-1" ></i>Csv',
                            className: 'dropdown-item',
                            exportOptions: {
                                columns: [3, 4, 5, 6, 7],
                                // prevent avatar to be display
                                format: {
                                    body: function (inner, coldex, rowdex) {
                                        if (inner.length <= 0) return inner;
                                        var el = $.parseHTML(inner);
                                        var result = '';
                                        $.each(el, function (index, item) {
                                            if (item.classList !== undefined && item.classList.contains('user-name')) {
                                                result = result + item.lastChild.firstChild.textContent;
                                            } else if (item.innerText === undefined) {
                                                result = result + item.textContent;
                                            } else result = result + item.innerText;
                                        });
                                        return result;
                                    }
                                }
                            }
                        }
                    ]
                },
                {
                    text: '<i class="ti ti-plus ti-xs me-0 me-sm-2"></i><span class="d-none d-sm-inline-block">' + l('AddNew') + '</span>',
                    className: 'add-new btn btn-primary ms-2 waves-effect waves-light',
                    attr: {
                        'data-bs-toggle': 'offcanvas',
                        'data-bs-target': '#offcanvasAppMemberList'
                    }
                }
            ],
            // For responsive popup
            responsive: {
                details: {
                    display: $.fn.dataTable.Responsive.display.modal({
                        header: function (row) {
                            const data = row.data();
                            // return 'Details of ' + data['name'];
                            return l('DetailsOf') + ' ' + data['code'];
                        }
                    }),
                    type: 'column',


        }
      },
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
          
          // Add select to member_wallet_balance
          {
            const select = $(
              `<select class="form-select text-capitalize">
                        <option value="">${l('WalletBalanceAny')}</option>
                        <option value="100">${l('WalletBalanceBellow100')}</option>
                       </select>`
            )
              .appendTo('.member_wallet_balance')
              .on('change', function() {
                // reload table
                table.ajax.reload();
              });
          }
        }
      }
    });

    // 3. Patch datatable css
    $('.dt-action-buttons').addClass('pt-0');
    $('.dataTables_filter').addClass('me-3 mb-sm-6 mb-0 ps-0');
    $('div.head-label').html('<h5 class="card-title mb-0">' + l('Member') + '</h5>');

    // Handle reset passcode button click
    $datatables.on('click', '.reset-passcode', function() {
      const data = dataTableMember.row($(this).parents('tr')).data();
      const memberId = data.id;
      
      // render Passcode Reset Modal
      const passcodeResetModalElement = document.createElement('div');
      passcodeResetModalElement.innerHTML = `
        <div class="modal fade" id="passcodeResetModal" tabindex="-1" aria-labelledby="passcodeResetModalLabel" aria-hidden="true">
          <div class="modal-dialog">
            <div class="modal-content">
              <div class="modal-header">
                <h5 class="modal-title" id="passcodeResetModalLabel">${l('ResetPasscode')}</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
              </div>
              <div class="modal-body">
                <form id="passcodeResetForm">   
                    <div class="mb-6">
                      <label class="form-label">${l("ID")}</label>         
                      <input type="hidden" value="${memberId}" name="PasscodeResetMemberId">
                      <input readonly type="text" class="form-control" name="PasscodeResetMemberCode" aria-label="PasscodeResetMemberId">
                    </div>  
                    <div class="mb-6">
                      <label class="form-label">${l("Name")}</label>
                      <input readonly type="text" class="form-control" name="PasscodeResetMemberName" aria-label="PasscodeResetMemberName">
                    </div>    
                    <div class="mb-6">
                      <label class="form-label">${l("NewPasscode")}</label>
                      <input type="password" class="form-control" name="PasscodeResetMemberPasscode" aria-label="PasscodeResetMemberPasscode">
                    </div> 
                </form>
              </div>
              <div class="modal-footer">
                <button type="button" class="btn btn-primary" id="passcodeResetSubmit">${l('ResetPasscode')}</button>
                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">${l('Close')}</button>
              </div>
            </div>
          </div>
        </div>`;
      
      // Append modal to body
      document.body.appendChild(passcodeResetModalElement);
      
      // Get modal instance
      const passcodeResetModal = new bootstrap.Modal(document.getElementById('passcodeResetModal'));
      
      // Show modal
      passcodeResetModal.show();
      
      // handle modal close event then remove modal from body
      passcodeResetModalElement.addEventListener('hidden.bs.modal', function() {
        passcodeResetModalElement.remove();
      });
      
      // Handle passcode reset form submit
      const passcodeResetForm = document.getElementById('passcodeResetForm');
      // create validation instance
      const passcodeResetFormValidation = FormValidation.formValidation(passcodeResetForm, {
        fields: {
          PasscodeResetMemberPasscode: {
            validators: {
              notEmpty: {
                message: l('PleaseEnterEntityField', l('Member'), l('NewPasscode'))
              }
            }
          }
        },
        plugins: {
          trigger: new FormValidation.plugins.Trigger(),
          bootstrap5: new FormValidation.plugins.Bootstrap5({
            rowSelector: function(field, ele) {
              return '.mb-6';
            }
          }),
          submitButton: new FormValidation.plugins.SubmitButton(),
          autoFocus: new FormValidation.plugins.AutoFocus()
        }
      });
      
      // Fill form with data              
      passcodeResetForm.elements.PasscodeResetMemberId.value = data.id;
      passcodeResetForm.elements.PasscodeResetMemberCode.value = data.code;
      passcodeResetForm.elements.PasscodeResetMemberName.value = data.name;
      
      // Handle passcode reset form submit
      document.getElementById('passcodeResetSubmit').addEventListener('click', function() {
        // Validate form
        passcodeResetFormValidation.validate().then(function(status) {
          if (status === 'Valid') {
            // Get form data
            const formData = new FormData(passcodeResetForm);
            const memberId = formData.get('PasscodeResetMemberId');
            const passcode = formData.get('PasscodeResetMemberPasscode');
            
            abp.notify.info(l('Processing reset passcode') + '...');
            
            // Call API to reset passcode
            memberService.resetPasscode(memberId, passcode, {
              abpHandleError: false // DISABLE AUTO ERROR HANDLING
            })
              .then(function(response) {
                // Show success alert
                abp.notify.success(l('Passcode') + ' ' + l('ResetSuccess'));
                
                // Close modal
                passcodeResetModal.hide();
              })
              .catch(function(error) {
                console.error('Error:', error);
                // Show error alert
                abp.notify.error(l('Error') + ': ' + error.message);
              });
          }
        });
      });
      
                
    });
      
    
    // 4. Handle edit action button click
    $datatables.on('click', '.edit', function() {
      const data = dataTableMember.row($(this).parents('tr')).data();

      // Open offcanvas
      const offcanvas = document.getElementById('offcanvasAppMemberList');
      const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);

      // offcanvasBS may be null if offcanvas is not initialized
      if (!offcanvasBS) {
        new bootstrap.Offcanvas(offcanvas).show();
      } else {
        offcanvasBS.show();
      }

      // Fill form with data
      const form = document.getElementById('appMemberListForm');
      form.elements.id.value = data.id;
      form.elements.concurrencyStamp.value = data.concurrencyStamp;
      // form.elements.memberCode.value = data.code;
      //TODO: fill value into field Name
      form.elements.memberName.value = data.name;
      form.elements.memberGender.value = data.gender;
      form.elements.memberPhone.value = data.phone;
      // disable memberPhone field
      form.elements.memberPhone.disabled = true;
      form.elements.memberStatus.value = data.status;

      // Change form submit button text
      const submitButton = form.querySelector('button[type="submit"]');
      submitButton.textContent = l('Update');

      // Change offcanvas title
      const offcanvasTitle = document.getElementById('offcanvasAppMemberListLabel');
      offcanvasTitle.textContent = l('Edit') + l('Member') + ' ' + data.code;

    });

    // 5. Handle delete action button click
    $datatables.on('click', '.delete', function() {
      const data = dataTableMember.row($(this).parents('tr')).data();

      // Show confirm dialog using abp.message.confirm
      abp.message.confirm(
        l('DeleteConfirmation') + ' ' + l('Member') + ' ' + data.code + '?')
        .then(function(confirmed) {
            if (confirmed) {

              // Call API to delete data using abp.services
              memberService.delete(data.id, {
                abpHandleError: false //DISABLE AUTO ERROR HANDLING
              })
                // Success
                .then(function(response) {
                  // Show success alert abp.notify.success
                  abp.notify.success(l('Member') + ' ' + data.code + ' ' + l('DeletedSuccess'));

                  // Reload datatable
                  const dt = $('.datatables-member-list').DataTable();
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
      // dataTableMember.search(this.value).draw();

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
  const offcanvasAppMemberList = document.getElementById('offcanvasAppMemberList');
  // Handle offcanvas close event
  offcanvasAppMemberList.addEventListener('hidden.bs.offcanvas', function() {
    // Reset form
    const form = document.getElementById('appMemberListForm');
    form.reset();
    // Reset form validation
    const fv = FormValidation.formValidation(form);
    fv.resetForm();
    // Change form submit button text
    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.textContent = l('Save');

    // Loop through the fields to reset the form fields

    form.elements.id.value = '';
    form.elements.concurrencyStamp.value = '';
    // form.elements.memberCode.value = '';
    form.elements.memberName.value = '';
    form.elements.memberGender.value = '';
    form.elements.memberPhone.value = '';
    // enable memberPhone field
    form.elements.memberPhone.disabled = false;
    form.elements.memberStatus.value = '';

    // TODO: Add other reset logic here

    // reset offcanvas title
    const offcanvasTitle = document.getElementById('offcanvasAppMemberListLabel');
    offcanvasTitle.textContent = l('AddNew') + l('Member');
  });

  // })(jQuery);
  //
  //
  // // For form validation
  // (function($) {

  const appMemberListForm = document.getElementById('appMemberListForm');

  // 9. Add New brand Form Validation
  const fv = FormValidation.formValidation(appMemberListForm, {
    fields: {
      // memberCode: {
      //     validators: {
      //         notEmpty: {
      //             message: l('PleaseEnterEntityField', l('Member'), l('Code'))
      //
      //         }
      //     }
      // },
      memberName: {
        validators: {
          notEmpty: {
            message: l('PleaseEnterEntityField', l('Member'), l('Name'))
          }
        }
      },
      memberGender: {
        validators: {
          notEmpty: {
            message: l('PleaseEnterEntityField', l('Member'), l('Gender'))
          }
        }
      },
      // memberPhone: {
      //     validators: {
      //         notEmpty: {
      //             message: l('PleaseEnterEntityField', l('Member'), l('Phone'))
      //         }
      //     }
      // },
      memberStatus: {
        validators: {
          notEmpty: {
            message: l('PleaseEnterEntityField', l('Member'), l('Status'))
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

    // use member services to send data to back-end
    // Get form data
    const formData = new FormData(appMemberListForm);
    // Check if create or update
    const id = formData.get('id');
    if (id) {

      // const updateMember = function (id, input, ajaxParams) {
      //     return abp.ajax($.extend(true, {
      //         url: abp.appPath + 'api/app/member/' + id,
      //         type: 'PUT',
      //         data: JSON.stringify(formDataObj),
      //         contentType: 'application/json', // Let the browser set the appropriate content type for FormData
      //         processData: false,
      //     }, $.extend(true, {}, ajaxParams)));
      // }
      // const input = new FormData();
      // // input.append('code', formData.get('memberCode'));
      // input.append('name', formData.get('memberName'));
      // input.append('gender', formData.get('memberGender'));
      // // input.append("phone", formData.get('memberPhone'));
      // input.append("status", formData.get('memberStatus'));
      // input.append('concurrencyStamp', formData.get('concurrencyStamp'));
      //
      // // TODO:Convert Formdata to Json
      // const formDataObj = {};
      // input.forEach((value, key) => {
      //     formDataObj[key] = value;
      // });

      const input = {
        // code: formData.get('memberCode'),
        name: formData.get('memberName'),
        gender: formData.get('memberGender'),
        // phone: formData.get('memberPhone'),
        status: formData.get('memberStatus'),
        concurrencyStamp: formData.get('concurrencyStamp')
      };

      // Call API to update data using abp.services
      memberService.update(id, input,
        {
          abpHandleError: false //DISABLE AUTO ERROR HANDLING
        })
        .then(function(response) {

          // Show success alert abp.notify.success
          abp.notify.success(l('Member') + ' ' + formData.get('memberCode') + ' ' + l('UpdatedSuccess'));

          // Close offcanvas
          const offcanvas = document.getElementById('offcanvasAppMemberList');
          const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
          offcanvasBS.hide();

          // Reload datatable
          const dt = $('.datatables-member-list').DataTable();
          dt.ajax.reload();

          // Reset form
          appMemberListForm.reset();

          // Reset form validation
          fv.resetForm();
        })
        // Error
        .catch(function(error) {
          console.error('Error:', error);
          // Show error alert abp.notify.error
          abp.notify.error(l('Error') + ': ' + error.message);
        });
    } else {

      // //TODO: Function Create
      // const createMember = function (input, ajaxParams) {
      //     return abp.ajax($.extend(true, {
      //         url: abp.appPath + 'api/app/member',
      //         type: 'POST',
      //         data: JSON.stringify(formDataObj),
      //         contentType: 'application/json',
      //         processData: false,
      //     }, $.extend(true, {}, ajaxParams)));
      // }
      //
      //
      // const input = new FormData();
      // input.append('code', formData.get('memberCode'));
      // //TODO: Update field data name
      // input.append('name', formData.get('memberName'));
      //
      // input.append('gender', formData.get('memberGender'));
      // input.append("phone", formData.get('memberPhone'));
      // input.append("status", formData.get('memberStatus'));
      //
      // //TODO:Convert Formdata to Json
      // const formDataObj = {};
      // input.forEach((value, key) => {
      //     formDataObj[key] = value;
      // });
      // console.log('Input JSON:', formDataObj);

      const input = {
        // code: formData.get('memberCode'),
        name: formData.get('memberName'),
        phone: formData.get('memberPhone'),
        gender: formData.get('memberGender'),
        status: formData.get('memberStatus')
      };

      // Call API to create data using abp.services
      memberService.create(input, {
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
            abp.notify.success(l('Member') + ' ' + formData.get('memberCode') + ' ' + l('CreatedSuccess'));

            // Close offcanvas
            const offcanvas = document.getElementById('offcanvasAppMemberList');
            const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
            offcanvasBS.hide();

            // Reload datatable
            const dt = $('.datatables-member-list').DataTable();
            dt.ajax.reload();

            // Reset form
            appMemberListForm.reset();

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
    }
  });

})(jQuery);