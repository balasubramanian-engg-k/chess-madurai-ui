/*
Template Name: Lunoz - Responsive Bootstrap 5 Admin Dashboard
Author: Myra Studio
Website: https://myrathemes.com/
Contact: myrathemes@gmail.com
File: Datatables Demo js
*/

var REG_API_BASE = 'https://registration.maduraichesscircle.com/web-api/api';

/** Maps API values to option codes: 1 = Player, verify-payment = Arbiter, 3 = Coach — playerType is always a string */
function normalizePlayerTypeCode(playerType) {
    var s = (playerType || '').trim().toLowerCase();
    if (s === '1' || s === 'player') return 1;
    if (s === '2' || s === 'arbiter') return 2;
    if (s === '3' || s === 'coach') return 3;
    return 1;
}

$(document).ready(function() {
    let datatable = $('#search-users').DataTable({
        processing: true,
        serverSide: true,
        ordering: false,
        paging: true,
        lengthMenu: [10, 25, 50, 100],
        pageLength: 10,
        searching: false,
        ajax: {
            url: "https://registration.maduraichesscircle.com/web-api/api/list",
            type: "POST",
            contentType: "application/json",
            "beforeSend": function() {
                showSpinner();
            },
            "complete": function() {
                hideSpinner();
            },
            data: function(d) {
                return JSON.stringify({
                    per_page: d.length,
                    page: (d.start / d.length) + 1,
                    taluk: $('#talukFilter').val(),
                    search: $('#search_box').val()
                });
            },
            dataSrc: function(json) {
                return json.data; // Extract data array from API response
            }
        },
        columns: [
            { data: "mdcc_id" },
            { data: "player_type" },
            { data: "first_name" },
            { data: "last_name" },
            { data: "taluk" },
            { data: "gender" },
            { 
                data: null, // No direct field, we'll generate the button
                orderable: false, // Disable sorting
                searchable: false, // Disable searching
                render: function(data, type, row) {
                    var us = row.user_status;
                    var isActive = (us === 1 || us === '1');
                    if (isActive) {
                        return '<span class="badge bg-success">Active</span>';
                    }
                    return '<span class="badge bg-danger">Inactive</span> <a href="javascript:void(0);" class="activate-membership link-primary text-nowrap ms-1" data-id="' + row.id + '">Activate</a>';
                }
            },
            { 
                data: null, // No direct field, we'll generate the button
                orderable: false, // Disable sorting
                searchable: false, // Disable searching
                render: function(data, type, row) {
                    return `<a href="javascript:void(0);" data-id="${row.id}" class="view-id"><i class="fas fa-eye"></i></a>`          
                }
            },
            { 
                data: null, // No direct field, we'll generate the button
                orderable: false, // Disable sorting
                searchable: false, // Disable searching
                render: function(data, type, row) {
                    return `<button type="button" class="btn btn-warning btn-xs waves-effect waves-light view-btn" data-id="${row.id}">View</button>`          
                }
            }
        ]
    });

    $('#filterBtn').click(function() {
        datatable.ajax.reload(); // Refresh table data
    });
    $(".dataTables_length select").addClass('form-select form-select-sm');
    $(".dataTables_length select").removeClass('custom-select custom-select-sm');


    $(".dataTables_length label").addClass('form-label');
    $(document).on('click', '.view-id', function() {
        let id = $(this).data('id');
        showSpinner();
        $.ajax({
            url: `https://registration.maduraichesscircle.com/web-api/api/registrations/${id}`,
            type: 'GET',
            success: function(response) {
                hideSpinner();
                if (response.success) {
                    let data = response.data;
                    $('#id-card-name').text(data.full_name);
                    $('#id-card-district').text(data.district);
                    $('#id-card-reg-type').text(data.player_type);
                    $('#id-year-birth').text(data.year_of_birth);
                    $('#id-mdcc-id').text(data.mdcc_id);
                    // $('#id-tnsca-id').text(data.tnsca_id);
                    
                    $('.id-photo'). attr("src", data.photo);
                    $('#idCardModal').modal('show');
                } else {
                    alert('Registration details not found');
                }
            },
            error: function() {
                hideSpinner();
                alert('Error fetching registration details');
            }
        });
        
    });
    $("#printBtn").click(function () {
        var { jsPDF } = window.jspdf; // Get jsPDF from window object

        var idCardElement = document.getElementById("idCard");

        html2canvas(idCardElement, { scale: 2 }).then(canvas => {
            var imgData = canvas.toDataURL("image/png");
            
            var pdf = new jsPDF("p", "mm", [105, 148]); // A6 Size (smaller than A4)
            
            var pdfWidth = pdf.internal.pageSize.getWidth();
            var pdfHeight = (canvas.height * pdfWidth) / canvas.width; // Maintain aspect ratio

            pdf.addImage(imgData, "PNG", 5, 5, pdfWidth - 10, pdfHeight - 10);
            var pdfBlob = pdf.output("blob");
            var pdfURL = URL.createObjectURL(pdfBlob);
            window.open(pdfURL);
        });
    });
    $("#downloadBtn").click(function () {
        var { jsPDF } = window.jspdf; // Get jsPDF object
        html2canvas(document.querySelector("#idCard"), { scale: 2 }).then(canvas => {
            var imgData = canvas.toDataURL("image/png");

            var pdf = new jsPDF("p", "mm", [105, 148]);

            var pdfWidth = pdf.internal.pageSize.getWidth();
            var pdfHeight = (canvas.height * pdfWidth) / canvas.width;

            pdf.addImage(imgData, "PNG", 5, 5, pdfWidth - 10, pdfHeight - 10);
            pdf.save("ID_Card.pdf");
        });
    });
    $(document).on('click', '.activate-membership', function(e) {
        e.preventDefault();
        var userId = $(this).data('id');
        if (!userId) {
            return;
        }
        $('#activatePaymentModalBody').html(
            '<div class="text-center py-3">' +
            '<div class="spinner-border text-primary" role="status"></div>' +
            '<p class="mt-2 mb-0 text-muted">Preparing secure payment…</p></div>'
        );
        $('#activatePaymentModalClose').prop('disabled', true);
        $('#activatePaymentModal').modal('show');

        $.ajax({
            url: REG_API_BASE + '/registrations/' + userId,
            type: 'GET',
            success: function(regRes) {
                if (!regRes.success || !regRes.data) {
                    $('#activatePaymentModalClose').prop('disabled', false);
                    $('#activatePaymentModalBody').html('<p class="text-danger mb-0">Could not load registration details.</p>');
                    return;
                }
                var d = regRes.data;
                var playerTypeCode = normalizePlayerTypeCode(d.player_type);
                $.ajax({
                    url: REG_API_BASE + '/razorpay/create-order',
                    type: 'POST',
                    data: { player_type: playerTypeCode, id: userId ,'renewal':1},
                    success: function(ordRes) {
                        $('#activatePaymentModalClose').prop('disabled', false);
                        if (!ordRes.success || !ordRes.order) {
                            $('#activatePaymentModalBody').html('<p class="text-danger mb-0">Could not create payment order.</p>');
                            return;
                        }
                        var options = {
                            key: ordRes.key,
                            amount: ordRes.order.amount,
                            currency: 'INR',
                            name: 'MDCC Registration',
                            description: 'Membership activation',
                            order_id: ordRes.order.id,
                            handler: function(payment) {
                                showSpinner();
                                $('#activatePaymentModal').modal('hide');
                                $.ajax({
                                    url: REG_API_BASE + '/razorpay/verify-payment',
                                    type: 'POST',
                                    data: {
                                        id: userId,
                                        player_type: playerTypeCode,
                                        razorpay_order_id: payment.razorpay_order_id,
                                        razorpay_payment_id: payment.razorpay_payment_id,
                                        razorpay_signature: payment.razorpay_signature
                                    },
                                    success: function(res) {
                                        hideSpinner();
                                        if (res.success) {
                                            datatable.ajax.reload(null, false);
                                            alert('Payment successful. Membership activated.');
                                        } else {
                                            alert('Payment verification failed.');
                                        }
                                    },
                                    error: function() {
                                        hideSpinner();
                                        alert('Payment verification failed.');
                                    }
                                });
                            },
                            prefill: {
                                name: (d.full_name || '').trim(),
                                email: (d.email || '').trim(),
                                contact: String(d.mobilenumber || '').trim()
                            },
                            theme: { color: '#3399cc' }
                        };
                        $('#activatePaymentModalBody').html('<p class="text-center text-muted mb-0">Opening Razorpay checkout…</p>');
                        setTimeout(function() {
                            $('#activatePaymentModal').modal('hide');
                            setTimeout(function() {
                                if (typeof Razorpay === 'undefined') {
                                    alert('Razorpay script failed to load. Refresh the page and try again.');
                                    return;
                                }
                                var rzp = new Razorpay(options);
                                rzp.on('payment.failed', function(resp) {
                                    alert((resp.error && resp.error.description) || 'Payment failed');
                                });
                                rzp.open();
                            }, 350);
                        }, 250);
                    },
                    error: function() {
                        $('#activatePaymentModalClose').prop('disabled', false);
                        $('#activatePaymentModalBody').html('<p class="text-danger mb-0">Could not create payment order.</p>');
                    }
                });
            },
            error: function() {
                $('#activatePaymentModalClose').prop('disabled', false);
                $('#activatePaymentModalBody').html('<p class="text-danger mb-0">Could not load registration details.</p>');
            }
        });
    });

    $(document).on('click', '.view-btn', function() {
        let id = $(this).data('id');
        showSpinner();
        $.ajax({
            url: `https://registration.maduraichesscircle.com/web-api/api/registrations/${id}`,
            type: 'GET',
            success: function(response) {
                hideSpinner();
                if (response.success) {
                    let data = response.data;
                    $('#modal_full_name').text(data.full_name);
                    $('#modal_mobilenumber').text(data.mobilenumber);
                    $('#modal_email').text(data.email);
                    $('#modal_gender').text(data.gender);
                    $('#modal_address').text(data.address);
                    $('#modal_registration_type').text(data.player_type);
                    $('#modal_aicf_id').text(data.aicp_id);
                    $('#modal_pincode').text(data.pincode);
                    $('#modal_player_type').text(data.player_type);
                    $('#modal_relationship').text(data.relationship);
                    $('#modal_relation').text(data.parent_name);
                    $('#modal_mothertounge').text(data.mother_tounge);
                    $('#modal_dob').text(data.year_of_birth);
                    $('#modal_district').text(data.district);
                    $('#modal_fide_id').text(data.fide_id);
                    $('#modal_mdcc_id').text(data.mdcc_id);
                    $('#modal_taluk_id').text(data.taluk); 
                    $('#modal_tnsca_id').text(data.tnsca_id);
                    $('#registrationModal').modal('show');
                } else {
                    alert('Registration details not found');
                }
            },
            error: function() {
                hideSpinner();
                alert('Error fetching registration details');
            }
        });
    });

    function showSpinner() {
        $('#loadingSpinner').show();
        $('#loadingSpinner').addClass("d-flex");
        
    }

    // Function to hide the spinner
    function hideSpinner() {
        $('#loadingSpinner').hide();
        $('#loadingSpinner').removeClass("d-flex");
    }
});