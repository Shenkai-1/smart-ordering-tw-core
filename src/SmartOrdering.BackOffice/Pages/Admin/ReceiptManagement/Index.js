/**
 * @file SmartOrdering.BackOffice/Pages/Tables/Tables/Index.js
 * @summary Tables Tables Index Page
 * @version 0.0.1
 * @author Le Xuan Manh - lxmanh@gmail.com
 * @description This file contains the JavaScript code for the Tables Tables Index Page.
 */

'use strict';

// Main function to handle the page
(function ($) {

    //TODO: Hide AbpContentToolbar
    $('#AbpContentToolbar').hide();

    // 1. Define variables
    // Get localization resource  
    const localize = function (key) {
        return abp.localization.getResource('AbpUi')(key);
    };
    const lso = abp.localization.getResource('SmartOrdering');  // SmartOrdering localization (from shared resource)
    const l = abp.localization.getResource('BackOffice');       // BackOffice localization (this module)

    // Get table services
    const receiptService = smartOrdering.receipts.receipt,
        locationObj = {
            0: { title: l('Kitchen'), class: 'bg-label-success' },
            1: { title: l('Kiosk'), class: 'bg-label-danger' },
            2: { title: l('Mobile'), class: 'bg-label-info' }
        };

    // Variable declaration for table list table
    const $datatables = $('.datatables-receipt-list');

    // 2. Initialize datatable
    if ($datatables.length) {
        const dataTableTable = $datatables.DataTable({
            order: [2, 'asc'], //set any columns order asc/desc
            processing: true,
            serverSide: true,
            paging: true,
            //ajax: abp.libs.datatables.createAjax(
            //    receiptService.getList
            //),
            ajax: function (data, callback, settings) {
                // create new ajax with filters
                // get current sorting values
                const sortColumn = data.order[0].column;
                const statusFilter = $('.receipt_status select').val();
                //ERROR: getList cannot return data by applying a filter 
                receiptService.getList({
                    skipCount: data.start,
                    maxResultCount: data.length,
                    sorting: data.columns[sortColumn].data + ' ' + data.order[0].dir,
                    filter: data.search.value,
                    status: statusFilter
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
                // Loop through the fields to render the table columns
                { data: 'name' },
                { data: 'location' },



                // TODO: Add other columns here : [ManhCLI.Models.EntityField]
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

                        // check if field.type is enum


                        // check if field.isUpload


                        // check if field.isBoolean


                        // check if field.isDateTime


                        // TODO: Add data manipulation here
                        return data ? data : ''; // or any other data manipulation
                    }
                },
                {
                    targets: 3,
                    responsivePriority: 4,
                    title: l('Location'),
                    data: 'location',
                    orderable: true,
                    searchable: true,
                    render: function (data) {

                        // check if field.type is enum


                        // check if field.isUpload


                        // check if field.isBoolean


                        const $location = data;
                        return (
                            '<span class="badge ' + locationObj[$location].class + '" text-capitalized>' + locationObj[$location].title + '</span>'
                        );



                    }
                },

                {
                    // next index by adding fields length
                    targets: 4,
                    responsivePriority: 7,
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
                    targets: 5,
                    responsivePriority: 8,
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
                '<"row"<"col-sm-12 col-md-6 d-flex align-items-center justify-content-center justify-content-md-start"<"dataTables_filter receipt_status">><"col-sm-12 col-md-6 d-flex justify-content-center justify-content-md-end mt-n6 mt-md-0"f>' +
                '' + //Status filter // TODO: Uncomment this line if you want to show status filter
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
                processing: 'loading',// localize("ProcessingWithThreeDot")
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
                    text: `<i class="ti ti-file-export ti-xs me-sm-1"></i> <span class="d-none d-sm-inline-block">${localize('Export')}</span>`,
                    buttons: [
                        {
                            extend: 'print',
                            text: '<i class="ti ti-printer me-1" ></i>' + localize('Print'),
                            className: 'dropdown-item',
                            exportOptions: {
                                columns: [2, 3, 4, 5, 6],
                                // prevent avatar to be display
                                format: {
                                    body: function (inner, coldex, rowdex) {
                                        if (inner.length <= 0) return inner;
                                        const el = $.parseHTML(inner);
                                        let result = '';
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
                                columns: [2, 3, 4, 5, 6],
                                // prevent avatar to be display
                                format: {
                                    body: function (inner, coldex, rowdex) {
                                        if (inner.length <= 0) return inner;
                                        const el = $.parseHTML(inner);
                                        let result = '';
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
                        'data-bs-target': '#offcanvasAppReceiptList'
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
                //$('.dt-action-buttons').appendTo('#AbpContentToolbar .col:last-child');

                const table = this.api();
                let statusColumnIndex = -1;

                // Loop through the table headers to find the "Status" column index
                table.columns().header().each(function (header, index) {
                    if ($(header).text().trim() === l('Location')) {
                        statusColumnIndex = index;  // Store the index of the "Status" column
                    }
                });

                if (statusColumnIndex !== -1) {
                    table.columns(statusColumnIndex)
                        .every(function () {
                            const column = this;
                            const select = $(
                                `<select class="form-select text-capitalize">
                        <option value="">${l('Location')}</option>
                       </select>`
                            )
                                .appendTo('.receipt_status')
                                .on('change', function () {
                                    // var val = $.fn.dataTable.util.escapeRegex($(this).val());
                                    // column.search(val ? '^' + val + '$' : '', true, false).draw();

                                    // reload table
                                    table.ajax.reload();
                                });

                            // sort status object by title
                            const locationKeys = Object.keys(locationObj).sort(function (a, b) {
                                return locationObj[a].title.localeCompare(locationObj[b].title);
                            });
                            for (const key in locationKeys) {
                                if (locationObj.hasOwnProperty(key)) {
                                    select.append('<option value="' + key + '">' + locationObj[key].title + '</option>');
                                }
                            }
                        });
                }
            }
        });

        // 3. Patch datatable css
        $('.dt-action-buttons').addClass('pt-0');
        $('.dataTables_filter').addClass('me-3 mb-sm-6 mb-0 ps-0');
        $('div.head-label').html('<h5 class="card-title mb-0">' + l('Receipt') + '</h5>');

        // 4. Handle edit action button click
        $datatables.on('click', '.edit', function () {
            const data = dataTableTable.row($(this).parents('tr')).data();
            console.log("data ", data);
            // Open offcanvas
            const offcanvas = document.getElementById('offcanvasAppReceiptList');
            const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);

            // offcanvasBS may be null if offcanvas is not initialized
            if (!offcanvasBS) {
                new bootstrap.Offcanvas(offcanvas).show();
            } else {
                offcanvasBS.show();
            }

            // Fill form with data
            const form = document.getElementById('appReceiptListForm');
            form.elements.id.value = data.id;
            form.elements.concurrencyStamp.value = data.concurrencyStamp;

            // Loop through the fields to fill the form fields
            form.elements.receiptName.value = data.name;

            form.elements.receiptLocation.value = data.location;



            // Change form submit button text
            const submitButton = form.querySelector('button[type="submit"]');
            submitButton.textContent = l('Update');

            // Change offcanvas title
            const offcanvasTitle = document.getElementById('offcanvasAppReceiptListLabel');
            offcanvasTitle.textContent = l('Edit') + l('Table') + ' ' + data.name;

        });

        // 5. Handle delete action button click
        $datatables.on('click', '.delete', function () {
            const data = dataTableTable.row($(this).parents('tr')).data();

            // Show confirm dialog using abp.message.confirm
            abp.message.confirm(
                l('DeleteConfirmation') + ' ' + l('Table') + ' ' + data.name + '?')
                .then(function (confirmed) {
                    if (confirmed) {

                        // Call API to delete data using abp.services
                        receiptService.delete(data.id, {
                            abpHandleError: false //DISABLE AUTO ERROR HANDLING
                        })
                            // Success
                            .then(function (response) {
                                // Show success alert abp.notify.success
                                abp.notify.success(l('Table') + ' ' + data.name + ' ' + l('DeletedSuccess'));

                                // Reload datatable
                                const dt = $('.datatables-receipt-list').DataTable();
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
            // dataTableTable.search(this.value).draw();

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
    const offcanvasAppReceiptList = document.getElementById('offcanvasAppReceiptList');
    // Handle offcanvas close event
    offcanvasAppReceiptList.addEventListener('hidden.bs.offcanvas', function () {
        // Reset form
        const form = document.getElementById('appReceiptListForm');
        form.reset();
        // Reset form validation
        const fv = FormValidation.formValidation(form);
        fv.resetForm();
        // Change form submit button text
        const submitButton = form.querySelector('button[type="submit"]');
        submitButton.textContent = l('Save');

        // Loop through the fields to reset the form fields

        // Reset Code
        form.elements.id.value = '';
        form.elements.receiptName.value = '';
        form.elements.receiptLocation.value = '';

        // TODO: Add other reset logic here

        // reset offcanvas title
        const offcanvasTitle = document.getElementById('offcanvasAppReceiptListLabel');
        offcanvasTitle.textContent = l('AddNew') + l('Receipt');
    });

    // })(jQuery);
    //
    //
    // // For form validation
    // (function($) {

    const appReceiptListForm = document.getElementById('appReceiptListForm');

    // 9. Add New brand Form Validation
    const fv = FormValidation.formValidation(appReceiptListForm, {
        fields: {
            // Loop through the fields to validate

            receiptName: {
                validators: {
                    notEmpty: {

                        message: l('PleaseEnterEntityField', l('Receipt'), l('Name'))

                    }
                }
            },

            receiptLocation: {
                validators: {
                    notEmpty: {

                        message: l('PleaseEnterEntityField', l('Receipt'), l('Location'))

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

        // use table services to send data to back-end
        // Get form data
        const formData = new FormData(appReceiptListForm);
        // console.log('Form data:', formData); // => enable this line to see form data in console for debugging.

        // TODO: add more fields here if needed

        // Get table services
        const receiptService = smartOrdering.receipts.receipt;

        // Check if create or update
        const id = formData.get('id');
        if (id) {
            const updateReceipt = function (id, input, ajaxParams) {
                return abp.ajax($.extend(true, {
                    url: abp.appPath + 'api/app/receipt/' + id,
                    type: 'PUT',
                    data: JSON.stringify(formDataObj),
                    contentType: 'application/json', // Let the browser set the appropriate content type for FormData
                    processData: false,
                }, $.extend(true, {}, ajaxParams)));
            }
            const input = new FormData();


            input.append('name', formData.get('receiptName'));
            input.append('location', formData.get('receiptLocation'));

            input.append('concurrencyStamp', formData.get('concurrencyStamp'));

            //TODO:Convert Formdata to Json
            const formDataObj = {};
            input.forEach((value, key) => {
                formDataObj[key] = value;
            });

            updateReceipt(id, formDataObj,
                {
                    abpHandleError: false //DISABLE AUTO ERROR HANDLING
                })
                // Success
                .then(function (response) {

                    // Show success alert abp.notify.success
                    abp.notify.success(l('Receipt') + ' ' + formData.get('receiptName') + ' ' + l('UpdatedSuccess'));

                    // Close offcanvas
                    const offcanvas = document.getElementById('offcanvasAppReceiptList');
                    const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
                    offcanvasBS.hide();

                    // Reload datatable
                    const dt = $('.datatables-receipt-list').DataTable();
                    dt.ajax.reload();

                    // Reset form
                    appReceiptListForm.reset();

                    // Reset form validation
                    fv.resetForm();
                })
                // Error
                .catch(function (error) {
                    console.error('Error:', error);
                    // Show error alert abp.notify.error
                    abp.notify.error(l('Error') + ': ' + error.message);
                });

        }
        else {
            const createReceipt = function (id, input, ajaxParams) {
                return abp.ajax($.extend(true, {
                    url: abp.appPath + 'api/app/receipt',
                    type: 'POST',
                    data: JSON.stringify(formDataObj),
                    contentType: 'application/json', // Let the browser set the appropriate content type for FormData
                    processData: false,
                }, $.extend(true, {}, ajaxParams)));
            }
            const input = new FormData();


            input.append('name', formData.get('receiptName'));
            input.append('location', formData.get('receiptLocation'));


            //TODO:Convert Formdata to Json
            const formDataObj = {};
            input.forEach((value, key) => {
                formDataObj[key] = value;
            });
             // Do create
            createReceipt(id, formDataObj,
                {
                    abpHandleError: false //DISABLE AUTO ERROR HANDLING
                })
                // Success
                .then(function (response) {

                    // Show success alert abp.notify.success
                    abp.notify.success(l('Receipt') + ' ' + formData.get('receiptName') + ' ' + l('CreateSuccess'));

                    // Close offcanvas
                    const offcanvas = document.getElementById('offcanvasAppReceiptList');
                    const offcanvasBS = bootstrap.Offcanvas.getInstance(offcanvas);
                    offcanvasBS.hide();

                    // Reload datatable
                    const dt = $('.datatables-receipt-list').DataTable();
                    dt.ajax.reload();

                    // Reset form
                    appReceiptListForm.reset();

                    // Reset form validation
                    fv.resetForm();
                })
                // Error
                .catch(function (error) {
                    console.error('Error:', error);
                    // Show error alert abp.notify.error
                    abp.notify.error(l('Error') + ': ' + error.message);
                });
        }
    });

})(jQuery);