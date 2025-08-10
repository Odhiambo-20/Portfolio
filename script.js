/*
    Enhanced Form Handler for Assessment 5 - Contact Form
    
    Requirements:
    1. Add this script to the HTML file with web form by adding this before the closing </body> tag:
       <script src="script.js"></script>

    2. The <form> tag must look like this:
       <form id="webForm" action="#">

    3. Add this line after the closing </form> tag to read and display the input
       when the submit button is clicked:
       <div id="output"></div>
       
    Developer: Alex
    Date: August 10, 2025
    Updates: Enhanced form validation, improved output formatting, better error handling
*/

// Wait for the DOM to be fully loaded before adding event listeners
document.addEventListener('DOMContentLoaded', function() {
    // Get the form element and verify it exists
    const form = document.getElementById('webForm');
    const outputDiv = document.getElementById('output');
    
    if (!form) {
        console.error('Form with id "webForm" not found');
        return;
    }
    
    if (!outputDiv) {
        console.error('Output div with id "output" not found');
        return;
    }

    // Add form submission event listener
    form.addEventListener('submit', function(event) {
        // Prevent the default form submission behavior
        event.preventDefault();
        
        // Clear any previous output
        outputDiv.innerHTML = '';
        outputDiv.style.display = 'none';
        
        // Validate the form before processing
        if (!validateForm(form)) {
            displayError('Please correct the errors above and try again.');
            return;
        }
        
        // Process and display form data
        processFormData(form);
    });
});

// Function to validate the form
function validateForm(form) {
    let isValid = true;
    const errors = [];
    
    // Clear previous error styling
    clearErrorStyling(form);
    
    // Required fields validation
    const requiredFields = [
        { id: 'firstName', name: 'First Name' },
        { id: 'lastName', name: 'Last Name' },
        { id: 'emailAddress', name: 'Email Address' },
        { id: 'projectType', name: 'Project Type' },
        { id: 'projectDescription', name: 'Project Description' },
        { id: 'privacyAgreement', name: 'Privacy Agreement' }
    ];
    
    requiredFields.forEach(field => {
        const element = document.getElementById(field.id);
        if (element && !element.value.trim()) {
            isValid = false;
            errors.push(`${field.name} is required`);
            addErrorStyling(element);
        }
    });
    
    // Radio button group validation
    const radioGroups = [
        { name: 'projectTimeline', label: 'Project Timeline' },
        { name: 'contactMethod', label: 'Contact Method' }
    ];
    
    radioGroups.forEach(group => {
        const radios = form.querySelectorAll(`input[name="${group.name}"]`);
        const isChecked = Array.from(radios).some(radio => radio.checked);
        if (!isChecked) {
            isValid = false;
            errors.push(`${group.label} selection is required`);
            // Add error styling to radio group container
            const radioContainer = form.querySelector(`input[name="${group.name}"]`).closest('.radio-group');
            if (radioContainer) {
                radioContainer.classList.add('error');
            }
        }
    });
    
    // Checkbox group validation (at least one service should be selected)
    const serviceCheckboxes = form.querySelectorAll('input[name="services"]');
    const isServiceSelected = Array.from(serviceCheckboxes).some(checkbox => checkbox.checked);
    if (!isServiceSelected) {
        isValid = false;
        errors.push('At least one service must be selected');
        const checkboxContainer = form.querySelector('input[name="services"]').closest('.checkbox-group');
        if (checkboxContainer) {
            checkboxContainer.classList.add('error');
        }
    }
    
    // Email validation
    const emailField = document.getElementById('emailAddress');
    if (emailField && emailField.value.trim()) {
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(emailField.value.trim())) {
            isValid = false;
            errors.push('Please enter a valid email address');
            addErrorStyling(emailField);
        }
    }
    
    // Phone number validation (if provided)
    const phoneField = document.getElementById('phoneNumber');
    if (phoneField && phoneField.value.trim()) {
        const phonePattern = /^[\+]?[1-9][\d]{0,15}$/;
        const cleanPhone = phoneField.value.replace(/[\s\-\(\)\.]/g, '');
        if (cleanPhone && !phonePattern.test(cleanPhone)) {
            isValid = false;
            errors.push('Please enter a valid phone number');
            addErrorStyling(phoneField);
        }
    }
    
    // URL validation (if provided)
    const websiteField = document.getElementById('websiteUrl');
    if (websiteField && websiteField.value.trim()) {
        try {
            new URL(websiteField.value.trim());
        } catch {
            isValid = false;
            errors.push('Please enter a valid website URL');
            addErrorStyling(websiteField);
        }
    }
    
    // Display validation errors if any
    if (!isValid && errors.length > 0) {
        displayValidationErrors(errors);
    }
    
    return isValid;
}

