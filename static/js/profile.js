document.addEventListener(
    "DOMContentLoaded",
    function () {

        // =====================================================
        // ELEMENTS
        // =====================================================

        const loading =
            document.getElementById(
                "profileLoading"
            );

        const errorMessage =
            document.getElementById(
                "profileError"
            );

        const successMessage =
            document.getElementById(
                "profileSuccess"
            );

        const profileContent =
            document.getElementById(
                "profileContent"
            );

        const profileForm =
            document.getElementById(
                "profileForm"
            );

        const editButton =
            document.getElementById(
                "editProfileButton"
            );

        const saveButton =
            document.getElementById(
                "saveProfileButton"
            );

        const saveFullProfileButton =
            document.getElementById(
                "saveFullProfileButton"
            );

        const cancelButton =
            document.getElementById(
                "cancelEditButton"
            );

        const profileActions =
            document.getElementById(
                "profileActions"
            );

        const deleteButton =
            document.getElementById(
                "deleteAccountButton"
            );

        const logoutButton =
            document.getElementById(
                "logoutButton"
            );


        const usernameInput =
            document.getElementById(
                "username"
            );

        const emailInput =
            document.getElementById(
                "email"
            );

        const phoneInput =
            document.getElementById(
                "phone"
            );

        const ageInput =
            document.getElementById(
                "age"
            );

        const majorInput =
            document.getElementById(
                "major"
            );


        const skillsList =
            document.getElementById(
                "skillsList"
            );

        const noSkills =
            document.getElementById(
                "noSkills"
            );

        const memberSince =
            document.getElementById(
                "memberSince"
            );

        const lastUpdated =
            document.getElementById(
                "lastUpdated"
            );

        const skillCount =
            document.getElementById(
                "skillCount"
            );


        // =====================================================
        // TOKEN
        // =====================================================

        const token =
            localStorage.getItem(
                "token"
            );


        if (!token) {

            window.location.href =
                "/login-page";

            return;

        }


        // =====================================================
        // ORIGINAL USER
        // =====================================================

        let originalUser = null;


        // =====================================================
        // SHOW ERROR
        // =====================================================

        function showError(message) {

            if (errorMessage) {

                errorMessage.textContent =
                    message;

                errorMessage.style.display =
                    "block";

            }


            if (successMessage) {

                successMessage.style.display =
                    "none";

            }

        }


        // =====================================================
        // SHOW SUCCESS
        // =====================================================

        function showSuccess(message) {

            if (successMessage) {

                successMessage.textContent =
                    message;

                successMessage.style.display =
                    "block";

            }


            if (errorMessage) {

                errorMessage.style.display =
                    "none";

            }


            setTimeout(
                function () {

                    if (successMessage) {

                        successMessage.style.display =
                            "none";

                    }

                },
                3000
            );

        }


        // =====================================================
        // FORMAT DATE
        // =====================================================

        function formatDate(dateValue) {

            if (!dateValue) {

                return "-";

            }


            const date =
                new Date(
                    dateValue
                );


            if (
                isNaN(
                    date.getTime()
                )
            ) {

                return "-";

            }


            return date.toLocaleDateString(
                "en-US",
                {
                    year: "numeric",
                    month: "long",
                    day: "numeric"
                }
            );

        }


        // =====================================================
        // ESCAPE HTML
        // =====================================================

        function escapeHTML(value) {

            if (
                value === null ||
                value === undefined
            ) {

                return "";

            }


            const div =
                document.createElement(
                    "div"
                );


            div.textContent =
                String(value);


            return div.innerHTML;

        }


        // =====================================================
        // LOAD PROFILE
        // =====================================================

        async function loadProfile() {

            if (loading) {

                loading.style.display =
                    "block";

            }


            if (profileContent) {

                profileContent.style.display =
                    "none";

            }


            try {

                const response =
                    await fetch(
                        "/api/users/me",
                        {
                            method: "GET",

                            headers: {

                                "Authorization":
                                    "Bearer " + token

                            }

                        }
                    );


                const data =
                    await response.json();


                if (
                    response.status === 401
                ) {

                    localStorage.removeItem(
                        "token"
                    );

                    localStorage.removeItem(
                        "user"
                    );


                    window.location.href =
                        "/login-page";

                    return;

                }


                if (!response.ok) {

                    throw new Error(
                        data.message ||
                        "Unable to load profile."
                    );

                }


                originalUser =
                    data.user;


                displayProfile(
                    data.user
                );


                if (loading) {

                    loading.style.display =
                        "none";

                }


                if (profileContent) {

                    profileContent.style.display =
                        "block";

                }


                await loadEnrolledCourses();

            }


            catch (error) {

                console.error(error);


                if (loading) {

                    loading.style.display =
                        "none";

                }


                showError(
                    error.message ||
                    "Unable to load profile."
                );

            }

        }


        // =====================================================
        // DISPLAY PROFILE
        // =====================================================

        function displayProfile(user) {

            usernameInput.value =
                user.username || "";


            emailInput.value =
                user.email || "";


            phoneInput.value =
                user.phone || "";


            ageInput.value =
                user.age || "";


            majorInput.value =
                user.major || "";


            memberSince.textContent =
                formatDate(
                    user.created_at
                );


            lastUpdated.textContent =
                formatDate(
                    user.updated_at
                );


            const userSkills =
                user.skills || [];


            skillCount.textContent =
                userSkills.length;


            displaySkills(
                userSkills
            );


            disableEditing();

        }


        // =====================================================
        // DISPLAY SKILLS
        // =====================================================

        function displaySkills(skills) {

            skillsList.innerHTML =
                "";


            if (
                !skills ||
                skills.length === 0
            ) {

                skillsList.style.display =
                    "none";

                noSkills.style.display =
                    "block";

                return;

            }


            skillsList.style.display =
                "grid";

            noSkills.style.display =
                "none";


            skills.forEach(
                function (skill) {

                    const skillCard =
                        document.createElement(
                            "div"
                        );


                    skillCard.className =
                        "profile-skill";


                    const header =
                        document.createElement(
                            "div"
                        );


                    header.className =
                        "profile-skill-header";


                    const name =
                        document.createElement(
                            "span"
                        );


                    name.className =
                        "profile-skill-name";


                    name.textContent =
                        skill.name;


                    const proficiency =
                        document.createElement(
                            "span"
                        );


                    proficiency.className =
                        "proficiency-badge";


                    proficiency.textContent =
                        skill.proficiency;


                    header.appendChild(
                        name
                    );


                    header.appendChild(
                        proficiency
                    );


                    const description =
                        document.createElement(
                            "p"
                        );


                    description.className =
                        "profile-skill-description";


                    description.textContent =
                        skill.description ||
                        "No description available.";


                    skillCard.appendChild(
                        header
                    );


                    skillCard.appendChild(
                        description
                    );


                    skillsList.appendChild(
                        skillCard
                    );

                }
            );

        }


        // =====================================================
        // ENABLE EDITING
        // =====================================================

        function enableEditing() {

            usernameInput.disabled =
                false;


            phoneInput.disabled =
                false;


            ageInput.disabled =
                false;


            majorInput.disabled =
                false;


            // EMAIL MUST NEVER BE EDITABLE

            emailInput.disabled =
                true;


            emailInput.readOnly =
                true;


            profileActions.style.display =
                "flex";


            editButton.style.display =
                "none";

        }


        // =====================================================
        // DISABLE EDITING
        // =====================================================

        function disableEditing() {

            usernameInput.disabled =
                true;


            emailInput.disabled =
                true;


            emailInput.readOnly =
                true;


            phoneInput.disabled =
                true;


            ageInput.disabled =
                true;


            majorInput.disabled =
                true;


            profileActions.style.display =
                "none";


            editButton.style.display =
                "block";

        }


        // =====================================================
        // EDIT PROFILE
        // =====================================================

        editButton.addEventListener(
            "click",
            function () {

                enableEditing();

            }
        );


        // =====================================================
        // CANCEL EDITING
        // =====================================================

        cancelButton.addEventListener(
            "click",
            function () {

                if (originalUser) {

                    displayProfile(
                        originalUser
                    );

                }

            }
        );


        // =====================================================
        // PATCH PROFILE
        // EMAIL IS NOT SENT
        // =====================================================

        profileForm.addEventListener(
            "submit",
            async function (event) {

                event.preventDefault();


                saveButton.disabled =
                    true;


                saveButton.textContent =
                    "Saving...";


                const updateData = {

                    username:
                        usernameInput.value.trim(),

                    phone:
                        phoneInput.value.trim() ||
                        null,

                    age:
                        ageInput.value
                            ? Number(
                                ageInput.value
                            )
                            : null,

                    major:
                        majorInput.value.trim() ||
                        null

                };


                try {

                    const response =
                        await fetch(
                            "/api/users/me",
                            {
                                method: "PATCH",

                                headers: {

                                    "Content-Type":
                                        "application/json",

                                    "Authorization":
                                        "Bearer " +
                                        token

                                },

                                body:
                                    JSON.stringify(
                                        updateData
                                    )

                            }
                        );


                    const data =
                        await response.json();


                    if (
                        response.status === 401
                    ) {

                        localStorage.removeItem(
                            "token"
                        );

                        localStorage.removeItem(
                            "user"
                        );


                        window.location.href =
                            "/login-page";

                        return;

                    }


                    if (!response.ok) {

                        throw new Error(
                            data.message ||
                            "Unable to update profile."
                        );

                    }


                    showSuccess(
                        "Profile updated successfully!"
                    );


                    await loadProfile();

                }


                catch (error) {

                    console.error(error);


                    showError(
                        error.message ||
                        "Unable to update profile."
                    );

                }


                finally {

                    saveButton.disabled =
                        false;

                    saveButton.textContent =
                        "Save Changes";

                }

            }
        );


        // =====================================================
        // PUT FULL PROFILE
        // EMAIL IS NOT SENT
        // =====================================================

        saveFullProfileButton.addEventListener(
            "click",
            async function () {

                saveFullProfileButton.disabled =
                    true;


                saveFullProfileButton.textContent =
                    "Saving...";


                const fullProfile = {

                    username:
                        usernameInput.value.trim(),

                    phone:
                        phoneInput.value.trim() ||
                        null,

                    age:
                        ageInput.value
                            ? Number(
                                ageInput.value
                            )
                            : null,

                    major:
                        majorInput.value.trim() ||
                        null

                };


                try {

                    const response =
                        await fetch(
                            "/api/users/me",
                            {
                                method: "PUT",

                                headers: {

                                    "Content-Type":
                                        "application/json",

                                    "Authorization":
                                        "Bearer " +
                                        token

                                },

                                body:
                                    JSON.stringify(
                                        fullProfile
                                    )

                            }
                        );


                    const data =
                        await response.json();


                    if (
                        response.status === 401
                    ) {

                        localStorage.removeItem(
                            "token"
                        );

                        localStorage.removeItem(
                            "user"
                        );


                        window.location.href =
                            "/login-page";

                        return;

                    }


                    if (!response.ok) {

                        throw new Error(
                            data.message ||
                            "Unable to update profile."
                        );

                    }


                    showSuccess(
                        "Full profile updated successfully!"
                    );


                    await loadProfile();

                }


                catch (error) {

                    console.error(error);


                    showError(
                        error.message ||
                        "Unable to update profile."
                    );

                }


                finally {

                    saveFullProfileButton.disabled =
                        false;

                    saveFullProfileButton.textContent =
                        "Save Full Profile";

                }

            }
        );


        // =====================================================
        // DELETE ACCOUNT
        // SOFT DELETE
        // =====================================================

        deleteButton.addEventListener(
            "click",
            async function () {

                const confirmed =
                    confirm(
                        "Are you sure you want to delete your account?"
                    );


                if (!confirmed) {

                    return;

                }


                deleteButton.disabled =
                    true;


                deleteButton.textContent =
                    "Deleting...";


                try {

                    const response =
                        await fetch(
                            "/api/users/me",
                            {
                                method: "DELETE",

                                headers: {

                                    "Authorization":
                                        "Bearer " +
                                        token

                                }

                            }
                        );


                    const data =
                        await response.json();


                    if (!response.ok) {

                        throw new Error(
                            data.message ||
                            "Unable to delete account."
                        );

                    }


                    localStorage.removeItem(
                        "token"
                    );

                    localStorage.removeItem(
                        "user"
                    );


                    alert(
                        "Your account has been deleted."
                    );


                    window.location.href =
                        "/login-page";

                }


                catch (error) {

                    console.error(error);


                    showError(
                        error.message ||
                        "Unable to delete account."
                    );


                    deleteButton.disabled =
                        false;


                    deleteButton.textContent =
                        "Delete My Account";

                }

            }
        );


        // =====================================================
        // LOGOUT
        // =====================================================

        if (logoutButton) {

            logoutButton.addEventListener(
                "click",
                function () {

                    localStorage.removeItem(
                        "token"
                    );

                    localStorage.removeItem(
                        "user"
                    );


                    window.location.href =
                        "/login-page";

                }
            );

        }


        // =====================================================
        // LOAD ENROLLED COURSES
        // =====================================================

        async function loadEnrolledCourses() {

            const enrollmentLoading =
                document.getElementById(
                    "enrollmentLoading"
                );

            const enrollmentError =
                document.getElementById(
                    "enrollmentError"
                );

            const enrolledCourses =
                document.getElementById(
                    "enrolledCourses"
                );

            const noEnrollments =
                document.getElementById(
                    "noEnrollments"
                );


            try {

                enrollmentLoading.style.display =
                    "block";


                enrollmentError.textContent =
                    "";


                enrolledCourses.innerHTML =
                    "";


                noEnrollments.style.display =
                    "none";


                const response =
                    await fetch(
                        "/api/users/me/enrollments",
                        {
                            method: "GET",

                            headers: {

                                "Authorization":
                                    "Bearer " +
                                    token

                            }

                        }
                    );


                const data =
                    await response.json();


                if (
                    response.status === 401
                ) {

                    localStorage.removeItem(
                        "token"
                    );

                    localStorage.removeItem(
                        "user"
                    );


                    window.location.href =
                        "/login-page";

                    return;

                }


                if (!response.ok) {

                    throw new Error(
                        data.message ||
                        "Unable to load enrolled courses."
                    );

                }


                enrollmentLoading.style.display =
                    "none";


                const courses =
                    data.courses || [];


                if (
                    courses.length === 0
                ) {

                    noEnrollments.style.display =
                        "block";

                    return;

                }


                // =============================================
                // DISPLAY COURSES
                // =============================================

                courses.forEach(
                    function (course) {

                        const card =
                            document.createElement(
                                "div"
                            );


                        card.className =
                            "enrolled-course-card";


                        card.innerHTML = `

                            <div class="enrolled-course-content">

                                <h3>
                                    ${escapeHTML(
                                        course.title
                                    )}
                                </h3>


                                <p>

                                    <strong>
                                        Instructor:
                                    </strong>

                                    ${escapeHTML(
                                        course.instructor
                                    )}

                                </p>


                                <p class="enrolled-course-description">

                                    ${escapeHTML(
                                        course.description
                                    )}

                                </p>


                                <p class="enrolled-date">

                                    Enrolled:
                                    ${formatDate(
                                        course.enrolled_at
                                    )}

                                </p>


                                <div class="enrollment-buttons">

                                    <button
                                        type="button"
                                        class="primary-button view-enrolled-course"
                                        data-course-id="${course.course_id}"
                                    >
                                        View Course
                                    </button>


                                    <button
                                        type="button"
                                        class="delete-enrollment-button"
                                        data-course-id="${course.course_id}"
                                    >
                                        Cancel Enrollment
                                    </button>

                                </div>

                            </div>

                        `;


                        enrolledCourses.appendChild(
                            card
                        );

                    }
                );


                // =============================================
                // VIEW COURSE
                // =============================================

                const viewButtons =
                    document.querySelectorAll(
                        ".view-enrolled-course"
                    );


                viewButtons.forEach(
                    function (button) {

                        button.addEventListener(
                            "click",
                            function () {

                                const courseId =
                                    button.dataset.courseId;


                                window.location.href =
                                    "/course-details-page?id=" +
                                    courseId;

                            }
                        );

                    }
                );


                // =============================================
                // CANCEL ENROLLMENT
                // =============================================

                const deleteEnrollmentButtons =
                    document.querySelectorAll(
                        ".delete-enrollment-button"
                    );


                deleteEnrollmentButtons.forEach(
                    function (button) {

                        button.addEventListener(
                            "click",
                            async function () {

                                const courseId =
                                    button.dataset.courseId;


                                const confirmed =
                                    confirm(
                                        "Are you sure you want to cancel this enrollment?"
                                    );


                                if (!confirmed) {

                                    return;

                                }


                                button.disabled =
                                    true;


                                button.textContent =
                                    "Cancelling...";


                                try {

                                    const response =
                                        await fetch(
                                            `/api/courses/${courseId}/enroll`,
                                            {
                                                method: "DELETE",

                                                headers: {

                                                    "Authorization":
                                                        "Bearer " +
                                                        token

                                                }

                                            }
                                        );


                                    const data =
                                        await response.json();


                                    if (
                                        response.status ===
                                        401
                                    ) {

                                        localStorage.removeItem(
                                            "token"
                                        );

                                        localStorage.removeItem(
                                            "user"
                                        );


                                        window.location.href =
                                            "/login-page";

                                        return;

                                    }


                                    if (!response.ok) {

                                        throw new Error(
                                            data.message ||
                                            "Unable to cancel enrollment."
                                        );

                                    }


                                    showSuccess(
                                        "Enrollment cancelled successfully!"
                                    );


                                    await loadEnrolledCourses();

                                }


                                catch (error) {

                                    console.error(
                                        "Cancel Enrollment Error:",
                                        error
                                    );


                                    showError(
                                        error.message ||
                                        "Unable to cancel enrollment."
                                    );


                                    button.disabled =
                                        false;


                                    button.textContent =
                                        "Cancel Enrollment";

                                }

                            }
                        );

                    }
                );

            }


            catch (error) {

                console.error(
                    "Enrollment Error:",
                    error
                );


                enrollmentLoading.style.display =
                    "none";


                enrollmentError.textContent =
                    error.message ||
                    "Unable to load enrolled courses.";

            }

        }


        // =====================================================
        // START
        // =====================================================

        loadProfile();

    }
);