var REG_API_BASE = "https://registration.maduraichesscircle.com/web-api/api";
$(document).ready(function() {
// jQuery Validation Rules
$.validator.addMethod("photofileExtension", function(value, element, param) {
    return this.optional(element) || param.test(value.toLowerCase());
}, "Allowed file types: JPG, PNG");

$.validator.addMethod("photofileSize", function(value, element, param) {
    return this.optional(element) || (element.files[0] && element.files[0].size <= param);
}, "File size must be less than 1MB");

$.validator.addMethod("certificateFileExtension", function(value, element, param) {
    return this.optional(element) || param.test(value.toLowerCase());
}, "Allowed file types: PDF, JPG, PNG");

$.validator.addMethod("certificateFileSize", function(value, element, param) {
    return this.optional(element) || (element.files[0] && element.files[0].size <= param);
}, "File size must be less than 1MB");

$.validator.addMethod("alphanumeric", function(value, element) {
    return this.optional(element) || /^[a-zA-Z0-9]+$/.test(value);
}, "Please enter only letters and numbers.");
$(".register-validation").validate({
    rules: {
        first_name: {
            required: true,
            normalizer: function(value) {
                return $.trim(value); // Trim leading/trailing spaces
            }
        },
        last_name: {
            required: true,
            normalizer: function(value) {
                return $.trim(value); // Trim leading/trailing spaces
            }
        },
        email: {
            required: true,
            email: true,
            normalizer: function(value) {
                return $.trim(value); // Trim leading/trailing spaces
            }
        },
        mobilenumber: {
            required: true,
            digits: true,  // Allows only numbers (0-9)
            minlength: 10, // Minimum 10 digits
            maxlength: 15  // Maximum 15 digits (adjust as needed)
        },
        parent_name: {
            required: true,
            normalizer: function(value) {
                return $.trim(value); // Trim leading/trailing spaces
            }
        },
        relationship: {
            required: true,
            normalizer: function(value) {
                return $.trim(value); // Trim leading/trailing spaces
            }
        },
        mother_tounge: {
            required: true,
            normalizer: function(value) {
                return $.trim(value); // Trim leading/trailing spaces
            }
        },
        gender: {
            required: true,
            normalizer: function(value) {
                return $.trim(value); // Trim leading/trailing spaces
            }
        },
        dob: {
            required: true,
            normalizer: function(value) {
                return $.trim(value); // Trim leading/trailing spaces
            }
        },
        address: {
            required: true,
            normalizer: function(value) {
                return $.trim(value); // Trim leading/trailing spaces
            }
        },
        state: {
            required: true,
            normalizer: function(value) {
                return $.trim(value); // Trim leading/trailing spaces
            }
        },
        district: {
            required: true,
            normalizer: function(value) {
                return $.trim(value); // Trim leading/trailing spaces
            }
        },
        taluk: {
            required: true,
            normalizer: function(value) {
                return $.trim(value); // Trim leading/trailing spaces
            }
        },
        pincode: {
            required: true,
            normalizer: function(value) {
                return $.trim(value); // Trim leading/trailing spaces
            }
        },
        fide_id: {
            number: true
        },
        aicp_id: {
            alphanumeric: true
        },
        tnsca_id: {
            alphanumeric: true
        },
        player_type: {
            required: true
        },
        photo: {
            required: true,
            photofileExtension: /\.(jpg|png)$/,  // Allowed extensions
            photofileSize: 2 * 1024 * 1024 // Max size 1MB
        },
        birth_certificate: {
            required: true,
            certificateFileExtension: /\.(jpg|png)$/,  // Allowed extensions
            certificateFileSize: 2 * 1024 * 1024 // Max size 1MB
        },
    },
    messages: {
        first_name: {
            required: "First Name is required",
        },
        last_name: {
            required: "Last Name is required",
        },
        email: {
            required: "Email is required",
            email: "Enter a valid email address"
        },
        mobilenumber: {
            required: "Mobile number is required",
            digits: "Only numbers are allowed",
            minlength: "Enter at least 10 digits",
            maxlength: "Enter number less than 15 digits"
        },
        parent_name: {
            required: "Father/Mother or Parent Name is required",
        },
        relationship: {
            required: "Relationship is required",
        },
        mother_tounge: {
            required: "Mother Tounge is required",
        },
        gender: {
            required: "Gender is required",
        },
        dob: {
            required: "DOB is required",
        },
        address: {
            required: "Address is required",
        },
        state: {
            required: "State is required",
        },
        district: {
            required: "District is required",
        },
        taluk: {
            required: "Taluk is required",
        },
        pincode: {
            required: "Pincode is required",
        },
        player_type: {
            required: "Registration type is required",
        },
        photo: {
            required: "Please select a file",
            fileExtension: "Allowed formats: JPG, PNG",
            fileSize: "File size must be less than 1000 KB"
        },
        birth_certificate: {
            required: "Please select a file",
            certificateFileExtension: "Allowed formats: PDF, JPG, PNG",
            certificateFileSize: "File size must be less than 1000 KB"
        }
    },
    submitHandler: function (form, event) {
        event.preventDefault();
        let fullName  = $("#first_name").val().trim()+' '+$("#last_name").val().trim();
        let relationship = '';
        $("#declaration-name").html(`<strong class='text-dark'>${fullName}<strong>`);
        $("#declaration-dob").html(`<strong class='text-dark'>${$('#dob').val()}<strong>`);
        $("#declaration-parent").html(`<strong class='text-dark'>${$('#parent_name').val()}<strong>`);
        $("#declarationModal").modal("show");
    }
    
});

$("#accept-btn").click(function(){
    $("#declarationModal").modal('hide');
    sendFormData();
})

function payment(userId) {
    showSpinner();
    $.ajax({
        url: REG_API_BASE + '/razorpay/create-order',
        type: "POST",
        data: { player_type: $("#player_type").val(), id: userId },
        success: function(response) {
            console.log(response)
            hideSpinner();
            if (response.success) {
                var options = {
                    key: response.key,
                    amount: response.order.amount,
                    currency: "INR",
                    name: "MDCC Registration",
                    description: "MDCC Registration",
                    order_id: response.order.id,
                    handler: function(payment) {
                        showSpinner();
                        $.ajax({
                            url: REG_API_BASE + '/razorpay/verify-payment',
                            type: "POST",
                            data: {
                                id: userId,
                                player_type: $("#player_type").val(),
                                razorpay_order_id: payment.razorpay_order_id,
                                razorpay_payment_id: payment.razorpay_payment_id,
                                razorpay_signature: payment.razorpay_signature
                            },
                            success: function(res) {
                                hideSpinner();
                                if (res.success) {
                                    $(".register-validation").trigger("reset"); 
                                    $(".register-validation").find("input[type=file]").val("");
                                    $("#success-alert-modal").modal("show");
                                } else {
                                    $(".register-validation").trigger("reset"); 
                                    $(".register-validation").find("input[type=file]").val("");
                                    $("#danger-alert-modal").modal("show");
                                    $('.error-message-backend').html('Payment verification failed!')
                                }
                            },
                            error: function(xhr, status, error) {
                                hideSpinner();
                                console.log(xhr.responseText);
                                $("#danger-alert-modal").modal("show");
                                $('.error-message-backend').html('Some thing went wrong')
                            }
                        });
                    },
                    prefill: {
                        name: $("#first_name").val().trim()+' '+$("#last_name").val().trim(),
                        email: $("#email").val().trim(),
                        contact: $("#mobilenumber").val().trim()
                    },
                    theme: {
                        color: "#3399cc"
                    }
                };
                var rzp = new Razorpay(options);
                rzp.open();
            } else {
                alert("Error creating order");
            }
        },
        error: function(xhr, status, error) {
            hideSpinner();
            console.log(xhr.responseText);
            $("#danger-alert-modal").modal("show");
            $('.error-message-backend').html('Some thing went wrong')
        }
    });
}

function sendFormData() {
    let formData = new FormData();
    // Append text fields
    formData.append("first_name", $("#first_name").val().trim());
    formData.append("last_name", $("#last_name").val().trim());
    formData.append("middle_name", $("#middle_name").val().trim());
    formData.append("email", $("#email").val().trim());
    formData.append("mobilenumber", $("#mobilenumber").val().trim());
    formData.append("parent_name", $("#parent_name").val().trim());
    formData.append("relationship", $("#relationship").val().trim());
    formData.append("mother_tounge", $("#mother_tounge").val().trim());
    formData.append("gender", $("#gender").val().trim());
    formData.append("date_of_birth", $("#dob").val().trim());
    formData.append("address", $("#address").val().trim());
    formData.append("state", $("#state").val().trim());
    formData.append("district", $("#district").val().trim());
    formData.append("taluk", $("#taluk").val().trim());
    formData.append("pincode", $("#pincode").val().trim());
    formData.append("title", $("#title").val().trim());
    formData.append("player_type", $("#player_type").val().trim());
    formData.append("fide_id", $("#fide_id").val().trim());
    formData.append("aicp_id", $("#aicp_id").val().trim());
    formData.append("tnsca_id", $("#tnsca_id").val().trim());
    formData.append("dob_registration", $("#dob_registration").val().trim());

    // Append file fields
    let photoFile = $("#photo")[0].files[0];
    let certificateFile = $("#birth_certificate")[0].files[0];

    if (photoFile) {
        formData.append("photo", photoFile);
    }
    if (certificateFile) {
        formData.append("birth_certificate", certificateFile);
    }
    showSpinner();
    $.ajax({
        url: REG_API_BASE + '/register',
        type: "POST",
        data: formData,
        contentType: false, // Important for FormData
        processData: false, // Prevent jQuery from converting FormData into query string
        success: function(response) {
            hideSpinner();
            payment(response.data.id);
        },
        error: function(xhr, status, error) {
            console.log(xhr.responseText);
            hideSpinner();
            $("#danger-alert-modal").modal("show");
            $('.error-message-backend').html('Some thing went wrong');
            let htmlErrorString = '';
            if(xhr.status === 422) {
                if('errors' in xhr.responseJSON) {
                    let regErrors = Object.keys(xhr.responseJSON.errors);
                    regErrors.forEach(obj => {
                        const newLocal = htmlErrorString = htmlErrorString + xhr.responseJSON.errors[obj][0] + '<br>';
                    });
                    $('.error-message-backend').html(htmlErrorString)
                }
            }
        }
    });
}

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