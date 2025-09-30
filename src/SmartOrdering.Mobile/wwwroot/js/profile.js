class ProfilePage {
    constructor(lazyProfileModalId, profileModalId, callback) {
        this.callback = callback;
        this.lazyProfileModal = document.getElementById(lazyProfileModalId);
        this.profileElement = document.getElementById(profileModalId);
        this.profileModal = null;
        
        this.memberId = null;
        
        // Localization
        window.localize = function(key) {
            return abp.localization.getResource('AbpUi')(key);
        };
        window.l = abp.localization.getResource('SmartOrdering');
        
        this.initialize();
        this.bindEvents();
    }
    
    initialize() {

        if (this.profileElement) {
            // show the profile modal
            this.profileModal = new bootstrap.Modal(this.profileElement);
            
            if (this.profileModal) {
                this.profileModal.show();
            }
            
            // bind member profile to the modal
            this.loadMemberInfo();
            this.loadWalletInfo();
            this.loadVirtualAwards();
            this.loadPromotions();
            this.loadLuckyDraw();
            
        }
    }

    bindEvents() {
        
        if(!this.profileElement || !this.profileModal || !this.lazyProfileModal) {
            return;
        }

        // handle when profile modal is hidden, destroy the modal
        this.profileElement.addEventListener('hidden.bs.modal', function () {
       
            $(this.lazyProfileModal).html('');
        });

        // add event listener to profile modal elements
        // find logout button
        const logoutButton = document.getElementById('profile-logout-button');

        // add event listener to logout button
        logoutButton.addEventListener('click', function () {
            // logout the user
            // abp.auth.logout();

            const tableId = app.tableId || 0;

            abp.message.confirm(
                'Are you sure you want to logout?',
                function (isConfirmed) {
                    if (isConfirmed) {
                        abp.ui.setBusy();

                        // redirect to logout page
                        location.href = '/Logout/?tableId=' + tableId;
                        
                        // abp.ajax({
                        //     url: '/Logout/?tableId=' + tableId,
                        //     method: 'POST',
                        //     headers: {
                        //         'RequestVerificationToken': abp.security.antiForgery.getToken()
                        //     }
                        // }).then(function () {
                        //     location.href = '/Logout/?tableId=' + tableId;
                        // })
                        //     .catch(function (error) {
                        //         location.href = '/Logout/?tableId=' + tableId;
                        //     })
                        //     .always(function () {
                        //         abp.ui.clearBusy();
                        //     });
                    }
                }
            );
        });
        
    }

    loadMemberInfo() {
        const $this = this;
        app.api.profile.getMemberInfo()
            .then((member) => {
                if (member) {

                    $this.memberId = member.id;
                    
                    // create new elements to display member info
                    const memberInfo = document.createElement('div');
                    memberInfo.classList.add('member-info');
                    
                    // if member has no avatar, use default avatar with icon user
                    let avatar = '<i class="fas fa-user"></i>';
                    if (member.imageUrl) {
                        avatar = `<img src="${member.imageUrl}" alt="${member.name}" />`;
                    }
                    
                    memberInfo.innerHTML = `
                        <div class="member-info__avatar">
                            ${avatar}
                        </div>
                        <div class="member-info__details">
                            <h5><span class="border-end pe-3 me-3">${member.code}</span><span>${member.name}</span></h5>
                        </div>
                    `;

                    // find the profile modal body <div class="user-info"></div>
                    const userInfo = this.profileElement.querySelector('.user-info');
                    if (userInfo) {
                        userInfo.appendChild(memberInfo);
                    }

                }
            });
    }
    
    // load wallet info
    loadWalletInfo() {
        const $this = this;
        app.api.profile.getWalletBalance()
            .then((wallet) => {
                if (wallet) {
                    // create new elements to display wallet info
                    const walletInfo = document.createElement('div');                    walletInfo.classList.add('wallet-info');
                    
                    walletInfo.innerHTML = `
                        <small class="card-text text-uppercase text-muted small">E-Wallet</small>
                        <ul class="list-unstyled mt-3 mb-0 py-1">
                          <li class="d-flex align-items-center mb-2">
                              <i class="ti ti-wallet ti-lg"></i><span class="fw-medium mx-2">Balance:</span>
                              <span>${wallet.balance} PTS</span>
                          </li>
                          
                        </ul>
                        <!-- top up button -->
<!--                        <div class="">-->
<!--                            <button id="profile-topup-button" class="btn btn-primary btn-sm w-100">Top Up Now</button>    -->
<!--                            <button id="profile-transaction-history-button" class="btn btn-outline-primary btn-sm  w-100">Transaction History</button>-->
<!--                            <button id="profile-spending-history-button" class="btn btn-outline-primary btn-sm  w-100">Spending History</button>-->
<!--                        </div>-->
                    `;

                    // find the profile modal body <div class="e-wallet"></div>
                    const ewallet = this.profileElement.querySelector('.e-wallet');
                    if (ewallet) {
                        ewallet.appendChild(walletInfo);
                    }


                    const ewalletActions = document.createElement('div');
                    ewalletActions.classList.add('ewallet-actions');
                    ewalletActions.innerHTML = `
                        <!-- top up button -->
                        <div class="mt-2">
                            <button id="profile-topup-button" class="shadow btn btn-outline-secondary border-light py-3 text-black-75 text-uppercase w-100 mb-1">Top Up Now</button>    
                            <button id="profile-transaction-history-button" class="shadow btn btn-outline-secondary border-light py-3 text-black-75 text-uppercase w-100 mb-1">Transaction History</button>
                            <button id="profile-spending-history-button" class="shadow btn btn-outline-secondary border-light py-3 text-black-75 text-uppercase w-100 mb-1">Spending History</button>
                        </div>
                    `;
                    
                    const ewalletActionElement = this.profileElement.querySelector('.wallet-actions');
                    if( ewalletActionElement) {
                        ewalletActionElement.appendChild(ewalletActions);
                    }
                    
                    // add event listener to top up button
                    const topupButton = document.getElementById('profile-topup-button');
                    topupButton.addEventListener('click', function () {
                        
                        // show uunder construction message
                        // abp.message.info('Under construction');
                        
                        // Show top up modal with form get top up amount and image to show qr code
                        // Render new top up modal
                        const topUpModal = document.createElement('div');
                        topUpModal.classList.add('modal', 'fade');
                        topUpModal.id = 'topUpModal';
                        topUpModal.setAttribute('tabindex', '-1');
                        topUpModal.setAttribute('aria-labelledby', 'topUpModalLabel');
                        topUpModal.setAttribute('aria-hidden', 'true');
                        // data-bs-backdrop="static" data-bs-keyboard="false"
                        topUpModal.setAttribute('data-bs-backdrop', 'static');
                        topUpModal.setAttribute('data-bs-keyboard', 'false');
                        
                        topUpModal.innerHTML = `
                            <div class="modal-dialog modal-dialog-centered">
                                <div class="modal-content bg-white">
                                    <div class="modal-header">
                                        <h5 class="modal-title" id="topUpModalLabel">Top Up E-Wallet</h5>
                                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                                    </div>
                                    <div class="modal-body">
                                        <form id="formProfileTopUp">
                                            <div class="mb-3">
                                                <label for="profileTopUpAmount" class="form-label">Amount</label>
                                                <input type="number" class="form-control" id="profileTopUpAmount" required
                                                       placeholder="Enter Amount" min="1">
                                            </div>
                                        </form>
                                    </div>
                                    <div class="modal-footer">                    
                                        <button class="btn btn-primary" type="button" id="submit-topup-button">Confirm Topup</button>
                                        <button class="btn btn-label-primary" data-bs-dismiss="modal" aria-label="Close">Close</button>
                                    </div>
                                </div>
                            </div>`;
                        
                        // append top up modal to the body
                        document.body.appendChild(topUpModal);
                        
                        // show top up modal
                        const topUpModalElement = document.getElementById('topUpModal');
                        const topUpModalInstance = new bootstrap.Modal(topUpModalElement);
                        topUpModalInstance.show();
                        
                        // handle profileTopUpAmount input enter key
                        const profileTopUpAmount = document.getElementById('profileTopUpAmount');
                        profileTopUpAmount.addEventListener('keypress', function (event) {
                            if (event.key === 'Enter') {
                                event.preventDefault();
                                doTopUp();
                            }
                        });
                        
                        // focus on profileTopUpAmount input
                        profileTopUpAmount.focus();
                        
                        // prevent modal from closing when clicking outside or pressing ESC/Enter key
                        // topUpModalElement.addEventListener('click', function (event) {
                        //     event.stopPropagation();
                        // });
                        
                        const doTopUp = function () {
                            // get top up amount
                            const topUpAmount = document.getElementById('profileTopUpAmount').value;

                            // validate top up amount
                            if (!topUpAmount || topUpAmount < 1) {
                                abp.message.warn('Please enter a valid amount to top up');
                                return;
                            }

                            // get qrcode image url
                            const qrCodeUrl = '/api/qrcode/topup/' + $this.memberId + '/' + topUpAmount;

                            // hide top up modal
                            topUpModalInstance.hide();

                            // show success message
                            // abp.message.success('Top up ' + topUpAmount + ' PTS successful');
                            Swal.fire({
                                title: '',
                                html: `Use the QR code above to top up your e-wallet at the cashier`,
                                imageUrl: qrCodeUrl,
                                imageWidth: 200,
                                imageHeight: 200,
                                // icon: 'success',
                                showConfirmButton: false,
                                showCloseButton: true,
                                showCancelButton: false,
                                focusConfirm: false,
                                confirmButtonText: 'OK',
                                confirmButtonColor: '#19c61a',
                                customClass: {
                                    image: 'border border-2 border-light rounded mt-12 p-2',
                                }
                            });
                        }
                        
                        // add event listener to submit top up button
                        const submitTopUpButton = document.getElementById('submit-topup-button');
                        submitTopUpButton.addEventListener('click', function () {
                            doTopUp();
                        });
                        
                        
                        // handle when top up modal is hidden, destroy the modal
                        topUpModalElement.addEventListener('hidden.bs.modal', function () {
                            topUpModalElement.remove();
                        });
                                    
                    });
                    
                    // add event listener to transaction history button
                    const transactionHistoryButton = document.getElementById('profile-transaction-history-button');
                    transactionHistoryButton.addEventListener('click', function () {
                        
                        // show uunder construction message
                        // abp.message.info('Under construction');
                        
                        // Show transaction history modal
                        // Render new transaction history modal
                        const transactionHistoryModal = document.createElement('div');
                        transactionHistoryModal.classList.add('modal', 'fade');
                        transactionHistoryModal.id = 'transactionHistoryModal';
                        transactionHistoryModal.setAttribute('tabindex', '-1');
                        transactionHistoryModal.setAttribute('aria-labelledby', 'transactionHistoryModalLabel');
                        transactionHistoryModal.setAttribute('aria-hidden', 'true');
                        
                        transactionHistoryModal.innerHTML = `
                            <div class="modal-dialog modal-fullscreen modal-dialog-centered" style="font-size:small;">
                                <div class="modal-content bg-white">
                                    <div class="modal-header">
                                        <h5 class="modal-title" id="transactionHistoryModalLabel">Transaction History</h5>
                                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                                    </div>
                                    <div class="modal-body">
                                        <table class="table table-bordered" id="transactionHistoryTable">
                                        </table>
                                    </div>
                                    <div class="modal-footer">
                                        <button class="btn btn-label-primary" data-bs-dismiss="modal" aria-label="Close">Close</button>
                                    </div>
                                </div> 
                            </div>`;
                        
                        // call api to get transaction history (payments)
                        const profileService = app.api.profile;
                        // find the transaction history table
                        const transactionHistoryTable = transactionHistoryModal.querySelector('#transactionHistoryTable');
                        if (transactionHistoryTable) {
                            // init datatable
                            $(transactionHistoryTable).DataTable({
                                order: [[2, 'desc']],
                                processing: true,
                                serverSide: true,
                                paging: true,
                                ajax: abp.libs.datatables.createAjax(
                                    profileService.getTransactionHistory
                                ),
                                columns: [
                                    { data: 'id' },
                                    { data: 'amount' },
                                    { data: 'creationTime' }
                                ],
                                columnDefs: [    
                                    {
                                        targets: 0,
                                        responsivePriority:0,
                                        orderable: false,
                                        searchable: false,
                                        render: function(data, type, row, meta) {
                                            // return row index with 1-based index
                                            // get current page index
                                            const pageInfo = meta.settings._iDisplayStart;
                                            return pageInfo + meta.row + 1;
                                        }
                                    },
                                    {
                                        targets: 1,
                                        responsivePriority: 1,
                                        title: l('Amount'),
                                        data: 'amount',
                                        className: 'text-end',
                                        orderable: true,
                                        searchable: true,
                                        render: function(data) {
                                            return data ? `+ ${data.toLocaleString()}` : ''; 
                                        }
                                    },
                                    {
                                        targets: 2,
                                        responsivePriority: 2,
                                        title: l('Date'),
                                        data: 'creationTime',
                                        orderable: true,
                                        searchable: true,
                                        render: function(data) {
                                            if (data) {

                                                // to localize date time (Taiwan timezone)
                                                return luxon.DateTime.fromISO(data, { zone: 'utc' })
                                                    .setZone('Asia/Taipei')
                                                    .toLocaleString(luxon.DateTime.DATE_SHORT);
                                            }
                                            
                                            return '';
                                        }
                                    },
                                ],
                                dom:
                                    '<"card-header d-flex flex-wrap py-0 flex-column flex-sm-row"' +
                                    '<f>' +
                                    '<"d-flex justify-content-center justify-content-md-end align-items-baseline"<"dt-action-buttons d-flex justify-content-center flex-md-row align-items-baseline">>' +
                                    '>t' +
                                    '<"row mx-1"' +
                                    // '<"col-sm-12 col-md-6"i>' +
                                    '<"col-sm-12 col-md-6"p>' +
                                    '>',
                                lengthMenu: [15], //for length of menu
                                language : {
                                    info: localize("PagerInfo"),
                                    infoFiltered: localize("PagerInfoFiltered"),
                                    infoEmpty: localize("PagerInfoEmpty"),
                                    search: '', // localize("PagerSearch"),
                                    processing: localize("ProcessingWithThreeDot"),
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
                                buttons: []
                            });

                            // 3. Patch datatable css
                            // $('.dt-search').addClass('mb-6');
                            // $('.dt-paging').addClass('mt-6');
                        }
                        
                        
                        // append transaction history modal to the body
                        document.body.appendChild(transactionHistoryModal);
                        
                        // 3. Patch datatable css
                        $('.dt-search').addClass('mb-6');
                        $('.dt-paging').addClass('mt-6');
                        
                        // show transaction history modal
                        const transactionHistoryModalElement = document.getElementById('transactionHistoryModal');
                        const transactionHistoryModalInstance = new bootstrap.Modal(transactionHistoryModalElement);
                        transactionHistoryModalInstance.show();
                        
                        // handle when transaction history modal is hidden, destroy the modal
                        transactionHistoryModalElement.addEventListener('hidden.bs.modal', function () {
                            transactionHistoryModalElement.remove();
                        });
                    });
                    
                    
                    // add event listener to spending history button
                    const spendingHistoryButton = document.getElementById('profile-spending-history-button');
                    spendingHistoryButton.addEventListener('click', function () {
                        
                        // show uunder construction message
                        // abp.message.info('Under construction');

                        // Show spending history modal
                        // Render new spending history modal
                        const spendingHistoryModal = document.createElement('div');
                        spendingHistoryModal.classList.add('modal', 'fade');
                        spendingHistoryModal.id = 'spendingHistoryModal';
                        spendingHistoryModal.setAttribute('tabindex', '-1');
                        spendingHistoryModal.setAttribute('aria-labelledby', 'spendingHistoryModalLabel');
                        spendingHistoryModal.setAttribute('aria-hidden', 'true');

                        spendingHistoryModal.innerHTML = `
                            <div class="modal-dialog modal-fullscreen modal-dialog-centered" style="font-size:small;">
                                <div class="modal-content bg-white">
                                    <div class="modal-header">
                                        <h5 class="modal-title" id="spendingHistoryModalLabel">Spending History</h5>
                                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                                    </div>
                                    <div class="modal-body">
                                        <table class="table table-bordered" id="spendingHistoryTable">
                                        </table>
                                    </div>
                                    <div class="modal-footer">
                                        <button class="btn btn-label-primary" data-bs-dismiss="modal" aria-label="Close">Close</button>
                                    </div>
                                </div> 
                            </div>`;

                        // call api to get spending history (payments)
                        const profileService = app.api.profile;
                        // find the spending history table
                        const spendingHistoryTable = spendingHistoryModal.querySelector('#spendingHistoryTable');
                        if (spendingHistoryTable) {
                            // init datatable
                            $(spendingHistoryTable).DataTable({
                                order: [[4, 'desc']],
                                processing: true,
                                serverSide: true,
                                paging: true,
                                ajax: abp.libs.datatables.createAjax(
                                    profileService.getPaymentHistory
                                ),
                                columns: [
                                    { data: 'id' },
                                    { data: 'orderNumber' },
                                    { data: 'method' },
                                    { data: 'amount' },
                                    { data: 'date' }
                                ],
                                columnDefs: [
                                    {
                                        targets: 0,
                                        responsivePriority:0,
                                        orderable: false,
                                        searchable: false,
                                        render: function(data, type, row, meta) {
                                            // return row index with 1-based index
                                            // get current page index
                                            const pageInfo = meta.settings._iDisplayStart;
                                            return pageInfo + meta.row + 1;
                                        }
                                    },
                                    {
                                        targets: 1,
                                        responsivePriority:1,
                                        title: l('Order'),
                                        data: 'orderNumber',
                                        orderable: false,
                                        searchable: false,
                                        render: function(data) {
                                            return data ? data : '';
                                        }
                                    },
                                    {
                                        targets: 2,
                                        responsivePriority: 2,
                                        title: l('Method'),
                                        data: 'method',
                                        orderable: true,
                                        searchable: true,
                                        render: function(data, type, row) {
                                            if(data === 0) {
                                                return l('EWallet');
                                            }
                                            if(data === 1) {
                                                return l('Cash');
                                            }
                                            return '';
                                        }
                                    },
                                    {
                                        targets: 3,
                                        responsivePriority: 3,
                                        title: l('Amount'),
                                        data: 'amount',
                                        className: 'text-end',
                                        orderable: true,
                                        searchable: true,
                                        render: function(data) {
                                            
                                            // format amount with thousand separator
                                            if (data) {
                                                return `- ${data.toLocaleString()}`;
                                            }
                                            
                                            return '';
                                        }
                                    },
                                    {
                                        targets: 4,
                                        responsivePriority: 4,
                                        title: l('Date'),
                                        data: 'date',
                                        orderable: true,
                                        searchable: true,
                                        render: function(data) {
                                            if (data) {

                                                // to localize date time (Taiwan timezone)
                                                return luxon.DateTime.fromISO(data, { zone: 'utc' })
                                                    .setZone('Asia/Taipei')
                                                    .toLocaleString(luxon.DateTime.DATE_SHORT);
                                            }

                                            return '';
                                        }
                                    },
                                ],
                                dom:
                                    '<"card-header d-flex flex-wrap py-0 flex-column flex-sm-row"' +
                                    '<f>' +
                                    '<"d-flex justify-content-center justify-content-md-end align-items-baseline"<"dt-action-buttons d-flex justify-content-center flex-md-row align-items-baseline">>' +
                                    '>t' +
                                    '<"row mx-1"' +
                                    // '<"col-sm-12 col-md-6"i>' +
                                    '<"col-sm-12 col-md-6"p>' +
                                    '>',
                                lengthMenu: [20], //for length of menu
                                language : {
                                    info: localize("PagerInfo"),
                                    infoFiltered: localize("PagerInfoFiltered"),
                                    infoEmpty: localize("PagerInfoEmpty"),
                                    search: '', // localize("PagerSearch"),
                                    processing: localize("ProcessingWithThreeDot"),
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
                                buttons: []
                            });

                            // 3. Patch datatable css
                            // $('.dt-search').addClass('mb-6');
                            // $('.dt-paging').addClass('mt-6');
                        }


                        // append spending history modal to the body
                        document.body.appendChild(spendingHistoryModal);

                        // 3. Patch datatable css
                        $('.dt-search').addClass('mb-6');
                        $('.dt-paging').addClass('mt-6');

                        // show spending history modal
                        const spendingHistoryModalElement = document.getElementById('spendingHistoryModal');
                        const spendingHistoryModalInstance = new bootstrap.Modal(spendingHistoryModalElement);
                        spendingHistoryModalInstance.show();

                        // handle when spending history modal is hidden, destroy the modal
                        spendingHistoryModalElement.addEventListener('hidden.bs.modal', function () {
                            spendingHistoryModalElement.remove();
                        });
                    });

                }
            });
    }
    
    // load virtual awards - serial number list (datatable)
    loadVirtualAwards() {
        const virtualAwards = document.createElement('div');
        virtualAwards.classList.add('virtual-awards');

        virtualAwards.innerHTML = `
            <!-- <small class="card-text text-uppercase text-muted small">Virtual Awards</small>-->
            <div class="mt-0">
                <button id="profile-view-awards" class="btn btn-outline-secondary border-light py-3 text-uppercase w-100 text-black-75">Your awards</button>
            </div>
        `;
        
        // find the profile modal body <div class="virtual-awards"></div>
        const awardsList = this.profileElement.querySelector('.virtual-awards');
        if (awardsList) {
            awardsList.appendChild(virtualAwards);
        }
        
        // add event listener to view awards button
        const viewAwardsButton = document.getElementById('profile-view-awards');
        viewAwardsButton.addEventListener('click', async () => {
            
            // show uunder construction message
            // abp.message.info('Under construction');

            // Show virtual awards modal
            // Render new virtual awards modal
            const virtualAwardsModal = document.createElement('div');
            virtualAwardsModal.classList.add('modal', 'fade');
            virtualAwardsModal.id = 'profileVirtualAwardsModal';
            virtualAwardsModal.setAttribute('tabindex', '-1');
            virtualAwardsModal.setAttribute('aria-labelledby', 'profileVirtualAwardsModalLabel');
            virtualAwardsModal.setAttribute('aria-hidden', 'true');
            
            virtualAwardsModal.innerHTML = `
                <div class="modal-dialog modal-fullscreen modal-dialog-centered" style="font-size:small;">
                    <div class="modal-content bg-white">
                        <div class="modal-header">
                            <h5 class="modal-title" id="profileVirtualAwardsModalLabel">Awards</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                        </div>
                        <div class="modal-body">        
                            <table class="table table-bordered" id="virtualAwardsTable">
                            </table>
                        </div>
                        <div class="modal-footer">
                            <button class="btn btn-label-primary" data-bs-dismiss="modal" aria-label="Close">Close</button>
                        </div>
                    </div>
                </div>`;
            
            // call api to get virtual awards
            const profileService = app.api.profile;
            // find the virtual awards table
            const virtualAwardsTable = virtualAwardsModal.querySelector('#virtualAwardsTable');
            
            if (virtualAwardsTable) {
                // init datatable
                $(virtualAwardsTable).DataTable({
                    // order: [[4, 'desc']],
                    processing: true,
                    serverSide: true,
                    paging: true,
                    ajax: abp.libs.datatables.createAjax(
                        profileService.getVirtualAwards
                    ),
                    columns: [
                        {data: 'serialNumber'},
                        {data: 'status'}
                    ],
                    columnDefs: [
                        {
                            targets: 0,
                            responsivePriority: 0,
                            title: l('SerialNumber'),
                            data: 'serialNumber',
                            orderable: false,
                            searchable: false,
                            render: function (data) {
                                return data ? data : '';
                            }
                        },
                        {
                            targets: 1,
                            responsivePriority: 1,
                            title: l('Status'),
                            data: 'status',
                            className: 'text-center',
                            orderable: true,
                            searchable: true,
                            render: function (data, type, row) {
                                if (data === 0) {
                                    return `<a href="javascript:void(0)" class="badge bg-success claim">${l('NotClaimed')}</a>`;
                                }
                                if (data === 1) {
                                    return '<span class="badge bg-light">' + l('Claimed') + '</span>';
                                }
                                return '';
                            }
                        }
                    ],
                    dom:
                        '<"card-header d-flex flex-wrap py-0 flex-column flex-sm-row"' +
                        '<f>' +
                        '<"d-flex justify-content-center justify-content-md-end align-items-baseline"<"dt-action-buttons d-flex justify-content-center flex-md-row align-items-baseline">>' +
                        '>t' +
                        '<"row mx-1"' +
                        // '<"col-sm-12 col-md-6"i>' +
                        '<"col-sm-12 col-md-6"p>' +
                        '>',
                    lengthMenu: [20], //for length of menu
                    language: {
                        info: localize("PagerInfo"),
                        infoFiltered: localize("PagerInfoFiltered"),
                        infoEmpty: localize("PagerInfoEmpty"),
                        search: '', // localize("PagerSearch"),
                        processing: localize("ProcessingWithThreeDot"),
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
                    buttons: []
                });
            }
            
            // append virtual awards modal to the body
            document.body.appendChild(virtualAwardsModal);
            
            // 3. Patch datatable css
            $('.dt-search').addClass('mb-6');
            $('.dt-paging').addClass('mt-6');
            
            // Handle claim now button
            $(virtualAwardsTable).on('click', '.claim', function () {
                const data = $(virtualAwardsTable).DataTable().row($(this).parents('tr')).data();

                // show uunder construction message
                // abp.message.info('Under construction');


                // const qrCodeUrl = '/api/qrcode/virtualaward/' + $this.memberId + '/' + data.serialNumber;
                //
                // Swal.fire({
                //     title: '',
                //     html: `Use the QR code above to claim your award`,
                //     imageUrl: qrCodeUrl,
                //     imageWidth: 200,
                //     imageHeight: 200,
                //     // icon: 'success',
                //     showCloseButton: true,
                //     showCancelButton: false,
                //     focusConfirm: false,
                //     confirmButtonText: 'OK',
                //     confirmButtonColor: '#007bff',
                //     customClass: {
                //         image: 'border border-2 border-success rounded p-2',
                //     }
                // });
            });
            
            // show virtual awards modal
            const virtualAwardsModalElement = document.getElementById('profileVirtualAwardsModal');
            const virtualAwardsModalInstance = new bootstrap.Modal(virtualAwardsModalElement);
            virtualAwardsModalInstance.show();
            
            // handle when virtual awards modal is hidden, destroy the modal
            virtualAwardsModalElement.addEventListener('hidden.bs.modal', function () {
                virtualAwardsModalElement.remove();
            });
        });
    }
    
    
    // load promotions
    loadPromotions() {
        const promotions = document.createElement('div');
        promotions.classList.add('promotions');
        // promotions.classList.add('mt-6');

        promotions.innerHTML = `
<!--            <small class="card-text text-uppercase text-muted small">Promotions</small>-->
            <div class="mt-0">
                <button id="profile-view-promotions" class="btn btn-outline-secondary border-light py-3 text-uppercase w-100 text-black-75">Your free items</button>
            </div>
        `;

        // find the profile modal body <div class="promotions"></div>
        const promotionsList = this.profileElement.querySelector('.promotions');
        if (promotionsList) {
            promotionsList.appendChild(promotions);
        }

        // add event listener to view promotions button
        const viewPromotionsButton = document.getElementById('profile-view-promotions');
        viewPromotionsButton.addEventListener('click', async () => {

            // show uunder construction message
            // abp.message.info('Under construction');

            // Show promotions modal
            // Render new promotions modal
            const promotionsModal = document.createElement('div');
            promotionsModal.classList.add('modal', 'fade');
            promotionsModal.id = 'profilePromotionsModal';
            promotionsModal.setAttribute('tabindex', '-1');
            promotionsModal.setAttribute('aria-labelledby', 'profilePromotionsModalLabel');
            promotionsModal.setAttribute('aria-hidden', 'true');

            promotionsModal.innerHTML = `
                <div class="modal-dialog modal-fullscreen modal-dialog-centered" style="font-size:small;">
                    <div class="modal-content bg-white">
                        <div class="modal-header">
                            <h5 class="modal-title" id="profilePromotionsModalLabel">Promotions</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                        </div>
                        
                        <div class="modal-body">        
                            <table class="table table-bordered" id="promotionsTable">
                            </table>
                        </div>
                    </div>
                </div>`;
            
            

            // append virtual awards modal to the body
            document.body.appendChild(promotionsModal);
            
            // find the promotions table
            const promotionsTable = promotionsModal.querySelector('#promotionsTable');

            if (promotionsTable) {
                // init datatable
                $(promotionsTable).DataTable({
                    // order: [[4, 'desc']],
                    processing: true,
                    serverSide: true,
                    paging: true,
                    ajax: abp.libs.datatables.createAjax(
                        app.api.profile.getPromotionHistory
                    ),
                    columns: [
                        {data: 'id'},
                        {data: 'number'},
                        {data: 'promotionProductName'},
                        {data: 'isPromotionClaimed'}
                    ],
                    columnDefs: [        
                        {
                        targets: 0,
                        responsivePriority: 0,
                        orderable: false,
                        searchable: false,
                        render: function (data, type, row, meta) {
                            // return row index with 1-based index
                            // get current page index
                            const pageInfo = meta.settings._iDisplayStart;
                            return pageInfo + meta.row + 1;
                        }
                    },
                        {
                            targets: 1,
                            responsivePriority: 1,
                            title: l('OrderNumber'),
                            data: 'number',
                            orderable: false,
                            searchable: false,
                            render: function (data) {
                                return data ? `<small style="font-size:x-small">${data}</small>` : '';
                            }
                        },
                        {
                            targets: 2,
                            responsivePriority: 2,
                            title: l('Prize'),
                            data: 'promotionProductName',
                            orderable: false,
                            searchable: false,
                            render: function (data) {
                                return data ? data : '';
                            }
                        },
                        {
                            targets: 3,
                            responsivePriority: 3,
                            title: l('Status'),
                            data: 'isPromotionClaimed',
                            className: 'text-center',
                            orderable: true,
                            searchable: true,
                            render: function (data, type, row) {
                                if (data === false || data === 0 || data === 'false') {
                                    return `<button class="btn btn-success btn-sm claim">${l('Claim')}</button>`;
                                }
                                if (data === 1 || data === 'true' || data === true) {
                                    return '<span class="badge bg-light">' + l('Claimed') + '</span>';
                                }
                                return '';
                            }
                        }
                    ],
                    dom:
                        '<"card-header d-flex flex-wrap py-0 flex-column flex-sm-row"' +
                        '<f>' +
                        '<"d-flex justify-content-center justify-content-md-end align-items-baseline"<"dt-action-buttons d-flex justify-content-center flex-md-row align-items-baseline">>' +
                        '>t' +
                        '<"row mx-1"' +
                        // '<"col-sm-12 col-md-6"i>' +
                        '<"col-sm-12 col-md-6"p>' +
                        '>',
                    lengthMenu: [10], //for length of menu
                    language: {
                        info: localize("PagerInfo"),
                        infoFiltered: localize("PagerInfoFiltered"),
                        infoEmpty: localize("PagerInfoEmpty"),
                        search: '', // localize("PagerSearch"),
                        processing: localize("ProcessingWithThreeDot"),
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
                    buttons: []
                });
            }

            // 3. Patch datatable css
            $('.dt-search').addClass('mb-6');
            $('.dt-paging').addClass('mt-6');

            // Handle claim now button
            $(promotionsTable).on('click', '.claim', function () {
                const data = $(promotionsTable).DataTable().row($(this).parents('tr')).data();

                // show uunder construction message
                // abp.message.info('Under construction');

                const qrCodeUrl = '/api/qrcode/promotion/' + data.id;

                Swal.fire({
                    title: '',
                    html: `Use the QR code above to claim your promotion`,
                    imageUrl: qrCodeUrl,
                    imageWidth: 200,
                    imageHeight: 200,
                    // icon: 'success',
                    showCloseButton: true,
                    showCancelButton: false,
                    focusConfirm: false,
                    confirmButtonText: 'OK',
                    confirmButtonColor: '#007bff',
                    customClass: {
                        image: 'border border-2 border-success rounded p-2',
                    }
                });
            });
            
            // show promotions modal
            const promotionsModalElement = document.getElementById('profilePromotionsModal');
            const promotionsModalInstance = new bootstrap.Modal(promotionsModalElement);
            promotionsModalInstance.show();
                        
            // handle when promotions modal is hidden, destroy the modal
            promotionsModalElement.addEventListener('hidden.bs.modal', function () {
                promotionsModalElement.remove();
            });
        });
    }
    
    // load lucky draw
    loadLuckyDraw() {
        const luckyDraw = document.createElement('div');
        luckyDraw.classList.add('lucky-draw');
        // luckyDraw.classList.add('mt-6');

        luckyDraw.innerHTML = `
<!--            <small class="card-text text-uppercase text-muted small">Lucky Draw</small>-->
            <div class="mt-0">
                <button id="profile-lucky-draw" class="btn btn-outline-secondary border-light py-3 text-uppercase w-100 text-black-75">Your Lucky Draw</button>
            </div>
        `;

        // find the profile modal body <div class="lucky-draw"></div>
        const luckyDrawList = this.profileElement.querySelector('.lucky-draws');
        if (luckyDrawList) {
            luckyDrawList.appendChild(luckyDraw);
        }

        
        // add event listener to lucky draw button
        const luckyDrawButton = document.getElementById('profile-lucky-draw');
        luckyDrawButton.addEventListener('click', async () => {

            // show uunder construction message
            // abp.message.info('Under construction');

            // Show lucky draw modal
            // Render new lucky draw modal
            const luckyDrawModal = document.createElement('div');
            luckyDrawModal.classList.add('modal', 'fade');
            luckyDrawModal.id = 'profileLuckyDrawModal';
            luckyDrawModal.setAttribute('tabindex', '-1');
            luckyDrawModal.setAttribute('aria-labelledby', 'profileLuckyDrawModalLabel');
            luckyDrawModal.setAttribute('aria-hidden', 'true');

            luckyDrawModal.innerHTML = `
                <div class="modal-dialog modal-fullscreen modal-dialog-centered" style="font-size:small;">
                    <div class="modal-content bg-white">
                        <div class="modal-header">
                            <h5 class="modal-title" id="profileLuckyDrawModalLabel">Lucky Draw</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                        </div>
                        <div class="modal-body">
                           <table class="table table-bordered" id="luckyDrawTable">
                            </table>
                        </div>
                        <div class="modal-footer">
                            <button class="btn btn-label-primary" data-bs-dismiss="modal" aria-label="Close">Close</button>
                        </div>
                    </div>
                </div>`;

            // append lucky draw modal to the body
            document.body.appendChild(luckyDrawModal);
            
            // call api to get lucky draw
            const profileService = app.api.profile;

            // find the lucky draw table
            const luckyDrawTable = luckyDrawModal.querySelector('#luckyDrawTable');

            if (luckyDrawTable) {
                // init datatable
                $(luckyDrawTable).DataTable({
                    // order: [[4, 'desc']],
                    processing: true,
                    serverSide: true,
                    paging: true,
                    ajax: abp.libs.datatables.createAjax(
                        profileService.getLuckyDrawHistory
                    ),
                    columns: [
                        {data: 'id'},
                        {data: 'orderNumber'},
                        {data: 'winningItemName'},
                        {data: 'isClaimed'}
                    ],
                    columnDefs: [
                        {
                            targets: 0,
                            responsivePriority: 0,
                            orderable: false,
                            searchable: false,
                            render: function (data, type, row, meta) {
                                // return row index with 1-based index
                                // get current page index
                                const pageInfo = meta.settings._iDisplayStart;
                                return pageInfo + meta.row + 1;
                            }
                        },
                        {
                            targets: 1,
                            responsivePriority: 1,
                            title: l('OrderNumber'),
                            data: 'orderNumber',
                            orderable: false,
                            searchable: false,
                            render: function (data) {
                                return data ? `<small style="font-size:x-small">${data}</small>` : '';
                            }
                        },
                        {
                            targets: 2,
                            responsivePriority: 2,
                            title: l('Prize'),
                            data: 'winningItemName',
                            orderable: false,
                            searchable: false,
                            render: function (data) {
                                return data ? data : '';
                            }
                        },
                        {
                            targets: 3,
                            responsivePriority: 3,
                            title: l('Status'),
                            data: 'isClaimed',
                            className: 'text-center',
                            orderable: true,
                            searchable: true,
                            render: function (data, type, row) {
                                if (data === false || data === 0 || data === 'false') {
                                    return `<button class="btn btn-success btn-sm claim">${l('Claim')}</button>`;
                                }
                                if (data === 1 || data === 'true' || data === true) {
                                    return '<span class="badge bg-light">' + l('Claimed') + '</span>';
                                }
                                return '';
                            }
                        }
                    ],
                    dom:
                        '<"card-header d-flex flex-wrap py-0 flex-column flex-sm-row"' +
                        '<f>' +
                        '<"d-flex justify-content-center justify-content-md-end align-items-baseline"<"dt-action-buttons d-flex justify-content-center flex-md-row align-items-baseline">>' +
                        '>t' +
                        '<"row mx-1"' +
                        // '<"col-sm-12 col-md-6"i>' +
                        '<"col-sm-12 col-md-6"p>' +
                        '>',
                    lengthMenu: [10], //for length of menu
                    language: {
                        info: localize("PagerInfo"),
                        infoFiltered: localize("PagerInfoFiltered"),
                        infoEmpty: localize("PagerInfoEmpty"),
                        search: '', // localize("PagerSearch"),
                        processing: localize("ProcessingWithThreeDot"),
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
                    buttons: []
                });
            }

            // 3. Patch datatable css
            $('.dt-search').addClass('mb-6');
            $('.dt-paging').addClass('mt-6');

            // Handle claim now button
            $(luckyDrawTable).on('click', '.claim', function () {
                const data = $(luckyDrawTable).DataTable().row($(this).parents('tr')).data();

                // show uunder construction message
                // abp.message.info('Under construction');

                const qrCodeUrl = '/api/qrcode/luckydraw/' + data.id;

                Swal.fire({
                    title: '',
                    html: `Use the QR code above to claim your promotion`,
                    imageUrl: qrCodeUrl,
                    imageWidth: 200,
                    imageHeight: 200,
                    // icon: 'success',
                    showCloseButton: true,
                    showCancelButton: false,
                    focusConfirm: false,
                    confirmButtonText: 'OK',
                    confirmButtonColor: '#007bff',
                    customClass: {
                        image: 'border border-2 border-success rounded p-2',
                    }
                });
            });


            // show lucky draw modal
            const luckyDrawModalElement = document.getElementById('profileLuckyDrawModal');
            const luckyDrawModalInstance = new bootstrap.Modal(luckyDrawModalElement);
            luckyDrawModalInstance.show();

            // handle when lucky draw modal is hidden, destroy the modal
            luckyDrawModalElement.addEventListener('hidden.bs.modal', function () {
                luckyDrawModalElement.remove();
            });

        });
    }
        
}