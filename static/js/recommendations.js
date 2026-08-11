document.addEventListener(
    "DOMContentLoaded",
    function () {


        // =====================================================
        // ELEMENTS
        // =====================================================

        const loading =
            document.getElementById(
                "recommendationLoading"
            );


        const errorMessage =
            document.getElementById(
                "recommendationError"
            );


        const emptyState =
            document.getElementById(
                "recommendationEmpty"
            );


        const grid =
            document.getElementById(
                "recommendationGrid"
            );


        const refreshButton =
            document.getElementById(
                "refreshRecommendations"
            );


        const logoutButton =
            document.getElementById(
                "logoutButton"
            );


        // =====================================================
        // TOKEN
        // =====================================================

        const token =
            localStorage.getItem("token");


        if (!token) {

            window.location.href =
                "/login-page";

            return;

        }


        // =====================================================
        // LOAD RECOMMENDATIONS
        // =====================================================

        async function loadRecommendations() {

            loading.style.display =
                "block";

            errorMessage.textContent =
                "";

            emptyState.style.display =
                "none";

            grid.innerHTML =
                "";


            refreshButton.disabled =
                true;


            refreshButton.textContent =
                "Loading...";


            try {

                const response =
                    await fetch(
                        "/api/recommend",
                        {
                            method: "POST",

                            headers: {

                                "Content-Type":
                                    "application/json",

                                "Authorization":
                                    "Bearer " + token

                            },

                            body: JSON.stringify({

                                limit: 10

                            })

                        }
                    );


                const data =
                    await response.json();


                // =============================================
                // Unauthorized
                // =============================================

                if (response.status === 401) {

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
                        "Unable to load recommendations."
                    );

                }


                loading.style.display =
                    "none";


                const recommendations =
                    data.recommendations || [];


                // =============================================
                // No recommendations
                // =============================================

                if (
                    recommendations.length === 0
                ) {

                    emptyState.style.display =
                        "block";

                    return;

                }


                // =============================================
                // Display recommendations
                // =============================================

                displayRecommendations(
                    recommendations
                );


            }

            catch (error) {

                console.error(
                    "Recommendation Error:",
                    error
                );


                loading.style.display =
                    "none";


                errorMessage.textContent =
                    error.message ||
                    "Unable to load recommendations.";

            }

            finally {

                refreshButton.disabled =
                    false;

                refreshButton.textContent =
                    "Refresh Recommendations";

            }

        }


        // =====================================================
        // DISPLAY RECOMMENDATIONS
        // =====================================================

        function displayRecommendations(
            recommendations
        ) {

            grid.innerHTML =
                "";


            recommendations.forEach(
                function (course) {

                    const card =
                        document.createElement(
                            "article"
                        );


                    card.className =
                        "course-card recommendation-card";


                    // =========================================
                    // MATCHED SKILLS
                    // =========================================

                    let skillHTML = "";


                    const matchedSkills =
                        course.matched_skills || [];


                    matchedSkills.forEach(
                        function (skill) {

                            skillHTML += `

                                <span class="skill-tag">
                                    ${escapeHTML(skill)}
                                </span>

                            `;

                        }
                    );


                    // =========================================
                    // COURSE CARD
                    // =========================================

                    card.innerHTML = `

                        <div class="course-image">
                            🎯
                        </div>


                        <div class="course-content">

                            <div class="match-badge">

                                ${course.match_score}% Match

                            </div>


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


                            <p class="recommendation-explanation">

                                💡
                                ${escapeHTML(
                                    course.explanation
                                )}

                            </p>


                            <button
                                type="button"
                                class="details-button"
                            >
                                View Details
                            </button>

                        </div>

                    `;


                    // =========================================
                    // DETAILS
                    // =========================================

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


                    grid.appendChild(
                        card
                    );

                }
            );

        }


        // =====================================================
        // REFRESH
        // =====================================================

        refreshButton.addEventListener(
            "click",
            function () {

                loadRecommendations();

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

        loadRecommendations();

    }
);