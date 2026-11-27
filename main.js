import './style.css';
import { supabase } from '@supabase/supabase-js';

// Authentication elements
const authForm = document.querySelector('#auth-form');
const emailInput = document.querySelector('#auth-email');
const passwordInput = document.querySelector('#auth-password');
const signupButton = document.querySelector('#signup-button');
const signinButton = document.querySelector('#signin-button');
const signoutButton = document.querySelector('#signout-button');
const authStatus = document.querySelector('#auth-status');

// Student elements
const recordsPanel = document.querySelector('#records-panel');
const studentForm = document.querySelector('#student-form');
const studentId = document.querySelector('#student-id');
const studentNo = document.querySelector('#student-no');
const fullName = document.querySelector('#full-name');
const studentEmail = document.querySelector('#student-email');
const appStatus = document.querySelector('#app-status');
const studentList = document.querySelector('#student-list');
const cancelEditButton = document.querySelector('#cancel-edit');
const refreshButton = document.querySelector('#refresh-button');

let currentUser = null;

// Display messages
function showMessage(element, message) {
    if (element) {
        element.textContent = message;
    }
}

// Clear student form
function clearStudentForm() {
    studentForm.reset();
    studentId.value = '';
}

// Load student records
async function loadStudents() {
    if (!currentUser) return;

    showMessage(appStatus, 'Loading records...');

    const { data, error } = await supabase
        .from('students')
        .select('id, student_no, full_name, email, created_at')
        .order('full_name', { ascending: true });

    if (error) {
        showMessage(
            appStatus,
            `Could not load records: ${error.message}`
        );
        return;
    }

    studentList.replaceChildren();

    if (!data || data.length === 0) {
        showMessage(
            appStatus,
            'No records yet. Add your first student record.'
        );
        return;
    }

    for (const student of data) {
        const li = document.createElement('li');

        const details = document.createElement('span');

        details.textContent =
            `${student.student_no} — ${student.full_name}` +
            (student.email ? ` (${student.email})` : '');

        li.appendChild(details);

        // EDIT BUTTON
        const editButton = document.createElement('button');

        editButton.type = 'button';
        editButton.textContent = 'Edit';

        editButton.addEventListener('click', () => {
            studentId.value = student.id;
            studentNo.value = student.student_no;
            fullName.value = student.full_name;
            studentEmail.value = student.email || '';

            showMessage(
                appStatus,
                'Editing selected record. Change the fields and save.'
            );

            studentNo.focus();
        });

        // DELETE BUTTON
        const deleteButton = document.createElement('button');

        deleteButton.type = 'button';
        deleteButton.textContent = 'Delete';

        deleteButton.addEventListener('click', async () => {
            const confirmed = confirm(
                `Are you sure you want to delete ${student.full_name}?`
            );

            if (!confirmed) return;

            showMessage(appStatus, 'Deleting record...');

            const { error: deleteError } = await supabase
                .from('students')
                .delete()
                .eq('id', student.id);

            if (deleteError) {
                showMessage(
                    appStatus,
                    `Delete failed: ${deleteError.message}`
                );
                return;
            }

            if (studentId.value === String(student.id)) {
                clearStudentForm();
            }

            showMessage(appStatus, 'Record deleted successfully.');

            await loadStudents();
        });

        li.append(' ', editButton, ' ', deleteButton);

        studentList.appendChild(li);
    }

    showMessage(
        appStatus,
        `${data.length} student record(s) loaded successfully.`
    );
}

// Update authentication session
async function updateSession() {
    const { data, error } = await supabase.auth.getSession();

    if (error) {
        showMessage(authStatus, error.message);
        return;
    }

    currentUser = data.session?.user ?? null;

    recordsPanel.hidden = !currentUser;
    signoutButton.hidden = !currentUser;
    signupButton.hidden = !!currentUser;
    signinButton.hidden = !!currentUser;

    emailInput.disabled = !!currentUser;
    passwordInput.disabled = !!currentUser;

    if (currentUser) {
        showMessage(
            authStatus,
            `Signed in as ${currentUser.email}`
        );

        await loadStudents();
    } else {
        showMessage(
            authStatus,
            'Sign in or create a test account to continue.'
        );

        studentList.replaceChildren();
        showMessage(appStatus, '');
        clearStudentForm();
    }
}

// SIGN IN
authForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email || !password) {
        showMessage(authStatus, 'Please enter your email and password.');
        return;
    }

    showMessage(authStatus, 'Signing in...');

    const { error } = await supabase.auth.signInWithPassword({
        email,
        password
    });

    if (error) {
        showMessage(
            authStatus,
            `Sign in failed: ${error.message}`
        );
        return;
    }

    showMessage(authStatus, 'Signed in successfully.');

    await updateSession();
});

// SIGN UP
signupButton.addEventListener('click', async () => {
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email || password.length < 6) {
        showMessage(
            authStatus,
            'Enter an email and a password with at least 6 characters.'
        );
        return;
    }

    showMessage(authStatus, 'Creating account...');

    const { data, error } = await supabase.auth.signUp({
        email,
        password
    });

    if (error) {
        showMessage(
            authStatus,
            `Sign-up failed: ${error.message}`
        );
        return;
    }

    if (data.session) {
        showMessage(
            authStatus,
            'Account created and signed in successfully.'
        );
    } else {
        showMessage(
            authStatus,
            'Account created. Check your email for a confirmation link if email confirmation is enabled.'
        );
    }

    await updateSession();
});

// SIGN OUT
signoutButton.addEventListener('click', async () => {
    showMessage(authStatus, 'Signing out...');

    const { error } = await supabase.auth.signOut();

    if (error) {
        showMessage(
            authStatus,
            `Sign out failed: ${error.message}`
        );
        return;
    }

    showMessage(authStatus, 'Signed out successfully.');

    await updateSession();
});

// ADD OR UPDATE STUDENT
studentForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!currentUser) {
        showMessage(appStatus, 'Please sign in first.');
        return;
    }

    const record = {
        student_no: studentNo.value.trim(),
        full_name: fullName.value.trim(),
        email: studentEmail.value.trim() || null
    };

    if (!record.student_no || !record.full_name) {
        showMessage(
            appStatus,
            'Student number and full name are required.'
        );
        return;
    }

    showMessage(appStatus, 'Saving student record...');

    let result;

    if (studentId.value) {
        // UPDATE EXISTING RECORD
        result = await supabase
            .from('students')
            .update(record)
            .eq('id', studentId.value);
    } else {
        // INSERT NEW RECORD
        result = await supabase
            .from('students')
            .insert([record]);
    }

    if (result.error) {
        showMessage(
            appStatus,
            `Save failed: ${result.error.message}`
        );
        return;
    }

    clearStudentForm();

    showMessage(
        appStatus,
        'Student record saved successfully.'
    );

    await loadStudents();
});

// CANCEL EDIT
cancelEditButton.addEventListener('click', () => {
    clearStudentForm();

    showMessage(appStatus, 'Editing cancelled.');
});

// REFRESH RECORDS
refreshButton.addEventListener('click', () => {
    loadStudents();
});

// LISTEN FOR AUTHENTICATION CHANGES
supabase.auth.onAuthStateChange((event, session) => {
    currentUser = session?.user ?? null;

    // Refresh UI after authentication event processing.
    if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' ||
        event === 'TOKEN_REFRESHED' || event === 'INITIAL_SESSION') {
        setTimeout(() => {
            updateSession();
        }, 0);
    }
});

