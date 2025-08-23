// Google Calendar Integration

// Function to create a Google Calendar link for an event
function createGoogleCalendarLink(eventDetails) {
    const {
        title = 'Doctor Appointment',
        startDate,
        endDate,
        description = 'Medical appointment scheduled through chatbot',
        location = ''
    } = eventDetails;

    // Format dates for Google Calendar URL
    const formatDate = (date) => {
        return date.replace(/[-:]/g, '').replace('.000', 'Z');
    };

    // Create the Google Calendar URL with notification settings
    const baseUrl = 'https://calendar.google.com/calendar/render';
    const params = new URLSearchParams({
        action: 'TEMPLATE',
        text: encodeURIComponent(title),
        dates: `${formatDate(startDate)}/${formatDate(endDate)}`,
        details: encodeURIComponent(description),
        location: encodeURIComponent(location),
        add: ['email'],  // Add email notification
        src: 'default',  // Use default calendar
        sf: true,        // Show form
        output: 'xml'    // Required for notifications
    });

    // Add reminder parameters (3 hours = 180 minutes)
    params.append('reminders[0][method]', 'email');
    params.append('reminders[0][minutes]', '180');

    return `${baseUrl}?${params.toString()}`;
}

// Function to convert 12-hour format to 24-hour format
function convertTo24Hour(time12h) {
    const [time, modifier] = time12h.split(' ');
    let [hours, minutes] = time.split(':');

    if (hours === '12') {
        hours = '00';
    }

    if (modifier.toLowerCase() === 'pm') {
        hours = parseInt(hours, 10) + 12;
    }

    return `${hours.padStart(2, '0')}:${minutes}`;
}

// Function to get the next occurrence of a specified day
function getNextDayOccurrence(dayName) {
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const today = new Date();
    const targetDay = days.indexOf(dayName.toLowerCase());
    const todayDay = today.getDay();
    
    let daysUntilTarget = targetDay - todayDay;
    if (daysUntilTarget <= 0) {
        daysUntilTarget += 7;
    }
    
    const targetDate = new Date(today);
    targetDate.setDate(today.getDate() + daysUntilTarget);
    return targetDate.toISOString().split('T')[0];
}

// Function to generate a calendar link for an appointment
function generateAppointmentLink(day, time, doctorName) {
    // Get the next occurrence of the selected day
    const appointmentDate = getNextDayOccurrence(day);
    
    // Convert time to 24-hour format and ensure proper timezone handling
    const time24h = convertTo24Hour(time);
    
    // Create a proper ISO string for the start time
    const startDateTime = new Date(`${appointmentDate}T${time24h}:00`);
    const startDateTimeISO = startDateTime.toISOString();
    
    // Set appointment duration to 1 hour
    const endDateTime = new Date(startDateTime);
    endDateTime.setHours(endDateTime.getHours() + 1);
    const endDateTimeISO = endDateTime.toISOString();

    const eventDetails = {
        title: `Doctor Appointment with ${doctorName}`,
        startDate: startDateTimeISO,
        endDate: endDateTimeISO,
        description: `Medical appointment with ${doctorName}. You will receive an email notification 3 hours before the appointment.`
    };

    return createGoogleCalendarLink(eventDetails);
}

// Function to add a calendar link to appointment confirmation
function addCalendarLinkToConfirmation(doctor, day, time) {
    const calendarLink = generateAppointmentLink(day, time, doctor);
    const button = document.createElement('button');
    button.className = 'google-calendar-button';
    button.innerHTML = '<i class="fas fa-calendar-plus"></i> Add to Google Calendar';
    button.onclick = () => {
        window.open(calendarLink, '_blank', 'noopener,noreferrer');
    };
    
    // Create a container for the button
    const buttonContainer = document.createElement('div');
    buttonContainer.className = 'message bot-message';
    buttonContainer.appendChild(button);
    
    // Add the button to the chat
    document.getElementById('chatBox').appendChild(buttonContainer);
}
