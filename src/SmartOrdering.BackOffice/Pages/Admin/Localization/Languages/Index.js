/**
 *  THIS IS JS FILE FOR INDEX PAGE OF ENTITY
 *  This file is used to provide the scripts for the Index page of the Language component.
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
      const $datatables = $('.datatables-language-list');

      // Handle click on the edit button
      $datatables.on('click', '.edit', this.handleEditClick.bind(this));

      // Handle click on the delete button
      $datatables.on('click', '.delete', this.handleDeleteClick.bind(this));

      // Handle search input
      $datatables.on('keyup', 'input[type="search"]', function() {
        // dataTableLanguage.search(this.value).draw();
      });

      // Handle offcanvas events
      const offcanvasAppLanguageList = document.getElementById('offcanvasAppLanguageList');
      offcanvasAppLanguageList.addEventListener('hidden.bs.offcanvas', this.handleOffcanvasClose.bind(this));
      offcanvasAppLanguageList.addEventListener('shown.bs.offcanvas', this.handleOffcanvasShown.bind(this));

      // Handle form submit
      // TODO: Handle form submit here

    },

    /**
     * Initializes plugins and sets up table.
     */
    initializePlugins: function() {
      const $datatables = $('.datatables-language-list');

      // Initialize datatable
      if ($datatables.length) {
        this.dataTableLanguage = $datatables.DataTable({
          order: [2, 'asc'], //set any columns order asc/desc
          processing: true,
          serverSide: true,
          paging: true,
          ajax: function(data, callback, settings) {
            // Get form data
            const input = {};
            input.filter = data.search.value;

            // TODO: Add other filters here if needed
            // input.categoryId = $('.language_category select').val();
            // input.status = $('.language_status select').val();
            // input.currency = $('.language_currency select').val();
            // TODO: End of filters


            input.maxResultCount = data.length;
            input.skipCount = data.start;
            input.sorting = data.columns[data.order[0].column].data + ' ' + data.order[0].dir;

            // Call API to get language list
            languageService.getList(input, {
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
            { data: 'name' },
            { data: 'displayName' },
            { data: 'cultureName' },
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
              title: localize('Name'),
              data: 'name',
              orderable: true,
              searchable: true,
              render: function(data) {
                return data ? data : ''; // or any other data manipulation
              }
            },
            {
              targets: 3,
              responsivePriority: 3,
              title: localize('DisplayName'),
              data: 'displayName',
              orderable: true,
              searchable: true,
              render: function(data) {
                return data ? data : ''; // or any other data manipulation
              }
            },


            {
              targets: 4,
              responsivePriority: 4,
              title: localize('Culture'),
              data: 'cultureName',
              orderable: true,
              searchable: true,
              render: function(data) {
                return data ? data : ''; // or any other data manipulation
              }
            },

            // creationTime
            {
              // next index by adding fields length
              targets: 5,
              responsivePriority: 5,
              title: localize('CreationTime'),
              data: 'creationTime',
              render: function(data) {
                // to localize date time (Taiwan timezone)
                return formatDate(data);
              }
            },
            // lastModificationTime
            {
              targets: 6,
              responsivePriority: 6,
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
            // '<"dataTables_filter language_category">' +  // Category filter
            // '<"dataTables_filter language_status">' +  // Status filter
            // '<"dataTables_filter language_currency">' +  // Currency filter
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
              text: `<i class="ti ti-reload ti-xs"></i> <span class="d-none d-sm-inline-block">${localizeAbp('Refresh')}</span>`,
              className: 'btn btn-label-primary waves-effect waves-light me-2 border-none',
              action: function(e, dt, node, config) {
                dt.ajax.reload();
              }
            },
            {
              text: '<i class="ti ti-plus ti-xs me-0 me-sm-2"></i><span class="d-none d-sm-inline-block">' + localize('AddNew') + '</span>',
              className: 'add-new btn btn-primary waves-effect waves-light',
              attr: {
                'data-bs-toggle': 'offcanvas',
                'data-bs-target': '#offcanvasAppLanguageList'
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

            // const table = this.api();

            // Add label to the header
            
            const lacalizationTextLink = '<a href="/Admin/Localization/LocalizationTexts" class="text-decoration-none border-start ms-3 ps-3">' + localize('LocalizationText') + '</a>';
            
            $('.head-label').html('<h4 class="card-title">' + localize('Language') + ' ' + lacalizationTextLink + '</h4>');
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
      };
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

      // Define language service
      window.languageService = smartOrdering.localization.language;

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
      const data = this.dataTableLanguage.row($(event.target).parents('tr')).data();
      const offcanvas = document.getElementById('offcanvasAppLanguageList');
      const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);

      // Show offcanvas if it's not already shown
      if (!offcanvasBS) {
        new bootstrap.Offcanvas(offcanvas).show();
      } else {
        offcanvasBS.show();
      }

      // Fill the form with language data
      this.populateForm(data);
    },

    /**
     * Handles click event on the delete button.
     * @param {Event} event The event object.
     */
    handleDeleteClick: function(event) {
      const data = this.dataTableLanguage.row($(event.target).parents('tr')).data();
      const languageService = smartOrdering.Languages.language;

      abp.message.confirm(`${localize('DeleteConfirmation')} ${localize('Language')} ${data.name}?`)
        .then(function(confirmed) {
          if (confirmed) {
            // Call API to delete language
            languageService.delete(data.id, { abpHandleError: false })
              .then(function(response) {
                abp.notify.success(`${localize('Language')} ${data.name} ${localize('DeletedSuccess')}`);
                const dt = $('.datatables-language-list').DataTable();
                dt.ajax.reload();
              })
              .catch(function(error) {
                abp.notify.error(`${localize('Error')}: ${error.message}`);
              });
          }
        });
    },

    /**
     * Populates the form with data for editing a language.
     * @param {Object} data The language data.
     */
    populateForm: function(data) {
      const form = document.getElementById('appLanguageListForm');
      form.elements.id.value = data.id;
      form.elements.concurrencyStamp.value = data.concurrencyStamp;
      form.elements.languageName.value = data.name;
      form.elements.languageDisplayName.value = data.displayName;
      form.elements.languageCultureName.value = data.cultureName;
      
      // set readonly for Name and CultureName
      // find the input element by name and set readonly
      const inputName = form.querySelector('input[name="languageName"]');
      const inputCultureName = form.querySelector('input[name="languageCultureName"]');
      
      // set readonly
      inputName.readOnly = true;
      inputName.classList.add('bg-light');
      inputCultureName.readOnly = true;
      inputCultureName.classList.add('bg-light');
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
      const appLanguageListForm = document.getElementById('appLanguageListForm');
      window.fv = FormValidation.formValidation(appLanguageListForm, {
        fields: {
          // TODO: BEGIN FIX 
          // Add form fields to validate here

          languageName: {
            validators: {
              notEmpty: {

                message: localize('PleaseEnterEntityField', localize('Language'), localize('Name'))

              }
            }
          },

          languageDisplayName: {
            validators: {
              notEmpty: {

                message: localize('PleaseEnterEntityField', localize('Language'), localize('DisplayName'))

              }
            }
          },

          languageCultureName: {
            validators: {
              notEmpty: {

                message: localize('PleaseEnterEntityField', localize('Language'), localize('CultureName'))

              }
            }
          }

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
      if (fv) {
        fv.resetForm();
      }
    },

    // form reset
    /**
     * Resets the form.
     */
    resetForm: function() {
      const form = document.getElementById('appLanguageListForm');
      form.reset();
      this.resetFormValidation();
      form.elements.id.value = '';
      form.elements.concurrencyStamp.value = '';
      form.elements.languageName.value = '';
      form.elements.languageDisplayName.value = '';
      form.elements.languageCultureName.value = '';

      // set readonly for Name and CultureName
      // find the input element by name and set readonly
      const inputName = form.querySelector('input[name="languageName"]');
      const inputCultureName = form.querySelector('input[name="languageCultureName"]');

      // set readonly
      inputName.readOnly = false;
      inputName.classList.remove('bg-light');
      inputCultureName.readOnly = false;
      inputCultureName.classList.remove('bg-light');
    },

    /**
     * Handles form submission for creating or updating a language.
     */
    handleFormSubmit: function() {

      const $this = this;

      // Handle callback error

      const formData = new FormData(document.getElementById('appLanguageListForm'));
      const id = formData.get('id');
      const languageService = smartOrdering.localization.language;

      if (id) {

        // Define new form data
        // const input = new FormData();
        // input.append('concurrencyStamp', formData.get('concurrencyStamp'));
        // input.append('name', formData.get('languageName'));
        // input.append('displayName', formData.get('languageDisplayName'));
        // input.append('cultureName', formData.get('languageCultureName'));
        
        const input = {
          concurrencyStamp: formData.get('concurrencyStamp'),
          name: formData.get('languageName'),
          displayName: formData.get('languageDisplayName'),
          cultureName: formData.get('languageCultureName')
        }; 
        
        // Update existing language
        languageService.update(id, input, {
          abpHandleError: false //DISABLE AUTO ERROR HANDLING
        })
          .then(function() {
            abp.notify.success(localize('Language') + ' ' + localize('UpdatedSuccess'));
            const offcanvas = document.getElementById('offcanvasAppLanguageList');
            const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
            offcanvasBS.hide();
            // Reload datatable
            $this.dataTableLanguage.ajax.reload();
          })
          .catch(function(error) {
            if (error.code) {
              abp.notify.error(localize('Error') + ': ' + localize(error.code));
            } else {
              abp.notify.error(localize('Error') + ': ' + error.message);
            }

            // Handle callback error
            $this.handleFormErrorValidation(error);
          });
      } else {
        // Create new language
        
        const input = {
          name: formData.get('languageName'),
          displayName: formData.get('languageDisplayName'),
          cultureName: formData.get('languageCultureName')
        };

        // Do create
        languageService.create(input, {
          abpHandleError: false //DISABLE AUTO ERROR HANDLING
        })
          .then(function(response) {

            // Show success alert abp.notify.success
            abp.notify.success(localize('Language') + ' ' + formData.get('languageName') + ' ' + localize('CreatedSuccess'));

            // Close offcanvas
            const offcanvas = document.getElementById('offcanvasAppLanguageList');
            const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
            offcanvasBS.hide();

            // Reload datatable
            $this.dataTableLanguage.ajax.reload();

            // Reset form
            this.resetForm();
          })
          .catch(function(error) {
            if (error.code) {
              abp.notify.error(localize('Error') + ': ' + localize(error.code));
            } else {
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
      const form = document.getElementById('appLanguageListForm');
      const submitButton = form.querySelector('button[type="submit"]');
      const header = document.getElementById('offcanvasAppLanguageListLabel');
      const fv = FormValidation.formValidation(form);
      fv.resetForm();

      // Change the form text if the form is for editing
      if (form.elements.id.value) {
        header.textContent = localize('Edit') + ' ' + localize('Language');
        submitButton.textContent = localize('Update');
      } else {
        header.textContent = localize('AddNew') + ' ' + localize('Language');
        submitButton.textContent = localize('Save');
      }
      
    },
    
    /**
     * Hides the offcanvas form.
     */
    hideOffCanvas: function() {
      const offcanvas = document.getElementById('offcanvasAppLanguageList');
      const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
      offcanvasBS.hide();
    },

    // Add more functions here as needed
    handleFormErrorValidation: function(error) {
      if (error.data) {
        // loop though error data properties
        for (const field in error.data) {
          const message = error.data[field] + ' ' + localize(error.code);
          const fieldName = 'language' + field;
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