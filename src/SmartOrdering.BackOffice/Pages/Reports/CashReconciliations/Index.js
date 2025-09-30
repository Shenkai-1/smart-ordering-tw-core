/**
 *  THIS IS JS FILE FOR INDEX PAGE OF ENTITY
 *  This file is used to provide the scripts for the Index page of the CashReconciliation component.
**/     
(function() {
  // Define the page module  
  const PageModule = {
    /**
     * Entry point for the module.
     * Initializes events, plugins, or dynamic UI behavior.
     */
    init: function() {
      console.log('PageModule initialized.');
      
      // override abp configuration
      abp.ajax.logError = function(error) {
        // Do nothing.
      };
      
      // Hide AbpContentToolbar
      $('#AbpContentToolbar').hide();
      
      // Call sub-initializers for specific features
      this.setupGlobalVariables();
      this.setupEventHandlers();
      this.initializePlugins();
      this.setupDataTable();
      this.setupFormValidation();
    },

    /**
     * Initializes event handlers for the page.
     */
    setupEventHandlers: function() {
      const $datatables = $('.datatables-cashreconciliation-list');

      // Handle click on the edit button
      $datatables.on('click', '.edit', this.handleEditClick.bind(this));

      // Handle click on the delete button
      $datatables.on('click', '.delete', this.handleDeleteClick.bind(this));

      // Handle search input
      $datatables.on('keyup', 'input[type="search"]', function() {
        // dataTableCashReconciliation.search(this.value).draw();
      });

      // Handle offcanvas events
      const offcanvasAppCashReconciliationList = document.getElementById('offcanvasAppCashReconciliationList');
      offcanvasAppCashReconciliationList.addEventListener('hidden.bs.offcanvas', this.handleOffcanvasClose.bind(this));
      offcanvasAppCashReconciliationList.addEventListener('shown.bs.offcanvas', this.handleOffcanvasShown.bind(this));

      // Handle form submit
      // TODO: Handle form submit here

      // Handle form cashreconciliation image change
      const cashreconciliationImage = document.getElementById('cashreconciliation-image');
      cashreconciliationImage.addEventListener('change', this.handleCashReconciliationImageChange.bind(this));


    },

    /**
     * Initializes plugins and sets up table.
     */
    initializePlugins: function() {
      const $datatables = $('.datatables-cashreconciliation-list');

      // Initialize datatable
      if ($datatables.length) {
        this.dataTableCashReconciliation = $datatables.DataTable({
          order: [2, 'asc'], //set any columns order asc/desc
          processing: true,
          serverSide: true,
          paging: true,
          ajax: function(data, callback, settings) {
            // Get form data
            const input = {};
            input.filter = data.search.value;
            
            // TODO: Add other filters here if needed
            // input.categoryId = $('.cashreconciliation_category select').val();
            // input.status = $('.cashreconciliation_status select').val();
            // input.currency = $('.cashreconciliation_currency select').val();
            // TODO: End of filters
            
            
            input.maxResultCount = data.length;
            input.skipCount = data.start;
            input.sorting = data.columns[data.order[0].column].data + ' ' + data.order[0].dir;

            // Call API to get cashreconciliation list
            cashreconciliationService.getList(input, {
              abpHandleError: false //DISABLE AUTO ERROR HANDLING
            })
              // Success
              .then(function(response) {
                // console.log('Response:', response); // => enable this line to see response data in console for debugging.

                // Prepare data for datatable
                const data = {
                  draw: response.draw,
                  recordsTotal: response.totalCount,
                  recordsFiltered: response.totalCount,
                  data: response.items
                };

                // Call callback function to update datatable
                callback(data);
              })
              // Error
              .catch(function(error) {
                console.error('Error:', error);
                // Show error alert abp.notify.error
                abp.notify.error(localize('Error') + ': ' + error.message);
              });
          },
          columns: [
            // columns according to JSON data
            { data: '' },
            { data: 'id' },
            
            // TODO: Modify the columns here if needed
            
                        { data: 'Location' },
                        
                        
                        { data: 'BalanceStart' },
                        
                        
                        { data: 'BalanceEnd' },
                        
                        
                        { data: 'Status' },
                        
                          
            // TODO: Add other columns here if needed
            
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
            // TODO: Begin review and fix the columns here if needed
            
                        {
                            targets: 2,
                            responsivePriority: 2,
                            title: l('Location'),
                            data: 'location',
                            orderable: true,
                            searchable: true,
                            render: function(data) {
                            
                                // check if field.type is enum
                               
                                      if (data) {
                       
                                           // return localized enum value in badge
                                           return `<span class="badge bg-${data.toLowerCase() === 'active' ? 'success' : 'danger'}">${l('Location' + data)}</span>`;
                                      }
                                      
                
                                // check if field.isUpload
                                
                
                                // check if field.isBoolean
                                
                
                                // check if field.isDateTime
                                
                            
                                // TODO: Add data manipulation here
                                return data ? data : ''; // or any other data manipulation
                            }
                        },
                        
                        {
                            targets: 3,
                            responsivePriority: 3,
                            title: l('BalanceStart'),
                            data: 'balancestart',
                            orderable: true,
                            searchable: true,
                            render: function(data) {
                            
                                // check if field.type is enum
                               
                
                                // check if field.isUpload
                                
                
                                // check if field.isBoolean
                                
                
                                // check if field.isDateTime
                                
                            
                                // TODO: Add data manipulation here
                                return data ? data : ''; // or any other data manipulation
                            }
                        },
                        
                        {
                            targets: 4,
                            responsivePriority: 4,
                            title: l('BalanceEnd'),
                            data: 'balanceend',
                            orderable: true,
                            searchable: true,
                            render: function(data) {
                            
                                // check if field.type is enum
                               
                
                                // check if field.isUpload
                                
                
                                // check if field.isBoolean
                                
                
                                // check if field.isDateTime
                                
                            
                                // TODO: Add data manipulation here
                                return data ? data : ''; // or any other data manipulation
                            }
                        },
                        
                        {
                            targets: 5,
                            responsivePriority: 5,
                            title: l('Status'),
                            data: 'status',
                            orderable: true,
                            searchable: true,
                            render: function(data) {
                            
                                // check if field.type is enum
                               
                                      if (data) {
                       
                                           // return localized enum value in badge
                                           return `<span class="badge bg-${data.toLowerCase() === 'active' ? 'success' : 'danger'}">${l('Status' + data)}</span>`;
                                      }
                                      
                
                                // check if field.isUpload
                                
                
                                // check if field.isBoolean
                                
                
                                // check if field.isDateTime
                                
                            
                                // TODO: Add data manipulation here
                                return data ? data : ''; // or any other data manipulation
                            }
                        },
                        
            // TODO: End of columns review and fix

            // creationTime
            {
              // next index by adding fields length
              targets: 6,
              responsivePriority: 9,
              title: localize('CreationTime'),
              data: 'creationTime',
              render: function(data) {
                // to localize date time (Taiwan timezone)
                return formatDate(data);
              }
            },
            // lastModificationTime
            {
              targets: 7,
              responsivePriority: 10,
              title: localize('LastModificationTime'),
              data: 'lastModificationTime',
              render: function(data) {

                // null check
                if (data === null) {
                  return '';
                }

                // to localize date time (Taiwan timezone)
                return formatDate(data);
              }
            },
            {
              targets: -1,
              searchable: false,
              orderable: false,
              title: localize('Actions'),
              render: function(data, type, full, meta) {
                return (
                  '<div class="d-flex align-items-sm-center justify-content-sm-center">' +
                  '<button class="edit btn btn-icon btn-text-secondary rounded-pill waves-effect waves-light"><i class="ti ti-edit"></i></button>' +
                  '<button class="btn btn-icon btn-text-secondary rounded-pill waves-effect waves-light dropdown-toggle hide-arrow" data-bs-toggle="dropdown"><i class="ti ti-dots-vertical ti-md"></i></button>' +
                  '<div class="dropdown-menu dropdown-menu-end m-0">' +
                  `<a href="javascript:0;" class="delete dropdown-item">${localize('Delete')}</a>` +
                  '</div>' +
                  '</div>'
                );
              }
            }
          ],
          dom: '<"card-header flex-column flex-md-row"<"head-label"><"dt-action-buttons text-end pt-6 pt-md-0"B>>' +
            '<"row"<"col-sm-12 col-md-6 d-flex align-items-center justify-content-center justify-content-md-start"' +
           
           // TODO: Add filter elements here if needed
           // '<"dataTables_filter cashreconciliation_category">' +  // Category filter
           // '<"dataTables_filter cashreconciliation_status">' +  // Status filter
           // '<"dataTables_filter cashreconciliation_currency">' +  // Currency filter
           // TODO: End of filter elements
           
            '><"col-sm-12 col-md-6 d-flex justify-content-center justify-content-md-end mt-n6 mt-md-0"f>' +
            '' + // Status filter // TODO: Uncomment this line if you want to show status filter
            '>' +
            // 'r' +  // This is where the processing indicator (spinner) will appear
            't' +  // Table body
            // '<"row"<"col-sm-12 col-md-6"<"d-flex align-items-center justify-content-center justify-content-md-start"li>><"col-sm-12 col-md-6"p>>',
            '<"row"<"col-sm-12 col-md-6"<"d-flex align-items-center justify-content-center justify-content-md-start"li>><"col-sm-12 col-md-6"p>>',
          lengthMenu: [7, 10, 20, 50, 70, 100], //for length of menu
          language: {
            info: localizeAbp('PagerInfo'),
            infoFiltered: localizeAbp('PagerInfoFiltered'),
            infoEmpty: localizeAbp('PagerInfoEmpty'),
            search: '', // localizeAbp("PagerSearch"),
            processing: localizeAbp('ProcessingWithThreeDot'),
            loadingRecords: localizeAbp('LoadingWithThreeDot'),
            sLengthMenu: '_MENU_',
            // lengthMenu: localizeAbp("PagerShowMenuEntries"),
            emptyTable: localizeAbp('NoDataAvailableInDatatable'),
            searchPlaceholder: localizeAbp('Search') + '...',
            paginate: {
              next: '<i class="ti ti-chevron-right ti-sm"></i>',
              previous: '<i class="ti ti-chevron-left ti-sm"></i>',
              first: localizeAbp('PagerFirst'),
              last: localizeAbp('PagerLast')
              // previous: localizeAbp("PagerPrevious"),
              // next: localizeAbp("PagerNext")
            }
          },
          // Button for offcanvas
          buttons: [
            // refresh button
            {
              text: `<i class="ti ti-reload ti-xs"></i> <span class="d-none d-sm-inline-block">${localize('Refresh')}</span>`,
              className: 'btn btn-label-primary waves-effect waves-light me-2 border-none',
              action: function(e, dt, node, config) {
                dt.ajax.reload();
              }
            },
            {
              extend: 'collection',
              className: 'btn btn-label-primary dropdown-toggle me-2 waves-effect waves-light border-none',
              text: `<i class="ti ti-file-export ti-xs me-sm-1"></i> <span class="d-none d-sm-inline-block">${localize('Export')}</span>`,
              buttons: [
                {
                  extend: 'print',
                  text: '<i class="ti ti-printer me-1" ></i>' + localize('Print'),
                  className: 'dropdown-item',
                  exportOptions: {
                    columns: [3, 4, 5, 6, 7],
                    // prevent avatar to be display
                    format: {
                      body: function(inner, coldex, rowdex) {
                        if (inner.length <= 0) return inner;
                        const el = $.parseHTML(inner);
                        let result = '';
                        $.each(el, function(index, item) {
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
                      body: function(inner, coldex, rowdex) {
                        if (inner.length <= 0) return inner;
                        const el = $.parseHTML(inner);
                        let result = '';
                        $.each(el, function(index, item) {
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
              text: '<i class="ti ti-plus ti-xs me-0 me-sm-2"></i><span class="d-none d-sm-inline-block">' + localize('AddNew') + '</span>',
              className: 'add-new btn btn-primary waves-effect waves-light',
              attr: {
                'data-bs-toggle': 'offcanvas',
                'data-bs-target': '#offcanvasAppCashReconciliationList'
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
                  return localize('DetailsOf') + ' ' + data['name'];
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
            // $('.dt-action-buttons').appendTo('#AbpContentToolbar .col:last-child');

            const table = this.api();

            // TODO: Referencing the filter elements configuration bellow to build the filter elements
            /*
            // Bind Category filter
            {
              const select = $(
                `<select class="form-select text-capitalize">
                        <option value="">${localize('Category')}</option>
                    </select>`
              );

              // Append to the category filter
              select.appendTo('.cashreconciliation_category').on('change', function() {
                // reload table
                table.ajax.reload();
              });

              try {
                // Get category list lookup from server
                const categoryService = smartOrdering.categories.category;

                // Call API to get category list
                categoryService.getLookup({
                  abpHandleError: false //DISABLE AUTO ERROR HANDLING
                })
                  // Success
                  .then(function(response) {
                    // sort category list by name
                    const categoryList = response.items.sort(function(a, b) {
                      return a.name.localeCompare(b.name);
                    });
                    for (const category of categoryList) {
                      select.append('<option value="' + category.id + '">' + category.name + '</option>');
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

            // Bind Status filter
            {
              const select = $(
                `<select class="form-select text-capitalize">
                        <option value="">${localize('Status')}</option>
                    </select>`
              )
                .appendTo('.cashreconciliation_status')
                .on('change', function() {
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
            }

            // Bind Currency filter
            {
              const select = $(
                `<select class="form-select text-capitalize">
                        <option value="">${localize('Currency')}</option>
                    </select>`
              )
                .appendTo('.cashreconciliation_currency')
                .on('change', function() {
                  // reload table
                  table.ajax.reload();
                });

              // sort currency object by title
              const currencyKeys = Object.keys(currencyObj).sort(function(a, b) {
                return currencyObj[a].title.localeCompare(currencyObj[b].title);
              });
              for (const key in currencyKeys) {
                if (currencyObj.hasOwnProperty(key)) {
                  select.append('<option value="' + key + '">' + currencyObj[key].title + '</option>');
                }
              }
            }
            */

            // Add label to the header
            $('.head-label').html('<h4 class="card-title">' + localize('CashReconciliation') + '</h4>');
          }
        });

        // Set up datatable CSS
        this.setupDataTableCSS();

        // Show and hide ABP loading spinner during table requests
        $datatables.on('preXhr.dt', function() {
          abp.ui.setBusy();
        });

        $datatables.on('xhr.dt', function() {
          abp.ui.clearBusy();
        });
      }
    },

    /**
     * Sets up the global variables.
     */
    setupGlobalVariables: function() {
      
      // Global variables
      window.localizeAbp = function(key) {
        return abp.localization.getResource('AbpUi')(key);
      }
      window.localize = abp.localization.getResource('BackOffice');       // BackOffice localization (this module)

      // TODO: Add pre-defined objects here, usually for enums
      /**
      // Define status object
      window.statusObj = {
        1: { title: localize('Active'), class: 'bg-label-success' },
        0: { title: localize('Inactive'), class: 'bg-label-danger' }
      };

      // Define currency object
      window.currencyObj = {
        0: { title: localize('NTD'), class: 'bg-label-success' },
        1: { title: localize('USD'), class: 'bg-label-primary' }
      };
      */

      // Define no image
      window.noImage64 = '/images/misc/no-image-64.png';
      window.noImage128 = '/images/misc/no-image-128.png';

      // Define cashreconciliation service
      window.cashreconciliationService = smartOrdering.CashReconciliations.cashreconciliation;

      // Define function formatDate
      window.formatDate = function(date) {
        return luxon.DateTime.fromISO(date, { zone: 'utc' })
          .setZone('Asia/Taipei')
          .toLocaleString(luxon.DateTime.DATETIME_SHORT);
      };
      
      // DataTable initialization here (already handled in initializePlugins)
    },

    setupDataTable: function() {

      // DataTable initialization here (already handled in initializePlugins)
    },

    /**
     * Sets up custom DataTable CSS.
     */
    setupDataTableCSS: function() {
      $('.dt-action-buttons').addClass('pt-0');
      $('.dataTables_filter').addClass('me-3 mb-sm-6 mb-0 ps-0');
      $('.dataTables_length').addClass('m-0 pt-2 me-3');
      setTimeout(() => {
        $('.dataTables_filter .form-control')
          .removeClass('form-control-sm')
          .addClass('ms-0')
          .removeClass('form-select-sm')
          .addClass('ms-0');
      }, 300);
    },

    /**
     * Handles click event on the edit button.
     * @param {Event} event The event object.
     */
    handleEditClick: function(event) {
      const data = this.dataTableCashReconciliation.row($(event.target).parents('tr')).data();
      const offcanvas = document.getElementById('offcanvasAppCashReconciliationList');
      const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);

      // Show offcanvas if it's not already shown
      if (!offcanvasBS) {
        new bootstrap.Offcanvas(offcanvas).show();
      } else {
        offcanvasBS.show();
      }

      // Fill the form with cashreconciliation data
      this.populateForm(data);
    },

    /**
     * Handles click event on the delete button.
     * @param {Event} event The event object.
     */
    handleDeleteClick: function(event) {
      const data = this.dataTableCashReconciliation.row($(event.target).parents('tr')).data();
      const cashreconciliationService = smartOrdering.CashReconciliations.cashreconciliation;

      abp.message.confirm(`${localize('DeleteConfirmation')} ${localize('CashReconciliation')} ${data.name}?`)
        .then(function(confirmed) {
          if (confirmed) {
            // Call API to delete cashreconciliation
            cashreconciliationService.delete(data.id, { abpHandleError: false })
              .then(function(response) {
                abp.notify.success(`${localize('CashReconciliation')} ${data.name} ${localize('DeletedSuccess')}`);
                const dt = $('.datatables-cashreconciliation-list').DataTable();
                dt.ajax.reload();
              })
              .catch(function(error) {
                abp.notify.error(`${localize('Error')}: ${error.message}`);
              });
          }
        });
    },

    /**
     * Populates the form with data for editing a cashreconciliation.
     * @param {Object} data The cashreconciliation data.
     */
    populateForm: function(data) {
      const form = document.getElementById('appCashReconciliationListForm');
      form.elements.id.value = data.id;
      form.elements.concurrencyStamp.value = data.concurrencyStamp;
      
      // TODO: BEGIN FIX Populate form fields here
      
            form.elements.cashreconciliationLocation.value = data.location;
            
            form.elements.cashreconciliationBalanceStart.value = data.balancestart;
            
            form.elements.cashreconciliationBalanceEnd.value = data.balanceend;
            
            form.elements.cashreconciliationStatus.value = data.status;
            
      // TODO: END FIX

      // TODO: BEGIN REF use this code to populate the other entity select
      /*
      // Set category
      const cashreconciliationCategory = document.getElementById('cashreconciliation-Category');
      cashreconciliationCategory.value = data.categoryId;
      if (cashreconciliationCategory.getAttribute('data-selected-value') === null) {
        cashreconciliationCategory.setAttribute('data-selected-value', data.categoryId);
      } else {
        cashreconciliationCategory.value = data.categoryId;
      }
      */
      // TODO: BEGIN REF
    },

    /**
     * Handles the closing of the offcanvas form.
     */
    handleOffcanvasClose: function() {
      this.resetForm();      
      console.log('Offcanvas closed.');
    },

    /**
     * Initializes form validation.
     */
    setupFormValidation: function() {
      const appCashReconciliationListForm = document.getElementById('appCashReconciliationListForm');
      window.fv = FormValidation.formValidation(appCashReconciliationListForm, {
        fields: {
            // TODO: BEGIN FIX 
            // Add form fields to validate here
            
                        cashreconciliationLocation: {
                          validators: {
                            notEmpty: {
                              
                                    message: l('PleaseEnterEntityField', l('CashReconciliation'), l('Location'))
                                    
                            }
                          }
                        },
                        
                        cashreconciliationBalanceStart: {
                          validators: {
                            notEmpty: {
                              
                                    message: l('PleaseEnterEntityField', l('CashReconciliation'), l('BalanceStart'))
                                    
                            }
                          }
                        },
                        
                        cashreconciliationBalanceEnd: {
                          validators: {
                            notEmpty: {
                              
                                    message: l('PleaseEnterEntityField', l('CashReconciliation'), l('BalanceEnd'))
                                    
                            }
                          }
                        },
                        
                        cashreconciliationStatus: {
                          validators: {
                            notEmpty: {
                              
                                    message: l('PleaseEnterEntityField', l('CashReconciliation'), l('Status'))
                                    
                            }
                          }
                        },
                        
            // TODO: Add other fields to validate here
        },
        plugins: {
          trigger: new FormValidation.plugins.Trigger(),
          bootstrap5: new FormValidation.plugins.Bootstrap5({
            eleValidClass: 'is-valid',
            rowSelector: (field, ele) => '.mb-6'
          }),
          submitButton: new FormValidation.plugins.SubmitButton(),
          autoFocus: new FormValidation.plugins.AutoFocus()
        }
      });

      fv.on('core.form.valid', this.handleFormSubmit.bind(this));
    },

    /**
     * Resets the form validation.
     */
    resetFormValidation: function() {
      if(fv) {fv.resetForm();}
    },
    
    // form reset
    /**
     * Resets the form.
     */
    resetForm: function() {
      const form = document.getElementById('appCashReconciliationListForm');
      form.reset();
      this.resetFormValidation();
      form.elements.id.value = '';
      form.elements.concurrencyStamp.value = '';
           
      // TODO: BEGIN FIX                           
      
            form.elements.cashreconciliationCashReconciliation.value = '';
            
            form.elements.cashreconciliationCashReconciliation.value = '';
            
            form.elements.cashreconciliationCashReconciliation.value = '';
            
            form.elements.cashreconciliationCashReconciliation.value = '';
            
      // TODO: END FIX
      
      // TODO: Sample for reset other field elements
      /*
      $('#cashreconciliation-current-image').attr('src', '/images/misc/no-image-128.png');
      $('.cashreconciliation-current-image').addClass('d-none');
      
      // Reset category select
      const cashreconciliationCategory = document.getElementById('cashreconciliation-Category');
      cashreconciliationCategory.removeAttribute('data-selected-value');
      */
      
      console.log('Form reset.');
    },

    /**
     * Handles form submission for creating or updating a cashreconciliation.
     */
    handleFormSubmit: function() {
      
      const $this = this;
      
      // Handle callback error

      const formData = new FormData(document.getElementById('appCashReconciliationListForm'));
      const id = formData.get('id');
      const cashreconciliationService = smartOrdering.CashReconciliations.cashreconciliation;

      if (id) {
        
        // create update api with form data input
        const updateCashReconciliation = function (id, input, ajaxParams) {
          return abp.ajax($.extend(true, {
            url: abp.appPath + 'api/app/cashreconciliation/' + id,
            type: 'PUT',
            data: input,
            contentType: false, // Let the browser set the appropriate content type for FormData
            processData: false, // Prevent jQuery from trying to process the FormData
          }, $.extend(true, {}, ajaxParams)));
        }
        
        // Define new form data
        const input = new FormData();
        input.append('concurrencyStamp', formData.get('concurrencyStamp'));
        
        // TODO: BEGIN FIX
        
        // TODO: END FIX
        
        // Update existing cashreconciliation
        updateCashReconciliation(id, input, {
          abpHandleError: false //DISABLE AUTO ERROR HANDLING
        })
          .then(function() {
            abp.notify.success(localize('CashReconciliation') + ' ' + localize('UpdatedSuccess'));
            const offcanvas = document.getElementById('offcanvasAppCashReconciliationList');
            const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
            offcanvasBS.hide();
            // Reload datatable
            $this.dataTableCashReconciliation.ajax.reload();
          })
          .catch(function(error) {
            if(error.code){
              abp.notify.error(localize('Error') + ': ' + localize(error.code));
            }
            else {
              abp.notify.error(localize('Error') + ': ' + error.message);
            }

            // Handle callback error
            $this.handleFormErrorValidation(error);
          });
      } else {
        // Create new cashreconciliation
        // create api with form data
        const createCashReconciliation =  function (input, ajaxParams) {
          return abp.ajax($.extend(true, {
            url: abp.appPath + 'api/app/cashreconciliation',
            type: 'POST',
            data: input,
            contentType: false, // Let the browser set the appropriate content type for FormData
            processData: false, // Prevent jQuery from trying to process the FormData
          }, $.extend(true, {}, ajaxParams)));
        }

        // create form data
        const input = new FormData();
        
        // TODO: BEGIN FIX
        
        // TODO: END FIX

        // Do create
        createCashReconciliation(input, {
          abpHandleError: false //DISABLE AUTO ERROR HANDLING
        })
          .then(function(response) {
            
              // Show success alert abp.notify.success
              abp.notify.success(localize('CashReconciliation') + ' ' + formData.get('cashreconciliationName') + ' ' + localize('CreatedSuccess'));

              // Close offcanvas
              const offcanvas = document.getElementById('offcanvasAppCashReconciliationList');
              const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
              offcanvasBS.hide();

              // Reload datatable
              $this.dataTableCashReconciliation.ajax.reload();

              // Reset form
              this.resetForm();
          })
          .catch(function(error) {
            if(error.code){
              abp.notify.error(localize('Error') + ': ' + localize(error.code));
            }
            else {
              abp.notify.error(localize('Error') + ': ' + error.message);
            }
            
            // Handle callback error
            $this.handleFormErrorValidation(error);  
            
          });
      }
    },

    /**
     * Handles the shown event of the offcanvas form.
     */
    handleOffcanvasShown: function() {
      const form = document.getElementById('appCashReconciliationListForm');
      const submitButton = form.querySelector('button[type="submit"]');
      const header = document.getElementById('offcanvasAppCashReconciliationListLabel');
      const fv = FormValidation.formValidation(form);
      fv.resetForm();

      // Change the form text if the form is for editing
      if (form.elements.id.value) {
        header.textContent = localize('Edit') + ' ' + localize('CashReconciliation');
        submitButton.textContent = localize('Update');
      } else {
        header.textContent = localize('AddNew') + ' ' + localize('CashReconciliation');
        submitButton.textContent = localize('Save');
      }

      /* TODO: Sample code : Add more form validation here if needed
      // Bind all select elements
      // Category select
      // const cashreconciliationCategory = document.getElementById('cashreconciliation-Category');
      // this.bindCategorySelect(cashreconciliationCategory, undefined);

      // ...
      
       */
    },

    // TODO: if form has image upload
    // /**
    //  * Handles the change event of the cashreconciliation image input.
    //  * @param {Event} event The event object.
    //  */
    // handleCashReconciliationImageChange: function(event) {
    //   const input = event.target;
    //   const form = input.form;
    //   const reader = new FileReader();
    //   reader.onload = function(e) {
    //     const currentImage = form.querySelector('.cashreconciliation-current-image');
    //     currentImage.src = e.target.result;
    //     currentImage.removeClass('d-none');
    //   };
    //   reader.readAsDataURL(this.files[0]);
    // },

    // TODO: sample code for bind select element from api
    // /**
    //  * Binds the category select element.
    //  * @param {HTMLElement} select The select element.
    //  * @param selectedValue
    //  */
    // bindCategorySelect: function(select, selectedValue) {
    // 
    //   // Clear all options except the first one
    //   select.options.length = 1;
    // 
    //   // Try get data-select-value from select element if selectedValue is not provided
    //   if (!selectedValue) {
    //     selectedValue = select.getAttribute('data-selected-value');
    //   }
    // 
    //   const categoryService = smartOrdering.categories.category;
    //   categoryService.getLookup({
    //     abpHandleError: false //DISABLE AUTO ERROR HANDLING
    //   })
    //     .then(function(response) {
    //       // sort category list by name
    //       const categoryList = response.items.sort(function(a, b) {
    //         return a.name.localeCompare(b.name);
    //       });
    //       for (const category of categoryList) {
    // 
    //         // Create an option element
    //         const option = document.createElement('option');
    //         option.value = category.id;
    //         option.textContent = category.name;
    //         if (selectedValue && selectedValue === category.id) {
    //           option.selected = true;
    //         }
    // 
    //         // Append the option to the select element
    //         select.appendChild(option);
    //       }
    //     })
    //     .catch(function(error) {
    //       console.error('Error:', error);
    //       // Show error alert abp.notify.error
    //       abp.notify.error(localize('Error') + ': ' + error.message);
    //     });
    // },

    /**
     * Hides the offcanvas form.
     */
    hideOffCanvas: function() {
      const offcanvas = document.getElementById('offcanvasAppCashReconciliationList');
      const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
      offcanvasBS.hide();
    },
    
    // Add more functions here as needed
    handleFormErrorValidation: function(error) {
      if (error.data) {
        // loop though error data properties
        for (const field in error.data) {
          const message = error.data[field] + ' ' + localize(error.code);
          const fieldName = 'cashreconciliation' + field;
          // Add new field to form validation if not exist
          if (!fv.fields[fieldName]) {
            // add new field to form validation
            fv.addField(fieldName, {
              validators: {
                blank: {
                  message: message
                }
              }
            });
          }

          // Add new validator to the field if not exist
          if (!fv.fields[fieldName].validators.blank) {
            fv.fields[fieldName].validators.blank = {
              message: message
            };
          } else {
            fv
              // Update the message option
              .updateValidatorOption(
                fieldName, 'blank', 'message', message
              );
          }

          // Set the field as invalid
          fv.updateFieldStatus(fieldName, 'Invalid', 'blank');
        }
      }
    }
  };

  // Initialize the page module
  PageModule.init();
})();