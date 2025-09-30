/**
 *  THIS IS JS FILE FOR INDEX PAGE OF ENTITY
 *  This file is used to provide the scripts for the Index page of the LocalizationText component.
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
      const $datatables = $('.datatables-localizationtext-list');

      // Handle click on the edit button
      $datatables.on('click', '.edit', this.handleEditClick.bind(this));

      // Handle click on the delete button
      $datatables.on('click', '.delete', this.handleDeleteClick.bind(this));

      // Handle search input
      $datatables.on('keyup', 'input[type="search"]', function() {
        // dataTableLocalizationText.search(this.value).draw();
      });

      // Handle offcanvas events
      const offcanvasAppLocalizationTextList = document.getElementById('offcanvasAppLocalizationTextList');
      offcanvasAppLocalizationTextList.addEventListener('hidden.bs.offcanvas', this.handleOffcanvasClose.bind(this));
      offcanvasAppLocalizationTextList.addEventListener('shown.bs.offcanvas', this.handleOffcanvasShown.bind(this));

      // Handle form submit
      // TODO: Handle form submit here
    },

    /**
     * Initializes plugins and sets up table.
     */
    initializePlugins: function() {
      const $datatables = $('.datatables-localizationtext-list');

      // Initialize datatable
      if ($datatables.length) {
        this.dataTableLocalizationText = $datatables.DataTable({
          order: [3, 'asc'], //set any columns order asc/desc
          processing: true,
          serverSide: true,
          paging: true,
          ajax: function(data, callback, settings) {
            // Get form data
            const input = {};
            input.filter = data.search.value;

            // TODO: Add other filters here if needed
            input.languageId = $('.localizationtext_language select').val();
            // TODO: End of filters


            input.maxResultCount = data.length;
            input.skipCount = data.start;
            input.sorting = data.columns[data.order[0].column].data + ' ' + data.order[0].dir;

            // Call API to get localizationtext list
            localizationTextService.getList(input, {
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
            { data: 'language' },
            { data: 'key' },
            { data: 'value' },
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
              title: localize('Language'),
              data: 'language',
              orderable: true,
              searchable: true,
              render: function(data) {
                return data ? data.name : ''; // or any other data manipulation
              }
            },
            {
              targets: 3,
              responsivePriority: 3,
              title: localize('Key'),
              data: 'key',
              orderable: true,
              searchable: true,
              render: function(data) {
                return data ? data : ''; // or any other data manipulation
              }
            },

            {
              targets: 4,
              responsivePriority: 4,
              title: localize('Value'),
              data: 'value',
              orderable: true,
              searchable: true,
              render: function(data) {
                return data ? data : ''; // or any other data manipulation
              }
            },

            // TODO: End of columns review and fix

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

            '<"dataTables_filter localizationtext_language">' +  // Languages filter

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
            // Import button
            {
              text: '<i class="ti ti-import ti-xs"></i><span class="d-none d-sm-inline-block">' + localize('Import') + '</span>',
              className: 'btn btn-label-success waves-effect waves-light me-2 border-none',
              attr: {
                'data-bs-toggle': 'offcanvas',
                'data-bs-target': '#offcanvasAppLocalizationTextImport'
              }
            },
            {
              text: '<i class="ti ti-plus ti-xs me-0 me-sm-2"></i><span class="d-none d-sm-inline-block">' + localize('AddNew') + '</span>',
              className: 'add-new btn btn-primary waves-effect waves-light',
              attr: {
                'data-bs-toggle': 'offcanvas',
                'data-bs-target': '#offcanvasAppLocalizationTextList'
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

            // Bind Language filter
            {
              const select = $(
                `<select class="form-select text-capitalize">
                        <option value="">${localize('Language')}</option>
                    </select>`
              );

              // Append to the language filter
              select.appendTo('.localizationtext_language').on('change', function() {
                // reload table
                table.ajax.reload();
              });

              try {
                // Get language list lookup from server
                const languageService = smartOrdering.localization.language;

                // Call API to get language list
                languageService.getLookup({
                  abpHandleError: false //DISABLE AUTO ERROR HANDLING
                })
                  // Success
                  .then(function(response) {
                    // sort language list by name
                    const languageList = response.items.sort(function(a, b) {
                      return a.name.localeCompare(b.name);
                    });
                    for (const language of languageList) {
                      select.append('<option value="' + language.id + '">' + language.name + '</option>');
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

            const languageLink = '<a href="/Admin/Localization/Languages" class="text-primary border-end me-3 pe-3">' + localize('Language') + '</a>';

            $('.head-label').html('<h4 class="card-title">' + languageLink + ' ' + localize('LocalizationText') + '</h4>');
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

      // Define localizationtext service
      window.localizationTextService = smartOrdering.localization.localizationText;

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
      const data = this.dataTableLocalizationText.row($(event.target).parents('tr')).data();
      const offcanvas = document.getElementById('offcanvasAppLocalizationTextList');
      const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);

      // Show offcanvas if it's not already shown
      if (!offcanvasBS) {
        new bootstrap.Offcanvas(offcanvas).show();
      } else {
        offcanvasBS.show();
      }

      abp.ui.setBusy('#offcanvasAppLocalizationTextList');

      // Fill the form with localizationtext data
      this.populateForm(data);
    },

    /**
     * Handles click event on the delete button.
     * @param {Event} event The event object.
     */
    handleDeleteClick: function(event) {
      const data = this.dataTableLocalizationText.row($(event.target).parents('tr')).data();

      abp.message.confirm(`${localize('DeleteConfirmation')} ${localize('LocalizationText')} ${data.name}?`)
        .then(function(confirmed) {
          if (confirmed) {
            // Call API to delete localizationtext
            localizationTextService.delete(data.id, { abpHandleError: false })
              .then(function(response) {
                abp.notify.success(`${localize('LocalizationText')} ${data.name} ${localize('DeletedSuccess')}`);
                const dt = $('.datatables-localizationtext-list').DataTable();
                dt.ajax.reload();
              })
              .catch(function(error) {
                abp.notify.error(`${localize('Error')}: ${error.message}`);
              });
          }
        });
    },

    /**
     * Populates the form with data for editing a localizationtext.
     * @param {Object} data The localizationtext data.
     */
    populateForm: function(data) {
      const form = document.getElementById('appLocalizationTextListForm');
      form.elements.id.value = data.id;
      form.elements.concurrencyStamp.value = data.concurrencyStamp;
      form.elements.localizationtextKey.value = data.key;

      // find localization text element
      const localizationKeyElement = form.querySelector('input[name="localizationtextKey"]');
      localizationKeyElement.readOnly = true;
      localizationKeyElement.classList.add('bg-light');

      smartOrdering.localization.localizationText.getByKey(data.key, {
        abpHandleError: false //DISABLE AUTO ERROR HANDLING
      })
        .then(function(items) {
          for (const item of items) {
            // form.elements[`localizationtextLanguage-${item.languageId}`].value = item.language;
            // form.elements[`localizationtextLanguageId-${item.languageId}`].value = data.languageId;
            form.elements[`localizationtextValue-${item.languageId}`].value = item.value;
          }

          abp.ui.clearBusy('#offcanvasAppLocalizationTextList');

        })
        .catch(function(error) {
          console.error('Error:', error);
          // Show error alert abp.notify.error
          abp.notify.error(localize('Error') + ': ' + error.message);
          abp.ui.clearBusy('#offcanvasAppLocalizationTextList');
        });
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

      // main canvas form
      const appLocalizationTextListForm = document.getElementById('appLocalizationTextListForm');
      window.fv = FormValidation.formValidation(appLocalizationTextListForm, {
        fields: {
          // TODO: BEGIN FIX 
          // Add form fields to validate here

          // localizationtextLanguage: {
          //   validators: {
          //     notEmpty: {
          //
          //       message: localize('PleaseEnterEntityField', localize('LocalizationText'), localize('Language'))
          //
          //     }
          //   }
          // },
          //
          // localizationtextLanguageId: {
          //   validators: {
          //     notEmpty: {
          //
          //       message: localize('PleaseEnterEntityField', localize('LocalizationText'), localize('LanguageId'))
          //
          //     }
          //   }
          // },
          //
          // localizationtextKey: {
          //   validators: {
          //     notEmpty: {
          //
          //       message: localize('PleaseEnterEntityField', localize('LocalizationText'), localize('Key'))
          //
          //     }
          //   }
          // },
          //
          // localizationtextValue: {
          //   validators: {
          //     notEmpty: {
          //
          //       message: localize('PleaseEnterEntityField', localize('LocalizationText'), localize('Value'))
          //
          //     }
          //   }
          // }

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


      // import form
      const appLocalizationTextImportForm = document.getElementById('appLocalizationTextImportForm');
      window.fvImport = FormValidation.formValidation(appLocalizationTextImportForm, {
        fields: {
          file: {
            validators: {
              notEmpty: {
                message: localize('PleaseSelectFile')
              },
              file: {
                extension: 'json',
                type: 'application/json',
                message: localize('TheFileIsNotValid')
              },
              callback: {
                message: localize('TheFileIsNotValid'),
                callback: function(input) {
                  const file = input.files[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = function(e) {
                      try {
                        JSON.parse(e.target.result);
                      } catch (error) {
                        return false;
                      }
                    };
                    reader.readAsText(file);
                  }
                  return true;
                }
              }
            }
          }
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

      fvImport.on('core.form.valid', this.handleImportSubmit.bind(this));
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
      const form = document.getElementById('appLocalizationTextListForm');
      form.reset();
      this.resetFormValidation();
      form.elements.id.value = '';
      form.elements.concurrencyStamp.value = '';
      form.elements.localizationtextKey.value = '';

      const localizationKeyElement = form.querySelector('input[name="localizationtextKey"]');
      localizationKeyElement.readOnly = false;
      localizationKeyElement.classList.remove('bg-light');

      // clear all localization text value
      const localizationTextValueElements = form.querySelectorAll('input[name^="localizationtextValue-"]');
      for (const element of localizationTextValueElements) {
        element.value = '';
      }
    },

    /**
     * Handles form submission for creating or updating a localizationtext.
     */
    handleFormSubmit: function() {

      const $this = this;

      // Handle callback error

      const formData = new FormData(document.getElementById('appLocalizationTextListForm'));
      const id = formData.get('id');
      const localizationTextService = smartOrdering.localization.localizationText;

      if (id) {

        const input = {
          key: formData.get('localizationtextKey'),
          values: []
        };

        // find all localization text value
        const localizationTextValueElements = document.getElementById('appLocalizationTextListForm')
          .querySelectorAll('input[name^="localizationtextValue-"]');
        for (const element of localizationTextValueElements) {
          // const languageId = element.name.split('-')[1];
          const languageId = element.getAttribute('data-language-id');
          const value = element.value;
          input.values.push({
            languageId: languageId,
            value: value
          });
        }

        // Update existing localizationtext
        localizationTextService.updateMultiple(input, {
          abpHandleError: false //DISABLE AUTO ERROR HANDLING
        })
          .then(function() {
            abp.notify.success(localize('LocalizationText') + ' ' + localize('UpdatedSuccess'));
            const offcanvas = document.getElementById('offcanvasAppLocalizationTextList');
            const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
            offcanvasBS.hide();
            // Reload datatable
            $this.dataTableLocalizationText.ajax.reload();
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
        // Create new localizationtext

        const input = {
          key: formData.get('localizationtextKey'),
          values: []
        };

        // find all localization text value
        const localizationTextValueElements = document.getElementById('appLocalizationTextListForm')
          .querySelectorAll('input[name^="localizationtextValue-"]');
        for (const element of localizationTextValueElements) {
          // const languageId = element.name.split('-')[1];
          const languageId = element.getAttribute('data-language-id');
          const value = element.value;
          input.values.push({
            languageId: languageId,
            value: value
          });
        }

        // Do create
        localizationTextService.createMultiple(input, {
          abpHandleError: false //DISABLE AUTO ERROR HANDLING
        })
          .then(function(response) {

            // Show success alert abp.notify.success
            abp.notify.success(localize('LocalizationText') + ' ' + formData.get('localizationtextName') + ' ' + localize('CreatedSuccess'));

            // Close offcanvas
            const offcanvas = document.getElementById('offcanvasAppLocalizationTextList');
            const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
            offcanvasBS.hide();

            // Reload datatable
            $this.dataTableLocalizationText.ajax.reload();

            // Reset form
            $this.resetForm();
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
      const form = document.getElementById('appLocalizationTextListForm');
      const submitButton = form.querySelector('button[type="submit"]');
      const header = document.getElementById('offcanvasAppLocalizationTextListLabel');
      const fv = FormValidation.formValidation(form);
      fv.resetForm();

      // Change the form text if the form is for editing
      if (form.elements.id.value) {
        header.textContent = localize('Edit') + ' ' + localize('LocalizationText');
        submitButton.textContent = localize('Update');
      } else {
        header.textContent = localize('AddNew') + ' ' + localize('LocalizationText');
        submitButton.textContent = localize('Save');
      }

      /* TODO: Sample code : Add more form validation here if needed
      // Bind all select elements
      // Category select
      // const localizationtextCategory = document.getElementById('localizationtext-Category');
      // this.bindCategorySelect(localizationtextCategory, undefined);

      // ...
      
       */
    },

    // TODO: if form has image upload
    // /**
    //  * Handles the change event of the localizationtext image input.
    //  * @param {Event} event The event object.
    //  */
    // handleLocalizationTextImageChange: function(event) {
    //   const input = event.target;
    //   const form = input.form;
    //   const reader = new FileReader();
    //   reader.onload = function(e) {
    //     const currentImage = form.querySelector('.localizationtext-current-image');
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
      const offcanvas = document.getElementById('offcanvasAppLocalizationTextList');
      const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
      offcanvasBS.hide();
    },

    // Add more functions here as needed
    handleFormErrorValidation: function(error) {
      if (error.data) {
        // loop though error data properties
        for (const field in error.data) {
          const message = error.data[field] + ' ' + localize(error.code);
          const fieldName = 'localizationtext' + field;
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
    },

    handleImportSubmit: function() {

      const $this = this;

      console.log('Import form submitted.');
      
      // get form data
      const formData = new FormData(document.getElementById('appLocalizationTextImportForm'));
      const file = formData.get('File');
      
      // check if file is empty
      if(!file || file.size === 0) {
        abp.notify.error(localize('PleaseSelectFile'));
        return;
      }
      
      const override = formData.get('Overwrite') === 'on';
      
      // call API to import localization text
      // smartOrdering.localization.localizationText.importJson = function(file, overwrite, ajaxParams) {
      //   return abp.ajax($.extend(true, {
      //     url: abp.appPath + 'api/app/localization-text/import-json' + abp.utils.buildQueryString([{ name: 'overwrite', value: overwrite }]) + '',
      //     type: 'POST',
      //     dataType: null
      //   }, ajaxParams));
      // };
        
      const importJsonFile = function(file, overwrite, ajaxParams) {
        return abp.ajax($.extend(true, {
          url: abp.appPath + 'api/app/localization-text/import-json' + abp.utils.buildQueryString([{ name: 'overwrite', value: overwrite }]) + '',
          type: 'POST',
          data: file,
          contentType: false, // Let the browser set the appropriate content type for FormData
          processData: false // Prevent jQuery from trying to process the FormData
        }, $.extend(true, {}, ajaxParams)));
      };

      // Create FormData
      const input = new FormData();
      input.append('file', file);
      
      // Call API to import localization text
      importJsonFile(input, override ?? false, {
        abpHandleError: false //DISABLE AUTO ERROR HANDLING
      })
        .then(function(response) {
          abp.notify.success(localize('LocalizationText') + ' ' + localize('ImportedSuccess'));
          const dt = $('.datatables-localizationtext-list').DataTable();
          dt.ajax.reload();
          
          // Close offcanvas
          const offcanvas = document.getElementById('offcanvasAppLocalizationTextImport');
          
          // reset form
          offcanvas.querySelector('form').reset();
                    
          const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
          offcanvasBS.hide();
        })
        .catch(function(error) {
          console.error('Error:', error);
          // Show error alert abp.notify.error
          abp.notify.error(localize('Error') + ': ' + error.message);
        });

    }


  };

  // Initialize the page module
  PageModule.init();
})();