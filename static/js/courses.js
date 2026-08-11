document.addEventListener("DOMContentLoaded", function () {

    // =====================================================
    // ELEMENTS
    // =====================================================

    const courseGrid =
        document.getElementById("courseGrid");

    const loading =
        document.getElementById("loading");

    const emptyState =
        document.getElementById("emptyState");

    const errorMessage =
        document.getElementById("errorMessage");

    const courseCount =
        document.getElementById("courseCount");


    const searchForm =
        document.getElementById("searchForm");

    const searchInput =
        document.getElementById("searchInput");


    const instructorFilter =
        document.getElementById("instructorFilter");

    const filterButton =
        document.getElementById("filterButton");

    const logoutButton =
        document.getElementById("logoutButton");


    // =====================================================
    // SKILL DROPDOWN
    // =====================================================

    const skillButton =
        document.getElementById("skillButton");

    const skillMenu =
        document.getElementById("skillMenu");

    const skillButtonText =
        document.getElementById("skillButtonText");


    let selectedSkill = "";


    // =====================================================
    // SORT DROPDOWN
    // =====================================================

    const sortButton =
        document.getElementById("sortButton");

    const sortMenu =
        document.getElementById("sortMenu");

    const sortButtonText =
        document.getElementById("sortButtonText");


    let selectedSort = "title";


    // =====================================================
    // ALL COURSES
    // =====================================================

    let allCourses = [];


    // =====================================================
    // SKILL DROPDOWN - OPEN / CLOSE
    // =====================================================

    skillButton.addEventListener(
        "click",
        function (event) {

            event.stopPropagation();

            skillMenu.classList.toggle("show");

            sortMenu.classList.remove("show");

        }
    );


    // =====================================================
    // SKILL OPTIONS
    // =====================================================

    const skillOptions =
        skillMenu.querySelectorAll(
            ".dropdown-option"
        );


    skillOptions.forEach(
        function (option) {

            option.addEventListener(
                "click",
                function (event) {

                    event.stopPropagation();

                    selectedSkill =
                        this.dataset.value;


                    skillButtonText.textContent =
                        this.textContent.trim();


                    skillMenu.classList.remove(
                        "show"
                    );

                }
            );

        }
    );


    // =====================================================
    // SORT DROPDOWN - OPEN / CLOSE
    // =====================================================

    sortButton.addEventListener(
        "click",
        function (event) {

            event.stopPropagation();

            sortMenu.classList.toggle("show");

            skillMenu.classList.remove("show");

        }
    );


    // =====================================================
    // SORT OPTIONS
    // =====================================================

    const sortOptions =
        sortMenu.querySelectorAll(
            ".dropdown-option"
        );


    sortOptions.forEach(
        function (option) {

            option.addEventListener(
                "click",
                function (event) {

                    event.stopPropagation();

                    selectedSort =
                        this.dataset.value;


                    sortButtonText.textContent =
                        this.textContent.trim();


                    sortMenu.classList.remove(
                        "show"
                    );

                }
            );

        }
    );


    // =====================================================
    // CLOSE DROPDOWNS WHEN CLICKING OUTSIDE
    // =====================================================

    document.addEventListener(
        "click",
        function () {

            skillMenu.classList.remove(
                "show"
            );

            sortMenu.classList.remove(
                "show"
            );

        }
    );


    // =====================================================
    // GET COURSES
    // =====================================================

    async function getCourses() {

        loading.style.display = "block";

        errorMessage.textContent = "";

        emptyState.style.display = "none";


        try {

            const response =
                await fetch(
                    "/api/courses?limit=100"
                );


            const data =
                await response.json();


            if (!response.ok) {

                throw new Error(
                    data.message ||
                    "Failed to load courses."
                );

            }


            allCourses =
                data.courses || [];


            loading.style.display = "none";


            displayCourses(
                allCourses
            );

        }

        catch (error) {

            console.error(
                "COURSES ERROR:",
                error
            );


            loading.style.display = "none";


            errorMessage.textContent =
                "Unable to load courses.";

        }

    }


    // =====================================================
    // APPLY FILTERS
    // =====================================================

    function applyFilters() {

        let filteredCourses =
            [...allCourses];


        // =================================================
        // SEARCH
        // =================================================

        const search =
            searchInput.value
                .trim()
                .toLowerCase();


        if (search !== "") {

            filteredCourses =
                filteredCourses.filter(
                    function (course) {

                        return (

                            String(
                                course.title || ""
                            )
                            .toLowerCase()
                            .includes(search)

                            ||

                            String(
                                course.description || ""
                            )
                            .toLowerCase()
                            .includes(search)

                            ||

                            String(
                                course.instructor || ""
                            )
                            .toLowerCase()
                            .includes(search)

                            ||

                            String(
                                course.skill_requirements || ""
                            )
                            .toLowerCase()
                            .includes(search)

                        );

                    }
                );

        }


        // =================================================
        // SKILL
        // =================================================

        if (selectedSkill !== "") {

            const selectedSkillLower =
                selectedSkill
                    .trim()
                    .toLowerCase();


            filteredCourses =
                filteredCourses.filter(
                    function (course) {

                        const skills =
                            String(
                                course.skill_requirements || ""
                            )
                            .toLowerCase()
                            .split(",")
                            .map(
                                function (skill) {

                                    return skill.trim();

                                }
                            );


                        return skills.includes(
                            selectedSkillLower
                        );

                    }
                );

        }


        // =================================================
        // INSTRUCTOR
        // =================================================

        const instructor =
            instructorFilter.value
                .trim()
                .toLowerCase();


        if (instructor !== "") {

            filteredCourses =
                filteredCourses.filter(
                    function (course) {

                        return String(
                            course.instructor || ""
                        )
                        .toLowerCase()
                        .includes(
                            instructor
                        );

                    }
                );

        }


        // =================================================
        // SORT
        // =================================================

        if (selectedSort === "title") {

            filteredCourses.sort(
                function (a, b) {

                    return String(
                        a.title || ""
                    ).localeCompare(
                        String(
                            b.title || ""
                        )
                    );

                }
            );

        }


        if (selectedSort === "newest") {

            filteredCourses.sort(
                function (a, b) {

                    return new Date(
                        b.created_at
                    ) - new Date(
                        a.created_at
                    );

                }
            );

        }


        // =================================================
        // DISPLAY
        // =================================================

        displayCourses(
            filteredCourses
        );

    }


    // =====================================================
    // DISPLAY COURSES
    // =====================================================

    function displayCourses(courses) {

        courseGrid.innerHTML = "";

        emptyState.style.display = "none";


        courseCount.textContent =
            courses.length +
            " course(s) found";


        if (courses.length === 0) {

            emptyState.style.display =
                "block";

            return;

        }


        courses.forEach(
            function (course) {

                const card =
                    document.createElement(
                        "article"
                    );


                card.className =
                    "course-card";


                // =================================================
                // SKILLS
                // =================================================

                const skills =
                    String(
                        course.skill_requirements || ""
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


                let skillHTML = "";


                skills.forEach(
                    function (skill) {

                        skillHTML += `

                            <span class="skill-tag">
                                ${escapeHTML(skill)}
                            </span>

                        `;

                    }
                );


                // =================================================
                // CARD
                // =================================================

                card.innerHTML = `

                    <div class="course-image">
                        📚
                    </div>


                    <div class="course-content">

                        <h3>
                            ${escapeHTML(
                                course.title
                            )}
                        </h3>


                        <p class="instructor">

                            Instructor:
                            ${escapeHTML(
                                course.instructor
                            )}

                        </p>


                        <p class="course-description">

                            ${escapeHTML(
                                course.description
                            )}

                        </p>


                        <div class="skill-tags">

                            ${skillHTML}

                        </div>


                        <button
                            type="button"
                            class="details-button"
                        >
                            View Details
                        </button>

                    </div>

                `;


                // =================================================
                // DETAILS BUTTON
                // =================================================

                const detailsButton =
                    card.querySelector(
                        ".details-button"
                    );


                detailsButton.addEventListener(
                    "click",
                    function () {

                        window.location.href =
                            "/course-details-page?id=" +
                            course.id;

                    }
                );


                courseGrid.appendChild(
                    card
                );

            }
        );

    }


    // =====================================================
    // SEARCH
    // =====================================================

    searchForm.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();

            applyFilters();

        }
    );


    // =====================================================
    // APPLY FILTER BUTTON
    // =====================================================

    filterButton.addEventListener(
        "click",
        function (event) {

            event.preventDefault();

            applyFilters();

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
    // ESCAPE HTML
    // =====================================================

    function escapeHTML(value) {

        if (
            value === null ||
            value === undefined
        ) {

            return "";

        }


        return String(value)
            .replaceAll(
                "&",
                "&amp;"
            )
            .replaceAll(
                "<",
                "&lt;"
            )
            .replaceAll(
                ">",
                "&gt;"
            )
            .replaceAll(
                '"',
                "&quot;"
            )
            .replaceAll(
                "'",
                "&#039;"
            );

    }


    // =====================================================
    // START
    // =====================================================

    getCourses();

});