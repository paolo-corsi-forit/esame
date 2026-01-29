document.addEventListener('DOMContentLoaded', () => {

    const loginForm = document.querySelector('#login-form');
    const registerForm = document.querySelector('#register-form');
    let authForm = registerForm || loginForm;
    if (authForm) {
        authForm.addEventListener('submit', (e) => {

            let errMessage = null;

            //Validation Checks
            const username = authForm.username.value.trim();
            const password = authForm.password.value.trim();
            if (username.length < 5) {
                errMessage = 'Username must be at least 5 characters long.';
                console.log(errMessage);

            } else if (password.length < 5) {
                errMessage = 'Password must be at least 5 characters long.';
                console.log(errMessage);
            }
            if (errMessage) {

                e.preventDefault();
                let pwd = document.querySelector('#password');
                if (pwd) pwd.value = '';
                

                showError(authForm, errMessage);

            }
        })
    }
})