// Function to process and display form data
function processFormData(form) {
    // Get all form inputs except submit buttons
    const inputs = form.querySelectorAll('input:not([type="submit"]), textarea, select');
    let outputHTML = '<div class="form-output-success">';
    outputHTML += '<h3>✅ Form Submitted Successfully!</h3>';
    outputHTML += '<p>Thank you for your inquiry. Here\'s a summary of your submission:</p>';
    outputHTML += '<div class="output-content">';
    
    // Process each input and build output
    inputs.forEach(input => {
        const name = input.name || input.id || 'Unnamed';
        const label = getFieldLabel(input);
        
        // Handle different input types
        if (input.type === 'radio') {
            // Only show checked radio buttons
            if (input.checked) {
                outputHTML += `<div class="output-item">
                    <strong>${label}:</strong> 
                    <span>${input.value}</span>
                </div>`;
            }
        } else if (input.type === 'checkbox') {
            // Only show checked checkboxes
            if (input.checked) {
                outputHTML += `<div class="output-item">
                    <strong>${label}:</strong> 
                    <span>✓ ${input.value}</span>
                </div>`;
            }
        } else if (input.value && input.value.trim() !== '') {
            // Handle text inputs, selects, and textareas
            const value = input.value.trim();
            const displayValue = input.type === 'password' ? '*'.repeat(value.length) : value;
            
            outputHTML += `<div class="output-item">
                <strong>${label}:</strong> 
                <span>${escapeHtml(displayValue)}</span>
            </div>`;
        }
    });
    
    outputHTML += '</div>';
    outputHTML += '<div class="output-footer">';
    outputHTML += '<p><em>I will review your inquiry and respond within 24-48 hours.</em></p>';
    outputHTML += '<button type="button" onclick="clearFormOutput()" class="clear-output-btn">Clear Output</button>';
    outputHTML += '</div>';
    outputHTML += '</div>';
    
    // Display the output
    const outputDiv = document.getElementById('output');
    outputDiv.innerHTML = outputHTML;
    outputDiv.style.display = 'block';
    
    // Scroll to output for better user experience
    outputDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    
    // Log successful submission
    console.log('Form submitted successfully at:', new Date().toLocaleString());
}

// Helper function to get field label
function getFieldLabel(input) {
    // Try to find associated label
    const label = document.querySelector(`label[for="${input.id}"]`);
    if (label) {
        return label.textContent.replace('*', '').trim();
    }
    
    // Fallback to name or id with formatting
    const name = input.name || input.id || 'Unknown Field';
    return name.replace(/([A-Z])/g, ' $1')
               .replace(/^./, str => str.toUpperCase())
               .replace(/\s+/g, ' ')
               .trim();
}

// Helper function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Function to add error styling
function addErrorStyling(element) {
    element.classList.add('error');
    element.closest('.form-group')?.classList.add('error');
}

// Function to clear error styling
function clearErrorStyling(form) {
    const errorElements = form.querySelectorAll('.error');
    errorElements.forEach(element => {
        element.classList.remove('error');
    });
}

