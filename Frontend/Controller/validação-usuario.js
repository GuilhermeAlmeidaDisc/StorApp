const emailinput = document.getElementById("#email")
const senhainput = document.getElementById("#Senha")

function validarEmail(input){
    const padrao = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const email = input.value.trim();
 
    if (!padrao.test(email)){
        swal({
            title: "Erro!",
            text: "Por favor, insira um email válido.",
            icon: "error",
            button: "OK"
        });
        return false;
    }
    return true;
}
function validarSenha(input) {
    if (!input || !input.value) return false;
 
    const padrao = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&]).{8,}$/;
    const senha = input.value.trim();
 
    if (!padrao.test(senha)) {
        swal({
            title: "Erro!",
            text: "A senha deve ter pelo menos 8 caracteres, com letra, número e símbolo.",
            icon: "error",
            button: "OK"
        });
        return false;
    }
}