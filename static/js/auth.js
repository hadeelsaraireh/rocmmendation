const loginForm =
    document.getElementById("loginForm");

const registerForm =
    document.getElementById("registerForm");


// =====================================================
// LOGIN
// =====================================================

if (loginForm) {

    loginForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();


            const email =
                document
                    .getElementById("email")
                    .value
                    .trim();


            const password =
                document
                    .getElementById("password")
                    .value;


            const message =
                document.getElementById(
                    "loginMessage"
                );


            const button =
                document.getElementById(
                    "loginButton"
                );


            message.textContent = "";


            button.disabled = true;

            button.textContent =
                "Logging in...";


            try {

                const response =
                    await fetch(
                        "/api/auth/login",
                        {
                            method: "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body: JSON.stringify({

                                email: email,

                                password: password

                            })

                        }
                    );


                const data =
                    await response.json();


                if (!response.ok) {

                    message.textContent =
                        data.message ||
                        "Invalid email or password.";

                    message.style.color =
                        "#dc2626";

                    return;

                }


                localStorage.setItem(
                    "token",
                    data.token
                );


                localStorage.setItem(
                    "user",
                    JSON.stringify(
                        data.user
                    )
                );


                message.textContent =
                    "Login successful!";


                message.style.color =
                    "#16a34a";


                setTimeout(
                    function () {

                        window.location.href =
                            "/courses-page";

                    },
                    700
                );

            }


            catch (error) {

                console.error(error);


                message.textContent =
                    "Unable to connect to the server.";

                message.style.color =
                    "#dc2626";

            }


            finally {

                button.disabled = false;

                button.textContent =
                    "Login";

            }

        }
    );

}


// =====================================================
// REGISTER
// =====================================================

if (registerForm) {

    registerForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();


            // =================================================
            // GET VALUES
            // =================================================

            const username =
                document
                    .getElementById("username")
                    .value
                    .trim();


            const email =
                document
                    .getElementById("email")
                    .value
                    .trim();


            const password =
                document
                    .getElementById("password")
                    .value;


            const phone =
                document
                    .getElementById("phone")
                    .value
                    .trim();


            const age =
                document
                    .getElementById("age")
                    .value;


            const major =
                document
                    .getElementById("major")
                    .value;


            const message =
                document.getElementById(
                    "registerMessage"
                );


            const button =
                document.getElementById(
                    "registerButton"
                );


            message.textContent = "";


            // =================================================
            // REQUIRED FIELDS
            // =================================================

            if (
                !username ||
                !email ||
                !password
            ) {

                message.textContent =
                    "Please fill in all required fields.";

                message.style.color =
                    "#dc2626";

                return;

            }


            // =================================================
            // EMAIL VALIDATION
            // Must contain:
            // @
            // .
            // Example: user@gmail.com
            // =================================================

            const emailPattern =
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


            if (
                !emailPattern.test(email)
            ) {

                message.textContent =
                    "Please enter a valid email address, for example user@gmail.com.";

                message.style.color =
                    "#dc2626";

                return;

            }


            // =================================================
            // PHONE VALIDATION
            // Exactly 10 digits
            // =================================================

            if (
                phone &&
                !/^\d{10}$/.test(phone)
            ) {

                message.textContent =
                    "Phone number must contain exactly 10 digits.";

                message.style.color =
                    "#dc2626";

                return;

            }


            // =================================================
            // PASSWORD VALIDATION
            // =================================================

            if (
                password.length < 8
            ) {

                message.textContent =
                    "Password must be at least 8 characters.";

                message.style.color =
                    "#dc2626";

                return;

            }


            // =================================================
            // COLLECT SKILLS
            // =================================================

            const selectedSkills =
                document.querySelectorAll(
                    'input[name="skills"]:checked'
                );


            const skills = [];


            selectedSkills.forEach(
                function (checkbox) {

                    const skillName =
                        checkbox.value;


                    const proficiencySelect =
                        document.querySelector(
                            `select[name="proficiency_${skillName}"]`
                        );


                    const proficiency =
                        proficiencySelect
                            ? proficiencySelect.value
                            : "beginner";


                    skills.push({

                        name:
                            skillName,

                        proficiency:
                            proficiency

                    });

                }
            );


            // =================================================
            // DISABLE BUTTON
            // =================================================

            button.disabled = true;

            button.textContent =
                "Creating account...";


            try {

                const response =
                    await fetch(
                        "/api/auth/register",
                        {

                            method: "POST",

                            headers: {

                                "Content-Type":
                                    "application/json"

                            },

                            body:
                                JSON.stringify({

                                    username:
                                        username,

                                    email:
                                        email,

                                    password:
                                        password,

                                    phone:
                                        phone ||
                                        null,

                                    age:
                                        age
                                            ? Number(age)
                                            : null,

                                    major:
                                        major ||
                                        null,

                                    skills:
                                        skills

                                })

                        }
                    );


                const data =
                    await response.json();


                // =================================================
                // REGISTRATION ERROR
                // =================================================

                if (!response.ok) {

                    message.textContent =
                        data.message ||
                        "Registration failed.";

                    message.style.color =
                        "#dc2626";

                    return;

                }


                // =================================================
                // SUCCESS
                // =================================================

                message.textContent =
                    "Account created successfully! Redirecting to login...";

                message.style.color =
                    "#16a34a";


                setTimeout(
                    function () {

                        window.location.href =
                            "/login-page";

                    },
                    1200
                );

            }


            catch (error) {

                console.error(error);


                message.textContent =
                    "Unable to connect to the server.";

                message.style.color =
                    "#dc2626";

            }


            finally {

                button.disabled = false;

                button.textContent =
                    "Create Account";

            }

        }
    );

}