// Function to display validation errors
function displayValidationErrors(errors) {
    const outputDiv = document.getElementById('output');
    let errorHTML = '<div class="form-output-error">';
    errorHTML += '<h3>❌ Please Fix These Errors:</h3>';
    errorHTML += '<ul>';
    
    errors.forEach(error => {
        errorHTML += `<li>${escapeHtml(error)}</li>`;
    });
    
    errorHTML += '</ul>';
    errorHTML += '</div>';
    
    outputDiv.innerHTML = errorHTML;
    outputDiv.style.display = 'block';
    
    // Scroll to errors
    outputDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Function to display general errors
function displayError(message) {
    const outputDiv = document.getElementById('output');
    const errorHTML = `
        <div class="form-output-error">
            <h3>❌ Error</h3>
            <p>${escapeHtml(message)}</p>
        </div>
    `;
    
    outputDiv.innerHTML = errorHTML;
    outputDiv.style.display = 'block';
}

// Global function to clear form output (called by clear button)
function clearFormOutput() {
    const outputDiv = document.getElementById('output');
    if (outputDiv) {
        outputDiv.innerHTML = '';
        outputDiv.style.display = 'none';
    }
}

// Global function to reset form (optional utility)
function resetContactForm() {
    const form = document.getElementById('webForm');
    if (form) {
        form.reset();
        clearErrorStyling(form);
        clearFormOutput();
        console.log('Form reset successfully');
    }
}

// Add some additional event listeners for better UX
document.addEventListener('DOMContentLoaded', function() {
    // Remove error styling when user starts typing/selecting
    const form = document.getElementById('webForm');
    if (!form) return;
    
    // Add event listeners to remove error styling on user interaction
    const inputs = form.querySelectorAll('input, textarea, select');
    inputs.forEach(input => {
        input.addEventListener('input', function() {
            this.classList.remove('error');
            const formGroup = this.closest('.form-group');
            if (formGroup) {
                formGroup.classList.remove('error');
            }
        });
        
        input.addEventListener('change', function() {
            this.classList.remove('error');
            const formGroup = this.closest('.form-group');
            if (formGroup) {
                formGroup.classList.remove('error');
            }
            
            // Special handling for radio and checkbox groups
            if (this.type === 'radio' || this.type === 'checkbox') {
                const groupContainer = this.closest('.radio-group, .checkbox-group');
                if (groupContainer) {
                    groupContainer.classList.remove('error');
                }
            }
        });
    });
    
    // Add real-time email validation feedback
    const emailField = document.getElementById('emailAddress');
    if (emailField) {
        emailField.addEventListener('blur', function() {
            if (this.value.trim()) {
                const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailPattern.test(this.value.trim())) {
                    this.classList.add('error');
                    // You could add a tooltip or inline error message here
                } else {
                    this.classList.remove('error');
                }
            }
        });
    }
    
    // Add character counter for textarea fields
    const textareas = form.querySelectorAll('textarea');
    textareas.forEach(textarea => {
        textarea.addEventListener('input', function() {
            updateCharacterCount(this);
        });
        
        // Initialize character count display
        updateCharacterCount(textarea);
    });
});

// Function to update character count for textareas
function updateCharacterCount(textarea) {
    const maxLength = textarea.getAttribute('maxlength');
    if (!maxLength) return;
    
    const currentLength = textarea.value.length;
    const counterId = textarea.id + '-count';
    let counter = document.getElementById(counterId);
    
    if (!counter) {
        counter = document.createElement('div');
        counter.id = counterId;
        counter.className = 'character-count';
        textarea.parentNode.appendChild(counter);
    }
    
    counter.textContent = `${currentLength}/${maxLength} characters`;
    
    if (currentLength > maxLength * 0.9) {
        counter.classList.add('warning');
    } else {
        counter.classList.remove('warning');
    }
}

// Function to collect form statistics (for debugging/analytics)
function getFormStatistics() {
    const form = document.getElementById('webForm');
    if (!form) return null;
    
    const stats = {
        totalFields: 0,
        filledFields: 0,
        requiredFields: 0,
        filledRequiredFields: 0,
        fieldTypes: {}
    };
    
    const inputs = form.querySelectorAll('input:not([type="submit"]), textarea, select');
    
    inputs.forEach(input => {
        stats.totalFields++;
        
        // Count field types
        const type = input.type || input.tagName.toLowerCase();
        stats.fieldTypes[type] = (stats.fieldTypes[type] || 0) + 1;
        
        // Check if required
        if (input.hasAttribute('required') || input.name === 'services' || input.name === 'projectTimeline' || input.name === 'contactMethod') {
            stats.requiredFields++;
        }
        
        // Check if filled
        let isFilled = false;
        if (input.type === 'radio' || input.type === 'checkbox') {
            isFilled = input.checked;
        } else {
            isFilled = input.value && input.value.trim() !== '';
        }
        
        if (isFilled) {
            stats.filledFields++;
            if (input.hasAttribute('required')) {
                stats.filledRequiredFields++;
            }
        }
    });
    
    stats.completionPercentage = Math.round((stats.filledFields / stats.totalFields) * 100);
    stats.requiredCompletionPercentage = stats.requiredFields > 0 ? 
        Math.round((stats.filledRequiredFields / stats.requiredFields) * 100) : 100;
    
    return stats;
}

// Export functions for potential external use (if needed)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        validateForm,
        processFormData,
        clearFormOutput,
        resetContactForm,
        getFormStatistics
    };
}