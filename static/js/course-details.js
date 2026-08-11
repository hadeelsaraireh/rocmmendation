document.addEventListener(
    "DOMContentLoaded",
    function () {

        // =====================================================
        // ELEMENTS
        // =====================================================

        const loading =
            document.getElementById("courseLoading");

        const error =
            document.getElementById("courseError");

        const details =
            document.getElementById("courseDetails");

        const title =
            document.getElementById("courseTitle");

        const instructor =
            document.getElementById("courseInstructor");

        const description =
            document.getElementById("courseDescription");

        const skills =
            document.getElementById("courseSkills");

        const instructorName =
            document.getElementById("instructorName");

        const enrollButton =
            document.getElementById("enrollButton");

        const enrollmentMessage =
            document.getElementById("enrollmentMessage");

        const logoutButton =
            document.getElementById("logoutButton");


        // =====================================================
        // GET COURSE ID FROM URL
        // =====================================================

        const params =
            new URLSearchParams(
                window.location.search
            );

        const courseId =
            params.get("id");


        // =====================================================
        // CHECK COURSE ID
        // =====================================================

        if (!courseId) {

            loading.style.display =
                "none";

            error.textContent =
                "Course not found.";

            return;
        }


        // =====================================================
        // LOAD COURSE
        // =====================================================

        async function loadCourse() {

            try {

                const response =
                    await fetch(
                        `/api/courses/${courseId}`
                    );


                const data =
                    await response.json();


                if (!response.ok) {

                    throw new Error(
                        data.message ||
                        "Unable to load course."
                    );
                }


                // Hide loading

                loading.style.display =
                    "none";


                // Show details

                details.style.display =
                    "block";


                // =================================================
                // COURSE INFORMATION
                // =================================================

                title.textContent =
                    data.title;


                instructor.textContent =
                    "Instructor: " +
                    data.instructor;


                instructorName.textContent =
                    data.instructor;


                description.textContent =
                    data.description;


                // =================================================
                // SKILLS
                // =================================================

                skills.innerHTML = "";


                const skillList =
                    String(
                        data.skill_requirements || ""
                    )
                    .split(",")
                    .map(
                        function (skill) {

                            return skill.trim();

                        }
                    )
                    .filter(
                        function (skill) {

                            return skill !== "";

                        }
                    );


                skillList.forEach(
                    function (skill) {

                        const tag =
                            document.createElement(
                                "span"
                            );


                        tag.className =
                            "skill-tag";


                        tag.textContent =
                            skill;


                        skills.appendChild(
                            tag
                        );

                    }
                );

            }

            catch (err) {

                console.error(err);


                loading.style.display =
                    "none";


                error.textContent =
                    "Unable to load course.";

            }

        }


        // =====================================================
        // ENROLL BUTTON
        // =====================================================

        if (enrollButton) {

            enrollButton.addEventListener(
                "click",
                async function () {

                    // ---------------------------------------------
                    // Get token
                    // ---------------------------------------------

                    const token =
                        localStorage.getItem(
                            "token"
                        );


                    // ---------------------------------------------
                    // Check login
                    // ---------------------------------------------

                    if (!token) {

                        enrollmentMessage.textContent =
                            "Please login first.";

                        enrollmentMessage.style.color =
                            "#dc2626";

                        return;
                    }


                    // ---------------------------------------------
                    // Disable button
                    // ---------------------------------------------

                    enrollButton.disabled =
                        true;

                    enrollButton.textContent =
                        "Enrolling...";


                    enrollmentMessage.textContent =
                        "";


                    try {

                        // -----------------------------------------
                        // Send enrollment request
                        // -----------------------------------------

                        const response =
                            await fetch(
                                `/api/courses/${courseId}/enroll`,
                                {
                                    method: "POST",

                                    headers: {
                                        "Authorization":
                                            "Bearer " + token
                                    }
                                }
                            );


                        const data =
                            await response.json();


                        console.log(
                            "Enrollment response:",
                            data
                        );


                        // -----------------------------------------
                        // Authentication error
                        // -----------------------------------------

                        if (response.status === 401) {

                            enrollmentMessage.textContent =
                                "Your login session is invalid. Please login again.";

                            enrollmentMessage.style.color =
                                "#dc2626";

                            enrollButton.disabled =
                                false;

                            enrollButton.textContent =
                                "Enroll in Course";

                            return;
                        }


                        // -----------------------------------------
                        // Already enrolled
                        // -----------------------------------------

                        if (response.status === 400) {

                            enrollmentMessage.textContent =
                                data.message ||
                                "You are already enrolled in this course.";

                            enrollmentMessage.style.color =
                                "#d97706";

                            enrollButton.disabled =
                                true;

                            enrollButton.textContent =
                                "Already Enrolled";

                            return;
                        }


                        // -----------------------------------------
                        // Course not found
                        // -----------------------------------------

                        if (response.status === 404) {

                            enrollmentMessage.textContent =
                                data.message ||
                                "Course not found.";

                            enrollmentMessage.style.color =
                                "#dc2626";

                            enrollButton.disabled =
                                false;

                            enrollButton.textContent =
                                "Enroll in Course";

                            return;
                        }


                        // -----------------------------------------
                        // Other errors
                        // -----------------------------------------

                        if (!response.ok) {

                            enrollmentMessage.textContent =
                                data.message ||
                                "Unable to enroll in this course.";

                            enrollmentMessage.style.color =
                                "#dc2626";

                            enrollButton.disabled =
                                false;

                            enrollButton.textContent =
                                "Enroll in Course";

                            return;
                        }


                        // -----------------------------------------
                        // SUCCESS
                        // -----------------------------------------

                        enrollmentMessage.textContent =
                            "Successfully enrolled in this course!";

                        enrollmentMessage.style.color =
                            "#16a34a";


                        enrollButton.textContent =
                            "Enrolled";


                        enrollButton.disabled =
                            true;

                    }

                    catch (err) {

                        console.error(err);


                        enrollmentMessage.textContent =
                            "Unable to connect to the server.";

                        enrollmentMessage.style.color =
                            "#dc2626";


                        enrollButton.disabled =
                            false;

                        enrollButton.textContent =
                            "Enroll in Course";

                    }

                }
            );

        }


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
        // START
        // =====================================================

        loadCourse();

    }
);