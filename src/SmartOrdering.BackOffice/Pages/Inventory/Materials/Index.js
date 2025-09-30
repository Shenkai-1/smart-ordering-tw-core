/**
 * @file SmartOrdering.BackOffice/Pages/Materials/Materials/Index.js
 * @summary Materials Materials Index Page
 * @version 0.0.1
 * @author Le Xuan Manh - lxmanh@gmail.com
 * @description This file contains the JavaScript code for the Materials Materials Index Page.
 */

'use strict';

// Main function to handle the page
(function ($) {

    // Hide AbpToolbar
    $('#AbpContentToolbar').hide();

    // 1. Define variables
    // Get localization resource  
    const localize = function (key) {
        return abp.localization.getResource('AbpUi')(key);
    };
    const lso = abp.localization.getResource('SmartOrdering');  // SmartOrdering localization (from shared resource)
    const l = abp.localization.getResource('BackOffice');       // BackOffice localization (this module)

    // Get material services
    const materialService = smartOrdering.materials.material;

    // Variable declaration for material list table
    const $datatables = $('.datatables-material-list'),
        statusObj = {
            0: {
                title: l('Inactive'), class: 'label-danger'
            },
            1: {
                title: l('Active'), class: 'label-success'
            }
        },
        uncountableObj = {
            "false": {
                title: l('No'), class: 'danger'
            },
            "true": {
                title: l('Yes'), class: 'success'
            }
        }
        ;

    // 2. Initialize datatable
    if ($datatables.length) {
        const dataTableMaterial = $datatables.DataTable({
            order: [2, 'asc'], //set any columns order asc/desc
            processing: true,
            serverSide: true,
            paging: true,
            // ajax: abp.libs.datatables.createAjax(
            //   materialService.getList
            // ),
            ajax: function (data, callback, settings) {
                // create new ajax with filters
                // get current sorting values
                const sortColumn = data.order[0].column;
                const statusFilter = $('.material_status select').val();
                const isUncountableFilter = $('.material_is_uncountable select').val();
                materialService.getList({
                    skipCount: data.start,
                    maxResultCount: data.length,
                    sorting: data.columns[sortColumn].data + ' ' + data.order[0].dir,
                    filter: data.search.value,
                    status: statusFilter,
                    isUncountable: isUncountableFilter
                    // TODO: Add other filters here
                }).then(function (response) {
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
                { data: 'id' },
                { data: 'name' },
                { data: 'quantity' },
                { data: 'isUncountable' },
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
                    render: function (data, type, full, meta) {
                        return '';
                    }
                },
                {
                    // For Checkboxes
                    targets: 1,
                    orderable: false,
                    searchable: false,
                    responsivePriority: 4,
                    render: function () {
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
                    title: l('Name'),
                    data: 'name',
                    orderable: true,
                    searchable: true,
                    render: function (data) {
                        return data ? data : ''; // or any other data manipulation
                    }
                },

                {
                    targets: 3,
                    responsivePriority: 3,
                    title: l('Quantity'),
                    data: 'quantity',
                    align: 'right',
                    className: 'text-end pe-6',
                    orderable: true,
                    searchable: true,
                    render: function (data, type, row, meta) {
                        
                        // check if row is uncountable
                        if (row.isUncountable) {
                            return '--';
                        }

                        // return data with thousand separator
                        return data ? data.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') : '';
                    }
                },

                {
                    targets: 4,
                    responsivePriority: 4,
                    title: l('IsUncountable'),
                    data: 'isUncountable',
                    align: 'center',
                    className: 'text-center',
                    orderable: true,
                    searchable: true,
                    render: function (data) {
                        // return switch badge
                        // return `<span class="badge bg-${uncountableObj[data].class}">${data ? l('Yes') : l('No')}</span>`;

                        if (data === 'true' || '1' === data || true === data) {
                            return `<span class="badge badge-center rounded-pill bg-label-primary"><i class="ti ti-check"></i></span>`;
                        }

                        return '';
                    }
                },
                {
                    targets: 5,
                    responsivePriority: 5,
                    title: l('Status'),
                    data: 'status',
                    orderable: true,
                    searchable: true,
                    render: function (data) {
                        const $status = data;
                        return (
                            '<span class="badge bg-' + statusObj[$status].class + '" text-capitalized>' + statusObj[$status].title + '</span>'
                        );
                    }
                },

                {
                    // next index by adding fields length
                    targets: 6,
                    responsivePriority: 9,
                    title: l('CreationTime'),
                    data: 'creationTime',
                    render: function (data) {
                        // to localize date time (Taiwan timezone)
                        return luxon.DateTime.fromISO(data, { zone: 'utc' })
                            .setZone('Asia/Taipei')
                            .toLocaleString(luxon.DateTime.DATETIME_SHORT);
                    }
                },
                // lastModificationTime
                {
                    targets: 7,
                    responsivePriority: 10,
                    title: l('LastModificationTime'),
                    data: 'lastModificationTime',
                    render: function (data) {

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
                    render: function (data, type, full, meta) {
                        return (
                            '<div class="d-flex align-items-sm-center justify-content-sm-center">' +
                            '<button class="btn btn-icon btn-text-secondary rounded-pill waves-effect waves-light" data-bs-toggle="modal" >' +
                            '<i class="add ti ti-hexagon-plus-2"></i>' + // Icon cho modal
                            '</button>' +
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
            dom: '<"card-header flex-column flex-md-row"<"head-label"><"dt-action-buttons text-end pt-6 pt-md-0"B>>' +
                '<"row"<"col-sm-12 col-md-6 d-flex align-items-center justify-content-center justify-content-md-start"' +
                '<"dataTables_filter material_status">' +  // Status filter
                '<"dataTables_filter material_is_uncountable">' +  // IsUncountable filter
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
                processing: 'loading', // localize('ProcessingWithThreeDot'),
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
            buttons: [     // refresh button
                {
                    text: `<i class="ti ti-reload ti-xs"></i> <span class="d-none d-sm-inline-block">${localize('Refresh')}</span>`,
                    className: 'btn btn-label-primary waves-effect waves-light me-2 border-none',
                    action: function (e, dt, node, config) {
                        dt.ajax.reload();
                    }
                },
                /*{
                    extend: 'collection',
                    className: 'btn btn-label-primary dropdown-toggle me-2 waves-effect waves-light border-none',
                    text: `<i class="ti ti-file-export ti-xs me-sm-1"></i> <span class="d-none d-sm-inline-block">${l('Export')}</span>`,
                    buttons: [
                        {
                            extend: 'print',
                            text: '<i class="ti ti-printer me-1" ></i>' + localize('Print'),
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
                },*/
                {
                    text: '<i class="ti ti-plus ti-xs me-0 me-sm-2"></i><span class="d-none d-sm-inline-block">' + l('AddNew') + '</span>',
                    className: 'add-new btn btn-primary waves-effect waves-light',
                    attr: {
                        'data-bs-toggle': 'offcanvas',
                        'data-bs-target': '#offcanvasAppMaterialList'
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

                $('.card-header').after('<hr class="my-0">');

                // Move all the buttons of the datatable to the element #AbpContentToolbar second div.col
                // $('.dt-action-buttons').appendTo('#AbpContentToolbar .col:last-child');

                const table = this.api();
                let statusColumnIndex = -1;

                // Loop through the table headers to find the "Status" column index
                table.columns().header().each(function (header, index) {
                    if ($(header).text().trim() === l('Status')) {
                        statusColumnIndex = index;  // Store the index of the "Status" column
                    }
                });

                if (statusColumnIndex !== -1) {
                    table.columns(statusColumnIndex)
                        .every(function () {
                            const column = this;
                            const select = $(
                                `<select class="form-select text-capitalize">
                        <option value="">${l('Status')}</option>
                    </select>`
                            )
                                .appendTo('.material_status')
                                .on('change', function () {
                                    // reload table
                                    table.ajax.reload();
                                });

                            // sort status object by title
                            const statusKeys = Object.keys(statusObj).sort(function (a, b) {
                                return statusObj[a].title.localeCompare(statusObj[b].title);
                            });
                            for (const key in statusKeys) {
                                if (statusObj.hasOwnProperty(key)) {
                                    select.append('<option value="' + key + '">' + statusObj[key].title + '</option>');
                                }
                            }
                        });
                }

                // Add filter by isCountable
                let isUncountableColumnIndex = -1;

                // Loop through the table headers to find the "IsUncountable" column index
                table.columns().header().each(function (header, index) {
                    if ($(header).text().trim() === l('IsUncountable')) {
                        isUncountableColumnIndex = index;  // Store the index of the "IsUncountable" column
                    }
                });

                if (isUncountableColumnIndex !== -1) {
                    table.columns(isUncountableColumnIndex)
                        .every(function () {
                            const column = this;
                            const select = $(
                                `<select class="form-select text-capitalize">
                        <option value="">${l('IsUncountable')}</option>
                    </select>`
                            )
                                .appendTo('.material_is_uncountable')
                                .on('change', function () {
                                    // reload table
                                    table.ajax.reload();
                                });

                            // Bind the isUncountable object to the select
                            for (const key in uncountableObj) {
                                if (uncountableObj.hasOwnProperty(key)) {
                                    select.append('<option value="' + key + '">' + uncountableObj[key].title + '</option>');
                                }
                            }
                        });

                    // End of filter by isCountable
                }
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
        $('div.head-label').html('<h5 class="card-title mb-0">' + l('Material') + '</h5>');

        //Handle Modal Replenish
        $datatables.on('click', '.add', function (event) {
            const data = dataTableMaterial.row($(this).parents('tr')).data();
            // Check if isUncountable is false
            if (!data.isUncountable) {
                // Open modal
                const modal = document.getElementById('modalAppMaterialList');
                const modalBS = bootstrap.Modal.getInstance(modal);

                // modalBS may be null if modal is not initialized
                if (!modalBS) {
                    new bootstrap.Modal(modal).show();
                } else {
                    modalBS.show();
                }

                // Fill form with data
                const form = document.getElementById('appMaterialListReplenish');
                form.elements.materialNameReplenish.value = data.name;
                // form.elements.materialQuantityReplenish.value = data.quantity;
                form.elements.id.value = data.id;
                form.elements.concurrencyStampReplenish.value = data.concurrencyStamp;
                form.elements.materialStatusReplenish.value = data.status;

                // Set switch state
                $('#material-IsUncountable').prop('checked', data.isUncountable);
                // Change form submit button text
                const submitButton = form.querySelector('button[type="submit"]');
                submitButton.textContent = l('Save');
            } else {
                // Prevent modal from opening
                event.preventDefault();
                event.stopPropagation();
                // Display a popup message when isUncountable is true
                const popup = document.createElement('div');
                popup.className = 'alert alert-warning position-fixed top-50 start-50 translate-middle p-4';
                popup.style.zIndex = '1050'; // Ensure it appears above other elements
                popup.style.minWidth = '300px';
                popup.innerHTML = `
                <div class="d-flex align-items-center justify-content-between">
                    <span>${l('Thismaterialisuncountableandcannotbereplenished')}</span>
                    <button type="button" class="btn-close" aria-label="Close"></button>
                </div>
            `;
                document.body.appendChild(popup);
                // Append popup to body and auto-dismiss it after 3 seconds
                setTimeout(() => {
                    if (document.body.contains(popup)) {
                        document.body.removeChild(popup);
                    }
                }, 3000);

                // Allow manual dismissal
                popup.querySelector('.btn-close').addEventListener('click', () => {
                    if (document.body.contains(popup)) {
                        document.body.removeChild(popup);
                    }
                });
            }



            //// Change offcanvas title
            //const offcanvasTitle = document.getElementById('offcanvasAppMaterialListLabel');
            //offcanvasTitle.textContent = l('Edit') + l('Material') + ' ' + data.name;

        });


        // 4. Handle edit action button click
        $datatables.on('click', '.edit', function () {
            const data = dataTableMaterial.row($(this).parents('tr')).data();

            // Open offcanvas
            const offcanvas = document.getElementById('offcanvasAppMaterialList');
            const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);

            // offcanvasBS may be null if offcanvas is not initialized
            if (!offcanvasBS) {
                new bootstrap.Offcanvas(offcanvas).show();
            } else {
                offcanvasBS.show();
            }

            // Fill form with data
            const form = document.getElementById('appMaterialListForm');
            form.elements.id.value = data.id;
            form.elements.concurrencyStamp.value = data.concurrencyStamp;
            form.elements.materialName.value = data.name;
            /* form.elements.materialQuantity.value = data.quantity;*/
            // form.elements.materialIsUncountable.value = data.isUncountable;
            form.elements.materialIsUncountable.value = data.isUncountable ? 'on' : 'off';
            form.elements.materialStatus.value = data.status;
            form.elements.materialDescription.value = data.description;

            // set switch state
            $('#material-IsUncountable').prop('checked', data.isUncountable);


            // Change form submit button text
            const submitButton = form.querySelector('button[type="submit"]');
            submitButton.textContent = l('Update');

            // Change offcanvas title
            const offcanvasTitle = document.getElementById('offcanvasAppMaterialListLabel');
            offcanvasTitle.textContent = l('Edit') + l('Material') + ' ' + data.name;

        });

        // 5. Handle delete action button click
        $datatables.on('click', '.delete', function () {
            const data = dataTableMaterial.row($(this).parents('tr')).data();

            // Show confirm dialog using abp.message.confirm
            abp.message.confirm(
                l('DeleteConfirmation') + ' ' + l('Material') + ' ' + data.name + '?')
                .then(function (confirmed) {
                    if (confirmed) {

                        // Call API to delete data using abp.services
                        materialService.delete(data.id, {
                            abpHandleError: false //DISABLE AUTO ERROR HANDLING
                        })
                            // Success
                            .then(function (response) {
                                // Show success alert abp.notify.success
                                abp.notify.success(l('Material') + ' ' + data.name + ' ' + l('DeletedSuccess'));

                                // Reload datatable
                                const dt = $('.datatables-material-list').DataTable();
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
        });

        // 6. Handle search input with server-side processing
        $datatables.on('keyup', 'input[type="search"]', function () {
            // dataTableMaterial.search(this.value).draw();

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
    const offcanvasAppMaterialList = document.getElementById('offcanvasAppMaterialList');
    // Handle offcanvas close event
    offcanvasAppMaterialList.addEventListener('hidden.bs.offcanvas', function () {
        // Reset form
        const form = document.getElementById('appMaterialListForm');
        form.reset();
        // Reset form validation
        const fv = FormValidation.formValidation(form);
        fv.resetForm();
        // Change form submit button text
        const submitButton = form.querySelector('button[type="submit"]');
        submitButton.textContent = l('Save');
        form.elements.id.value = '';
        form.elements.concurrencyStamp.value = '';
        // Reset Name
        form.elements.materialName.value = '';
        // Reset Quantity
        /* form.elements.materialQuantity.value = '';*/
        // Reset IsUncountable
        form.elements.materialIsUncountable.value = '';
        form.elements.materialStatus.value = '';
        form.elements.materialDescription.value = '';

        // TODO: Add other reset logic here

        // reset offcanvas title
        const offcanvasTitle = document.getElementById('offcanvasAppMaterialListLabel');
        offcanvasTitle.textContent = l('AddNew') + l('Material');
    });

    // 9. Form Validation
    const appMaterialListForm = document.getElementById('appMaterialListForm');

    // 9. Add New brand Form Validation
    const fv = FormValidation.formValidation(appMaterialListForm, {
        fields: {
            // Loop through the fields to validate
            materialName: {
                validators: {
                    notEmpty: {
                        message: l('PleaseEnterEntityField', l('Material'), l('Name'))
                    }
                }
            },
            //materialQuantity: {
            //  validators: {
            //    notEmpty: {
            //      message: l('PleaseEnterEntityField', l('Material'), l('Quantity'))
            //    }
            //  }
            //},
            // materialIsUncountable: {
            //   validators: {
            //     notEmpty: {                                                       
            //       message: l('PleaseEnterEntityField', l('Material'), l('IsUncountable'))
            //
            //     }
            //   }
            // },
            materialStatus: {
                validators: {
                    notEmpty: {
                        message: l('PleaseEnterEntityField', l('Material'), l('Status'))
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
                rowSelector: function (field, ele) {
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
    fv.on('core.form.valid', function () {

        // use material services to send data to back-end
        // Get form data
        const formData = new FormData(appMaterialListForm);
        // console.log('Form data:', formData); // => enable this line to see form data in console for debugging.

        // TODO: add more fields here if needed

        // Check if create or update
        const id = formData.get('id');
        if (id) {

            // Do update
            materialService.update(id, {
                concurrencyStamp: formData.get('concurrencyStamp'),
                name: formData.get('materialName'),
                /*  quantity: formData.get('materialQuantity'),*/
                isUncountable: formData.get('materialIsUncountable') === 'off',
                status: formData.get('materialStatus'),
                description: formData.get('materialDescription')
                // TODO: Add other fields here
            },
                {
                    abpHandleError: false //DISABLE AUTO ERROR HANDLING
                })
                // Success
                .then(function (response) {

                    // Show success alert abp.notify.success
                    abp.notify.success(l('Material') + ' ' + formData.get('materialName') + ' ' + l('UpdatedSuccess'));

                    // Close offcanvas
                    const offcanvas = document.getElementById('offcanvasAppMaterialList');
                    const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
                    offcanvasBS.hide();

                    // Reload datatable
                    const dt = $('.datatables-material-list').DataTable();
                    dt.ajax.reload();

                    // Reset form
                    appMaterialListForm.reset();

                    // Reset form validation
                    fv.resetForm();
                }
                )
                // Error
                .catch(function (error) {
                    console.error('Error:', error);
                    // Show error alert abp.notify.error
                    abp.notify.error(l('Error') + ': ' + error.message);
                }
                );

        } else {

            // Do create
            materialService.create({
                // Loop through the fields to create
                name: formData.get('materialName'),
                /* quantity: formData.get('materialQuantity'),*/
                isUncountable: formData.get('materialIsUncountable') === 'off',
                status: formData.get('materialStatus'),
                description: formData.get('materialDescription')
                // TODO: Add other fields here        
            }, {
                abpHandleError: false //DISABLE AUTO ERROR HANDLING
            })
                // Success
                .then(function (response) {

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
                        abp.notify.success(l('Material') + ' ' + formData.get('materialName') + ' ' + l('CreatedSuccess'));

                        // Close offcanvas
                        const offcanvas = document.getElementById('offcanvasAppMaterialList');
                        const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
                        offcanvasBS.hide();

                        // Reload datatable
                        const dt = $('.datatables-material-list').DataTable();
                        dt.ajax.reload();

                        // Reset form
                        appMaterialListForm.reset();

                        // Reset form validation
                        fv.resetForm();
                    }
                })
                // Error
                .catch(function (error) {
                    console.error('Error:', error);
                    // Show error alert abp.notify.error
                    abp.notify.error(l('Error') + ': ' + error.message);
                });
        }
    });
    // Handle Modal Popup close button event
    const modalAppMaterialList = document.getElementById('modalAppMaterialList');

    // Handle modal close event
    modalAppMaterialList.addEventListener('hidden.bs.modal', function () {
        // Reset the form
        const form = document.getElementById('appMaterialListReplenish');
        if (form) {
            form.reset();

            // Reset form validation
            const fv = FormValidation.formValidation(form);
            if (fv) {
                fv.resetForm();
            }

            // Change form submit button text
            // const submitButton = form.querySelector('button[type="submit"]');
            // if (submitButton) {
            //     submitButton.textContent = l('Save');
            // }

            // Reset hidden input fields
            form.elements.id.value = '';
            form.elements.concurrencyStampReplenish.value = '';
            form.elements.materialStatusReplenish.value = '';
            form.elements.materialNameReplenish.value = '';
            // form.elements.materialQuantityReplenish.value = data.quantity;

            // TODO: Add other reset logic here
        }

        // Reset modal title
        const modalTitle = document.getElementById('modalAppMaterialListLabel');
        if (modalTitle) {
            modalTitle.textContent = l('AddNew') + l('Material');
        }
    });





    // 11. Modal Popu Validation
    const appMaterialListReplenish = document.getElementById('appMaterialListReplenish');

    // 11. Add New brand Form Validation
    const fv2 = FormValidation.formValidation(appMaterialListReplenish, {
        fields: {
            // Loop through the fields to validate
            materialQuantityReplenish: {
                validators: {
                    notEmpty: {
                        message: l('PleaseEnterEntityField', l('Material'), l('QuantityReplenish'))
                    }
                }
            },
            // TODO: Add other fields to validate here
        },
        plugins: {
            trigger: new FormValidation.plugins.Trigger(),
            bootstrap5: new FormValidation.plugins.Bootstrap5({
                // Use this for enabling/changing valid/invalid class
                eleValidClass: 'is-valid',
                rowSelector: function (field, ele) {
                    // field is the field name & ele is the field element
                    return '.mb-3';
                }
            }),
            submitButton: new FormValidation.plugins.SubmitButton(),
            // Submit the form when all fields are valid
            // defaultSubmit: new FormValidation.plugins.DefaultSubmit(),
            autoFocus: new FormValidation.plugins.AutoFocus()
        }
    });
    // 10. Form submit handler
    fv2.on('core.form.valid', function () {

        // Use material services to send data to back-end
        // Get form data
        const formData = new FormData(appMaterialListReplenish);

        // Check if create or update
        const id = formData.get('id');
        if (id) {
            // Create update API with form data input
            const updateProduct = function (id, input, ajaxParams) {
                return abp.ajax($.extend(true, {
                    url: abp.appPath + 'api/app/material/' + id + '/replenish',
                    type: 'POST',
                    data: JSON.stringify(input), // Convert input to JSON string
                    contentType: 'application/json', // Set Content-Type to JSON
                    processData: false // Prevent jQuery from processing the input
                }, $.extend(true, {}, ajaxParams)));
            };
            // Prepare input data as a plain object
            const input = {
                quantity: formData.get('materialQuantityReplenish'),
                concurrencyStamp: formData.get('concurrencyStampReplenish')
            };

            // Do update
            updateProduct(id, input, {
                abpHandleError: false // DISABLE AUTO ERROR HANDLING
            })
                // Success
                .then(function (response) {

                    // Show success alert abp.notify.success
                    abp.notify.success(l('Material') + ' ' + formData.get('materialNameReplenish') + ' ' + l('UpdatedSuccess'));

                    // Close modal
                    const modal = document.getElementById('modalAppMaterialList');
                    const modalBS = bootstrap.Modal.getInstance(modal);
                    if (modalBS) {
                        modalBS.hide();
                    }

                    // Reload datatable
                    const dt = $('.datatables-material-list').DataTable();
                    dt.ajax.reload();

                    // Reset form
                    appMaterialListReplenish.reset();

                    // Reset form validation
                    fv2.resetForm();
                })
                // Error
                .catch(function (error) {
                    console.error('Error:', error);
                    // Show error alert abp.notify.error
                    abp.notify.error(l('Error') + ': ' + error.message);
                });

        } else {
            // Handle create logic here (if needed)
            abp.notify.error(l('Error') + ': ' + l('IDNotProvided'));
        }
    });
    
    // Handle add-replenish-button click
    const addReplenishButton = document.getElementById('add-replenish-button');
    if (addReplenishButton) {
        addReplenishButton.addEventListener('click', function () {
            // submit form
            const form = document.getElementById('appMaterialListReplenish');
            // form.submit();
            fv2.validate().then(function (status) {
                if (status === 'Valid') {
                    fv2.disableSubmitButtons(true);
                    // Submit the form
                    form.submit();
                }
            });
        });
    }


})(jQuery);